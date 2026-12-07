import React, { useMemo } from 'react';
import { Calculator, Plus, Trash2 } from 'lucide-react';
import { FigureColorMode, FigureColorPalette, LabelSize } from '../../../types/figure';
import { KitButton } from '../../../components/ui/Primitives';

export interface TwoWayTableState {
  mode: 'counts' | 'relative';
  cols: string[];
  rows: string[];
  values: string[][];
  showRowTotals: boolean;
  showColTotals: boolean;
  blanks: string[]; // "r-c" oder "rt-r", "ct-c", "gt"
  title: string;
}

export function createClassicTwoWay(key: string): TwoWayTableState {
  if (key === 'survey') {
    return {
      mode: 'counts',
      cols: ['Mädchen', 'Jungen'],
      rows: ['Sportverein', 'Kein Verein'],
      values: [
        ['18', '22'],
        ['12', '8'],
      ],
      showRowTotals: true,
      showColTotals: true,
      blanks: ['0-1', '1-0'],
      title: 'Schulumfrage Klasse 8 (n = 60)',
    };
  }
  return {
    mode: 'counts',
    cols: ['Zu Fuß', 'Fahrrad', 'Bus'],
    rows: ['Klasse 7a', 'Klasse 7b'],
    values: [
      ['8', '10', '6'],
      ['5', '12', '9'],
    ],
    showRowTotals: true,
    showColTotals: true,
    blanks: [],
    title: 'Schulweg nach Klassen',
  };
}

export function getTwoWayState(params: Record<string, any>): TwoWayTableState {
  if (params?.twoWay && Array.isArray(params.twoWay.values)) {
    return params.twoWay as TwoWayTableState;
  }
  return createClassicTwoWay('survey');
}

