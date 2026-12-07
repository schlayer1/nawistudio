import React, { useMemo } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { FigureColorMode, FigureColorPalette, LabelSize } from '../../../types/figure';
import { SvgDinCircuitSymbol } from '../../../utils/svgPrimitives';
import { KitButton } from '../../../components/ui/Primitives';

export type CircuitCompType =
  | 'resistor'
  | 'bulb'
  | 'switch-open'
  | 'ammeter'
  | 'voltmeter'
  | 'motor'
  | 'diode'
  | 'fuse';

export interface CircuitElement {
  id: string;
  kind: CircuitCompType;
  label: string;
}

export interface CircuitState {
  topology: 'series' | 'parallel' | 'mixed';
  voltage: number;
  sourceKind: 'battery' | 'cell';
  elements: CircuitElement[]; // 1..4 Bauteile in Haupt-/Zweigleitungen
  showSwitch: boolean;
  showAmmeter: boolean;
  title: string;
}

export function createClassicCircuit(key: string): CircuitState {
  if (key === 'parallel') {
    return {
      topology: 'parallel',
      voltage: 6,
      sourceKind: 'battery',
      elements: [
        { id: 'c1', kind: 'bulb', label: 'L₁' },
        { id: 'c2', kind: 'bulb', label: 'L₂' },
      ],
      showSwitch: true,
      showAmmeter: true,
      title: 'Parallelschaltung zweier Glühlampen',
    };
  }
  if (key === 'mixed') {
    return {
      topology: 'mixed',
      voltage: 12,
      sourceKind: 'battery',
      elements: [
        { id: 'c1', kind: 'resistor', label: 'R₁ = 4 Ω' },
        { id: 'c2', kind: 'resistor', label: 'R₂ = 6 Ω' },
        { id: 'c3', kind: 'resistor', label: 'R₃ = 6 Ω' },
      ],
      showSwitch: false,
      showAmmeter: true,
      title: 'Gemischte Schaltung (Gruppenschaltung)',
    };
  }
  return {
    topology: 'series',
    voltage: 12,
    sourceKind: 'battery',
    elements: [
      { id: 'c1', kind: 'resistor', label: 'R₁ = 2 Ω' },
      { id: 'c2', kind: 'resistor', label: 'R₂ = 4 Ω' },
      { id: 'c3', kind: 'resistor', label: 'R₃ = 6 Ω' },
    ],
    showSwitch: true,
    showAmmeter: false,
    title: '',
  };
}

export function getCircuitState(params: Record<string, any>): CircuitState {
  if (params?.circuit && Array.isArray(params.circuit.elements)) {
    return params.circuit as CircuitState;
  }
  return createClassicCircuit('series');
}

