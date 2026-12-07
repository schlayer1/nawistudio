import React, { useMemo } from 'react';
import { FigureColorMode, FigureColorPalette, LabelSize } from '../../../types/figure';

export type CrossKind = 'monohybrid' | 'dihybrid' | 'x-linked';
export type DominanceKind = 'complete' | 'incomplete' | 'codominant';

export interface PunnettState {
  cross: CrossKind;
  dominance: DominanceKind;
  parent1: string;
  parent2: string;
  domPheno: string;
  hetPheno: string;
  recPheno: string;
  fillMode: 'shown' | 'blank' | 'custom';
  blankCells: string[]; // "r-c"
  showGenotypeRatio: boolean;
  showPhenotypeRatio: boolean;
  title: string;
}

export function createClassicPunnett(key: string): PunnettState {
  const base: PunnettState = {
    cross: 'monohybrid',
    dominance: 'complete',
    parent1: 'Tt',
    parent2: 'Tt',
    domPheno: 'hoch',
    hetPheno: 'mittel',
    recPheno: 'klein',
    fillMode: 'shown',
    blankCells: [],
    showGenotypeRatio: true,
    showPhenotypeRatio: true,
    title: '',
  };
  if (key === 'test') {
    return { ...base, parent1: 'Tt', parent2: 'tt', domPheno: 'rot', recPheno: 'weiß' };
  }
  if (key === 'dihybrid') {
    return {
      ...base,
      cross: 'dihybrid',
      parent1: 'RrYy',
      parent2: 'RrYy',
      domPheno: 'rund, gelb',
      recPheno: 'runzelig, grün',
      title: 'Dihybride Kreuzung (RrYy × RrYy)',
    };
  }
  if (key === 'colorblind') {
    return {
      ...base,
      cross: 'x-linked',
      parent1: 'X^A Y',
      parent2: 'X^A X^a',
      domPheno: 'normalsichtig',
      recPheno: 'Rot-Grün-Sehschwäche',
      title: 'X-chromosomaler Erbgang',
    };
  }
  if (key === 'snapdragon') {
    return {
      ...base,
      dominance: 'incomplete',
      parent1: 'Rr',
      parent2: 'Rr',
      domPheno: 'rot',
      hetPheno: 'rosa',
      recPheno: 'weiß',
      title: 'Intermediärer Erbgang (Wunderblume)',
    };
  }
  if (key === 'abo') {
    return {
      ...base,
      dominance: 'codominant',
      parent1: 'AB',
      parent2: 'Ai',
      domPheno: 'Blutgruppe A/B/AB',
      hetPheno: 'AB',
      recPheno: '0',
      title: 'AB0-Blutgruppen (Kodominanz)',
    };
  }
  return base;
}

export function getPunnettState(params: Record<string, any>): PunnettState {
  if (params?.punnett && typeof params.punnett.parent1 === 'string') {
    return params.punnett as PunnettState;
  }
  // Legacy-Support für Tests/einfache Parameter
  return {
    ...createClassicPunnett('mendel'),
    parent1: String(params?.parent1 || 'Tt'),
    parent2: String(params?.parent2 || 'Tt'),
    domPheno: String(params?.domPheno || 'hoch'),
    recPheno: String(params?.recPheno || 'klein'),
    fillMode: params?.fillCells === false ? 'blank' : 'shown',
  };
}

function getGametes(genotype: string, cross: CrossKind): string[] {
  const g = genotype.trim();
  if (cross === 'x-linked') {
    const tokens = g.split(/\s+/).filter(Boolean);
    if (tokens.length >= 2) return tokens.slice(0, 2);
    return ['X^A', g.toUpperCase().includes('Y') ? 'Y' : 'X^a'];
  }
  if (cross === 'dihybrid') {
    const chars = g.replace(/\s+/g, '').slice(0, 4).split('');
    if (chars.length === 4) {
      return [
        chars[0] + chars[2],
        chars[0] + chars[3],
        chars[1] + chars[2],
        chars[1] + chars[3],
      ];
    }
    return ['RY', 'Ry', 'rY', 'ry'];
  }
  const ch = g.replace(/\s+/g, '').slice(0, 2).split('');
  return ch.length === 2 ? ch : ['T', 't'];
}

function combineGametes(gTop: string, gLeft: string, cross: CrossKind): string {
  if (cross === 'x-linked') {
    const pair = [gTop, gLeft].sort((a, b) => (a === 'Y' ? 1 : b === 'Y' ? -1 : a.localeCompare(b)));
    return pair.join(' ');
  }
  if (cross === 'dihybrid') {
    const sortPair = (a: string, b: string) =>
      [a, b]
        .sort((x, y) => (x.toUpperCase() === y.toUpperCase() ? (x < y ? -1 : 1) : x.localeCompare(y)))
        .join('');
    return sortPair(gTop[0] || 'R', gLeft[0] || 'r') + sortPair(gTop[1] || 'Y', gLeft[1] || 'y');
  }
  return [gTop, gLeft]
    .sort((x, y) => (x.toUpperCase() === y.toUpperCase() ? (x < y ? -1 : 1) : x.localeCompare(y)))
    .join('');
}

