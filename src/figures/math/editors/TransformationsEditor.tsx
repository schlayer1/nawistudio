import React, { useMemo } from 'react';
import { Eye, EyeOff, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { FigureColorMode, LabelSize } from '../../../types/figure';
import { KitButton } from '../../../components/ui/Primitives';

interface Pt {
  x: number;
  y: number;
  label?: string;
}

export type TransformOp =
  | 'translate'
  | 'reflect-x'
  | 'reflect-y'
  | 'reflect-yx'
  | 'reflect-ynegx'
  | 'reflect-xa'
  | 'reflect-ya'
  | 'rotate-90'
  | 'rotate-neg90'
  | 'rotate-180'
  | 'dilate';

export interface TransformStep {
  id: string;
  op: TransformOp;
  dx?: number;
  dy?: number;
  a?: number;
  k?: number;
  hidden?: boolean;
}

const DEFAULT_PTS: Pt[] = [
  { x: -7, y: 2, label: 'A' },
  { x: -2, y: 3, label: 'B' },
  { x: -6, y: 6, label: 'C' },
];

const DEFAULT_STEPS: TransformStep[] = [{ id: 's1', op: 'reflect-y' }];

const STEP_COLORS = ['#F39200', '#00A896', '#7C3AED', '#DC2626'];

function applySingleTransform(pt: Pt, step: TransformStep): Pt {
  const { x, y } = pt;
  switch (step.op) {
    case 'translate':
      return { x: x + Number(step.dx ?? 4), y: y + Number(step.dy ?? -2) };
    case 'reflect-y':
      return { x: -x, y };
    case 'reflect-x':
      return { x, y: -y };
    case 'reflect-yx':
      return { x: y, y: x };
    case 'reflect-ynegx':
      return { x: -y, y: -x };
    case 'reflect-xa': {
      const a = Number(step.a ?? 1);
      return { x: 2 * a - x, y };
    }
    case 'reflect-ya': {
      const a = Number(step.a ?? 1);
      return { x, y: 2 * a - y };
    }
    case 'rotate-90':
      return { x: -y, y: x };
    case 'rotate-neg90':
      return { x: y, y: -x };
    case 'rotate-180':
      return { x: -x, y: -y };
    case 'dilate': {
      const k = Number(step.k ?? 0.5);
      return { x: Number((x * k).toFixed(2)), y: Number((y * k).toFixed(2)) };
    }
  }
}

export const TransformationsEditor: React.FC<{
  params: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  colorMode: FigureColorMode;
  blankMode: boolean;
  labelSize: LabelSize;
  svgRef: React.RefObject<SVGSVGElement | null>;
}> = ({ params, onChange, colorMode, blankMode, labelSize, svgRef }) => {
  const points: Pt[] = Array.isArray(params.points) ? params.points : DEFAULT_PTS;
  const steps: TransformStep[] = Array.isArray(params.steps) ? params.steps : DEFAULT_STEPS;
  const version: 'student' | 'question' | 'answer' = params.version || (blankMode ? 'question' : 'answer');
  const lineStyle: 'solid' | 'dashed' = params.lineStyle || 'solid';
  const fontScale = labelSize === 'small' ? 0.85 : labelSize === 'large' ? 1.15 : 1;

  const stagePolygons = useMemo(() => {
    const out: { step: TransformStep; pts: Pt[] }[] = [];
    let current = points;
    for (const st of steps) {
      current = current.map((p) => applySingleTransform(p, st));
      out.push({ step: st, pts: current });
    }
    return out;
  }, [points, steps]);

  const toPx = (pt: Pt) => ({
    px: 320 + pt.x * 24,
    py: 210 - pt.y * 24,
  });

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * 640;
    const sy = ((e.clientY - rect.top) / rect.height) * 420;
    const gx = Math.round((sx - 320) / 24);
    const gy = Math.round((210 - sy) / 24);
    if (gx >= -11 && gx <= 11 && gy >= -7 && gy <= 7) {
      const letters = 'ABCDEFGH';
      onChange({
        ...params,
        points: [...points.slice(0, 6), { x: gx, y: gy, label: letters[points.length % letters.length] }],
      });
    }
  };

  const letters = 'ABCDEFGH';
  const cOrig = colorMode === 'bw' ? '#000000' : '#0B7BA7';

  return (
    <div className="space-y-3">
      {/* Kopf-Steuerung */}
      <div className="hbs-subcard p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'student', lbl: 'Nur Gitter' },
              { id: 'question', lbl: 'Aufgabe (Urfigur)' },
              { id: 'answer', lbl: 'Lösung (alle Bilder)' },
            ] as const
          ).map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onChange({ ...params, version: v.id })}
              className={`min-h-[34px] px-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                version === v.id
                  ? 'bg-hbs-blue text-white border-hbs-blue'
                  : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
              }`}
            >
              {v.lbl}
            </button>
          ))}

          <button
            type="button"
            onClick={() => onChange({ ...params, lineStyle: lineStyle === 'solid' ? 'dashed' : 'solid' })}
            className="min-h-[34px] px-2.5 rounded-xl text-xs font-semibold border bg-white text-hbs-slate-dark border-hbs-blue/15 cursor-pointer"
          >
            {lineStyle === 'solid' ? 'Durchgezogen' : 'Gestrichelt'}
          </button>
        </div>

        <KitButton
          size="sm"
          variant="ghost"
          onClick={() => onChange({ ...params, points: DEFAULT_PTS, steps: DEFAULT_STEPS, version: 'answer' })}
          aria-label="Zurücksetzen"
        >
          <RotateCcw className="w-4 h-4" />
        </KitButton>
      </div>

      {/* Koordinatengitter */}
      <div className="rounded-2xl border border-hbs-blue/15 bg-white p-2 overflow-hidden shadow-inner">
        <svg
          ref={svgRef}
          viewBox="0 0 640 420"
          onClick={handleSvgClick}
          className="w-full h-auto max-h-[460px] cursor-crosshair select-none"
          role="img"
          aria-label="Geometrische Transformationen im Koordinatensystem"
        >
          <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
          {Array.from({ length: 25 }).map((_, i) => {
            const gx = -12 + i;
            return <line key={`gx-${gx}`} x1={320 + gx * 24} y1={18} x2={320 + gx * 24} y2={402} stroke="#E2E8F0" />;
          })}
          {Array.from({ length: 17 }).map((_, i) => {
            const gy = -8 + i;
            return <line key={`gy-${gy}`} x1={20} y1={210 - gy * 24} x2={620} y2={210 - gy * 24} stroke="#E2E8F0" />;
          })}

          {/* Achsen */}
          <line x1={20} y1={210} x2={620} y2={210} stroke="#091D2E" strokeWidth={2} />
          <line x1={320} y1={18} x2={320} y2={402} stroke="#091D2E" strokeWidth={2} />
          <text x={612} y={200} fontSize={12} fontWeight={700} fill="#091D2E">x</text>
          <text x={330} y={28} fontSize={12} fontWeight={700} fill="#091D2E">y</text>

          {[-10, -5, 5, 10].map((v) => (
            <text key={`tx-${v}`} x={320 + v * 24} y={226} textAnchor="middle" fontSize={10} fill="#4A5568">
              {v}
            </text>
          ))}
          {[-6, -3, 3, 6].map((v) => (
            <text key={`ty-${v}`} x={312} y={214 - v * 24} textAnchor="end" fontSize={10} fill="#4A5568">
              {v}
            </text>
          ))}

          {/* Optionale Spiegelgeraden (für aktive Schritte) */}
          {steps.map((st) => {
            if (st.hidden) return null;
            if (st.op === 'reflect-yx') {
              return <line key={`ax-${st.id}`} x1={140} y1={390} x2={500} y2={30} stroke="#94A3B8" strokeWidth={1.6} strokeDasharray="6 4" />;
            }
            if (st.op === 'reflect-ynegx') {
              return <line key={`ax-${st.id}`} x1={140} y1={30} x2={500} y2={390} stroke="#94A3B8" strokeWidth={1.6} strokeDasharray="6 4" />;
            }
            if (st.op === 'reflect-xa') {
              const ax = 320 + Number(st.a ?? 1) * 24;
              return <line key={`ax-${st.id}`} x1={ax} y1={20} x2={ax} y2={400} stroke="#94A3B8" strokeWidth={1.6} strokeDasharray="6 4" />;
            }
            if (st.op === 'reflect-ya') {
              const ay = 210 - Number(st.a ?? 1) * 24;
              return <line key={`ax-${st.id}`} x1={20} y1={ay} x2={620} y2={ay} stroke="#94A3B8" strokeWidth={1.6} strokeDasharray="6 4" />;
            }
            return null;
          })}

          {/* Urfigur */}
          {version !== 'student' && points.length >= 2 && (
            <g>
              <polygon
                points={points.map((p) => { const { px, py } = toPx(p); return `${px},${py}`; }).join(' ')}
                fill={colorMode === 'bw' ? 'rgba(0,0,0,0.08)' : 'rgba(11,123,167,0.16)'}
                stroke={cOrig}
                strokeWidth={2.4}
                strokeDasharray={lineStyle === 'dashed' ? '6 4' : undefined}
              />
              {points.map((p, i) => {
                const { px, py } = toPx(p);
                return (
                  <g key={i}>
                    <circle cx={px} cy={py} r={4} fill={cOrig} />
                    <text x={px + 7} y={py - 7} fontSize={12 * fontScale} fontWeight={700} fill={cOrig}>
                      {p.label || letters[i]}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Bildfiguren (alle nicht-versteckten Schritte) */}
          {version === 'answer' &&
            !blankMode &&
            stagePolygons.map(({ step, pts }, sIdx) => {
              if (step.hidden) return null;
              const col = colorMode === 'bw' ? '#333333' : STEP_COLORS[sIdx % STEP_COLORS.length];
              const primes = '′'.repeat(sIdx + 1);
              return (
                <g key={step.id}>
                  <polygon
                    points={pts.map((p) => { const { px, py } = toPx(p); return `${px},${py}`; }).join(' ')}
                    fill={colorMode === 'bw' ? 'rgba(0,0,0,0.05)' : `${col}22`}
                    stroke={col}
                    strokeWidth={2.4}
                    strokeDasharray={lineStyle === 'dashed' || sIdx > 0 ? '6 3' : undefined}
                  />
                  {pts.map((p, i) => {
                    const { px, py } = toPx(p);
                    return (
                      <g key={i}>
                        <circle cx={px} cy={py} r={3.8} fill={col} />
                        <text x={px + 7} y={py - 7} fontSize={11.5 * fontScale} fontWeight={700} fill={col}>
                          {(points[i]?.label || letters[i]) + primes}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
        </svg>
      </div>

      {/* Eckpunkte der Urfigur & Verkettete Transformationen */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Eckpunkte */}
        <div className="hbs-subcard p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-hbs-slate-dark">Urfigur-Eckpunkte (Klick aufs Gitter ergänzt)</span>
            <KitButton
              size="sm"
              variant="ghost"
              disabled={points.length <= 2}
              onClick={() => onChange({ ...params, points: points.slice(0, -1) })}
            >
              Letzten −
            </KitButton>
          </div>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {points.map((pt, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs">
                <input
                  type="text"
                  value={pt.label || letters[i]}
                  onChange={(e) =>
                    onChange({
                      ...params,
                      points: points.map((p, idx) => (idx === i ? { ...p, label: e.target.value } : p)),
                    })
                  }
                  className="w-10 min-h-[32px] px-1.5 rounded-lg bg-white border border-hbs-blue/20 text-center font-bold"
                />
                <span>(</span>
                <input
                  type="number"
                  value={pt.x}
                  onChange={(e) =>
                    onChange({
                      ...params,
                      points: points.map((p, idx) => (idx === i ? { ...p, x: Number(e.target.value) } : p)),
                    })
                  }
                  className="w-14 min-h-[32px] px-1.5 rounded-lg bg-white border border-hbs-blue/20 text-center"
                />
                <span>|</span>
                <input
                  type="number"
                  value={pt.y}
                  onChange={(e) =>
                    onChange({
                      ...params,
                      points: points.map((p, idx) => (idx === i ? { ...p, y: Number(e.target.value) } : p)),
                    })
                  }
                  className="w-14 min-h-[32px] px-1.5 rounded-lg bg-white border border-hbs-blue/20 text-center"
                />
                <span>)</span>
              </div>
            ))}
          </div>
        </div>

        {/* Transformationen-Kette */}
        <div className="hbs-subcard p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-hbs-slate-dark">Transformationen ({steps.length})</span>
            <KitButton
              size="sm"
              variant="secondary"
              disabled={steps.length >= 4}
              onClick={() =>
                onChange({
                  ...params,
                  steps: [...steps, { id: `s-${Date.now()}`, op: 'translate', dx: 4, dy: -2 }],
                })
              }
            >
              <Plus className="w-3.5 h-3.5" /> Schritt
            </KitButton>
          </div>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {steps.map((st, idx) => (
              <div key={st.id} className="bg-white p-2 rounded-xl border border-hbs-blue/15 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-hbs-blue">{idx + 1}.</span>
                <select
                  value={st.op}
                  onChange={(e) =>
                    onChange({
                      ...params,
                      steps: steps.map((s) => (s.id === st.id ? { ...s, op: e.target.value as TransformOp } : s)),
                    })
                  }
                  className="flex-1 min-h-[32px] px-2 rounded-lg border border-hbs-blue/20 text-xs font-semibold"
                >
                  <option value="reflect-y">Spiegelung y-Achse</option>
                  <option value="reflect-x">Spiegelung x-Achse</option>
                  <option value="reflect-yx">Spiegelung y = x</option>
                  <option value="reflect-ynegx">Spiegelung y = −x</option>
                  <option value="reflect-xa">Spiegelung x = a</option>
                  <option value="reflect-ya">Spiegelung y = a</option>
                  <option value="translate">Verschiebung (dx | dy)</option>
                  <option value="rotate-90">Drehung +90° um O</option>
                  <option value="rotate-neg90">Drehung −90° um O</option>
                  <option value="rotate-180">Drehung 180° um O</option>
                  <option value="dilate">Streckung Faktor k</option>
                </select>

                {st.op === 'translate' && (
                  <>
                    <input
                      type="number"
                      value={st.dx ?? 4}
                      onChange={(e) =>
                        onChange({
                          ...params,
                          steps: steps.map((s) => (s.id === st.id ? { ...s, dx: Number(e.target.value) } : s)),
                        })
                      }
                      className="w-12 min-h-[32px] px-1 rounded border text-xs text-center"
                      title="dx"
                    />
                    <input
                      type="number"
                      value={st.dy ?? -2}
                      onChange={(e) =>
                        onChange({
                          ...params,
                          steps: steps.map((s) => (s.id === st.id ? { ...s, dy: Number(e.target.value) } : s)),
                        })
                      }
                      className="w-12 min-h-[32px] px-1 rounded border text-xs text-center"
                      title="dy"
                    />
                  </>
                )}
                {(st.op === 'reflect-xa' || st.op === 'reflect-ya') && (
                  <input
                    type="number"
                    value={st.a ?? 1}
                    onChange={(e) =>
                      onChange({
                        ...params,
                        steps: steps.map((s) => (s.id === st.id ? { ...s, a: Number(e.target.value) } : s)),
                      })
                    }
                    className="w-12 min-h-[32px] px-1 rounded border text-xs text-center"
                    title="a"
                  />
                )}
                {st.op === 'dilate' && (
                  <input
                    type="number"
                    step={0.5}
                    value={st.k ?? 0.5}
                    onChange={(e) =>
                      onChange({
                        ...params,
                        steps: steps.map((s) => (s.id === st.id ? { ...s, k: Number(e.target.value) } : s)),
                      })
                    }
                    className="w-14 min-h-[32px] px-1 rounded border text-xs text-center"
                    title="k"
                  />
                )}

                <KitButton
                  size="sm"
                  variant="ghost"
                  aria-label="Ein-/Ausblenden"
                  onClick={() =>
                    onChange({
                      ...params,
                      steps: steps.map((s) => (s.id === st.id ? { ...s, hidden: !s.hidden } : s)),
                    })
                  }
                >
                  {st.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </KitButton>
                <KitButton
                  size="sm"
                  variant="ghost"
                  disabled={steps.length <= 1}
                  aria-label="Schritt entfernen"
                  onClick={() =>
                    onChange({
                      ...params,
                      steps: steps.filter((s) => s.id !== st.id),
                    })
                  }
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-600" />
                </KitButton>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