export function renderCircuitSvg(
  state: CircuitState,
  palette: FigureColorPalette,
  labelSize: LabelSize,
  blankMode: boolean
) {
  const c = palette.ink;
  const elems = state.elements.slice(0, 4);
  const topY = state.title ? 95 : 85;
  const botY = 335;
  const font = labelSize === 'large' ? 12.5 : labelSize === 'small' ? 9.5 : 11;
  const lbl = (txt: string) => (blankMode ? '___' : txt);

  return (
    <g>
      {state.title && (
        <text x={320} y={32} textAnchor="middle" fontSize={14} fontWeight={700} fill={c}>
          {state.title}
        </text>
      )}

      {state.topology === 'series' && (
        <g>
          <rect x={115} y={topY} width={410} height={botY - topY} fill="none" stroke={c} strokeWidth={2.2} />
          {elems.map((el, idx) => {
            const x = 115 + ((idx + 1) / (elems.length + 1)) * 410;
            return (
              <SvgDinCircuitSymbol
                key={el.id}
                kind={el.kind}
                x={x}
                y={topY}
                color={idx % 2 === 0 ? palette.primary : palette.teal}
                label={lbl(el.label)}
              />
            );
          })}
        </g>
      )}

      {state.topology === 'parallel' && (
        <g>
          <path d={`M 120 ${botY} L 120 ${topY} L 520 ${topY} L 520 ${botY} Z`} fill="none" stroke={c} strokeWidth={2.2} />
          {elems.slice(1).map((_, idx) => {
            const branchY = topY + (idx + 1) * 78;
            return (
              <g key={idx}>
                <line x1={190} y1={topY} x2={190} y2={branchY} stroke={c} strokeWidth={2.2} />
                <line x1={450} y1={topY} x2={450} y2={branchY} stroke={c} strokeWidth={2.2} />
                <line x1={190} y1={branchY} x2={450} y2={branchY} stroke={c} strokeWidth={2.2} />
                <circle cx={190} cy={topY} r={4} fill={c} />
                <circle cx={450} cy={topY} r={4} fill={c} />
              </g>
            );
          })}
          {elems.map((el, idx) => (
            <SvgDinCircuitSymbol
              key={el.id}
              kind={el.kind}
              x={320}
              y={topY + idx * 78}
              color={idx % 2 === 0 ? palette.primary : palette.teal}
              label={lbl(el.label)}
            />
          ))}
        </g>
      )}

      {state.topology === 'mixed' && (
        <g>
          <rect x={115} y={topY} width={410} height={botY - topY} fill="none" stroke={c} strokeWidth={2.2} />
          {/* Paralleler Teilzweig rechts oben */}
          <line x1={325} y1={topY} x2={325} y2={topY + 86} stroke={c} strokeWidth={2.2} />
          <line x1={485} y1={topY} x2={485} y2={topY + 86} stroke={c} strokeWidth={2.2} />
          <line x1={325} y1={topY + 86} x2={485} y2={topY + 86} stroke={c} strokeWidth={2.2} />
          <circle cx={325} cy={topY} r={4} fill={c} />
          <circle cx={485} cy={topY} r={4} fill={c} />
          {elems[0] && (
            <SvgDinCircuitSymbol kind={elems[0].kind} x={215} y={topY} color={palette.primary} label={lbl(elems[0].label)} />
          )}
          {elems[1] && (
            <SvgDinCircuitSymbol kind={elems[1].kind} x={405} y={topY} color={palette.teal} label={lbl(elems[1].label)} />
          )}
          {elems[2] && (
            <SvgDinCircuitSymbol kind={elems[2].kind} x={405} y={topY + 86} color={palette.amber} label={lbl(elems[2].label)} />
          )}
        </g>
      )}

      {/* Spannungsquelle unten */}
      <SvgDinCircuitSymbol
        kind="battery"
        x={state.sourceKind === 'battery' ? 305 : 320}
        y={botY}
        color={c}
        label={lbl(`${state.voltage} V`)}
      />
      {state.sourceKind === 'battery' && (
        <SvgDinCircuitSymbol kind="battery" x={335} y={botY} color={c} />
      )}

      {state.showSwitch && (
        <SvgDinCircuitSymbol kind="switch-open" x={185} y={botY} color={palette.amber} label={lbl('S')} />
      )}
      {state.showAmmeter && (
        <SvgDinCircuitSymbol kind="ammeter" x={115} y={(topY + botY) / 2} angleDeg={90} color={palette.primary} />
      )}

      <text x={320} y={392} textAnchor="middle" fontSize={font - 1} fill={palette.muted} fontWeight={600}>
        Schaltzeichen nach DIN EN 60617
      </text>
    </g>
  );
}