export function renderPunnettSvg(
  state: PunnettState,
  palette: FigureColorPalette,
  labelSize: LabelSize,
  blankMode: boolean,
  onToggleCell?: (rc: string) => void
) {
  const top = getGametes(state.parent1, state.cross);
  const left = getGametes(state.parent2, state.cross);
  const dim = top.length; // 2 oder 4
  const blanks = new Set(state.blankCells || []);

  const gridSize = dim === 4 ? 236 : 210;
  const cell = gridSize / dim;
  const x0 = 320 - gridSize / 2;
  const y0 = state.title ? 94 : 78;
  const lblFont = labelSize === 'large' ? 13 : labelSize === 'small' ? 10 : 11.5;

  const genoCounts = new Map<string, number>();
  const cellsData = left.map((gl) =>
    top.map((gt) => {
      const geno = combineGametes(gt, gl, state.cross);
      genoCounts.set(geno, (genoCounts.get(geno) || 0) + 1);
      return geno;
    })
  );

  const ratioStr = Array.from(genoCounts.entries())
    .map(([g, c]) => `${c} ${g}`)
    .join(' : ');

  return (
    <g>
      {state.title && (
        <text x={320} y={24} textAnchor="middle" fontSize={14} fontWeight={700} fill={palette.ink}>
          {state.title}
        </text>
      )}

      <text x={320} y={state.title ? 46 : 32} textAnchor="middle" fontSize={13} fontWeight={700} fill={palette.muted}>
        Kreuzung: {state.parent1} × {state.parent2}
      </text>

      {top.map((g, c) => (
        <text
          key={`gt-${c}`}
          x={x0 + c * cell + cell / 2}
          y={y0 - 12}
          textAnchor="middle"
          fontSize={dim === 4 ? 14 : 18}
          fontWeight={800}
          fill={palette.primary}
        >
          {g}
        </text>
      ))}

      {left.map((g, r) => (
        <text
          key={`gl-${r}`}
          x={x0 - 14}
          y={y0 + r * cell + cell / 2 + 5}
          textAnchor="end"
          fontSize={dim === 4 ? 14 : 18}
          fontWeight={800}
          fill={palette.teal}
        >
          {g}
        </text>
      ))}

      {cellsData.map((row, r) =>
        row.map((val, c) => {
          const rc = `${r}-${c}`;
          const isBlank =
            blankMode || state.fillMode === 'blank' || (state.fillMode === 'custom' && blanks.has(rc));
          const hasDom = /[A-Z]/.test(val);
          const cellFill =
            state.dominance === 'incomplete' && val[0] !== val[1]
              ? '#FEF7EE'
              : hasDom
              ? palette.fillSoft
              : '#FFFFFF';

          return (
            <g
              key={rc}
              onClick={onToggleCell ? () => onToggleCell(rc) : undefined}
              style={{ cursor: onToggleCell ? 'pointer' : 'default' }}
            >
              <rect
                x={x0 + c * cell}
                y={y0 + r * cell}
                width={cell}
                height={cell}
                fill={cellFill}
                stroke={palette.ink}
                strokeWidth={2}
              />
              <text
                x={x0 + c * cell + cell / 2}
                y={y0 + r * cell + cell / 2 + (dim === 4 ? 5 : 7)}
                textAnchor="middle"
                fontSize={dim === 4 ? 13.5 : 21}
                fontWeight={800}
                fill={palette.ink}
              >
                {isBlank ? '___' : val}
              </text>
            </g>
          );
        })
      )}

      {state.showGenotypeRatio && (
        <text x={320} y={y0 + gridSize + 32} textAnchor="middle" fontSize={lblFont} fontWeight={700} fill={palette.ink}>
          Genotyp-Verhältnis: {blankMode ? '___' : ratioStr}
        </text>
      )}

      {state.showPhenotypeRatio && (
        <text x={320} y={y0 + gridSize + 52} textAnchor="middle" fontSize={lblFont - 0.5} fontWeight={600} fill={palette.muted}>
          Phänotypen: {state.domPheno}
          {state.dominance !== 'complete' ? ` / ${state.hetPheno}` : ''} / {state.recPheno}
        </text>
      )}
    </g>
  );
}

interface PunnettEditorProps {
  params: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  colorMode: FigureColorMode;
  blankMode: boolean;
  labelSize: LabelSize;
  svgRef: React.RefObject<SVGSVGElement | null>;
}

