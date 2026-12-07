import React, { useMemo } from 'react';
import { FigureColorMode, FigureColorPalette, LabelSize } from '../../../types/figure';

export type RowMode = 'shown' | 'blank' | 'some' | 'off';

export interface DnaSynthesisState {
  inputType: 'template' | 'coding' | 'mrna';
  sequence: string;
  readingFrame: 'first-aug' | 'first-base';
  mistakes: 0 | 1 | 2 | 3;
  rows: {
    coding: RowMode;
    template: RowMode;
    mrna: RowMode;
    trna: RowMode;
    aa: RowMode;
  };
  rowNames: {
    coding: string;
    template: string;
    mrna: string;
    trna: string;
    aa: string;
  };
  showEnds: boolean;
  showCodonChart: boolean;
  title: string;
}

const FULL_CODON_TABLE: Record<string, string> = {
  AUG: 'Met', UUU: 'Phe', UUC: 'Phe', UUA: 'Leu', UUG: 'Leu',
  CUU: 'Leu', CUC: 'Leu', CUA: 'Leu', CUG: 'Leu',
  AUU: 'Ile', AUC: 'Ile', AUA: 'Ile', GUU: 'Val', GUC: 'Val', GUA: 'Val', GUG: 'Val',
  UCU: 'Ser', UCC: 'Ser', UCA: 'Ser', UCG: 'Ser', AGU: 'Ser', AGC: 'Ser',
  CCU: 'Pro', CCC: 'Pro', CCA: 'Pro', CCG: 'Pro',
  ACU: 'Thr', ACC: 'Thr', ACA: 'Thr', ACG: 'Thr',
  GCU: 'Ala', GCC: 'Ala', GCA: 'Ala', GCG: 'Ala',
  UAU: 'Tyr', UAC: 'Tyr', UAA: 'Stopp', UAG: 'Stopp', UGA: 'Stopp',
  CAU: 'His', CAC: 'His', CAA: 'Gln', CAG: 'Gln',
  AAU: 'Asn', AAC: 'Asn', AAA: 'Lys', AAG: 'Lys',
  GAU: 'Asp', GAC: 'Asp', GAA: 'Glu', GAG: 'Glu',
  UGU: 'Cys', UGC: 'Cys', UGG: 'Trp',
  CGU: 'Arg', CGC: 'Arg', CGA: 'Arg', CGG: 'Arg', AGA: 'Arg', AGG: 'Arg',
  GGU: 'Gly', GGC: 'Gly', GGA: 'Gly', GGG: 'Gly',
};

export function createClassicDnaSetup(key: string): DnaSynthesisState {
  const base: DnaSynthesisState = {
    inputType: 'template',
    sequence: 'TACGGATTCAAGCCG',
    readingFrame: 'first-aug',
    mistakes: 0,
    rows: { coding: 'shown', template: 'shown', mrna: 'shown', trna: 'shown', aa: 'shown' },
    rowNames: {
      coding: 'Codierstrang (5′→3′)',
      template: 'Matrizenstrang (3′→5′)',
      mrna: 'mRNA (5′→3′)',
      trna: 'tRNA-Anticodons',
      aa: 'Aminosäuren',
    },
    showEnds: true,
    showCodonChart: false,
    title: '',
  };
  if (key === 'stop') {
    return { ...base, sequence: 'TACCCAGTTACT', title: 'Transkription & Translation mit Stoppcodon' };
  }
  if (key === 'coding-before-atg') {
    return { ...base, inputType: 'coding', sequence: 'CCTATGGGCAAGTAA', readingFrame: 'first-aug' };
  }
  if (key === 'mrna-only') {
    return {
      ...base,
      inputType: 'mrna',
      sequence: 'AUGGCCAAGUUUUGA',
      rows: { coding: 'off', template: 'off', mrna: 'shown', trna: 'blank', aa: 'blank' },
    };
  }
  if (key === 'mc-1-mistake') {
    return { ...base, mistakes: 1, title: 'Finde den einen Basenpaarungsfehler' };
  }
  return base;
}