export const CircuitBuilderEditor: React.FC<{
  params: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  colorMode: FigureColorMode;
  blankMode: boolean;
  labelSize: LabelSize;
  svgRef: React.RefObject<SVGSVGElement | null>;
}> = ({ params, onChange, colorMode, blankMode, labelSize, svgRef }) => {
  const state = useMemo(() => getCircuitState(params), [params]);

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

  const commit = (next: CircuitState) => onChange({ ...params, circuit: next });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-hbs-blue/15 bg-white p-2 sm:p-4 shadow-inner">
        <svg ref={svgRef} viewBox="0 0 640 420" className="w-full h-auto max-h-[460px] select-none">
          <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
          {renderCircuitSvg(state, palette, labelSize, blankMode)}
        </svg>
      </div>

      <div className="hbs-subcard p-3.5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <span className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Schaltungsart</span>
            <div className="flex gap-1">
              {(
                [
                  { id: 'series', lbl: 'Reihe' },
                  { id: 'parallel', lbl: 'Parallel' },
                  { id: 'mixed', lbl: 'Gemischt' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => commit({ ...state, topology: t.id })}
                  className={`flex-1 min-h-[36px] rounded-xl text-xs font-semibold border cursor-pointer ${
                    state.topology === t.id
                      ? 'bg-hbs-blue text-white border-hbs-blue'
                      : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                  }`}
                >
                  {t.lbl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Spannung U (V)</label>
            <div className="flex gap-1.5">
              <input
                type="number"
                value={state.voltage}
                onChange={(e) => commit({ ...state, voltage: Number(e.target.value) })}
                className="w-20 min-h-[36px] px-2 rounded-xl bg-white border border-hbs-blue/20 text-xs font-mono-geist"
              />
              <select
                value={state.sourceKind}
                onChange={(e) => commit({ ...state, sourceKind: e.target.value as 'battery' | 'cell' })}
                className="flex-1 min-h-[36px] px-2 rounded-xl bg-white border border-hbs-blue/20 text-xs"
              >
                <option value="battery">Batterie</option>
                <option value="cell">Einzelzelle</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3 pb-1">
            <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={state.showSwitch}
                onChange={(e) => commit({ ...state, showSwitch: e.target.checked })}
                className="w-4 h-4 accent-[#0B7BA7]"
              />
              <span>Schalter</span>
            </label>
            <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={state.showAmmeter}
                onChange={(e) => commit({ ...state, showAmmeter: e.target.checked })}
                className="w-4 h-4 accent-[#0B7BA7]"
              />
              <span>Amperemeter</span>
            </label>
          </div>
        </div>

        {/* Bauteile-Liste */}
        <div className="space-y-2 pt-2 border-t border-hbs-blue/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-hbs-slate-dark">Bauteile (DIN EN 60617)</span>
            <KitButton
              size="sm"
              variant="secondary"
              disabled={state.elements.length >= 4}
              onClick={() =>
                commit({
                  ...state,
                  elements: [
                    ...state.elements,
                    { id: `c-${Date.now()}`, kind: 'resistor', label: `R${state.elements.length + 1}` },
                  ],
                })
              }
            >
              <Plus className="w-3.5 h-3.5" /> Bauteil
            </KitButton>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {state.elements.map((el) => (
              <div key={el.id} className="bg-white rounded-xl border border-hbs-blue/15 p-1.5 flex items-center gap-1.5">
                <select
                  value={el.kind}
                  onChange={(e) =>
                    commit({
                      ...state,
                      elements: state.elements.map((x) =>
                        x.id === el.id ? { ...x, kind: e.target.value as CircuitCompType } : x
                      ),
                    })
                  }
                  className="min-h-[32px] px-2 rounded-lg border border-hbs-blue/20 text-xs font-semibold"
                >
                  <option value="resistor">Widerstand</option>
                  <option value="bulb">Glühlampe</option>
                  <option value="switch-open">Schalter</option>
                  <option value="ammeter">Amperemeter</option>
                  <option value="voltmeter">Voltmeter</option>
                  <option value="motor">Motor (M)</option>
                  <option value="diode">Diode / LED</option>
                  <option value="fuse">Sicherung</option>
                </select>
                <input
                  type="text"
                  value={el.label}
                  onChange={(e) =>
                    commit({
                      ...state,
                      elements: state.elements.map((x) => (x.id === el.id ? { ...x, label: e.target.value } : x)),
                    })
                  }
                  className="flex-1 min-w-[70px] min-h-[32px] px-2 rounded-lg border border-hbs-blue/20 text-xs"
                />
                <KitButton
                  size="sm"
                  variant="ghost"
                  disabled={state.elements.length <= 1}
                  aria-label="Bauteil entfernen"
                  onClick={() =>
                    commit({ ...state, elements: state.elements.filter((x) => x.id !== el.id) })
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