export function renderTwoWaySvg(
  state: TwoWayTableState,
  palette: FigureColorPalette,
  labelSize: LabelSize,
  blankMode: boolean,
  onToggleCell?: (key: string) => void
) {
  const blanksSet = new Set(state.blanks || []);
  const isBlank = (k: string) => blankMode || blanksSet.has(k);
  const nCols = state.cols.length + (state.showRowTotals ? 1 : 0) + 1;
  const nRows = state.rows.length + (state.showColTotals ? 1 : 0) + 1;

  const x0 = 50;
  const y0 = state.title ? 68 : 48;
  const w = 540;
  const h = 305;
  const cw = w / nCols;
  const rh = h / nRows;
  const font = labelSize === 'large' ? 13 : labelSize === 'small' ? 10 : 12;

  const nums = state.values.map((row) => row.map((v) => parseFloat(String(v).replace(',', '.')) || 0));
  const rowTotals = nums.map((r) => r.reduce((s, x) => s + x, 0));
  const colTotals = state.cols.map((_, ci) => nums.reduce((s, r) => s + (r[ci] || 0), 0));
  const grandTotal = rowTotals.reduce((s, x) => s + x, 0);

  const fmt = (n: number) => {
    if (state.mode === 'relative' && grandTotal > 0) {
      return (n / grandTotal).toLocaleString('de-DE', { maximumFractionDigits: 3 });
    }
    return n.toLocaleString('de-DE');
  };

  return (
    <g>
      {state.title && (
        <text x={320} y={28} textAnchor="middle" fontSize={14} fontWeight={700} fill={palette.ink}>
          {state.title}
        </text>
      )}
      <rect x={x0} y={y0} width={w} height={h} rx={10} fill="#FFFFFF" stroke={palette.ink} strokeWidth={2} />
      <rect x={x0 + cw} y={y0} width={w - cw} height={rh} fill={palette.fillSoft} opacity={0.8} />
      <rect x={x0} y={y0 + rh} width={cw} height={h - rh} fill={palette.fillSoft} opacity={0.8} />

      {Array.from({ length: nCols - 1 }).map((_, i) => (
        <line
          key={`vc-${i}`}
          x1={x0 + (i + 1) * cw}
          y1={y0}
          x2={x0 + (i + 1) * cw}
          y2={y0 + h}
          stroke={palette.ink}
          strokeWidth={state.showRowTotals && i === nCols - 2 ? 2.2 : 1.2}
        />
      ))}
      {Array.from({ length: nRows - 1 }).map((_, i) => (
        <line
          key={`hr-${i}`}
          x1={x0}
          y1={y0 + (i + 1) * rh}
          x2={x0 + w}
          y2={y0 + (i + 1) * rh}
          stroke={palette.ink}
          strokeWidth={state.showColTotals && i === nRows - 2 ? 2.2 : 1.2}
        />
      ))}

      {/* Spaltenköpfe */}
      {state.cols.map((col, ci) => (
        <text
          key={`ch-${ci}`}
          x={x0 + (ci + 1.5) * cw}
          y={y0 + rh * 0.55}
          textAnchor="middle"
          fontSize={font}
          fontWeight={700}
          fill={palette.ink}
        >
          {col}
        </text>
      ))}
      {state.showRowTotals && (
        <text
          x={x0 + (nCols - 0.5) * cw}
          y={y0 + rh * 0.55}
          textAnchor="middle"
          fontSize={font}
          fontWeight={800}
          fill={palette.primary}
        >
          Summe
        </text>
      )}

      {/* Zeilen & Zellen */}
      {state.rows.map((rowName, ri) => (
        <g key={`rw-${ri}`}>
          <text
            x={x0 + cw * 0.5}
            y={y0 + (ri + 1.55) * rh}
            textAnchor="middle"
            fontSize={font}
            fontWeight={700}
            fill={palette.ink}
          >
            {rowName}
          </text>
          {state.cols.map((_, ci) => {
            const key = `${ri}-${ci}`;
            return (
              <text
                key={key}
                x={x0 + (ci + 1.5) * cw}
                y={y0 + (ri + 1.55) * rh}
                textAnchor="middle"
                fontSize={font}
                fontWeight={600}
                fill={palette.ink}
                onClick={onToggleCell ? () => onToggleCell(key) : undefined}
                style={{ cursor: onToggleCell ? 'pointer' : 'default' }}
              >
                {isBlank(key) ? '___' : fmt(nums[ri]?.[ci] || 0)}
              </text>
            );
          })}
          {state.showRowTotals && (
            <text
              x={x0 + (nCols - 0.5) * cw}
              y={y0 + (ri + 1.55) * rh}
              textAnchor="middle"
              fontSize={font}
              fontWeight={700}
              fill={palette.primary}
              onClick={onToggleCell ? () => onToggleCell(`rt-${ri}`) : undefined}
              style={{ cursor: onToggleCell ? 'pointer' : 'default' }}
            >
              {isBlank(`rt-${ri}`) ? '___' : fmt(rowTotals[ri] || 0)}
            </text>
          )}
        </g>
      ))}

      {/* Summenzeile */}
      {state.showColTotals && (
        <g>
          <text
            x={x0 + cw * 0.5}
            y={y0 + (nRows - 0.45) * rh}
            textAnchor="middle"
            fontSize={font}
            fontWeight={800}
            fill={palette.primary}
          >
            Summe
          </text>
          {colTotals.map((tot, ci) => (
            <text
              key={`ct-${ci}`}
              x={x0 + (ci + 1.5) * cw}
              y={y0 + (nRows - 0.45) * rh}
              textAnchor="middle"
              fontSize={font}
              fontWeight={700}
              fill={palette.primary}
              onClick={onToggleCell ? () => onToggleCell(`ct-${ci}`) : undefined}
              style={{ cursor: onToggleCell ? 'pointer' : 'default' }}
            >
              {isBlank(`ct-${ci}`) ? '___' : fmt(tot)}
            </text>
          ))}
          {state.showRowTotals && (
            <text
              x={x0 + (nCols - 0.5) * cw}
              y={y0 + (nRows - 0.45) * rh}
              textAnchor="middle"
              fontSize={font}
              fontWeight={800}
              fill={palette.ink}
              onClick={onToggleCell ? () => onToggleCell('gt') : undefined}
              style={{ cursor: onToggleCell ? 'pointer' : 'default' }}
            >
              {isBlank('gt') ? '___' : fmt(grandTotal)}
            </text>
          )}
        </g>
      )}
    </g>
  );
}