export function getDnaState(params: Record<string, any>): DnaSynthesisState {
  if (params?.dnaState && typeof params.dnaState.sequence === 'string') {
    return params.dnaState as DnaSynthesisState;
  }
  return createClassicDnaSetup('default');
}

export function computeStrands(state: DnaSynthesisState) {
  const clean = state.sequence
    .toUpperCase()
    .replace(state.inputType === 'mrna' ? /[^AUCG]/g : /[^ATCG]/g, '')
    .slice(0, 18);
  const bases = (clean || (state.inputType === 'mrna' ? 'AUGCCU' : 'TACGGA')).split('');

  const toMrnaFromTemplate = { A: 'U', T: 'A', C: 'G', G: 'C' } as Record<string, string>;
  const toCodingFromTemplate = { A: 'T', T: 'A', C: 'G', G: 'C' } as Record<string, string>;
  const toTemplateFromMrna = { A: 'T', U: 'A', C: 'G', G: 'C' } as Record<string, string>;
  const toAnti = { A: 'U', U: 'A', C: 'G', G: 'C' } as Record<string, string>;

  let template: string[] = [];
  let coding: string[] = [];
  let mrna: string[] = [];

  if (state.inputType === 'template') {
    template = bases;
    coding = bases.map((b) => toCodingFromTemplate[b] || 'N');
    mrna = bases.map((b) => toMrnaFromTemplate[b] || 'N');
  } else if (state.inputType === 'coding') {
    coding = bases;
    template = bases.map((b) => toCodingFromTemplate[b] || 'N');
    mrna = bases.map((b) => (b === 'T' ? 'U' : b));
  } else {
    mrna = bases;
    template = bases.map((b) => toTemplateFromMrna[b] || 'N');
    coding = bases.map((b) => (b === 'U' ? 'T' : b));
  }

  let trna = mrna.map((b) => toAnti[b] || 'N');
  // Optional absichtliche Basenpaarungs-Fehler einbauen
  for (let m = 0; m < state.mistakes; m++) {
    const pos = Math.min(mrna.length - 1, 2 + m * 4);
    if (mrna[pos]) {
      mrna = [...mrna];
      mrna[pos] = mrna[pos] === 'A' ? 'G' : mrna[pos] === 'U' ? 'C' : 'A';
      trna = mrna.map((b) => toAnti[b] || 'N');
    }
  }

  // Leseraster bestimmen
  const mrnaStr = mrna.join('');
  const startIdx = state.readingFrame === 'first-aug' ? Math.max(0, mrnaStr.indexOf('AUG')) : 0;
  const codons: { idx: number; code: string; aa: string }[] = [];
  for (let i = startIdx; i + 2 < mrna.length; i += 3) {
    const code = mrna.slice(i, i + 3).join('');
    const aa = FULL_CODON_TABLE[code] || 'Xaa';
    codons.push({ idx: i, code, aa });
    if (aa === 'Stopp') break;
  }

  return { coding, template, mrna, trna, codons };
}

