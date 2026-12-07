import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { FigureColorMode, FigureColorPalette, LabelSize } from '../../../types/figure';
import { KitButton } from '../../../components/ui/Primitives';

export interface GelLane {
  id: string;
  kind: 'ladder' | 'sample';
  label: string;
  ladderType?: '100bp' | '1kb' | 'lambda';
  bandsText?: string; // z. B. "5200, 3100 x2, 1.5 kb"
}

export interface GelState {
  agarosePct: '0.8' | '1' | '1.5' | '2';
  look: 'printable' | 'blue' | 'glow';
  showRuler: boolean;
  showLadderSizes: boolean;
  showElectrodes: boolean;
  title: string;
  lanes: GelLane[];
}

const LADDER_PRESETS: Record<'100bp' | '1kb' | 'lambda', { bp: number; bold?: boolean }[]> = {
  '100bp': [
    { bp: 1500 },
    { bp: 1000, bold: true },
    { bp: 750 },
    { bp: 500, bold: true },
    { bp: 300 },
    { bp: 200 },
    { bp: 100 },
  ],
  '1kb': [
    { bp: 10000 },
    { bp: 8000 },
    { bp: 6000 },
    { bp: 5000 },
    { bp: 4000 },
    { bp: 3000, bold: true },
    { bp: 2000 },
    { bp: 1500 },
    { bp: 1000, bold: true },
    { bp: 500 },
  ],
  lambda: [
    { bp: 23130 },
    { bp: 9416 },
    { bp: 6557 },
    { bp: 4361 },
    { bp: 2322 },
    { bp: 2027 },
    { bp: 564 },
  ],
};

export function createClassicGel(key: string): GelState {
  if (key === 'paternity') {
    return {
      agarosePct: '1',
      look: 'printable',
      showRuler: false,
      showLadderSizes: true,
      showElectrodes: true,
      title: 'Vaterschaftstest (DNA-Fingerabdruck)',
      lanes: [
        { id: 'l1', kind: 'ladder', label: 'Leiter', ladderType: '1kb' },
        { id: 'l2', kind: 'sample', label: 'Mutter', bandsText: '4500, 2100, 900' },
        { id: 'l3', kind: 'sample', label: 'Kind', bandsText: '4500, 3200, 1400' },
        { id: 'l4', kind: 'sample', label: 'Mann A', bandsText: '5200, 2800, 800' },
        { id: 'l5', kind: 'sample', label: 'Mann B', bandsText: '3200, 1400, 700' },
      ],
    };
  }
  if (key === 'restriction') {
    return {
      agarosePct: '1.5',
      look: 'blue',
      showRuler: true,
      showLadderSizes: true,
      showElectrodes: true,
      title: 'Restriktionsverdau eines Plasmids (4,5 kb)',
      lanes: [
        { id: 'r1', kind: 'ladder', label: '1 kb-Leiter', ladderType: '1kb' },
        { id: 'r2', kind: 'sample', label: 'Unverdaut', bandsText: '4500 x2' },
        { id: 'r3', kind: 'sample', label: 'EcoRI', bandsText: '3000, 1500' },
        { id: 'r4', kind: 'sample', label: 'BamHI + EcoRI', bandsText: '2000, 1500, 1000' },
      ],
    };
  }
  // Tatort-Analyse Standard
  return {
    agarosePct: '1',
    look: 'printable',
    showRuler: false,
    showLadderSizes: true,
    showElectrodes: true,
    title: '',
    lanes: [
      { id: 'g1', kind: 'ladder', label: 'Leiter', ladderType: '1kb' },
      { id: 'g2', kind: 'sample', label: 'Tatort', bandsText: '5200, 3100 x2, 1800, 900' },
      { id: 'g3', kind: 'sample', label: 'Verdächtig 1', bandsText: '6000, 3100, 1500, 700' },
      { id: 'g4', kind: 'sample', label: 'Verdächtig 2', bandsText: '5200, 3100 x2, 1800, 900' },
      { id: 'g5', kind: 'sample', label: 'Verdächtig 3', bandsText: '4200, 2400, 1800, 1100 x0.5' },
    ],
  };
}

export function getGelState(params: Record<string, any>): GelState {
  if (params?.gel && Array.isArray(params.gel.lanes)) {
    return params.gel as GelState;
  }
  return createClassicGel('crime');
}