export const TwoWayTableEditor: React.FC<{
  params: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  colorMode: FigureColorMode;
  blankMode: boolean;
  labelSize: LabelSize;
  svgRef: React.RefObject<SVGSVGElement | null>;
}> = ({ params, onChange, colorMode, blankMode, labelSize, svgRef }) => {
  const state = useMemo(() => getTwoWayState(params), [params]);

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

  const commit = (next: TwoWayTableState) => onChange({ ...params, twoWay: next });

  const toggleBlank = (k: string) => {
    const cur = new Set(state.blanks || []);
    if (cur.has(k)) cur.delete(k);
    else cur.add(k);
    commit({ ...state, blanks: Array.from(cur) });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-hbs-blue/15 bg-white p-2 sm:p-4 shadow-inner">
        <svg ref={svgRef} viewBox="0 0 640 420" className="w-full h-auto max-h-[460px] select-none">
          <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
          {renderTwoWaySvg(state, palette, labelSize, blankMode, toggleBlank)}
        </svg>
        <p className="text-[11px] text-hbs-slate-muted text-center mt-1">
          Tipp: Klicke direkt auf eine Zahl im Feld oder in den Randsummen, um genau dieses Feld als Lücke zu markieren.
        </p>
      </div>

      <div className="hbs-subcard p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'counts', lbl: 'Absolute Häufigkeiten' },
                { id: 'relative', lbl: 'Relative Häufigkeiten' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => commit({ ...state, mode: m.id })}
                className={`min-h-[36px] px-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  state.mode === m.id
                    ? 'bg-hbs-blue text-white border-hbs-blue'
                    : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                }`}
              >
                {m.lbl}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <KitButton
              size="sm"
              variant="secondary"
              disabled={state.cols.length >= 4}
              onClick={() =>
                commit({
                  ...state,
                  cols: [...state.cols, `Spalte ${state.cols.length + 1}`],
                  values: state.values.map((r) => [...r, '5']),
                })
              }
            >
              <Plus className="w-3.5 h-3.5" /> Spalte
            </KitButton>
            <KitButton
              size="sm"
              variant="secondary"
              disabled={state.rows.length >= 4}
              onClick={() =>
                commit({
                  ...state,
                  rows: [...state.rows, `Zeile ${state.rows.length + 1}`],
                  values: [...state.values, state.cols.map(() => '5')],
                })
              }
            >
              <Plus className="w-3.5 h-3.5" /> Zeile
            </KitButton>
            <KitButton size="sm" variant="ghost" onClick={() => commit({ ...state, blanks: [] })}>
              <Calculator className="w-3.5 h-3.5" /> Alle zeigen
            </KitButton>
          </div>
        </div>

        {/* Interaktive Wertematrix */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr>
                <th className="p-1 text-left text-hbs-slate-muted">Zeile \ Spalte</th>
                {state.cols.map((col, ci) => (
                  <th key={ci} className="p-1">
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={col}
                        onChange={(e) =>
                          commit({
                            ...state,
                            cols: state.cols.map((c, k) => (k === ci ? e.target.value : c)),
                          })
                        }
                        className="w-full min-h-[32px] px-2 rounded-lg bg-white border border-hbs-blue/20 text-center font-bold"
                      />
                      {state.cols.length > 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            commit({
                              ...state,
                              cols: state.cols.filter((_, k) => k !== ci),
                              values: state.values.map((r) => r.filter((_, k) => k !== ci)),
                            })
                          }
                          aria-label="Spalte löschen"
                          className="text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {state.rows.map((rowName, ri) => (
                <tr key={ri}>
                  <td className="p-1">
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={rowName}
                        onChange={(e) =>
                          commit({
                            ...state,
                            rows: state.rows.map((r, k) => (k === ri ? e.target.value : r)),
                          })
                        }
                        className="w-28 min-h-[32px] px-2 rounded-lg bg-white border border-hbs-blue/20 font-semibold"
                      />
                      {state.rows.length > 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            commit({
                              ...state,
                              rows: state.rows.filter((_, k) => k !== ri),
                              values: state.values.filter((_, k) => k !== ri),
                            })
                          }
                          aria-label="Zeile löschen"
                          className="text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                  {state.cols.map((_, ci) => (
                    <td key={ci} className="p-1">
                      <input
                        type="text"
                        value={state.values[ri]?.[ci] || '0'}
                        onChange={(e) => {
                          const val = e.target.value;
                          commit({
                            ...state,
                            values: state.values.map((r, kr) =>
                              kr === ri ? r.map((v, kc) => (kc === ci ? val : v)) : r
                            ),
                          });
                        }}
                        className="w-full min-h-[32px] px-2 rounded-lg bg-white border border-hbs-blue/20 text-center font-mono-geist"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <input
          type="text"
          value={state.title}
          onChange={(e) => commit({ ...state, title: e.target.value })}
          placeholder="Tabellen-Titel (optional)…"
          className="w-full min-h-[34px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs"
        />
      </div>
    </div>
  );
};