export function renderDnaSynthesisSvg(
  state: DnaSynthesisState,
  palette: FigureColorPalette,
  labelSize: LabelSize,
  blankMode: boolean
) {
  const { coding, template, mrna, trna, codons } = computeStrands(state);
  const n = Math.max(3, mrna.length);
  const x0 = 160;
  const maxW = 450;
  const cellW = Math.min(28, maxW / n);
  const lblFont = labelSize === 'large' ? 11.5 : labelSize === 'small' ? 9 : 10.5;

  const activeRows: { key: keyof DnaSynthesisState['rows']; label: string; arr?: string[]; col: string }[] = [];
  if (state.rows.coding !== 'off') activeRows.push({ key: 'coding', label: state.rowNames.coding, arr: coding, col: palette.ink });
  if (state.rows.template !== 'off') activeRows.push({ key: 'template', label: state.rowNames.template, arr: template, col: palette.primary });
  if (state.rows.mrna !== 'off') activeRows.push({ key: 'mrna', label: state.rowNames.mrna, arr: mrna, col: palette.teal });
  if (state.rows.trna !== 'off') activeRows.push({ key: 'trna', label: state.rowNames.trna, arr: trna, col: palette.muted });
  if (state.rows.aa !== 'off') activeRows.push({ key: 'aa', label: state.rowNames.aa, col: palette.amber });

  const startY = state.title ? 68 : 48;
  const rowStep = Math.min(62, (340 - startY) / Math.max(1, activeRows.length));

  return (
    <g>
      {state.title && (
        <text x={320} y={26} textAnchor="middle" fontSize={14} fontWeight={700} fill={palette.ink}>
          {state.title}
        </text>
      )}

      {activeRows.map((row, rIdx) => {
        const y = startY + rIdx * rowStep;
        const mode = state.rows[row.key];

        return (
          <g key={row.key}>
            <text x={x0 - 12} y={y + 20} textAnchor="end" fontSize={lblFont} fontWeight={700} fill={row.col}>
              {row.label}
            </text>

            {row.key !== 'aa' && row.arr ? (
              row.arr.map((base, i) => {
                const isBlank = blankMode || mode === 'blank' || (mode === 'some' && i % 3 === 1);
                return (
                  <g key={i}>
                    <rect
                      x={x0 + i * cellW}
                      y={y}
                      width={Math.max(14, cellW - 2.5)}
                      height={30}
                      rx={5}
                      fill={row.key === 'mrna' ? palette.fillAccent : row.key === 'template' ? palette.fillSoft : '#F8FAFC'}
                      stroke={row.col}
                      strokeWidth={1.3}
                    />
                    <text
                      x={x0 + i * cellW + Math.max(14, cellW - 2.5) / 2}
                      y={y + 20}
                      textAnchor="middle"
                      fontSize={Math.min(14, cellW * 0.6)}
                      fontWeight={800}
                      fill={palette.ink}
                    >
                      {isBlank ? '_' : base}
                    </text>
                  </g>
                );
              })
            ) : (
              codons.map((c, ci) => {
                const cx = x0 + c.idx * cellW;
                const w = cellW * 3 - 3;
                const isBlank = blankMode || mode === 'blank' || (mode === 'some' && ci % 2 === 1);
                return (
                  <g key={ci}>
                    <rect
                      x={cx}
                      y={y}
                      width={w}
                      height={30}
                      rx={14}
                      fill="#FEF7EE"
                      stroke={palette.amber}
                      strokeWidth={1.6}
                    />
                    <text x={cx + w / 2} y={y + 19} textAnchor="middle" fontSize={11.5} fontWeight={800} fill={palette.ink}>
                      {isBlank ? '___' : c.aa}
                    </text>
                  </g>
                );
              })
            )}
          </g>
        );
      })}

      {state.showCodonChart && (
        <text x={320} y={398} textAnchor="middle" fontSize={10} fontWeight={600} fill={palette.muted}>
          Hinweis: AUG = Start (Met) · UAA / UAG / UGA = Stopp
        </text>
      )}
    </g>
  );
}

interface DnaEditorProps {
  params: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  colorMode: FigureColorMode;
  blankMode: boolean;
  labelSize: LabelSize;
  svgRef: React.RefObject<SVGSVGElement | null>;
}