function parseBands(text: string): { bp: number; mult: number }[] {
  return text
    .split(/[,;\n]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const multMatch = part.match(/x\s*([\d.,]+)/i);
      const mult = multMatch ? parseFloat(multMatch[1].replace(',', '.')) || 1 : 1;
      const isKb = /kb/i.test(part);
      const numMatch = part.match(/[\d.,]+/);
      const val = numMatch ? parseFloat(numMatch[0].replace(',', '.')) : 0;
      const bp = isKb ? val * 1000 : val;
      return { bp, mult };
    })
    .filter((b) => Number.isFinite(b.bp) && b.bp > 0);
}

export function renderGelSvg(
  state: GelState,
  palette: FigureColorPalette,
  labelSize: LabelSize,
  blankMode: boolean
) {
  const gelX = state.showLadderSizes ? 105 : 70;
  const gelY = state.title ? 66 : 48;
  const gelW = state.showRuler ? 450 : 495;
  const gelH = 335;

  const isGlow = state.look === 'glow';
  const isBlue = state.look === 'blue';
  const gelBg = isGlow ? '#0B1220' : isBlue ? '#DCEAF7' : '#F8FAFC';
  const bandColor = isGlow ? '#4ADE80' : isBlue ? '#1D4ED8' : palette.ink;
  const wellFill = isGlow ? '#1E293B' : '#CBD5E1';

  const pctFactor = Number(state.agarosePct);
  const bpToY = (bp: number) => {
    const log = Math.log10(Math.max(60, bp));
    const minLog = pctFactor >= 1.5 ? 1.8 : 2.2;
    const maxLog = pctFactor >= 1.5 ? 3.8 : 4.4;
    const frac = Math.max(0, Math.min(1, (maxLog - log) / (maxLog - minLog)));
    return gelY + 46 + frac * (gelH - 68);
  };

  const n = Math.max(1, state.lanes.length);
  const laneStep = gelW / (n + 0.5);
  const lblFont = labelSize === 'large' ? 12 : labelSize === 'small' ? 9.5 : 10.5;

  return (
    <g>
      {state.title && (
        <text x={320} y={24} textAnchor="middle" fontSize={14} fontWeight={700} fill={palette.ink}>
          {state.title}
        </text>
      )}

      {/* Gel-Kammer */}
      <rect x={gelX} y={gelY} width={gelW} height={gelH} rx={12} fill={gelBg} stroke={palette.ink} strokeWidth={2.2} />

      {/* Elektroden */}
      {state.showElectrodes && (
        <>
          <text x={gelX - 18} y={gelY + 28} fontSize={13} fontWeight={800} fill={palette.ink}>
            (−)
          </text>
          <text x={gelX - 18} y={gelY + gelH - 10} fontSize={13} fontWeight={800} fill={palette.ink}>
            (+)
          </text>
        </>
      )}

      {/* Spuren */}
      {state.lanes.map((lane, idx) => {
        const cx = gelX + (idx + 0.75) * laneStep;
        const wellW = Math.min(52, laneStep * 0.68);
        const bands =
          lane.kind === 'ladder'
            ? LADDER_PRESETS[lane.ladderType || '1kb'].map((b) => ({
                bp: b.bp,
                mult: b.bold ? 2 : 1,
              }))
            : parseBands(lane.bandsText || '');

        return (
          <g key={lane.id}>
            <text x={cx} y={gelY - 8} textAnchor="middle" fontSize={lblFont} fontWeight={700} fill={palette.ink}>
              {blankMode ? `Spur ${idx + 1}` : lane.label}
            </text>
            <rect
              x={cx - wellW / 2}
              y={gelY + 14}
              width={wellW}
              height={12}
              rx={2}
              fill={wellFill}
              stroke={isGlow ? '#64748B' : palette.ink}
              strokeWidth={1.4}
            />

            {bands.map((b, bi) => {
              const y = bpToY(b.bp);
              const h = b.mult >= 1.5 ? 6.5 : b.mult <= 0.6 ? 3 : 4.5;
              const op = b.mult <= 0.6 ? 0.5 : 1;
              return (
                <g key={bi}>
                  <rect
                    x={cx - wellW * 0.45}
                    y={y}
                    width={wellW * 0.9}
                    height={h}
                    rx={2}
                    fill={lane.kind === 'ladder' && !isGlow ? palette.ink : bandColor}
                    opacity={op}
                  />
                  {lane.kind === 'ladder' && idx === 0 && state.showLadderSizes && !blankMode && (
                    <text
                      x={gelX - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize={9}
                      fontWeight={b.mult >= 1.5 ? 700 : 500}
                      fill={palette.muted}
                    >
                      {b.bp >= 1000 ? `${(b.bp / 1000).toLocaleString('de-DE')} kb` : `${b.bp} bp`}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* Lineal rechts */}
      {state.showRuler && (
        <g transform={`translate(${gelX + gelW + 10}, ${gelY + 20})`}>
          <rect x={0} y={0} width={34} height={gelH - 34} rx={4} fill="#FFFFFF" stroke={palette.ink} strokeWidth={1.5} />
          {Array.from({ length: 11 }).map((_, cm) => {
            const ry = cm * ((gelH - 50) / 10) + 10;
            return (
              <g key={cm}>
                <line x1={0} y1={ry} x2={12} y2={ry} stroke={palette.ink} strokeWidth={1.3} />
                <text x={16} y={ry + 3.5} fontSize={8.5} fontWeight={600} fill={palette.ink}>
                  {cm}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}

interface GelEditorProps {
  params: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  colorMode: FigureColorMode;
  blankMode: boolean;
  labelSize: LabelSize;
  svgRef: React.RefObject<SVGSVGElement | null>;
}

export const GelElectrophoresisEditor: React.FC<GelEditorProps> = ({
  params,
  onChange,
  colorMode,
  blankMode,
  labelSize,
  svgRef,
}) => {
  const state = useMemo(() => getGelState(params), [params]);

  const palette: FigureColorPalette =
    colorMode === 'bw'
      ? {
          ink: '#000000',
          muted: '#333333',
          primary: '#111111',
          teal: '#333333',
          amber: '#555555',
          danger: '#000000',
          bg: '#FFFFFF',
          grid: '#CBD5E1',
          fillSoft: '#E2E8F0',
          fillAccent: '#F1F5F9',
        }
      : {
          ink: '#091D2E',
          muted: '#4A5568',
          primary: '#0B7BA7',
          teal: '#00A896',
          amber: '#F39200',
          danger: '#DC2626',
          bg: '#FFFFFF',
          grid: '#DCE8F0',
          fillSoft: '#E6F4F8',
          fillAccent: '#E6FAF7',
        };

  const commit = (next: GelState) => onChange({ ...params, gel: next });

  const moveLane = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= state.lanes.length) return;
    const copy = [...state.lanes];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    commit({ ...state, lanes: copy });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-hbs-blue/15 bg-white p-2 sm:p-4 shadow-inner">
        <svg
          ref={svgRef}
          viewBox="0 0 640 420"
          className="w-full h-auto max-h-[500px] select-none"
          role="img"
          aria-label="Agarose-Gelelektrophorese"
        >
          <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
          {renderGelSvg(state, palette, labelSize, blankMode)}
        </svg>
      </div>

      {/* Gel- & Beispiel-Einstellungen */}
      <div className="hbs-subcard p-3.5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Klassische Versuche</label>
            <select
              aria-label="Gel-Vorlage"
              defaultValue="crime"
              onChange={(e) => commit(createClassicGel(e.target.value))}
              className="w-full min-h-[38px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs font-semibold"
            >
              <option value="crime">Tatort-Analyse</option>
              <option value="paternity">Vaterschaftstest</option>
              <option value="restriction">Restriktionsverdau</option>
            </select>
          </div>

          <div>
            <span className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Agarose-Konzentration</span>
            <div className="flex gap-1">
              {(['0.8', '1', '1.5', '2'] as const).map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => commit({ ...state, agarosePct: pct })}
                  className={`flex-1 min-h-[38px] rounded-xl text-xs font-bold border cursor-pointer ${
                    state.agarosePct === pct
                      ? 'bg-hbs-blue text-white border-hbs-blue'
                      : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                  }`}
                >
                  {pct.replace('.', ',')} %
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Darstellung</span>
            <div className="flex gap-1">
              {(
                [
                  { id: 'printable', lbl: 'Druck S/W' },
                  { id: 'blue', lbl: 'Blau' },
                  { id: 'glow', lbl: 'UV-Leuchten' },
                ] as const
              ).map((lk) => (
                <button
                  key={lk.id}
                  type="button"
                  onClick={() => commit({ ...state, look: lk.id })}
                  className={`flex-1 min-h-[38px] rounded-xl text-xs font-semibold border cursor-pointer ${
                    state.look === lk.id
                      ? 'bg-hbs-teal text-white border-hbs-teal'
                      : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                  }`}
                >
                  {lk.lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-hbs-blue/10">
          <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={state.showRuler}
              onChange={(e) => commit({ ...state, showRuler: e.target.checked })}
              className="w-4 h-4 accent-[#0B7BA7]"
            />
            <span>Lineal zum Abmessen</span>
          </label>
          <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={state.showLadderSizes}
              onChange={(e) => commit({ ...state, showLadderSizes: e.target.checked })}
              className="w-4 h-4 accent-[#0B7BA7]"
            />
            <span>Leiter-Größen zeigen</span>
          </label>
          <input
            type="text"
            value={state.title}
            onChange={(e) => commit({ ...state, title: e.target.value })}
            placeholder="Titel (optional)"
            className="flex-1 min-w-[180px] min-h-[36px] px-3 rounded-xl bg-white border border-hbs-blue/20 text-xs"
          />
        </div>
      </div>

      {/* Spuren-Liste */}
      <div className="hbs-subcard p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-hbs-slate-dark">
            Spuren ({state.lanes.length}) · Hinweis: Mit „x2“ stärkere oder „x0.5“ schwächere Bande
          </span>
          <div className="flex gap-1.5">
            <KitButton
              size="sm"
              variant="secondary"
              onClick={() =>
                commit({
                  ...state,
                  lanes: [
                    ...state.lanes,
                    {
                      id: `s-${Date.now().toString(36).slice(-4)}`,
                      kind: 'sample',
                      label: `Probe ${state.lanes.length}`,
                      bandsText: '2000, 1200, 600',
                    },
                  ],
                })
              }
            >
              <Plus className="w-3.5 h-3.5" /> Probe
            </KitButton>
            <KitButton
              size="sm"
              variant="ghost"
              onClick={() =>
                commit({
                  ...state,
                  lanes: [
                    ...state.lanes,
                    {
                      id: `l-${Date.now().toString(36).slice(-4)}`,
                      kind: 'ladder',
                      label: 'Leiter',
                      ladderType: '1kb',
                    },
                  ],
                })
              }
            >
              <Plus className="w-3.5 h-3.5" /> Leiter
            </KitButton>
          </div>
        </div>

        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {state.lanes.map((lane, idx) => (
            <div key={lane.id} className="bg-white rounded-xl border border-hbs-blue/15 p-2 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-hbs-slate-muted w-6">{idx + 1}.</span>
              <input
                type="text"
                value={lane.label}
                onChange={(e) =>
                  commit({
                    ...state,
                    lanes: state.lanes.map((l) => (l.id === lane.id ? { ...l, label: e.target.value } : l)),
                  })
                }
                placeholder="Bezeichnung"
                className="w-32 min-h-[34px] px-2 rounded-lg border border-hbs-blue/20 text-xs font-semibold"
              />
              {lane.kind === 'ladder' ? (
                <select
                  value={lane.ladderType || '1kb'}
                  onChange={(e) =>
                    commit({
                      ...state,
                      lanes: state.lanes.map((l) =>
                        l.id === lane.id ? { ...l, ladderType: e.target.value as '100bp' | '1kb' | 'lambda' } : l
                      ),
                    })
                  }
                  className="flex-1 min-h-[34px] px-2 rounded-lg border border-hbs-blue/20 text-xs"
                >
                  <option value="100bp">100 bp-Leiter</option>
                  <option value="1kb">1 kb-Leiter</option>
                  <option value="lambda">λ-DNA / HindIII</option>
                </select>
              ) : (
                <input
                  type="text"
                  value={lane.bandsText || ''}
                  onChange={(e) =>
                    commit({
                      ...state,
                      lanes: state.lanes.map((l) => (l.id === lane.id ? { ...l, bandsText: e.target.value } : l)),
                    })
                  }
                  placeholder="z. B. 5200, 3100 x2, 1.5 kb"
                  className="flex-1 min-w-[160px] min-h-[34px] px-2 rounded-lg border border-hbs-blue/20 text-xs font-mono-geist"
                />
              )}
              <KitButton size="sm" variant="ghost" disabled={idx === 0} onClick={() => moveLane(idx, -1)} aria-label="Links">
                <ArrowLeft className="w-3.5 h-3.5" />
              </KitButton>
              <KitButton
                size="sm"
                variant="ghost"
                disabled={idx === state.lanes.length - 1}
                onClick={() => moveLane(idx, 1)}
                aria-label="Rechts"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </KitButton>
              <KitButton
                size="sm"
                variant="ghost"
                disabled={state.lanes.length <= 1}
                onClick={() =>
                  commit({ ...state, lanes: state.lanes.filter((l) => l.id !== lane.id) })
                }
                aria-label="Spur löschen"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
              </KitButton>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
