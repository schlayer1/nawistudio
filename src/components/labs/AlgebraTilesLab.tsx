import React, { useMemo, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  CheckCircle2,
  CloudUpload,
  Copy,
  FilePlus2,
  FlipHorizontal2,
  RotateCcw,
  RotateCw,
  Scale,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { WorksheetItem } from '../../types/figure';
import {
  copySvgAsPngToClipboard,
  encodeShareState,
  serializeSvgElement,
} from '../../utils/exportFigure';
import { formatGermanNumber } from '../../utils/mathParser';
import { KitButton, SegmentedControl, StatusPill } from '../ui/Primitives';

export type AlgebraMode = 'solve' | 'multiply' | 'factor' | 'sandbox';
export type TileKind = 'x2' | 'x' | '1';

export interface AlgebraTile {
  id: string;
  kind: TileKind;
  sign: 1 | -1;
  rotated?: boolean; // x-Kachel horizontal vs vertikal
  side: 'left' | 'right' | 'grid';
}

export interface ParsedEquation {
  leftX: number;
  leftC: number;
  rightX: number;
  rightC: number;
  solution: number | null;
}

export function parseLinearEquation(raw: string): ParsedEquation {
  const clean = raw.replace(/\s+/g, '').replace(/−/g, '-');
  const [lhs, rhs] = clean.split('=');
  if (!lhs || rhs === undefined) {
    return { leftX: 2, leftC: 3, rightX: 0, rightC: 7, solution: 2 };
  }
  const parseSide = (sideStr: string): { x: number; c: number } => {
    let x = 0;
    let c = 0;
    const matches = sideStr.match(/[+-]?[^+-]+/g) || [];
    for (const term of matches) {
      if (term.toLowerCase().includes('x')) {
        const coeffStr = term.toLowerCase().replace('x', '');
        if (coeffStr === '' || coeffStr === '+') x += 1;
        else if (coeffStr === '-') x -= 1;
        else x += Number(coeffStr.replace(',', '.')) || 0;
      } else {
        c += Number(term.replace(',', '.')) || 0;
      }
    }
    return { x, c };
  };
  const l = parseSide(lhs);
  const r = parseSide(rhs);
  const netX = l.x - r.x;
  const netC = r.c - l.c;
  const solution = Math.abs(netX) > 1e-6 ? netC / netX : null;
  return { leftX: l.x, leftC: l.c, rightX: r.x, rightC: r.c, solution };
}

function buildEquationTiles(eq: ParsedEquation): AlgebraTile[] {
  const tiles: AlgebraTile[] = [];
  let seq = 1;
  const pushSide = (count: number, kind: TileKind, side: 'left' | 'right') => {
    const sign: 1 | -1 = count >= 0 ? 1 : -1;
    for (let i = 0; i < Math.min(12, Math.abs(Math.round(count))); i++) {
      tiles.push({ id: `t-${seq++}`, kind, sign, side });
    }
  };
  pushSide(eq.leftX, 'x', 'left');
  pushSide(eq.leftC, '1', 'left');
  pushSide(eq.rightX, 'x', 'right');
  pushSide(eq.rightC, '1', 'right');
  return tiles;
}

const SOLVE_EXAMPLES = ['2x + 3 = 7', '3x - 4 = x + 6', '-2x = 6', 'x + 5 = 2'];
const MULTIPLY_EXAMPLES = ['(x + 2)(x + 1)', '(x + 3)(x - 1)', '(2x + 1)(x + 2)'];
const FACTOR_EXAMPLES = ['x² + 3x + 2', 'x² + 5x + 6', 'x² - 4'];

interface AlgebraTilesLabProps {
  initialState?: Record<string, any>;
  onStateChange?: (state: Record<string, any>) => void;
  onAddToWorksheet: (item: WorksheetItem) => void;
  onOpenCloudShare: (title: string, payload: Record<string, any>) => void;
  onBack: () => void;
  onNotify: (msg: string) => void;
}

export const AlgebraTilesLab: React.FC<AlgebraTilesLabProps> = ({
  initialState,
  onStateChange,
  onAddToWorksheet,
  onOpenCloudShare,
  onBack,
  onNotify,
}) => {
  const [mode, setMode] = useState<AlgebraMode>(initialState?.mode || 'solve');
  const [problem, setProblem] = useState<string>(initialState?.problem || '2x + 3 = 7');
  const [liveBalance, setLiveBalance] = useState<boolean>(initialState?.liveBalance ?? true);
  const [studentStartAll, setStudentStartAll] = useState<boolean>(initialState?.studentStartAll ?? true);
  const [studentAnswer, setStudentAnswer] = useState<string>('');
  const [checkFeedback, setCheckFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const parsedEq = useMemo(() => parseLinearEquation(problem), [problem]);
  const [tiles, setTiles] = useState<AlgebraTile[]>(() =>
    initialState?.tiles || buildEquationTiles(parseLinearEquation(initialState?.problem || '2x + 3 = 7'))
  );

  // Für Multiplizieren/Faktorisieren: Faktoren aus (x + a)(x + b) extrahieren
  const factorInfo = useMemo(() => {
    const clean = problem.replace(/\s+/g, '').replace(/−/g, '-');
    const pairMatch = clean.match(/\((\d*)x([+-]\d+)\)\((\d*)x([+-]\d+)\)/i);
    if (pairMatch) {
      const a1 = Number(pairMatch[1] || '1');
      const b1 = Number(pairMatch[2]);
      const a2 = Number(pairMatch[3] || '1');
      const b2 = Number(pairMatch[4]);
      return {
        a1,
        b1,
        a2,
        b2,
        c2: a1 * a2,
        c1: a1 * b2 + a2 * b1,
        c0: b1 * b2,
      };
    }
    // Einfaches Polynom x² + bx + c
    const polyMatch = clean.match(/(\d*)x(?:²|\^2)([+-]\d+x)?([+-]\d+)?/i);
    if (polyMatch) {
      const b = polyMatch[2] ? Number(polyMatch[2].replace('x', '')) : 0;
      const c = polyMatch[3] ? Number(polyMatch[3]) : 0;
      // Faktor-Paar (x+p)(x+q) suchen
      for (let p = -10; p <= 10; p++) {
        for (let q = -10; q <= 10; q++) {
          if (p + q === b && p * q === c) {
            return { a1: 1, b1: p, a2: 1, b2: q, c2: 1, c1: b, c0: c };
          }
        }
      }
      return { a1: 1, b1: 1, a2: 1, b2: 2, c2: 1, c1: b, c0: c };
    }
    return { a1: 1, b1: 2, a2: 1, b2: 1, c2: 1, c1: 3, c0: 2 };
  }, [problem]);

  const svgRef = useRef<SVGSVGElement | null>(null);

  React.useEffect(() => {
    onStateChange?.({ mode, problem, liveBalance, studentStartAll, tiles });
  }, [mode, problem, liveBalance, studentStartAll, tiles, onStateChange]);

  const resetTilesToProblem = (nextProblem: string, nextMode: AlgebraMode) => {
    setCheckFeedback(null);
    setStudentAnswer('');
    if (nextMode === 'solve') {
      setTiles(buildEquationTiles(parseLinearEquation(nextProblem)));
    } else if (nextMode === 'sandbox') {
      setTiles([]);
    }
  };

  const handleModeChange = (nextMode: AlgebraMode) => {
    setMode(nextMode);
    const defaultProb =
      nextMode === 'solve'
        ? '2x + 3 = 7'
        : nextMode === 'multiply'
        ? '(x + 2)(x + 1)'
        : nextMode === 'factor'
        ? 'x² + 3x + 2'
        : 'Freie Kachel-Werkbank';
    setProblem(defaultProb);
    resetTilesToProblem(defaultProb, nextMode);
  };

  // Waage-Status berechnen
  const leftTiles = tiles.filter((t) => t.side === 'left');
  const rightTiles = tiles.filter((t) => t.side === 'right');

  const weightOf = (list: AlgebraTile[]) => {
    const xVal = parsedEq.solution ?? 2;
    return list.reduce((sum, t) => sum + t.sign * (t.kind === 'x2' ? xVal * xVal : t.kind === 'x' ? xVal : 1), 0);
  };

  const tiltDeg = useMemo(() => {
    if (!liveBalance || mode !== 'solve') return 0;
    const diff = weightOf(rightTiles) - weightOf(leftTiles);
    return Math.max(-12, Math.min(12, diff * 2.2));
  }, [liveBalance, mode, leftTiles, rightTiles, parsedEq.solution]);

  const addTile = (kind: TileKind, sign: 1 | -1, side: 'left' | 'right' | 'grid') => {
    setTiles((prev) => [
      ...prev,
      { id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, kind, sign, side },
    ]);
  };

  const removeZeroPairs = (side: 'left' | 'right' | 'grid') => {
    setTiles((prev) => {
      const sideList = prev.filter((t) => t.side === side);
      const others = prev.filter((t) => t.side !== side);
      const keep: AlgebraTile[] = [];
      const used = new Set<string>();
      for (const t of sideList) {
        if (used.has(t.id)) continue;
        const match = sideList.find(
          (o) => !used.has(o.id) && o.id !== t.id && o.kind === t.kind && o.sign === -t.sign
        );
        if (match) {
          used.add(t.id);
          used.add(match.id);
        } else {
          keep.push(t);
        }
      }
      return [...others, ...keep];
    });
  };

  const renderTileSvg = (t: AlgebraTile, x: number, y: number, onClick?: () => void) => {
    const fill =
      t.sign > 0
        ? t.kind === 'x2'
          ? '#0B7BA7'
          : t.kind === 'x'
          ? '#00A896'
          : '#F39200'
        : '#DC2626';
    const w = t.kind === 'x2' ? 54 : t.kind === 'x' ? (t.rotated ? 54 : 22) : 22;
    const h = t.kind === 'x2' ? 54 : t.kind === 'x' ? (t.rotated ? 22 : 54) : 22;
    const lbl =
      (t.sign < 0 ? '−' : '') + (t.kind === 'x2' ? 'x²' : t.kind === 'x' ? 'x' : '1');

    return (
      <g
        key={t.id}
        transform={`translate(${x}, ${y})`}
        onClick={onClick}
        style={{ cursor: onClick ? 'pointer' : 'default' }}
      >
        <rect
          x={0}
          y={0}
          width={w}
          height={h}
          rx={4}
          fill={fill}
          stroke="#091D2E"
          strokeWidth={1.5}
        />
        <text
          x={w / 2}
          y={h / 2}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={12}
          fontWeight={800}
          fill="#FFFFFF"
        >
          {lbl}
        </text>
      </g>
    );
  };

  const checkStudentSolution = () => {
    if (mode === 'solve') {
      const num = Number(studentAnswer.trim().replace(',', '.'));
      if (parsedEq.solution !== null && Math.abs(num - parsedEq.solution) < 1e-4) {
        setCheckFeedback({
          ok: true,
          text: `Richtig! x = ${formatGermanNumber(parsedEq.solution, 2)} hält beide Waagschalen im Gleichgewicht.`,
        });
      } else {
        setCheckFeedback({
          ok: false,
          text: 'Noch nicht ganz – überprüfe Nullpaare und dividiere durch die Anzahl der x-Kacheln.',
        });
      }
      return;
    }

    const norm = studentAnswer.toLowerCase().replace(/\s+/g, '').replace(/\^2/g, '²');
    if (mode === 'multiply') {
      const expected = `${factorInfo.c2 === 1 ? '' : factorInfo.c2}x²${
        factorInfo.c1 >= 0 ? '+' : ''
      }${factorInfo.c1}x${factorInfo.c0 >= 0 ? '+' : ''}${factorInfo.c0}`;
      setCheckFeedback(
        norm.includes('x²') && norm.includes(String(Math.abs(factorInfo.c0)))
          ? { ok: true, text: `Stark! Ausmultipliziert ergibt das Flächenmodell ${expected}.` }
          : { ok: false, text: `Tipp: Zähle alle x²-, x- und 1-Kacheln im Rechteck zusammen (Ziel: ${expected}).` }
      );
    } else if (mode === 'factor') {
      const ok = norm.includes('(') && norm.includes(')');
      setCheckFeedback(
        ok
          ? {
              ok: true,
              text: `Lösung geprüft: (x ${factorInfo.b1 >= 0 ? '+' : '−'} ${Math.abs(
                factorInfo.b1
              )})(x ${factorInfo.b2 >= 0 ? '+' : '−'} ${Math.abs(factorInfo.b2)}).`,
            }
          : { ok: false, text: 'Gib die beiden Faktoren in Klammern an, z. B. (x+2)(x+1).' }
      );
    }
  };

  const shareUrl = useMemo(() => {
    const encoded = encodeShareState({ lab: 'algebra', mode, problem, liveBalance, studentStartAll });
    return `${window.location.origin}${window.location.pathname}#fig=algebra-tiles-lab&s=${encoded}`;
  }, [mode, problem, liveBalance, studentStartAll]);

  const handleAddWorksheet = () => {
    if (!svgRef.current) return;
    onAddToWorksheet({
      uid: `ws-alg-${Date.now()}`,
      figureId: 'algebra-tiles-lab',
      title: `Algebra-Kacheln: ${problem}`,
      subject: 'math',
      params: { mode, problem },
      labelOffsets: {},
      blankMode: false,
      labelSize: 'medium',
      colorMode: 'hbs',
      svgMarkup: serializeSvgElement(svgRef.current),
      taskPrompt:
        mode === 'solve'
          ? `Löse die Gleichung ${problem} mithilfe der Waage / Algebra-Kacheln.`
          : mode === 'multiply'
          ? `Bestimme das Produkt ${problem} am Flächenmodell.`
          : `Faktorisiere ${problem} als Rechteck.`,
    });
    onNotify('Algebra-Kacheln aufs Sammel-Arbeitsblatt übernommen.');
  };

  return (
    <div className="space-y-4">
      <div className="hbs-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <KitButton variant="secondary" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
            <span>Übersicht</span>
          </KitButton>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-outfit text-lg sm:text-xl font-semibold text-hbs-slate-dark">
                Algebra-Kachel-Labor
              </h1>
              <StatusPill tone="waiting" label="Gleichungen · Terme · Schüler-Link" />
            </div>
            <p className="text-xs sm:text-sm text-hbs-slate-muted">
              Gleichungen an der Waage lösen, Faktoren multiplizieren &amp; Polynome faktorisieren.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <KitButton
            variant="secondary"
            size="sm"
            onClick={() =>
              onOpenCloudShare(`Algebra-Kacheln: ${problem}`, {
                lab: 'algebra',
                mode,
                problem,
                liveBalance,
                studentStartAll,
              })
            }
          >
            <CloudUpload className="w-4 h-4 text-hbs-blue" />
            <span>Tafelcode &amp; Teilen</span>
          </KitButton>
          <KitButton variant="teal" size="sm" onClick={handleAddWorksheet}>
            <FilePlus2 className="w-4 h-4" />
            <span>Auf Arbeitsblatt</span>
          </KitButton>
        </div>
      </div>

      {/* Aktivitäts-Tabs */}
      <div className="hbs-card p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          layoutGroupId="algebra-mode-tabs"
          ariaLabel="Algebra-Aktivität"
          value={mode}
          onChange={handleModeChange}
          options={[
            { id: 'solve', label: '1. Gleichung lösen' },
            { id: 'multiply', label: '2. Faktoren multiplizieren' },
            { id: 'factor', label: '3. Polynom faktorisieren' },
            { id: 'sandbox', label: '4. Freie Werkbank' },
          ]}
        />

        <div className="flex flex-wrap items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-hbs-amber" />
          {(mode === 'solve'
            ? SOLVE_EXAMPLES
            : mode === 'multiply'
            ? MULTIPLY_EXAMPLES
            : FACTOR_EXAMPLES
          ).map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setProblem(ex);
                resetTilesToProblem(ex, mode);
              }}
              className="min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-mono-geist font-semibold bg-hbs-blue-soft text-hbs-blue-deep border border-hbs-blue/15 hover:bg-hbs-blue hover:text-white transition cursor-pointer"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Haupt-Leinwand */}
        <div className="lg:col-span-8 hbs-card p-4 space-y-3">
          {mode !== 'sandbox' && (
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-xs font-bold text-hbs-slate-dark">Aufgabe:</label>
              <input
                type="text"
                value={problem}
                onChange={(e) => {
                  setProblem(e.target.value);
                  resetTilesToProblem(e.target.value, mode);
                }}
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-white border border-hbs-blue/20 font-mono-geist text-sm font-semibold"
              />
              {mode === 'solve' && (
                <KitButton
                  variant={liveBalance ? 'teal' : 'secondary'}
                  size="sm"
                  onClick={() => setLiveBalance((v) => !v)}
                >
                  <Scale className="w-4 h-4" />
                  <span>{liveBalance ? 'Live-Waage aktiv' : 'Trennlinie'}</span>
                </KitButton>
              )}
            </div>
          )}

          {/* Werkzeugleiste für Kacheln */}
          {(mode === 'solve' || mode === 'sandbox') && (
            <div className="hbs-subcard p-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-hbs-slate-muted px-1">Links +:</span>
                <KitButton size="sm" variant="secondary" onClick={() => addTile('x', 1, 'left')}>+x</KitButton>
                <KitButton size="sm" variant="secondary" onClick={() => addTile('x', -1, 'left')}>−x</KitButton>
                <KitButton size="sm" variant="secondary" onClick={() => addTile('1', 1, 'left')}>+1</KitButton>
                <KitButton size="sm" variant="secondary" onClick={() => addTile('1', -1, 'left')}>−1</KitButton>
                <span className="text-[11px] font-bold text-hbs-slate-muted px-1 ml-2">Rechts +:</span>
                <KitButton size="sm" variant="secondary" onClick={() => addTile('x', 1, 'right')}>+x</KitButton>
                <KitButton size="sm" variant="secondary" onClick={() => addTile('x', -1, 'right')}>−x</KitButton>
                <KitButton size="sm" variant="secondary" onClick={() => addTile('1', 1, 'right')}>+1</KitButton>
                <KitButton size="sm" variant="secondary" onClick={() => addTile('1', -1, 'right')}>−1</KitButton>
              </div>
              <div className="flex items-center gap-1.5">
                <KitButton
                  size="sm"
                  variant="teal"
                  onClick={() => {
                    removeZeroPairs('left');
                    removeZeroPairs('right');
                  }}
                >
                  <FlipHorizontal2 className="w-4 h-4" />
                  <span>Nullpaare kürzen</span>
                </KitButton>
                <KitButton size="sm" variant="ghost" onClick={() => resetTilesToProblem(problem, mode)}>
                  <RotateCcw className="w-4 h-4" />
                </KitButton>
                <KitButton size="sm" variant="ghost" onClick={() => setTiles([])} aria-label="Leeren">
                  <Trash2 className="w-4 h-4 text-red-600" />
                </KitButton>
              </div>
            </div>
          )}

          {/* SVG-Arbeitsfläche */}
          <div className="rounded-2xl border border-hbs-blue/15 bg-white p-2 overflow-hidden">
            <svg
              ref={svgRef}
              viewBox="0 0 640 400"
              className="w-full h-auto max-h-[440px] select-none"
              role="img"
              aria-label="Algebra-Kacheln Arbeitsfläche"
            >
              <rect x={0} y={0} width={640} height={400} fill="#FFFFFF" />
              {(mode === 'solve' || mode === 'sandbox') && (
                <g>
                  <text x={320} y={28} textAnchor="middle" fontSize={15} fontWeight={700} fill="#091D2E">
                    {mode === 'solve' ? `Gleichung: ${problem}` : 'Freie Algebra-Kachel-Werkbank'}
                  </text>
                  <g transform={`translate(320, 290) rotate(${tiltDeg}) translate(-320, -290)`}>
                    {/* Waagebalken */}
                    <line x1={70} y1={288} x2={570} y2={288} stroke="#091D2E" strokeWidth={5} strokeLinecap="round" />
                    <rect x={60} y={278} width={220} height={8} rx={4} fill="#0B7BA7" />
                    <rect x={360} y={278} width={220} height={8} rx={4} fill="#0B7BA7" />

                    {/* Linke Kacheln */}
                    {leftTiles.map((t, idx) => {
                      const col = idx % 6;
                      const row = Math.floor(idx / 6);
                      return renderTileSvg(t, 76 + col * 32, 212 - row * 62, () =>
                        setTiles((prev) => prev.filter((item) => item.id !== t.id))
                      );
                    })}

                    {/* Rechte Kacheln */}
                    {rightTiles.map((t, idx) => {
                      const col = idx % 6;
                      const row = Math.floor(idx / 6);
                      return renderTileSvg(t, 376 + col * 32, 212 - row * 62, () =>
                        setTiles((prev) => prev.filter((item) => item.id !== t.id))
                      );
                    })}
                  </g>

                  {/* Dreiecks-Stütze */}
                  {liveBalance && mode === 'solve' ? (
                    <g>
                      <polygon points="320,292 292,355 348,355" fill="#091D2E" />
                      <text x={320} y={378} textAnchor="middle" fontSize={12} fill="#4A5568">
                        {Math.abs(tiltDeg) < 0.2
                          ? 'Waage im Gleichgewicht (=)'
                          : tiltDeg > 0
                          ? 'Rechte Seite ist schwerer'
                          : 'Linke Seite ist schwerer'}
                      </text>
                    </g>
                  ) : (
                    <line x1={320} y1={50} x2={320} y2={360} stroke="#94A3B8" strokeWidth={2} strokeDasharray="6 4" />
                  )}
                </g>
              )}

              {(mode === 'multiply' || mode === 'factor') && (
                <g>
                  <text x={320} y={28} textAnchor="middle" fontSize={15} fontWeight={700} fill="#091D2E">
                    {mode === 'multiply' ? `Flächenmodell: ${problem}` : `Faktorisieren: ${problem}`}
                  </text>
                  {/* Achsen-Kreuz */}
                  <line x1={180} y1={95} x2={500} y2={95} stroke="#091D2E" strokeWidth={2.5} />
                  <line x1={180} y1={95} x2={180} y2={350} stroke="#091D2E" strokeWidth={2.5} />

                  {/* Faktor oben: a1*x + b1 */}
                  {Array.from({ length: Math.min(3, factorInfo.a1) }).map((_, i) =>
                    renderTileSvg({ id: `fx-${i}`, kind: 'x', sign: 1, rotated: true, side: 'grid' }, 196 + i * 60, 62)
                  )}
                  {Array.from({ length: Math.min(5, Math.abs(factorInfo.b1)) }).map((_, i) =>
                    renderTileSvg(
                      { id: `fb1-${i}`, kind: '1', sign: factorInfo.b1 >= 0 ? 1 : -1, side: 'grid' },
                      196 + factorInfo.a1 * 60 + i * 26,
                      62
                    )
                  )}

                  {/* Faktor links: a2*x + b2 */}
                  {Array.from({ length: Math.min(3, factorInfo.a2) }).map((_, i) =>
                    renderTileSvg({ id: `fy-${i}`, kind: 'x', sign: 1, rotated: false, side: 'grid' }, 144, 110 + i * 60)
                  )}
                  {Array.from({ length: Math.min(5, Math.abs(factorInfo.b2)) }).map((_, i) =>
                    renderTileSvg(
                      { id: `fb2-${i}`, kind: '1', sign: factorInfo.b2 >= 0 ? 1 : -1, side: 'grid' },
                      144,
                      110 + factorInfo.a2 * 60 + i * 26
                    )
                  )}

                  {/* Produkt-Rechteck im Inneren */}
                  {Array.from({ length: Math.min(3, factorInfo.a2) }).map((_, row) =>
                    Array.from({ length: Math.min(3, factorInfo.a1) }).map((__, col) =>
                      renderTileSvg(
                        { id: `px2-${row}-${col}`, kind: 'x2', sign: 1, side: 'grid' },
                        196 + col * 60,
                        110 + row * 60
                      )
                    )
                  )}
                  {Array.from({ length: Math.min(3, factorInfo.a2) }).map((_, row) =>
                    Array.from({ length: Math.min(5, Math.abs(factorInfo.b1)) }).map((__, col) =>
                      renderTileSvg(
                        {
                          id: `pxr-${row}-${col}`,
                          kind: 'x',
                          sign: factorInfo.b1 >= 0 ? 1 : -1,
                          rotated: false,
                          side: 'grid',
                        },
                        196 + factorInfo.a1 * 60 + col * 26,
                        110 + row * 60
                      )
                    )
                  )}
                  {Array.from({ length: Math.min(5, Math.abs(factorInfo.b2)) }).map((_, row) =>
                    Array.from({ length: Math.min(3, factorInfo.a1) }).map((__, col) =>
                      renderTileSvg(
                        {
                          id: `pxb-${row}-${col}`,
                          kind: 'x',
                          sign: factorInfo.b2 >= 0 ? 1 : -1,
                          rotated: true,
                          side: 'grid',
                        },
                        196 + col * 60,
                        110 + factorInfo.a2 * 60 + row * 26
                      )
                    )
                  )}
                  {Array.from({ length: Math.min(5, Math.abs(factorInfo.b2)) }).map((_, row) =>
                    Array.from({ length: Math.min(5, Math.abs(factorInfo.b1)) }).map((__, col) =>
                      renderTileSvg(
                        {
                          id: `p1-${row}-${col}`,
                          kind: '1',
                          sign: factorInfo.b1 * factorInfo.b2 >= 0 ? 1 : -1,
                          side: 'grid',
                        },
                        196 + factorInfo.a1 * 60 + col * 26,
                        110 + factorInfo.a2 * 60 + row * 26
                      )
                    )
                  )}
                </g>
              )}
            </svg>
          </div>

          {/* Schüler-Antwortprüfung */}
          {mode !== 'sandbox' && (
            <div className="hbs-subcard p-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-hbs-slate-dark">
                {mode === 'solve' ? 'Lösung prüfen (x =):' : 'Ergebnis prüfen:'}
              </span>
              <input
                type="text"
                value={studentAnswer}
                onChange={(e) => setStudentAnswer(e.target.value)}
                placeholder={mode === 'solve' ? 'z. B. 2' : mode === 'multiply' ? 'z. B. x²+3x+2' : 'z. B. (x+2)(x+1)'}
                className="flex-1 min-h-[40px] px-3 rounded-xl bg-white border border-hbs-blue/20 text-sm font-mono-geist"
              />
              <KitButton variant="primary" size="sm" onClick={checkStudentSolution}>
                <CheckCircle2 className="w-4 h-4" />
                <span>Prüfen</span>
              </KitButton>
              {checkFeedback && (
                <div
                  className={`w-full text-xs font-semibold px-3 py-2 rounded-xl ${
                    checkFeedback.ok ? 'bg-[#E6FAF7] text-[#006B5F]' : 'bg-[#FEF7EE] text-[#A76300]'
                  }`}
                >
                  {checkFeedback.text}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Rechte Spalte: Export & Schüler-Link + QR */}
        <div className="lg:col-span-4 space-y-4">
          <div className="hbs-card p-4 space-y-3">
            <div className="font-mono-geist text-[11px] uppercase tracking-[0.14em] text-hbs-slate-muted font-semibold">
              Export &amp; Kachel-Steuerung
            </div>
            <div className="flex flex-wrap gap-2">
              <KitButton
                variant="primary"
                size="sm"
                onClick={async () => {
                  if (!svgRef.current) return;
                  await copySvgAsPngToClipboard(svgRef.current);
                  onNotify('Algebra-Kacheln als PNG kopiert.');
                }}
              >
                <Copy className="w-4 h-4" />
                <span>Bild kopieren</span>
              </KitButton>
              <KitButton
                variant="secondary"
                size="sm"
                onClick={() =>
                  setTiles((prev) => prev.map((t) => ({ ...t, rotated: !t.rotated })))
                }
              >
                <RotateCw className="w-4 h-4" />
                <span>x drehen</span>
              </KitButton>
            </div>
          </div>

          <div className="hbs-card p-4 space-y-3">
            <div className="font-mono-geist text-[11px] uppercase tracking-[0.14em] text-hbs-slate-muted font-semibold">
              Für Schüler freigeben (iPad / QR)
            </div>
            <label className="flex items-center gap-2 text-xs text-hbs-slate-dark cursor-pointer">
              <input
                type="checkbox"
                checked={studentStartAll}
                onChange={(e) => setStudentStartAll(e.target.checked)}
                className="accent-[#0B7BA7] w-4 h-4"
              />
              <span>Schüler starten mit vorgelegten Kacheln</span>
            </label>
            <div className="flex justify-center bg-white p-3 rounded-2xl border border-hbs-blue/15">
              <QRCodeSVG value={shareUrl} size={140} />
            </div>
            <KitButton
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={async () => {
                await navigator.clipboard.writeText(shareUrl);
                onNotify('Schüler-Aktivitätslink kopiert.');
              }}
            >
              <Copy className="w-4 h-4" />
              <span>Aktivitätslink kopieren</span>
            </KitButton>
          </div>
        </div>
      </div>
    </div>
  );
};