export const DnaSynthesisEditor: React.FC<DnaEditorProps> = ({
  params,
  onChange,
  colorMode,
  blankMode,
  labelSize,
  svgRef,
}) => {
  const state = useMemo(() => getDnaState(params), [params]);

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

  const commit = (next: DnaSynthesisState) => onChange({ ...params, dnaState: next });

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-hbs-blue/15 bg-white p-2 sm:p-4 shadow-inner">
        <svg
          ref={svgRef}
          viewBox="0 0 640 420"
          className="w-full h-auto max-h-[500px] select-none"
          role="img"
          aria-label="DNA und Proteinbiosynthese"
        >
          <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
          {renderDnaSynthesisSvg(state, palette, labelSize, blankMode)}
        </svg>
      </div>

      <div className="hbs-subcard p-3.5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Klassische Aufgaben</label>
            <select
              defaultValue="default"
              onChange={(e) => commit(createClassicDnaSetup(e.target.value))}
              className="w-full min-h-[38px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs font-semibold"
            >
              <option value="default">Matrizenstrang ab TAC</option>
              <option value="coding-before-atg">Codogener Strang vor ATG</option>
              <option value="mrna-only">Kurze mRNA übersetzen</option>
              <option value="stop">Ende mit Stoppcodon</option>
              <option value="mc-1-mistake">Mit 1 Basenpaarungsfehler</option>
            </select>
          </div>

          <div>
            <span className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Eingabestrang</span>
            <div className="flex gap-1">
              {(
                [
                  { id: 'template', lbl: 'Matrize' },
                  { id: 'coding', lbl: 'Codierstrang' },
                  { id: 'mrna', lbl: 'mRNA' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => commit({ ...state, inputType: t.id })}
                  className={`flex-1 min-h-[38px] rounded-xl text-xs font-semibold border cursor-pointer ${
                    state.inputType === t.id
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
            <label className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Basensequenz (max. 18)</label>
            <input
              type="text"
              value={state.sequence}
              onChange={(e) => commit({ ...state, sequence: e.target.value.toUpperCase() })}
              className="w-full min-h-[38px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs font-mono-geist uppercase"
            />
          </div>
        </div>

        {/* Zeilen-Steuerung: Gezeigt / Leer / Teilweise / Aus */}
        <div className="space-y-1.5 pt-2 border-t border-hbs-blue/10">
          {(
            [
              { key: 'coding', title: 'Codierstrang' },
              { key: 'template', title: 'Matrizenstrang' },
              { key: 'mrna', title: 'mRNA' },
              { key: 'trna', title: 'tRNA' },
              { key: 'aa', title: 'Aminosäuren' },
            ] as const
          ).map((r) => (
            <div key={r.key} className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-xl px-2.5 py-1.5 border border-hbs-blue/10">
              <span className="text-xs font-semibold text-hbs-slate-dark w-32">{r.title}</span>
              <div className="flex gap-1">
                {(
                  [
                    { id: 'shown', lbl: 'Gezeigt' },
                    { id: 'blank', lbl: 'Leer' },
                    { id: 'some', lbl: 'Teilweise' },
                    { id: 'off', lbl: 'Aus' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      commit({
                        ...state,
                        rows: { ...state.rows, [r.key]: m.id },
                      })
                    }
                    className={`min-h-[30px] px-2 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                      state.rows[r.key] === m.id
                        ? 'bg-hbs-teal text-white border-hbs-teal'
                        : 'bg-white text-hbs-slate-muted border-hbs-blue/15'
                    }`}
                  >
                    {m.lbl}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <span className="text-xs font-semibold text-hbs-slate-dark">Leseraster:</span>
          {(
            [
              { id: 'first-aug', lbl: 'Ab erstem AUG' },
              { id: 'first-base', lbl: 'Ab erster Base' },
            ] as const
          ).map((rf) => (
            <button
              key={rf.id}
              type="button"
              onClick={() => commit({ ...state, readingFrame: rf.id })}
              className={`min-h-[34px] px-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                state.readingFrame === rf.id
                  ? 'bg-hbs-blue text-white border-hbs-blue'
                  : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
              }`}
            >
              {rf.lbl}
            </button>
          ))}
          <label className="flex items-center gap-1.5 text-xs font-semibold ml-auto cursor-pointer">
            <input
              type="checkbox"
              checked={state.showCodonChart}
              onChange={(e) => commit({ ...state, showCodonChart: e.target.checked })}
              className="w-4 h-4 accent-[#0B7BA7]"
            />
            <span>Start/Stopp-Hinweis</span>
          </label>
        </div>
      </div>
    </div>
  );
};
