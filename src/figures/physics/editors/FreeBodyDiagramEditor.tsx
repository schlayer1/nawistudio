import React, { useMemo } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { FigureColorMode, FigureColorPalette, LabelSize } from '../../../types/figure';
import { formatGermanNumber } from '../../../utils/mathParser';
import { SvgArrow } from '../../../utils/svgPrimitives';
import { KitButton } from '../../../components/ui/Primitives';

export interface ForceVector {
  id: string;
  label: string;
  magnitude: number; // N
  angleDeg: number; // 0 = rechts, 90 = oben, 180 = links, 270 = unten
  color: string;
}

export interface FreeBodyState {
  body: 'block' | 'dot' | 'circle';
  showResultant: boolean;
  showValues: boolean;
  forces: ForceVector[];
}

export function createClassicFreeBody(key: string): FreeBodyState {
  if (key === 'accelerated') {
    return {
      body: 'block',
      showResultant: true,
      showValues: true,
      forces: [
        { id: 'f1', label: 'F_N', magnitude: 50, angleDeg: 90, color: '#0B7BA7' },
        { id: 'f2', label: 'F_G', magnitude: 50, angleDeg: 270, color: '#F39200' },
        { id: 'f3', label: 'F_Z', magnitude: 65, angleDeg: 0, color: '#00A896' },
        { id: 'f4', label: 'F_R', magnitude: 20, angleDeg: 180, color: '#DC2626' },
      ],
    };
  }
  if (key === 'angled') {
    return {
      body: 'block',
      showResultant: true,
      showValues: true,
      forces: [
        { id: 'f1', label: 'F_N', magnitude: 40, angleDeg: 90, color: '#0B7BA7' },
        { id: 'f2', label: 'F_G', magnitude: 60, angleDeg: 270, color: '#F39200' },
        { id: 'f3', label: 'F_Zug', magnitude: 55, angleDeg: 30, color: '#00A896' },
        { id: 'f4', label: 'F_R', magnitude: 18, angleDeg: 180, color: '#DC2626' },
      ],
    };
  }
  return {
    body: 'block',
    showResultant: false,
    showValues: true,
    forces: [
      { id: 'f1', label: 'F_N', magnitude: 40, angleDeg: 90, color: '#0B7BA7' },
      { id: 'f2', label: 'F_G', magnitude: 40, angleDeg: 270, color: '#F39200' },
      { id: 'f3', label: 'F_Z', magnitude: 30, angleDeg: 0, color: '#00A896' },
      { id: 'f4', label: 'F_R', magnitude: 15, angleDeg: 180, color: '#DC2626' },
    ],
  };
}

export function getFreeBodyState(params: Record<string, any>): FreeBodyState {
  if (params?.fbd && Array.isArray(params.fbd.forces)) {
    return params.fbd as FreeBodyState;
  }
  return createClassicFreeBody('default');
}

export function renderFreeBodySvg(
  state: FreeBodyState,
  palette: FigureColorPalette,
  labelSize: LabelSize,
  blankMode: boolean,
  bw = false
) {
  const cx = 320;
  const cy = 210;
  const sc = 1.65;
  const font = labelSize === 'large' ? 13 : labelSize === 'small' ? 10 : 11.5;

  let sumX = 0;
  let sumY = 0;
  state.forces.forEach((f) => {
    const rad = (f.angleDeg * Math.PI) / 180;
    sumX += f.magnitude * Math.cos(rad);
    sumY += f.magnitude * Math.sin(rad);
  });
  const fRes = Math.hypot(sumX, sumY);

  return (
    <g>
      {state.body === 'block' ? (
        <rect x={cx - 34} y={cy - 24} width={68} height={48} rx={7} fill={palette.fillSoft} stroke={palette.ink} strokeWidth={2.4} />
      ) : state.body === 'circle' ? (
        <circle cx={cx} cy={cy} r={24} fill={palette.fillSoft} stroke={palette.ink} strokeWidth={2.4} />
      ) : (
        <circle cx={cx} cy={cy} r={8} fill={palette.ink} />
      )}

      {state.forces.map((f) => {
        const rad = (f.angleDeg * Math.PI) / 180;
        const dx = Math.cos(rad);
        const dy = -Math.sin(rad);
        const startOff = state.body === 'dot' ? 6 : 26;
        const len = Math.min(135, Math.max(18, f.magnitude * sc));
        const x1 = cx + dx * startOff;
        const y1 = cy + dy * startOff;
        const x2 = x1 + dx * len;
        const y2 = y1 + dy * len;
        const col = bw ? palette.ink : f.color;
        const tx = x2 + dx * 18;
        const ty = y2 + dy * 14 + (Math.abs(dy) < 0.3 ? -6 : 4);
        const txt = blankMode
          ? '___'
          : state.showValues
          ? `${f.label} = ${formatGermanNumber(f.magnitude, 0)} N`
          : f.label;

        return (
          <g key={f.id}>
            <SvgArrow x1={x1} y1={y1} x2={x2} y2={y2} color={col} strokeWidth={3} />
            <text x={tx} y={ty} textAnchor="middle" fontSize={font} fontWeight={700} fill={col}>
              {txt}
            </text>
          </g>
        );
      })}

      {state.showResultant && fRes > 1 && (
        <g>
          <SvgArrow
            x1={cx}
            y1={cy}
            x2={cx + Math.max(-130, Math.min(130, sumX * sc))}
            y2={cy - Math.max(-110, Math.min(110, sumY * sc))}
            color={palette.ink}
            strokeWidth={2.5}
          />
          <text x={320} y={392} textAnchor="middle" fontSize={12} fontWeight={700} fill={palette.ink}>
            {blankMode ? 'F_res = ___ N' : `Resultierende Kraft: F_res = ${formatGermanNumber(fRes, 1)} N`}
          </text>
        </g>
      )}
    </g>
  );
}

