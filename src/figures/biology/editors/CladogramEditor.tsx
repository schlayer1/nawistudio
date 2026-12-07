import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, FolderPlus, Plus, Trash2, Ungroup } from 'lucide-react';
import { FigureColorMode, FigureColorPalette, LabelSize } from '../../../types/figure';
import { KitButton } from '../../../components/ui/Primitives';

export interface CladeNode {
  id: string;
  kind: 'taxon' | 'clade';
  name?: string; // taxon name OR clade shared trait
  ownTrait?: string; // trait only for single taxon
  children?: CladeNode[];
}

export interface CladogramState {
  rootTrait: string;
  style: 'diagonal' | 'rectangular';
  numberNodes: boolean;
  title: string;
  rootChildren: CladeNode[];
  blanks: string[]; // node IDs or label keys hidden as blanks
}

export function createClassicCladogram(key: string): CladogramState {
  if (key === 'plants') {
    return {
      rootTrait: 'Mehrzellige Embryonen',
      style: 'diagonal',
      numberNodes: false,
      title: 'Evolution der Landpflanzen',
      blanks: [],
      rootChildren: [
        { id: 'n1', kind: 'taxon', name: 'Moose' },
        {
          id: 'c1',
          kind: 'clade',
          name: 'Leitbündel (Gefäße)',
          children: [
            { id: 'n2', kind: 'taxon', name: 'Farne' },
            {
              id: 'c2',
              kind: 'clade',
              name: 'Samenbildung',
              children: [
                { id: 'n3', kind: 'taxon', name: 'Nacktsamer (Kiefer)' },
                { id: 'n4', kind: 'taxon', name: 'Bedecktsamer (Blütenpflanze)', ownTrait: 'Blüten & Früchte' },
              ],
            },
          ],
        },
      ],
    };
  }
  if (key === 'apes') {
    return {
      rootTrait: 'Kein äußerer Schwanz',
      style: 'diagonal',
      numberNodes: false,
      title: 'Stammbaum der Menschenaffen',
      blanks: [],
      rootChildren: [
        { id: 'a1', kind: 'taxon', name: 'Gibbon' },
        {
          id: 'ac1',
          kind: 'clade',
          name: 'Große Menschenaffen',
          children: [
            { id: 'a2', kind: 'taxon', name: 'Orang-Utan' },
            {
              id: 'ac2',
              kind: 'clade',
              name: 'Afrikanische Menschenaffen',
              children: [
                { id: 'a3', kind: 'taxon', name: 'Gorilla' },
                { id: 'a4', kind: 'taxon', name: 'Schimpanse' },
                { id: 'a5', kind: 'taxon', name: 'Mensch', ownTrait: 'Aufrechter Gang' },
              ],
            },
          ],
        },
      ],
    };
  }
  // Wirbeltiere Standard
  return {
    rootTrait: 'Chorda dorsalis',
    style: 'diagonal',
    numberNodes: false,
    title: '',
    blanks: [],
    rootChildren: [
      { id: 'v1', kind: 'taxon', name: 'Lanzettfischchen' },
      {
        id: 'vc1',
        kind: 'clade',
        name: 'Wirbelsäule',
        children: [
          { id: 'v2', kind: 'taxon', name: 'Neunauge' },
          {
            id: 'vc2',
            kind: 'clade',
            name: 'Kiefer',
            children: [
              { id: 'v3', kind: 'taxon', name: 'Hai' },
              {
                id: 'vc3',
                kind: 'clade',
                name: 'Knochenskelett',
                children: [
                  { id: 'v4', kind: 'taxon', name: 'Barsch' },
                  {
                    id: 'vc4',
                    kind: 'clade',
                    name: 'Vier Gliedmaßen',
                    children: [
                      { id: 'v5', kind: 'taxon', name: 'Frosch' },
                      {
                        id: 'vc5',
                        kind: 'clade',
                        name: 'Amnion-Ei',
                        children: [
                          { id: 'v6', kind: 'taxon', name: 'Eidechse' },
                          { id: 'v7', kind: 'taxon', name: 'Maus', ownTrait: 'Haare' },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  };
}

export function getCladogramState(params: Record<string, any>): CladogramState {
  if (params?.cladogram && Array.isArray(params.cladogram.rootChildren)) {
    return params.cladogram as CladogramState;
  }
  return createClassicCladogram('vertebrates');
}

function collectLeaves(nodes: CladeNode[]): CladeNode[] {
  const out: CladeNode[] = [];
  for (const n of nodes) {
    if (n.kind === 'taxon') out.push(n);
    else if (n.children) out.push(...collectLeaves(n.children));
  }
  return out;
}

export function renderCladogramSvg(
  state: CladogramState,
  palette: FigureColorPalette,
  labelSize: LabelSize,
  blankMode: boolean,
  onToggleBlank?: (key: string) => void
) {
  const leaves = collectLeaves(state.rootChildren);
  const totalLeaves = Math.max(2, leaves.length);
  const topY = state.title ? 66 : 48;
  const botY = 385;
  const xMin = 70;
  const xMax = 550;
  const stepX = (xMax - xMin) / (totalLeaves - 1 || 1);

  const leafX = new Map<string, number>();
  leaves.forEach((l, i) => leafX.set(l.id, xMin + i * stepX));

  let nodeCounter = 0;
  const elements: React.ReactNode[] = [];
  const blanksSet = new Set(state.blanks || []);
  const lblFont = labelSize === 'large' ? 12.5 : labelSize === 'small' ? 9.5 : 11;

  const isBlanked = (key: string) => blankMode || blanksSet.has(key);

  const computeDepth = (nodes: CladeNode[]): number => {
    let maxD = 1;
    for (const n of nodes) {
      if (n.kind === 'clade' && n.children) {
        maxD = Math.max(maxD, 1 + computeDepth(n.children));
      }
    }
    return maxD;
  };
  const maxDepth = Math.max(2, computeDepth(state.rootChildren));

  const drawSubtree = (
    children: CladeNode[],
    anchorX: number,
    anchorY: number,
    depth: number,
    parentTrait?: string,
    parentTraitKey?: string
  ) => {
    nodeCounter++;
    const thisNodeNum = nodeCounter;
    const branchY = botY - ((depth - 1) / maxDepth) * (botY - topY - 40);

    // Stamm-Segment vom Vorgänger bis Knoten
    const childLeaves = collectLeaves(children);
    const xs = childLeaves.map((l) => leafX.get(l.id) || anchorX);
    const nodeX = (Math.min(...xs) + Math.max(...xs)) / 2;

    if (depth === 1) {
      elements.push(
        <line key="root-stem" x1={nodeX} y1={botY} x2={nodeX} y2={branchY} stroke={palette.ink} strokeWidth={2.8} />
      );
      if (state.rootTrait) {
        elements.push(
          <g
            key="root-trait"
            onClick={onToggleBlank ? () => onToggleBlank('root-trait') : undefined}
            style={{ cursor: onToggleBlank ? 'pointer' : 'default' }}
          >
            <line x1={nodeX - 10} y1={(botY + branchY) / 2} x2={nodeX + 10} y2={(botY + branchY) / 2} stroke={palette.amber} strokeWidth={3} />
            <text x={nodeX + 16} y={(botY + branchY) / 2 + 4} fontSize={lblFont - 0.5} fontWeight={700} fill={palette.amber}>
              {isBlanked('root-trait') ? '_________' : state.rootTrait}
            </text>
          </g>
        );
      }
    } else {
      if (state.style === 'diagonal') {
        elements.push(
          <line key={`edge-${thisNodeNum}`} x1={anchorX} y1={anchorY} x2={nodeX} y2={branchY} stroke={palette.ink} strokeWidth={2.6} />
        );
      } else {
        elements.push(
          <polyline
            key={`edge-${thisNodeNum}`}
            points={`${anchorX},${anchorY} ${anchorX},${branchY} ${nodeX},${branchY}`}
            fill="none"
            stroke={palette.ink}
            strokeWidth={2.6}
          />
        );
      }
      if (parentTrait && parentTraitKey) {
        const mx = (anchorX + nodeX) / 2;
        const my = state.style === 'diagonal' ? (anchorY + branchY) / 2 : branchY;
        elements.push(
          <g
            key={`tr-${parentTraitKey}`}
            onClick={onToggleBlank ? () => onToggleBlank(parentTraitKey) : undefined}
            style={{ cursor: onToggleBlank ? 'pointer' : 'default' }}
          >
            <line x1={mx - 8} y1={my - 7} x2={mx + 8} y2={my + 7} stroke={palette.amber} strokeWidth={3} />
            <text x={mx - 12} y={my + 16} textAnchor="end" fontSize={lblFont - 0.5} fontWeight={700} fill={palette.amber}>
              {isBlanked(parentTraitKey) ? '_________' : parentTrait}
            </text>
          </g>
        );
      }
    }

    if (state.numberNodes) {
      elements.push(
        <g key={`num-${thisNodeNum}`}>
          <circle cx={nodeX} cy={branchY} r={9} fill="#FFFFFF" stroke={palette.primary} strokeWidth={1.8} />
          <text x={nodeX} y={branchY + 3.5} textAnchor="middle" fontSize={9.5} fontWeight={800} fill={palette.primary}>
            {thisNodeNum}
          </text>
        </g>
      );
    }

    for (const ch of children) {
      if (ch.kind === 'taxon') {
        const tx = leafX.get(ch.id) || nodeX;
        if (state.style === 'diagonal') {
          elements.push(
            <line key={`l-${ch.id}`} x1={nodeX} y1={branchY} x2={tx} y2={topY + 18} stroke={palette.primary} strokeWidth={2.4} />
          );
        } else {
          elements.push(
            <polyline
              key={`l-${ch.id}`}
              points={`${nodeX},${branchY} ${tx},${branchY} ${tx},${topY + 18}`}
              fill="none"
              stroke={palette.primary}
              strokeWidth={2.4}
            />
          );
        }
        if (ch.ownTrait) {
          const mx = (nodeX + tx) / 2;
          const my = (branchY + topY + 18) / 2;
          const tKey = `own-${ch.id}`;
          elements.push(
            <g
              key={tKey}
              onClick={onToggleBlank ? () => onToggleBlank(tKey) : undefined}
              style={{ cursor: onToggleBlank ? 'pointer' : 'default' }}
            >
              <line x1={mx - 8} y1={my - 4} x2={mx + 8} y2={my + 4} stroke={palette.teal} strokeWidth={3} />
              <text x={mx + 12} y={my + 4} fontSize={lblFont - 1} fontWeight={700} fill={palette.teal}>
                {isBlanked(tKey) ? '_________' : ch.ownTrait}
              </text>
            </g>
          );
        }
        elements.push(
          <text
            key={`tx-${ch.id}`}
            x={tx}
            y={topY + 6}
            textAnchor="middle"
            fontSize={lblFont}
            fontWeight={700}
            fill={palette.ink}
            onClick={onToggleBlank ? () => onToggleBlank(`tax-${ch.id}`) : undefined}
            style={{ cursor: onToggleBlank ? 'pointer' : 'default' }}
          >
            {isBlanked(`tax-${ch.id}`) ? '_______' : ch.name || 'Taxon'}
          </text>
        );
      } else if (ch.children && ch.children.length > 0) {
        drawSubtree(ch.children, nodeX, branchY, depth + 1, ch.name, `clade-${ch.id}`);
      }
    }
  };

  drawSubtree(state.rootChildren, 320, botY, 1);

  return (
    <g>
      {state.title && (
        <text x={320} y={24} textAnchor="middle" fontSize={14} fontWeight={700} fill={palette.ink}>
          {state.title}
        </text>
      )}
      {elements}
    </g>
  );
}

interface CladogramEditorProps {
  params: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  colorMode: FigureColorMode;
  blankMode: boolean;
  labelSize: LabelSize;
  svgRef: React.RefObject<SVGSVGElement | null>;
}

export const CladogramEditor: React.FC<CladogramEditorProps> = ({
  params,
  onChange,
  colorMode,
  blankMode,
  labelSize,
  svgRef,
}) => {
  const state = useMemo(() => getCladogramState(params), [params]);
  const [treeExpanded] = useState(true);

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

  const commit = (next: CladogramState) => onChange({ ...params, cladogram: next });

  const toggleBlank = (key: string) => {
    const cur = new Set(state.blanks || []);
    if (cur.has(key)) cur.delete(key);
    else cur.add(key);
    commit({ ...state, blanks: Array.from(cur) });
  };

  const mapNodeList = (
    list: CladeNode[],
    targetId: string,
    action: (arr: CladeNode[], idx: number) => CladeNode[]
  ): CladeNode[] => {
    const idx = list.findIndex((n) => n.id === targetId);
    if (idx !== -1) return action(list, idx);
    return list.map((n) =>
      n.kind === 'clade' && n.children
        ? { ...n, children: mapNodeList(n.children, targetId, action) }
        : n
    );
  };

  const addTaxon = (cladeId?: string) => {
    const newTaxon: CladeNode = {
      id: `tx-${Date.now().toString(36).slice(-4)}`,
      kind: 'taxon',
      name: 'Neue Art',
    };
    if (!cladeId) {
      commit({ ...state, rootChildren: [...state.rootChildren, newTaxon] });
      return;
    }
    commit({
      ...state,
      rootChildren: mapNodeList(state.rootChildren, cladeId, (arr, idx) => {
        const cur = arr[idx];
        return [
          ...arr.slice(0, idx),
          { ...cur, children: [...(cur.children || []), newTaxon] },
          ...arr.slice(idx + 1),
        ];
      }),
    });
  };

  const renderNodeEditor = (nodes: CladeNode[], depth = 0): React.ReactNode =>
    nodes.map((node, idx) => (
      <div
        key={node.id}
        className={`rounded-xl border border-hbs-blue/15 p-2.5 space-y-2 ${
          depth % 2 === 0 ? 'bg-white' : 'bg-hbs-bg/70'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-hbs-blue-soft text-hbs-blue-deep">
            {node.kind === 'taxon' ? 'Taxon' : 'Gruppe'}
          </span>
          <input
            type="text"
            value={node.name || ''}
            onChange={(e) =>
              commit({
                ...state,
                rootChildren: mapNodeList(state.rootChildren, node.id, (arr, i) => [
                  ...arr.slice(0, i),
                  { ...arr[i], name: e.target.value },
                  ...arr.slice(i + 1),
                ]),
              })
            }
            placeholder={node.kind === 'taxon' ? 'Art / Taxon' : 'Gemeinsames Merkmal'}
            className="flex-1 min-w-[120px] min-h-[34px] px-2.5 rounded-lg bg-white border border-hbs-blue/20 text-xs font-semibold"
          />

          {node.kind === 'taxon' && (
            <input
              type="text"
              value={node.ownTrait || ''}
              onChange={(e) =>
                commit({
                  ...state,
                  rootChildren: mapNodeList(state.rootChildren, node.id, (arr, i) => [
                    ...arr.slice(0, i),
                    { ...arr[i], ownTrait: e.target.value },
                    ...arr.slice(i + 1),
                  ]),
                })
              }
              placeholder="Eigenes Merkmal (optional)"
              className="w-40 min-h-[34px] px-2.5 rounded-lg bg-white border border-hbs-teal/25 text-xs"
            />
          )}

          {node.kind === 'taxon' ? (
            <KitButton
              size="sm"
              variant="secondary"
              title="Mit neuem Taxon gruppieren"
              onClick={() =>
                commit({
                  ...state,
                  rootChildren: mapNodeList(state.rootChildren, node.id, (arr, i) => {
                    const wrapped: CladeNode = {
                      id: `cl-${Date.now().toString(36).slice(-4)}`,
                      kind: 'clade',
                      name: 'Neues Merkmal',
                      children: [
                        arr[i],
                        { id: `tx-${Date.now().toString(36).slice(-4)}b`, kind: 'taxon', name: 'Verwandte Art' },
                      ],
                    };
                    return [...arr.slice(0, i), wrapped, ...arr.slice(i + 1)];
                  }),
                })
              }
            >
              <FolderPlus className="w-3.5 h-3.5" />
            </KitButton>
          ) : (
            <>
              <KitButton size="sm" variant="secondary" title="Taxon zur Gruppe hinzufügen" onClick={() => addTaxon(node.id)}>
                <Plus className="w-3.5 h-3.5" />
              </KitButton>
              <KitButton
                size="sm"
                variant="ghost"
                title="Gruppe auflösen"
                onClick={() =>
                  commit({
                    ...state,
                    rootChildren: mapNodeList(state.rootChildren, node.id, (arr, i) => [
                      ...arr.slice(0, i),
                      ...(arr[i].children || []),
                      ...arr.slice(i + 1),
                    ]),
                  })
                }
              >
                <Ungroup className="w-3.5 h-3.5" />
              </KitButton>
            </>
          )}

          <KitButton
            size="sm"
            variant="ghost"
            disabled={idx === 0}
            aria-label="Nach oben"
            onClick={() =>
              commit({
                ...state,
                rootChildren: mapNodeList(state.rootChildren, node.id, (arr, i) => {
                  if (i <= 0) return arr;
                  const copy = [...arr];
                  [copy[i - 1], copy[i]] = [copy[i], copy[i - 1]];
                  return copy;
                }),
              })
            }
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </KitButton>
          <KitButton
            size="sm"
            variant="ghost"
            disabled={idx === nodes.length - 1}
            aria-label="Nach unten"
            onClick={() =>
              commit({
                ...state,
                rootChildren: mapNodeList(state.rootChildren, node.id, (arr, i) => {
                  if (i >= arr.length - 1) return arr;
                  const copy = [...arr];
                  [copy[i], copy[i + 1]] = [copy[i + 1], copy[i]];
                  return copy;
                }),
              })
            }
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </KitButton>
          <KitButton
            size="sm"
            variant="ghost"
            aria-label="Entfernen"
            onClick={() =>
              commit({
                ...state,
                rootChildren: mapNodeList(state.rootChildren, node.id, (arr, i) =>
                  arr.filter((_, k) => k !== i)
                ),
              })
            }
          >
            <Trash2 className="w-3.5 h-3.5 text-red-600" />
          </KitButton>
        </div>

        {node.kind === 'clade' && node.children && node.children.length > 0 && (
          <div className="pl-4 border-l-2 border-hbs-blue/25 space-y-2">
            {renderNodeEditor(node.children, depth + 1)}
          </div>
        )}
      </div>
    ));

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-hbs-blue/15 bg-white p-2 sm:p-4 shadow-inner">
        <svg
          ref={svgRef}
          viewBox="0 0 640 420"
          className="w-full h-auto max-h-[500px] select-none"
          role="img"
          aria-label="Interaktives Kladogramm"
        >
          <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
          {renderCladogramSvg(state, palette, labelSize, blankMode, toggleBlank)}
        </svg>
        <p className="text-[11px] text-hbs-slate-muted text-center mt-1">
          Tipp: Klicke direkt auf ein Taxon oder Merkmal in der Grafik, um es für Arbeitsblätter als Lücke auszublenden.
        </p>
      </div>

      {/* Steuerleiste */}
      <div className="hbs-subcard p-3.5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Klassische Vorlagen</label>
            <select
              aria-label="Kladogramm-Vorlage"
              defaultValue="vertebrates"
              onChange={(e) => commit(createClassicCladogram(e.target.value))}
              className="w-full min-h-[38px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs font-semibold"
            >
              <option value="vertebrates">Wirbeltiere</option>
              <option value="plants">Landpflanzen</option>
              <option value="apes">Menschenaffen</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Wurzelmerkmal (alle Arten)</label>
            <input
              type="text"
              value={state.rootTrait}
              onChange={(e) => commit({ ...state, rootTrait: e.target.value })}
              className="w-full min-h-[38px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs"
            />
          </div>
          <div>
            <span className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Verzweigung &amp; Knoten</span>
            <div className="flex gap-1.5">
              {(['diagonal', 'rectangular'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => commit({ ...state, style: st })}
                  className={`flex-1 min-h-[38px] rounded-xl text-xs font-semibold border cursor-pointer ${
                    state.style === st
                      ? 'bg-hbs-blue text-white border-hbs-blue'
                      : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                  }`}
                >
                  {st === 'diagonal' ? 'Diagonal' : 'Rechteckig'}
                </button>
              ))}
              <button
                type="button"
                onClick={() => commit({ ...state, numberNodes: !state.numberNodes })}
                className={`px-2.5 min-h-[38px] rounded-xl text-xs font-semibold border cursor-pointer ${
                  state.numberNodes
                    ? 'bg-hbs-teal text-white border-hbs-teal'
                    : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                }`}
              >
                1–9
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-hbs-blue/10">
          <input
            type="text"
            value={state.title}
            onChange={(e) => commit({ ...state, title: e.target.value })}
            placeholder="Optionaler Titel (z. B. ‚Stammbaum der Wirbeltiere‘)"
            className="flex-1 min-w-[200px] min-h-[36px] px-3 rounded-xl bg-white border border-hbs-blue/20 text-xs"
          />
          <KitButton size="sm" variant="secondary" onClick={() => addTaxon()}>
            <Plus className="w-3.5 h-3.5" /> Taxon am Stamm hinzufügen
          </KitButton>
        </div>

        {treeExpanded && <div className="space-y-2 max-h-72 overflow-y-auto pr-1">{renderNodeEditor(state.rootChildren)}</div>}
      </div>
    </div>
  );
};
