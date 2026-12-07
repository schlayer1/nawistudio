import React, { useMemo } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { FigureColorMode, FigureColorPalette, LabelSize } from '../../../types/figure';
import { KitButton } from '../../../components/ui/Primitives';

export interface BranchOutcome {
  id: string;
  label: string;
  prob: string;
}

export interface TreeDiagramState {
  stages: 1 | 2 | 3;
  layout: 'lr' | 'tb';
  samePerBranch: boolean;
  showPaths: boolean;
  stageOutcomes: BranchOutcome[][]; // [stageIdx][outcomeIdx]
  blanks: string[]; // keys clicked directly on the figure
}

export function createClassicTree(key: string): TreeDiagramState {
  if (key === 'urn') {
    return {
      stages: 2,
      layout: 'lr',
      samePerBranch: true,
      showPaths: true,
      blanks: [],
      stageOutcomes: [
        [
          { id: 's1-1', label: 'R', prob: '3/5' },
          { id: 's1-2', label: 'B', prob: '2/5' },
        ],
        [
          { id: 's2-1', label: 'R', prob: '3/5' },
          { id: 's2-2', label: 'B', prob: '2/5' },
        ],
      ],
    };
  }
  if (key === 'dice3') {
    return {
      stages: 3,
      layout: 'lr',
      samePerBranch: true,
      showPaths: true,
      blanks: [],
      stageOutcomes: [
        [
          { id: 's1-1', label: '6', prob: '1/6' },
          { id: 's1-2', label: '≠6', prob: '5/6' },
        ],
        [
          { id: 's2-1', label: '6', prob: '1/6' },
          { id: 's2-2', label: '≠6', prob: '5/6' },
        ],
        [
          { id: 's3-1', label: '6', prob: '1/6' },
          { id: 's3-2', label: '≠6', prob: '5/6' },
        ],
      ],
    };
  }
  return {
    stages: 2,
    layout: 'lr',
    samePerBranch: true,
    showPaths: true,
    blanks: [],
    stageOutcomes: [
      [
        { id: 's1-1', label: 'K', prob: '0,5' },
        { id: 's1-2', label: 'Z', prob: '0,5' },
      ],
      [
        { id: 's2-1', label: 'K', prob: '0,5' },
        { id: 's2-2', label: 'Z', prob: '0,5' },
      ],
    ],
  };
}

export function getTreeState(params: Record<string, any>): TreeDiagramState {
  if (params?.tree && Array.isArray(params.tree.stageOutcomes)) {
    return params.tree as TreeDiagramState;
  }
  return createClassicTree('coin');
}