export const FreeBodyDiagramEditor: React.FC<{
  params: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  colorMode: FigureColorMode;
  blankMode: boolean;
  labelSize: LabelSize;
  svgRef: React.RefObject<SVGSVGElement | null>;
}> = ({ params, onChange, colorMode, blankMode, labelSize, svgRef }) => {
  const state = useMemo(() => getFreeBodyState(params), [params]);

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

  const commit = (next: FreeBodyState) => onChange({ ...params, fbd: next });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-hbs-blue/15 bg-white p-2 sm:p-4 shadow-inner">
        <svg ref={svgRef} viewBox="0 0 640 420" className="w-full h-auto max-h-[460px] select-none">
          <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
          {renderFreeBodySvg(state, palette, labelSize, blankMode, colorMode === 'bw')}
        </svg>
      </div>

      <div className="hbs-subcard p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'block', lbl: 'Klotz' },
                { id: 'circle', lbl: 'Kugel' },
                { id: 'dot', lbl: 'Massenpunkt' },
              ] as const
            ).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => commit({ ...state, body: b.id })}
                className={`min-h-[34px] px-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  state.body === b.id
                    ? 'bg-hbs-blue text-white border-hbs-blue'
                    : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                }`}
              >
                {b.lbl}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={state.showValues}
                onChange={(e) => commit({ ...state, showValues: e.target.checked })}
                className="w-4 h-4 accent-[#0B7BA7]"
              />
              <span>Beträge (N)</span>
            </label>
            <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={state.showResultant}
                onChange={(e) => commit({ ...state, showResultant: e.target.checked })}
                className="w-4 h-4 accent-[#0B7BA7]"
              />
              <span>Resultierende F_res</span>
            </label>
            <KitButton
              size="sm"
              variant="secondary"
              disabled={state.forces.length >= 8}
              onClick={() =>
                commit({
                  ...state,
                  forces: [
                    ...state.forces,
                    { id: `f-${Date.now()}`, label: 'F_neu', magnitude: 35, angleDeg: 45, color: '#0B7BA7' },
                  ],
                })
              }
            >
              <Plus className="w-3.5 h-3.5" /> Kraft
            </KitButton>
          </div>
        </div>

        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
          {state.forces.map((f) => (
            <div key={f.id} className="bg-white rounded-xl border border-hbs-blue/15 p-2 flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={f.label}
                onChange={(e) =>
                  commit({
                    ...state,
                    forces: state.forces.map((x) => (x.id === f.id ? { ...x, label: e.target.value } : x)),
                  })
                }
                className="w-20 min-h-[34px] px-2 rounded-lg border border-hbs-blue/20 text-xs font-bold"
              />
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={5}
                  max={120}
                  step={5}
                  value={f.magnitude}
                  onChange={(e) =>
                    commit({
                      ...state,
                      forces: state.forces.map((x) =>
                        x.id === f.id ? { ...x, magnitude: Number(e.target.value) } : x
                      ),
                    })
                  }
                  className="w-16 min-h-[34px] px-2 rounded-lg border border-hbs-blue/20 text-xs text-center font-mono-geist"
                />
                <span className="text-xs text-hbs-slate-muted">N</span>
              </div>
              <div className="flex items-center gap-1 flex-1 min-w-[140px]">
                <span className="text-[11px] text-hbs-slate-muted">Winkel:</span>
                <input
                  type="range"
                  min={0}
                  max={355}
                  step={5}
                  value={f.angleDeg}
                  onChange={(e) =>
                    commit({
                      ...state,
                      forces: state.forces.map((x) =>
                        x.id === f.id ? { ...x, angleDeg: Number(e.target.value) } : x
                      ),
                    })
                  }
                  className="flex-1 accent-[#0B7BA7]"
                />
                <span className="w-10 text-right text-xs font-mono-geist font-semibold">{f.angleDeg}°</span>
              </div>
              <KitButton
                size="sm"
                variant="ghost"
                disabled={state.forces.length <= 1}
                aria-label="Kraft entfernen"
                onClick={() =>
                  commit({ ...state, forces: state.forces.filter((x) => x.id !== f.id) })
                }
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