export const PunnettEditor: React.FC<PunnettEditorProps> = ({
  params,
  onChange,
  colorMode,
  blankMode,
  labelSize,
  svgRef,
}) => {
  const state = useMemo(() => getPunnettState(params), [params]);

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

  const commit = (next: PunnettState) => onChange({ ...params, punnett: next });

  const handleToggleCell = (rc: string) => {
    const cur = new Set(state.blankCells || []);
    if (cur.has(rc)) cur.delete(rc);
    else cur.add(rc);
    commit({ ...state, fillMode: 'custom', blankCells: Array.from(cur) });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-hbs-blue/15 bg-white p-2 sm:p-4 shadow-inner">
        <svg
          ref={svgRef}
          viewBox="0 0 640 420"
          className="w-full h-auto max-h-[500px] select-none"
          role="img"
          aria-label="Interaktives Punnett-Quadrat"
        >
          <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
          {renderPunnettSvg(state, palette, labelSize, blankMode, handleToggleCell)}
        </svg>
        <p className="text-[11px] text-hbs-slate-muted text-center mt-1">
          Tipp: Klicke direkt in einzelne Felder des Kreuzungsschemas, um sie gezielt für Tests als Lücke auszublenden.
        </p>
      </div>

      <div className="hbs-subcard p-3.5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Klassische Vorlagen</label>
            <select
              defaultValue="mendel"
              onChange={(e) => commit(createClassicPunnett(e.target.value))}
              className="w-full min-h-[38px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs font-semibold"
            >
              <option value="mendel">Mendelsche Erbsen (Tt × Tt)</option>
              <option value="test">Rückkreuzung (Tt × tt)</option>
              <option value="dihybrid">Dihybride Kreuzung (4×4)</option>
              <option value="colorblind">Rot-Grün-Sehschwäche (X-chromosomal)</option>
              <option value="snapdragon">Wunderblume (intermediär)</option>
              <option value="abo">AB0-Blutgruppen (Kodominanz)</option>
            </select>
          </div>

          <div>
            <span className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Kreuzungstyp</span>
            <div className="flex gap-1">
              {(
                [
                  { id: 'monohybrid', lbl: '2×2' },
                  { id: 'dihybrid', lbl: '4×4' },
                  { id: 'x-linked', lbl: 'X-chrom.' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() =>
                    commit({
                      ...state,
                      cross: c.id,
                      parent1: c.id === 'dihybrid' ? 'RrYy' : c.id === 'x-linked' ? 'X^A Y' : 'Tt',
                      parent2: c.id === 'dihybrid' ? 'RrYy' : c.id === 'x-linked' ? 'X^A X^a' : 'Tt',
                    })
                  }
                  className={`flex-1 min-h-[38px] rounded-xl text-xs font-semibold border cursor-pointer ${
                    state.cross === c.id
                      ? 'bg-hbs-blue text-white border-hbs-blue'
                      : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                  }`}
                >
                  {c.lbl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Dominanz</span>
            <div className="flex gap-1">
              {(
                [
                  { id: 'complete', lbl: 'Dominant' },
                  { id: 'incomplete', lbl: 'Intermed.' },
                  { id: 'codominant', lbl: 'Kodomin.' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => commit({ ...state, dominance: d.id })}
                  className={`flex-1 min-h-[38px] rounded-xl text-[11px] font-semibold border cursor-pointer ${
                    state.dominance === d.id
                      ? 'bg-hbs-teal text-white border-hbs-teal'
                      : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                  }`}
                >
                  {d.lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-hbs-blue/10">
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Elternteil 1 (oben)</label>
            <input
              type="text"
              value={state.parent1}
              onChange={(e) => commit({ ...state, parent1: e.target.value })}
              className="w-full min-h-[36px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs font-mono-geist"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Elternteil 2 (links)</label>
            <input
              type="text"
              value={state.parent2}
              onChange={(e) => commit({ ...state, parent2: e.target.value })}
              className="w-full min-h-[36px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs font-mono-geist"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Dominanter Phänotyp</label>
            <input
              type="text"
              value={state.domPheno}
              onChange={(e) => commit({ ...state, domPheno: e.target.value })}
              className="w-full min-h-[36px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Rezessiver Phänotyp</label>
            <input
              type="text"
              value={state.recPheno}
              onChange={(e) => commit({ ...state, recPheno: e.target.value })}
              className="w-full min-h-[36px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <div className="flex gap-1">
            {(
              [
                { id: 'shown', lbl: 'Ausgefüllt' },
                { id: 'blank', lbl: 'Alle leer' },
              ] as const
            ).map((fm) => (
              <button
                key={fm.id}
                type="button"
                onClick={() => commit({ ...state, fillMode: fm.id, blankCells: [] })}
                className={`min-h-[34px] px-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  state.fillMode === fm.id
                    ? 'bg-hbs-slate-dark text-white border-hbs-slate-dark'
                    : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                }`}
              >
                {fm.lbl}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={state.showGenotypeRatio}
              onChange={(e) => commit({ ...state, showGenotypeRatio: e.target.checked })}
              className="w-4 h-4 accent-[#0B7BA7]"
            />
            <span>Genotyp-Verhältnis</span>
          </label>
          <input
            type="text"
            value={state.title}
            onChange={(e) => commit({ ...state, title: e.target.value })}
            placeholder="Optionaler Titel…"
            className="flex-1 min-w-[160px] min-h-[34px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs"
          />
        </div>
      </div>
    </div>
  );
};