function parseProb(txt: string): number {
  const s = txt.trim().replace(',', '.');
  if (s.includes('/')) {
    const [a, b] = s.split('/').map(Number);
    return b ? a / b : 0;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

export function renderTreeDiagramSvg(
  state: TreeDiagramState,
  palette: FigureColorPalette,
  labelSize: LabelSize,
  blankMode: boolean,
  onToggleBlank?: (key: string) => void
) {
  const blanksSet = new Set(state.blanks || []);
  const isBlank = (k: string) => blankMode || blanksSet.has(k);
  const stages = Math.max(1, Math.min(3, state.stages));
  const stageArr = state.stageOutcomes.slice(0, stages);

  interface Edge {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    lbl: string;
    prob: string;
    key: string;
  }
  const edges: Edge[] = [];
  const leaves: { x: number; y: number; path: string[]; probVal: number; key: string }[] = [];

  // Blätter zählen für gleichmäßige Y/X-Verteilung
  let leafTotal = 1;
  for (let s = 0; s < stages; s++) {
    leafTotal *= Math.max(1, (stageArr[s] || []).length);
  }

  let leafIndex = 0;
  const startCoord = state.layout === 'lr' ? 68 : 50;
  const endCoord = state.layout === 'lr' ? (state.showPaths ? 480 : 565) : state.showPaths ? 330 : 375;
  const span = endCoord - startCoord;
  const stepCoord = span / stages;

  const build = (
    depth: number,
    parentX: number,
    parentY: number,
    path: string[],
    probAcc: number,
    idPrefix: string
  ): { x: number; y: number } => {
    if (depth === stages) {
      const y =
        state.layout === 'lr'
          ? 44 + ((leafIndex + 0.5) / leafTotal) * 332
          : 55 + ((leafIndex + 0.5) / leafTotal) * 530;
      leafIndex++;
      const pos = state.layout === 'lr' ? { x: startCoord + depth * stepCoord, y } : { x: y, y: startCoord + depth * stepCoord };
      leaves.push({ ...pos, path, probVal: probAcc, key: `path-${idPrefix}` });
      return pos;
    }

    const outs = stageArr[depth] || [{ id: 'd1', label: 'A', prob: '1' }];
    const childCoords = outs.map((o, idx) =>
      build(
        depth + 1,
        parentX,
        parentY,
        [...path, o.label],
        probAcc * parseProb(o.prob),
        `${idPrefix}-${idx}`
      )
    );

    const avgY = childCoords.reduce((s, c) => s + c.y, 0) / childCoords.length;
    const avgX = childCoords.reduce((s, c) => s + c.x, 0) / childCoords.length;
    const curPos =
      state.layout === 'lr'
        ? { x: startCoord + depth * stepCoord, y: avgY }
        : { x: avgX, y: startCoord + depth * stepCoord };

    childCoords.forEach((cPos, idx) => {
      const o = outs[idx];
      edges.push({
        x1: curPos.x,
        y1: curPos.y,
        x2: cPos.x,
        y2: cPos.y,
        lbl: o.label,
        prob: o.prob,
        key: `${idPrefix}-${idx}`,
      });
    });

    return curPos;
  };

  const rootPos = build(0, startCoord, 210, [], 1, 'r');
  const lblFont = labelSize === 'large' ? 12 : labelSize === 'small' ? 9.5 : 10.5;
  const nodeR = leafTotal > 8 ? 11 : 13.5;

  return (
    <g>
      {edges.map((ed) => {
        const mx = (ed.x1 + ed.x2) / 2;
        const my = (ed.y1 + ed.y2) / 2;
        return (
          <g key={ed.key}>
            <line x1={ed.x1} y1={ed.y1} x2={ed.x2} y2={ed.y2} stroke={palette.ink} strokeWidth={1.8} />
            <g
              onClick={onToggleBlank ? () => onToggleBlank(`o-${ed.key}`) : undefined}
              style={{ cursor: onToggleBlank ? 'pointer' : 'default' }}
            >
              <circle cx={ed.x2} cy={ed.y2} r={nodeR} fill={palette.fillSoft} stroke={palette.primary} strokeWidth={1.8} />
              <text x={ed.x2} y={ed.y2 + 4} textAnchor="middle" fontSize={lblFont} fontWeight={700} fill={palette.ink}>
                {isBlank(`o-${ed.key}`) ? '?' : ed.lbl}
              </text>
            </g>
            <text
              x={mx - 4}
              y={my - 8}
              textAnchor="middle"
              fontSize={lblFont - 0.5}
              fontWeight={700}
              fill={palette.primary}
              onClick={onToggleBlank ? () => onToggleBlank(`p-${ed.key}`) : undefined}
              style={{ cursor: onToggleBlank ? 'pointer' : 'default' }}
            >
              {isBlank(`p-${ed.key}`) ? '___' : ed.prob}
            </text>
          </g>
        );
      })}

      <circle cx={rootPos.x} cy={rootPos.y} r={5} fill={palette.ink} />

      {state.showPaths &&
        leaves.map((lf) => (
          <text
            key={lf.key}
            x={state.layout === 'lr' ? lf.x + 20 : lf.x}
            y={state.layout === 'lr' ? lf.y + 4 : lf.y + 28}
            textAnchor={state.layout === 'lr' ? 'start' : 'middle'}
            fontSize={lblFont - 0.5}
            fontWeight={600}
            fill={palette.teal}
            onClick={onToggleBlank ? () => onToggleBlank(lf.key) : undefined}
            style={{ cursor: onToggleBlank ? 'pointer' : 'default' }}
          >
            {isBlank(lf.key)
              ? '(?, ?) = ___'
              : `(${lf.path.join(', ')}) = ${Number(lf.probVal.toFixed(4)).toLocaleString('de-DE')}`}
          </text>
        ))}
    </g>
  );
}

export const TreeDiagramEditor: React.FC<{
  params: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  colorMode: FigureColorMode;
  blankMode: boolean;
  labelSize: LabelSize;
  svgRef: React.RefObject<SVGSVGElement | null>;
}> = ({ params, onChange, colorMode, blankMode, labelSize, svgRef }) => {
  const state = useMemo(() => getTreeState(params), [params]);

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

  const commit = (next: TreeDiagramState) => onChange({ ...params, tree: next });

  const toggleBlank = (k: string) => {
    const cur = new Set(state.blanks || []);
    if (cur.has(k)) cur.delete(k);
    else cur.add(k);
    commit({ ...state, blanks: Array.from(cur) });
  };

  const setStages = (stages: 1 | 2 | 3) => {
    const outcomes = [...state.stageOutcomes];
    while (outcomes.length < stages) {
      outcomes.push(
        (outcomes[0] || []).map((o, idx) => ({ ...o, id: `s${outcomes.length + 1}-${idx + 1}` }))
      );
    }
    commit({ ...state, stages, stageOutcomes: outcomes });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-hbs-blue/15 bg-white p-2 sm:p-4 shadow-inner">
        <svg ref={svgRef} viewBox="0 0 640 420" className="w-full h-auto max-h-[480px] select-none">
          <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
          {renderTreeDiagramSvg(state, palette, labelSize, blankMode, toggleBlank)}
        </svg>
        <p className="text-[11px] text-hbs-slate-muted text-center mt-1">
          Tipp: Klicke direkt auf ein Ergebnis, eine Wahrscheinlichkeit oder ein Pfad-Ergebnis, um es als Lücke auszublenden.
        </p>
      </div>

      <div className="hbs-subcard p-3.5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Beispiele</label>
            <select
              defaultValue="coin"
              onChange={(e) => commit(createClassicTree(e.target.value))}
              className="w-full min-h-[38px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs font-semibold"
            >
              <option value="coin">Münzwurf (2×)</option>
              <option value="urn">Urne (3/5 vs. 2/5)</option>
              <option value="dice3">Würfel auf Sechs (3 Stufen)</option>
            </select>
          </div>
          <div>
            <span className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Stufen</span>
            <div className="flex gap-1">
              {([1, 2, 3] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStages(s)}
                  className={`flex-1 min-h-[38px] rounded-xl text-xs font-bold border cursor-pointer ${
                    state.stages === s
                      ? 'bg-hbs-blue text-white border-hbs-blue'
                      : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                  }`}
                >
                  {s} {s === 1 ? 'Stufe' : 'Stufen'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Ausrichtung</span>
            <div className="flex gap-1">
              {(
                [
                  { id: 'lr', lbl: 'Links → Rechts' },
                  { id: 'tb', lbl: 'Oben → Unten' },
                ] as const
              ).map((ly) => (
                <button
                  key={ly.id}
                  type="button"
                  onClick={() => commit({ ...state, layout: ly.id })}
                  className={`flex-1 min-h-[38px] rounded-xl text-[11px] font-semibold border cursor-pointer ${
                    state.layout === ly.id
                      ? 'bg-hbs-teal text-white border-hbs-teal'
                      : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                  }`}
                >
                  {ly.lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stufen einzeln editieren */}
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1 pt-2 border-t border-hbs-blue/10">
          {Array.from({ length: state.stages }).map((_, sIdx) => {
            const outs = state.stageOutcomes[sIdx] || [];
            return (
              <div key={sIdx} className="bg-white rounded-xl border border-hbs-blue/15 p-2.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-hbs-slate-dark">Stufe {sIdx + 1}</span>
                  <KitButton
                    size="sm"
                    variant="secondary"
                    disabled={outs.length >= 4}
                    onClick={() => {
                      const next = [...state.stageOutcomes];
                      next[sIdx] = [...outs, { id: `o-${Date.now()}`, label: 'C', prob: '1/3' }];
                      commit({ ...state, stageOutcomes: next });
                    }}
                  >
                    <Plus className="w-3.5 h-3.5" /> Ergebnis
                  </KitButton>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {outs.map((o, oIdx) => (
                    <div key={o.id} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={o.label}
                        onChange={(e) => {
                          const next = [...state.stageOutcomes];
                          next[sIdx] = outs.map((x, k) => (k === oIdx ? { ...x, label: e.target.value } : x));
                          commit({ ...state, stageOutcomes: next });
                        }}
                        placeholder="Ergebnis"
                        className="w-20 min-h-[34px] px-2 rounded-lg border border-hbs-blue/20 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        value={o.prob}
                        onChange={(e) => {
                          const next = [...state.stageOutcomes];
                          next[sIdx] = outs.map((x, k) => (k === oIdx ? { ...x, prob: e.target.value } : x));
                          commit({ ...state, stageOutcomes: next });
                        }}
                        placeholder="z. B. 0,5 oder 1/2"
                        className="flex-1 min-h-[34px] px-2 rounded-lg border border-hbs-blue/20 text-xs font-mono-geist"
                      />
                      <KitButton
                        size="sm"
                        variant="ghost"
                        disabled={outs.length <= 2}
                        aria-label="Entfernen"
                        onClick={() => {
                          const next = [...state.stageOutcomes];
                          next[sIdx] = outs.filter((_, k) => k !== oIdx);
                          commit({ ...state, stageOutcomes: next });
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-600" />
                      </KitButton>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={state.showPaths}
            onChange={(e) => commit({ ...state, showPaths: e.target.checked })}
            className="w-4 h-4 accent-[#0B7BA7]"
          />
          <span>Pfad-Namen &amp; Endwahrscheinlichkeiten rechts anzeigen</span>
        </label>
      </div>
    </div>
  );
};
