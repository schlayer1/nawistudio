import { FigureDefinition } from '../../types/figure';
import { formatGermanNumber, parseNumberList } from '../../utils/mathParser';
import { DraggableLabel, mapToSvg, SvgAxes } from '../../utils/svgPrimitives';
import {
  createClassicTwoWay,
  getTwoWayState,
  renderTwoWaySvg,
  TwoWayTableEditor,
} from './editors/TwoWayTableEditor';
import {
  createClassicTree,
  getTreeState,
  renderTreeDiagramSvg,
  TreeDiagramEditor,
} from './editors/TreeDiagramEditor';

function calcQuartiles(sorted: number[]) {
  if (sorted.length === 0) return { min: 0, q1: 0, med: 0, q3: 0, max: 0 };
  const medOf = (arr: number[]) => {
    const m = Math.floor(arr.length / 2);
    return arr.length % 2 === 1 ? arr[m] : (arr[m - 1] + arr[m]) / 2;
  };
  const mid = Math.floor(sorted.length / 2);
  const lower = sorted.slice(0, mid);
  const upper = sorted.length % 2 === 1 ? sorted.slice(mid + 1) : sorted.slice(mid);
  return {
    min: sorted[0],
    q1: lower.length ? medOf(lower) : sorted[0],
    med: medOf(sorted),
    q3: upper.length ? medOf(upper) : sorted[sorted.length - 1],
    max: sorted[sorted.length - 1],
  };
}

export const MATH_STATS_FIGURES: FigureDefinition[] = [
  {
    id: 'box-plot',
    subject: 'math',
    category: 'Daten & Stochastik',
    title: 'Boxplot-Generator',
    shortDescription: 'Ein oder zwei vergleichende Boxplots automatisch aus Zahlenlisten mit Quartilen über einer Achse.',
    gradeHint: 'Kl. 7–10',
    tags: ['Boxplot', 'Quartile', 'Median', 'Spannweite'],
    defaultParams: {
      dataA: '12; 15; 17; 18; 19; 21; 22; 25; 28',
      labelA: 'Klasse 8a',
      dataB: '10; 13; 14; 16; 18; 20; 24; 27; 30',
      labelB: 'Klasse 8b',
      showSecond: true,
    },
    controls: [
      { key: 'labelA', label: 'Name Reihe 1', type: 'text', group: 'Datenreihe 1' },
      { key: 'dataA', label: 'Werte Reihe 1 (mit ;)', type: 'text', group: 'Datenreihe 1' },
      { key: 'showSecond', label: 'Zweite Datenreihe vergleichen', type: 'checkbox', group: 'Datenreihe 2' },
      { key: 'labelB', label: 'Name Reihe 2', type: 'text', group: 'Datenreihe 2', showIf: (p) => Boolean(p.showSecond) },
      { key: 'dataB', label: 'Werte Reihe 2 (mit ;)', type: 'text', group: 'Datenreihe 2', showIf: (p) => Boolean(p.showSecond) },
    ],
    presets: [
      { id: 'cmp', label: 'Klassenvergleich 8a / 8b', params: { dataA: '12; 15; 17; 18; 19; 21; 22; 25; 28', dataB: '10; 13; 14; 16; 18; 20; 24; 27; 30', showSecond: true } },
    ],
    renderSvg: (ctx) => {
      const a = parseNumberList(String(ctx.params.dataA)).sort((x, y) => x - y);
      const b = ctx.params.showSecond ? parseNumberList(String(ctx.params.dataB)).sort((x, y) => x - y) : [];
      const all = [...a, ...b];
      const minV = Math.floor((Math.min(...all, 0) - 2) / 2) * 2;
      const maxV = Math.ceil((Math.max(...all, 10) + 2) / 2) * 2;
      const x1 = 90;
      const x2 = 590;
      const toX = (v: number) => mapToSvg(v, minV, maxV, x1, x2 - x1);

      const drawBox = (vals: number[], cy: number, color: string, fill: string, name: string, idPrefix: string) => {
        if (!vals.length) return null;
        const q = calcQuartiles(vals);
        return (
          <g>
            <DraggableLabel id={`${idPrefix}-n`} x={46} y={cy} text={name} ctx={ctx} fontSize={12} />
            <line x1={toX(q.min)} y1={cy} x2={toX(q.q1)} y2={cy} stroke={ctx.palette.ink} strokeWidth={2} />
            <line x1={toX(q.q3)} y1={cy} x2={toX(q.max)} y2={cy} stroke={ctx.palette.ink} strokeWidth={2} />
            <line x1={toX(q.min)} y1={cy - 12} x2={toX(q.min)} y2={cy + 12} stroke={ctx.palette.ink} strokeWidth={2} />
            <line x1={toX(q.max)} y1={cy - 12} x2={toX(q.max)} y2={cy + 12} stroke={ctx.palette.ink} strokeWidth={2} />
            <rect x={toX(q.q1)} y={cy - 22} width={Math.max(2, toX(q.q3) - toX(q.q1))} height={44} fill={fill} stroke={color} strokeWidth={2.2} />
            <line x1={toX(q.med)} y1={cy - 22} x2={toX(q.med)} y2={cy + 22} stroke={ctx.palette.amber} strokeWidth={3} />
            <DraggableLabel id={`${idPrefix}-med`} x={toX(q.med)} y={cy - 34} text={`Z=${formatGermanNumber(q.med, 1)}`} ctx={ctx} color={ctx.palette.amber} fontSize={11} />
          </g>
        );
      };

      const step = Math.max(1, Math.round((maxV - minV) / 10));
      const ticks: number[] = [];
      for (let v = minV; v <= maxV; v += step) ticks.push(v);

      return (
        <g>
          {drawBox(a, ctx.params.showSecond ? 140 : 190, ctx.palette.primary, ctx.palette.fillSoft, String(ctx.params.labelA), 'bpA')}
          {ctx.params.showSecond && drawBox(b, 240, ctx.palette.teal, ctx.palette.fillAccent, String(ctx.params.labelB), 'bpB')}
          <line x1={x1} y1={330} x2={x2} y2={330} stroke={ctx.palette.ink} strokeWidth={2} />
          {ticks.map((t) => (
            <g key={t}>
              <line x1={toX(t)} y1={325} x2={toX(t)} y2={336} stroke={ctx.palette.ink} strokeWidth={1.6} />
              <text x={toX(t)} y={354} textAnchor="middle" fontSize={11} fill={ctx.palette.muted}>{t}</text>
            </g>
          ))}
        </g>
      );
    },
  },
  {
    id: 'dot-plot',
    subject: 'math',
    category: 'Daten & Stochastik',
    title: 'Punktdiagramm (Werteverteilung)',
    shortDescription: 'Häufigkeitsverteilung als gestapelte Punkte über einer Zahlenachse.',
    gradeHint: 'Kl. 5–8',
    tags: ['Punktdiagramm', 'Häufigkeit', 'Urliste'],
    defaultParams: { values: '2; 3; 3; 4; 4; 4; 5; 5; 6; 7; 7; 8', xLabel: 'Noten / Punkte' },
    controls: [
      { key: 'values', label: 'Werte (mit ; trennen)', type: 'text', group: 'Daten' },
      { key: 'xLabel', label: 'Achsenbeschriftung', type: 'text', group: 'Daten' },
    ],
    presets: [{ id: 'noten', label: 'Klassenarbeit', params: { values: '1; 1; 2; 2; 2; 2; 3; 3; 3; 4; 4; 5', xLabel: 'Note' } }],
    renderSvg: (ctx) => {
      const vals = parseNumberList(String(ctx.params.values)).map((v) => Math.round(v));
      const min = Math.min(...vals, 1);
      const max = Math.max(...vals, 6);
      const counts = new Map<number, number>();
      vals.forEach((v) => counts.set(v, (counts.get(v) || 0) + 1));
      const x1 = 80;
      const x2 = 560;
      const base = 320;
      return (
        <g>
          <line x1={x1 - 15} y1={base} x2={x2 + 15} y2={base} stroke={ctx.palette.ink} strokeWidth={2.2} />
          {Array.from({ length: max - min + 1 }).map((_, idx) => {
            const v = min + idx;
            const px = mapToSvg(v, min, max, x1, x2 - x1);
            const cnt = counts.get(v) || 0;
            return (
              <g key={v}>
                <line x1={px} y1={base - 4} x2={px} y2={base + 5} stroke={ctx.palette.ink} strokeWidth={1.6} />
                <text x={px} y={base + 22} textAnchor="middle" fontSize={12} fill={ctx.palette.ink}>{v}</text>
                {Array.from({ length: cnt }).map((__, k) => (
                  <circle key={k} cx={px} cy={base - 20 - k * 24} r={8} fill={ctx.palette.primary} />
                ))}
              </g>
            );
          })}
          <DraggableLabel id="dp-xl" x={320} y={372} text={String(ctx.params.xLabel)} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'scatter-plot',
    subject: 'math',
    category: 'Daten & Stochastik',
    title: 'Streudiagramm & Ausgleichsgerade',
    shortDescription: 'Punktwolke aus Wertepaaren mit linearer Regression, Geradengleichung und Korrelationskoeffizient r.',
    gradeHint: 'Kl. 8–10',
    tags: ['Streudiagramm', 'Regression', 'Korrelation', 'Ausgleichsgerade'],
    defaultParams: {
      pairs: '1,2; 2,3.1; 3,3.8; 4,5.2; 5,5.9; 6,7.1',
      showLine: true,
      xLabel: 'Lernzeit (h)',
      yLabel: 'Punkte',
    },
    controls: [
      { key: 'pairs', label: 'Paare x,y (mit ; trennen)', type: 'text', group: 'Daten' },
      { key: 'showLine', label: 'Ausgleichsgerade & r anzeigen', type: 'checkbox', group: 'Analyse' },
      { key: 'xLabel', label: 'x-Achse', type: 'text', group: 'Beschriftung' },
      { key: 'yLabel', label: 'y-Achse', type: 'text', group: 'Beschriftung' },
    ],
    presets: [{ id: 'pos', label: 'Positive Korrelation', params: { pairs: '1,2; 2,3.1; 3,3.8; 4,5.2; 5,5.9; 6,7.1', showLine: true } }],
    renderSvg: (ctx) => {
      const pts = String(ctx.params.pairs || '')
        .split(';')
        .map((s) => s.trim().split(',').map(Number))
        .filter((p) => p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]));
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      const xMax = Math.ceil(Math.max(...xs, 6) + 1);
      const yMax = Math.ceil(Math.max(...ys, 8) + 1);
      const box = { x: 74, y: 40, w: 500, h: 315, xMin: 0, xMax, yMin: 0, yMax, xLabel: String(ctx.params.xLabel), yLabel: String(ctx.params.yLabel) };

      const n = pts.length || 1;
      const mx = xs.reduce((a, b) => a + b, 0) / n;
      const my = ys.reduce((a, b) => a + b, 0) / n;
      const num = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0);
      const denX = pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
      const denY = pts.reduce((s, p) => s + (p[1] - my) ** 2, 0);
      const slope = denX > 0 ? num / denX : 0;
      const intercept = my - slope * mx;
      const r = denX > 0 && denY > 0 ? num / Math.sqrt(denX * denY) : 0;

      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          {ctx.params.showLine && pts.length >= 2 && (
            <>
              <line
                x1={mapToSvg(0, 0, xMax, box.x, box.w)}
                y1={mapToSvg(intercept, 0, yMax, box.y + box.h, -box.h)}
                x2={mapToSvg(xMax, 0, xMax, box.x, box.w)}
                y2={mapToSvg(slope * xMax + intercept, 0, yMax, box.y + box.h, -box.h)}
                stroke={ctx.palette.amber}
                strokeWidth={2.4}
              />
              <DraggableLabel
                id="sc-eq"
                x={360}
                y={58}
                text={`y = ${formatGermanNumber(slope, 2)}x + ${formatGermanNumber(intercept, 2)} · r = ${formatGermanNumber(r, 2)}`}
                ctx={ctx}
                color={ctx.palette.amber}
                fontSize={12}
              />
            </>
          )}
          {pts.map(([xv, yv], i) => (
            <circle
              key={i}
              cx={mapToSvg(xv, 0, xMax, box.x, box.w)}
              cy={mapToSvg(yv, 0, yMax, box.y + box.h, -box.h)}
              r={5}
              fill={ctx.palette.primary}
            />
          ))}
        </g>
      );
    },
  },
  {
    id: 'bar-graph',
    subject: 'math',
    category: 'Daten & Stochastik',
    title: 'Säulen- & Balkendiagramm',
    shortDescription: 'Säulen- oder Balkendiagramm aus Wertetabellen mit beschrifteten Kategorien.',
    gradeHint: 'Kl. 5–8',
    tags: ['Säulendiagramm', 'Balkendiagramm', 'Diagramm'],
    defaultParams: { rows: 'Bus: 12\nFahrrad: 8\nZu Fuß: 6\nAuto: 4', title: 'Schulweg Klasse 6a', horizontal: false },
    controls: [
      { key: 'title', label: 'Diagrammtitel', type: 'text', group: 'Titel' },
      { key: 'rows', label: 'Kategorien (Name: Wert)', type: 'textarea', group: 'Daten' },
      { key: 'horizontal', label: 'Waagerecht (Balkendiagramm)', type: 'checkbox', group: 'Layout' },
    ],
    presets: [{ id: 'weg', label: 'Schulweg-Umfrage', params: { rows: 'Bus: 12\nFahrrad: 8\nZu Fuß: 6\nAuto: 4', title: 'Schulweg Klasse 6a' } }],
    renderSvg: (ctx) => {
      const items = String(ctx.params.rows || '')
        .split('\n')
        .map((l) => l.split(':').map((s) => s.trim()))
        .filter((p) => p.length >= 2 && Number.isFinite(Number(p[1].replace(',', '.'))))
        .map(([name, v]) => ({ name, val: Number(v.replace(',', '.')) }));
      const maxVal = Math.max(...items.map((i) => i.val), 10);
      const x0 = 90;
      const y0 = 330;
      const w = 480;
      const h = 240;

      if (ctx.params.horizontal) {
        const bh = Math.min(34, h / Math.max(1, items.length) - 10);
        return (
          <g>
            <DraggableLabel id="bg-t" x={320} y={36} text={String(ctx.params.title)} ctx={ctx} fontSize={15} />
            <line x1={130} y1={70} x2={130} y2={345} stroke={ctx.palette.ink} strokeWidth={2} />
            {items.map((it, idx) => {
              const py = 85 + idx * (bh + 14);
              const bw = (it.val / maxVal) * 400;
              return (
                <g key={idx}>
                  <text x={122} y={py + bh / 2 + 4} textAnchor="end" fontSize={12} fontWeight={600} fill={ctx.palette.ink}>{it.name}</text>
                  <rect x={130} y={py} width={bw} height={bh} rx={4} fill={ctx.palette.primary} />
                  <DraggableLabel id={`bg-v${idx}`} x={138 + bw} y={py + bh / 2} text={formatGermanNumber(it.val, 1)} ctx={ctx} anchor="start" fontSize={12} />
                </g>
              );
            })}
          </g>
        );
      }

      const bw = Math.min(64, w / Math.max(1, items.length) - 18);
      return (
        <g>
          <DraggableLabel id="bg-t" x={320} y={36} text={String(ctx.params.title)} ctx={ctx} fontSize={15} />
          <line x1={x0} y1={y0 - h} x2={x0} y2={y0} stroke={ctx.palette.ink} strokeWidth={2} />
          <line x1={x0} y1={y0} x2={x0 + w} y2={y0} stroke={ctx.palette.ink} strokeWidth={2} />
          {items.map((it, idx) => {
            const px = x0 + 24 + idx * ((w - 24) / Math.max(1, items.length));
            const bh = (it.val / maxVal) * (h - 20);
            return (
              <g key={idx}>
                <rect x={px} y={y0 - bh} width={bw} height={bh} rx={4} fill={idx % 2 === 0 ? ctx.palette.primary : ctx.palette.teal} />
                <text x={px + bw / 2} y={y0 + 20} textAnchor="middle" fontSize={12} fontWeight={600} fill={ctx.palette.ink}>{it.name}</text>
                <DraggableLabel id={`bg-v${idx}`} x={px + bw / 2} y={y0 - bh - 12} text={formatGermanNumber(it.val, 1)} ctx={ctx} fontSize={12} />
              </g>
            );
          })}
        </g>
      );
    },
  },
  {
    id: 'stem-and-leaf',
    subject: 'math',
    category: 'Daten & Stochastik',
    title: 'Stamm-Blatt-Diagramm',
    shortDescription: 'Stamm-Blatt-Diagramm aus Messwerten mit Legende (Schlüssel) zur schnellen Verteilungsübersicht.',
    gradeHint: 'Kl. 7–9',
    tags: ['Stamm-Blatt', 'Statistik', 'Verteilung'],
    defaultParams: { values: '12; 14; 14; 18; 21; 23; 25; 29; 31; 34; 42' },
    controls: [{ key: 'values', label: 'Zahlenwerte (mit ;)', type: 'text', group: 'Daten' }],
    presets: [{ id: 'std', label: 'Messreihe 12–42', params: { values: '12; 14; 14; 18; 21; 23; 25; 29; 31; 34; 42' } }],
    renderSvg: (ctx) => {
      const vals = parseNumberList(String(ctx.params.values)).map((v) => Math.round(v)).sort((a, b) => a - b);
      const map = new Map<number, number[]>();
      vals.forEach((v) => {
        const stem = Math.floor(v / 10);
        const leaf = Math.abs(v % 10);
        if (!map.has(stem)) map.set(stem, []);
        map.get(stem)!.push(leaf);
      });
      const stems = Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
      return (
        <g>
          <DraggableLabel id="sl-t" x={320} y={48} text="Stamm-Blatt-Diagramm" ctx={ctx} fontSize={16} />
          <line x1={240} y1={85} x2={240} y2={335} stroke={ctx.palette.ink} strokeWidth={2.4} />
          <line x1={150} y1={115} x2={490} y2={115} stroke={ctx.palette.ink} strokeWidth={1.8} />
          <text x={210} y={102} textAnchor="end" fontSize={13} fontWeight={700} fill={ctx.palette.primary}>Stamm</text>
          <text x={265} y={102} textAnchor="start" fontSize={13} fontWeight={700} fill={ctx.palette.teal}>Blatt</text>
          {stems.map(([stem, leaves], idx) => {
            const y = 148 + idx * 34;
            return (
              <g key={stem}>
                <text x={215} y={y} textAnchor="end" fontSize={16} fontWeight={700} fontFamily="Geist Mono, monospace" fill={ctx.palette.ink}>{stem}</text>
                <text x={265} y={y} textAnchor="start" fontSize={16} fontWeight={600} fontFamily="Geist Mono, monospace" fill={ctx.palette.primary}>
                  {ctx.blankMode ? '___' : leaves.join('   ')}
                </text>
              </g>
            );
          })}
          <DraggableLabel id="sl-key" x={320} y={372} text="Schlüssel: 2 | 3 bedeutet 23" ctx={ctx} color={ctx.palette.muted} fontSize={12} />
        </g>
      );
    },
  },
  {
    id: 'cumulative-frequency',
    subject: 'math',
    category: 'Daten & Stochastik',
    title: 'Summenhäufigkeits-Kurve (Ogive)',
    shortDescription: 'Kumulierte Häufigkeiten mit eingezeichnetem Median (50 %) und unterem/oberem Quartil.',
    gradeHint: 'Kl. 8–10',
    tags: ['Summenhäufigkeit', 'Ogive', 'Median', 'Quartile'],
    defaultParams: { upperBounds: '10; 20; 30; 40; 50', freqs: '4; 10; 16; 8; 2', showQuartiles: true },
    controls: [
      { key: 'upperBounds', label: 'Klassengrenzen (mit ;)', type: 'text', group: 'Klassen' },
      { key: 'freqs', label: 'Häufigkeiten je Klasse', type: 'text', group: 'Klassen' },
      { key: 'showQuartiles', label: 'Median & Quartile ablesen', type: 'checkbox', group: 'Analyse' },
    ],
    presets: [{ id: 'std', label: '40 Messwerte', params: { upperBounds: '10; 20; 30; 40; 50', freqs: '4; 10; 16; 8; 2', showQuartiles: true } }],
    renderSvg: (ctx) => {
      const bounds = parseNumberList(String(ctx.params.upperBounds));
      const freqs = parseNumberList(String(ctx.params.freqs));
      let cum = 0;
      const pts: [number, number][] = [[0, 0]];
      bounds.forEach((b, i) => {
        cum += freqs[i] || 0;
        pts.push([b, cum]);
      });
      const xMax = Math.max(...bounds, 50);
      const yMax = Math.max(cum, 10);
      const box = { x: 74, y: 38, w: 500, h: 315, xMin: 0, xMax, yMin: 0, yMax, xLabel: 'Wert', yLabel: 'Σ f' };
      const pathD = pts
        .map(([xv, yv], i) => `${i === 0 ? 'M' : 'L'} ${mapToSvg(xv, 0, xMax, box.x, box.w).toFixed(1)} ${mapToSvg(yv, 0, yMax, box.y + box.h, -box.h).toFixed(1)}`)
        .join(' ');
      const medY = mapToSvg(yMax * 0.5, 0, yMax, box.y + box.h, -box.h);
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          <path d={pathD} fill="none" stroke={ctx.palette.primary} strokeWidth={2.8} />
          {pts.map(([xv, yv], i) => (
            <circle key={i} cx={mapToSvg(xv, 0, xMax, box.x, box.w)} cy={mapToSvg(yv, 0, yMax, box.y + box.h, -box.h)} r={4.5} fill={ctx.palette.primary} />
          ))}
          {ctx.params.showQuartiles && (
            <>
              <line x1={box.x} y1={medY} x2={box.x + box.w * 0.6} y2={medY} stroke={ctx.palette.amber} strokeDasharray="5 4" strokeWidth={1.8} />
              <DraggableLabel id="cf-m" x={box.x + 80} y={medY - 12} text="Median (50 %)" ctx={ctx} color={ctx.palette.amber} fontSize={11} />
            </>
          )}
        </g>
      );
    },
  },
  {
    id: 'two-way-table',
    subject: 'math',
    category: 'Daten & Stochastik',
    title: 'Vierfeldertafel (Kreuztabelle)',
    shortDescription: 'Interaktive Kreuztabelle (beliebige Zeilen/Spalten, absolute/relative Häufigkeiten, Summen & anklickbare Lückenfelder).',
    gradeHint: 'Kl. 8–10',
    tags: ['Vierfeldertafel', 'Bedingte Wahrscheinlichkeit', 'Stochastik'],
    defaultParams: { twoWay: createClassicTwoWay('survey') },
    controls: [],
    presets: [
      { id: 'std', label: 'Schulumfrage (n = 60)', params: { twoWay: createClassicTwoWay('survey') } },
      { id: 'weg', label: 'Schulweg (2×3 Tabelle)', params: { twoWay: createClassicTwoWay('schoolway') } },
    ],
    customEditorComponent: TwoWayTableEditor,
    renderSvg: (ctx) => renderTwoWaySvg(getTwoWayState(ctx.params), ctx.palette, ctx.labelSize, ctx.blankMode),
  },
  {
    id: 'histogram',
    subject: 'math',
    category: 'Daten & Stochastik',
    title: 'Histogramm-Generator',
    shortDescription: 'Histogramm aus Klassenbereichen und Häufigkeiten (gleiche oder ungleiche Klassenbreiten).',
    gradeHint: 'Kl. 8–10',
    tags: ['Histogramm', 'Klassenbreite', 'Häufigkeitsdichte'],
    defaultParams: { bins: '0-10: 5\n10-20: 12\n20-30: 18\n30-40: 9\n40-50: 4', title: 'Histogramm' },
    controls: [
      { key: 'title', label: 'Titel', type: 'text', group: 'Titel' },
      { key: 'bins', label: 'Klassen (von-bis: Wert)', type: 'textarea', group: 'Daten' },
    ],
    presets: [{ id: 'std', label: '5 Klassen (0–50)', params: { bins: '0-10: 5\n10-20: 12\n20-30: 18\n30-40: 9\n40-50: 4' } }],
    renderSvg: (ctx) => {
      const parsed = String(ctx.params.bins || '')
        .split('\n')
        .map((l) => {
          const m = l.match(/([\d.,]+)\s*-\s*([\d.,]+)\s*:\s*([\d.,]+)/);
          if (!m) return null;
          return { a: Number(m[1]), b: Number(m[2]), v: Number(m[3]) };
        })
        .filter((x): x is { a: number; b: number; v: number } => Boolean(x));
      const minX = Math.min(...parsed.map((p) => p.a), 0);
      const maxX = Math.max(...parsed.map((p) => p.b), 50);
      const maxY = Math.max(...parsed.map((p) => p.v), 10) * 1.15;
      const box = { x: 74, y: 45, w: 500, h: 300, xMin: minX, xMax: maxX, yMin: 0, yMax: maxY, xLabel: 'Klasse', yLabel: 'f' };
      return (
        <g>
          <DraggableLabel id="hist-t" x={320} y={24} text={String(ctx.params.title)} ctx={ctx} fontSize={14} />
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          {parsed.map((p, idx) => {
            const px1 = mapToSvg(p.a, minX, maxX, box.x, box.w);
            const px2 = mapToSvg(p.b, minX, maxX, box.x, box.w);
            const py = mapToSvg(p.v, 0, maxY, box.y + box.h, -box.h);
            return (
              <rect
                key={idx}
                x={px1}
                y={py}
                width={Math.max(2, px2 - px1)}
                height={box.y + box.h - py}
                fill={ctx.palette.fillSoft}
                stroke={ctx.palette.primary}
                strokeWidth={2}
              />
            );
          })}
        </g>
      );
    },
  },
  {
    id: 'normal-curve',
    subject: 'math',
    category: 'Daten & Stochastik',
    title: 'Normalverteilung (Glockenkurve)',
    shortDescription: 'Gaußsche Glockenkurve mit Mittelwert μ, Standardabweichung σ, schattiertem Intervall und Flächenanteil.',
    gradeHint: 'Sek II / Kl. 10',
    tags: ['Normalverteilung', 'Gauß', 'Standardabweichung', 'Sigma'],
    defaultParams: { mu: 100, sigma: 15, zLow: -1, zHigh: 1 },
    controls: [
      { key: 'mu', label: 'Erwartungswert μ', type: 'number', group: 'Parameter' },
      { key: 'sigma', label: 'Standardabweichung σ', type: 'number', min: 1, group: 'Parameter' },
      { key: 'zLow', label: 'Untere Grenze (z-Wert)', type: 'slider', min: -3, max: 3, step: 0.5, group: 'Schattierung' },
      { key: 'zHigh', label: 'Obere Grenze (z-Wert)', type: 'slider', min: -3, max: 3, step: 0.5, group: 'Schattierung' },
    ],
    presets: [
      { id: '1sig', label: '1σ-Umgebung (68,3 %)', params: { mu: 100, sigma: 15, zLow: -1, zHigh: 1 } },
      { id: '2sig', label: '2σ-Umgebung (95,4 %)', params: { mu: 100, sigma: 15, zLow: -2, zHigh: 2 } },
    ],
    renderSvg: (ctx) => {
      const mu = Number(ctx.params.mu ?? 100);
      const sigma = Math.max(0.1, Number(ctx.params.sigma ?? 15));
      const z1 = Math.min(Number(ctx.params.zLow), Number(ctx.params.zHigh));
      const z2 = Math.max(Number(ctx.params.zLow), Number(ctx.params.zHigh));
      const x0 = 64;
      const w = 512;
      const base = 310;
      const amp = 215;
      const phi = (z: number) => Math.exp(-0.5 * z * z);
      const toX = (z: number) => x0 + ((z + 3.5) / 7) * w;

      const curvePts: string[] = [];
      for (let i = 0; i <= 140; i++) {
        const z = -3.5 + (i / 140) * 7;
        curvePts.push(`${i === 0 ? 'M' : 'L'} ${toX(z).toFixed(1)} ${(base - phi(z) * amp).toFixed(1)}`);
      }
      const shadePts: string[] = [`M ${toX(z1).toFixed(1)} ${base}`];
      let area = 0;
      const steps = 60;
      const dz = (z2 - z1) / steps;
      for (let i = 0; i <= steps; i++) {
        const z = z1 + i * dz;
        const val = phi(z) / Math.sqrt(2 * Math.PI);
        if (i < steps) area += val * dz;
        shadePts.push(`L ${toX(z).toFixed(1)} ${(base - phi(z) * amp).toFixed(1)}`);
      }
      shadePts.push(`L ${toX(z2).toFixed(1)} ${base} Z`);

      return (
        <g>
          <path d={shadePts.join(' ')} fill={ctx.palette.fillAccent} />
          <path d={curvePts.join(' ')} fill="none" stroke={ctx.palette.primary} strokeWidth={2.8} />
          <line x1={x0} y1={base} x2={x0 + w} y2={base} stroke={ctx.palette.ink} strokeWidth={2} />
          {[-3, -2, -1, 0, 1, 2, 3].map((z) => (
            <g key={z}>
              <line x1={toX(z)} y1={base - 4} x2={toX(z)} y2={base + 6} stroke={ctx.palette.ink} />
              <text x={toX(z)} y={base + 22} textAnchor="middle" fontSize={11} fill={ctx.palette.ink}>
                {formatGermanNumber(mu + z * sigma, 1)}
              </text>
              <text x={toX(z)} y={base + 38} textAnchor="middle" fontSize={10} fill={ctx.palette.muted}>
                {z === 0 ? 'μ' : `${z > 0 ? '+' : ''}${z}σ`}
              </text>
            </g>
          ))}
          <DraggableLabel
            id="nc-area"
            x={320}
            y={60}
            text={`P = ${formatGermanNumber(area * 100, 1)} %`}
            ctx={ctx}
            color={ctx.palette.teal}
            fontSize={15}
          />
        </g>
      );
    },
  },
  {
    id: 'venn-diagram',
    subject: 'math',
    category: 'Daten & Stochastik',
    title: 'Venn-Diagramm (1–3 Mengen)',
    shortDescription: 'Mengendiagramme für 1, 2 oder 3 Mengen (überlappend, disjunkt oder Teilmenge) mit Bereichen & Schattierung.',
    gradeHint: 'Kl. 5–10',
    tags: ['Venn-Diagramm', 'Mengen', 'Schnittmenge', 'Vereinigung', 'Teilmenge'],
    defaultParams: { sets: '2', arrangement: 'overlap', labelA: 'A', labelB: 'B', labelC: 'C', onlyA: '7', bothAB: '4', onlyB: '9', outside: '5', shade: 'intersection' },
    controls: [
      { key: 'sets', label: 'Anzahl Mengen', type: 'radio', group: 'Aufbau', options: [{ value: '1', label: '1 Menge' }, { value: '2', label: '2 Mengen' }, { value: '3', label: '3 Mengen' }] },
      { key: 'arrangement', label: 'Anordnung (bei 2 Mengen)', type: 'radio', group: 'Aufbau', options: [{ value: 'overlap', label: 'Überlappend' }, { value: 'disjoint', label: 'Getrennt' }, { value: 'subset', label: 'B ⊂ A' }] },
      { key: 'shade', label: 'Schattierung', type: 'select', group: 'Darstellung', options: [{ value: 'none', label: 'Keine' }, { value: 'A', label: 'Menge A' }, { value: 'B', label: 'Menge B' }, { value: 'intersection', label: 'Schnittmenge A ∩ B' }, { value: 'union', label: 'Vereinigung A ∪ B' }] },
      { key: 'labelA', label: 'Menge A', type: 'text', group: 'Beschriftung' },
      { key: 'labelB', label: 'Menge B', type: 'text', group: 'Beschriftung' },
      { key: 'onlyA', label: 'Nur A', type: 'text', group: 'Werte' },
      { key: 'bothAB', label: 'A ∩ B', type: 'text', group: 'Werte' },
      { key: 'onlyB', label: 'Nur B', type: 'text', group: 'Werte' },
      { key: 'outside', label: 'Außen (U)', type: 'text', group: 'Werte' },
    ],
    presets: [
      { id: 'two', label: '2 Mengen (Schnittmenge)', params: { sets: '2', arrangement: 'overlap', shade: 'intersection', onlyA: '7', bothAB: '4', onlyB: '9', outside: '5' } },
      { id: 'sub', label: 'Teilmenge (B ⊂ A)', params: { sets: '2', arrangement: 'subset', shade: 'B', onlyA: '12', bothAB: '', onlyB: '5', outside: '3' } },
      { id: 'three', label: '3 Mengen', params: { sets: '3', arrangement: 'overlap', onlyA: '6', bothAB: '3', onlyB: '8', outside: '4' } },
    ],
    renderSvg: (ctx) => {
      const sets = ctx.params.sets || '2';
      const arr = ctx.params.arrangement || 'overlap';
      const sh = ctx.params.shade || 'none';
      const fillA = sh === 'A' || sh === 'union' ? ctx.palette.fillSoft : 'rgba(255,255,255,0.4)';
      const fillB = sh === 'B' || sh === 'union' ? ctx.palette.fillAccent : 'rgba(255,255,255,0.4)';

      if (sets === '1') {
        return (
          <g>
            <rect x={80} y={40} width={480} height={335} rx={16} fill="#FFFFFF" stroke={ctx.palette.ink} strokeWidth={2} />
            <text x={98} y={66} fontSize={14} fontWeight={800} fill={ctx.palette.ink}>Ω / U</text>
            <circle cx={320} cy={208} r={115} fill={fillA} stroke={ctx.palette.primary} strokeWidth={2.6} />
            <DraggableLabel id="vd-a" x={235} y={102} text={String(ctx.params.labelA)} ctx={ctx} color={ctx.palette.primary} fontSize={16} />
            <DraggableLabel id="vd-oa" x={320} y={210} text={String(ctx.params.onlyA)} ctx={ctx} />
            <DraggableLabel id="vd-out" x={520} y={350} text={String(ctx.params.outside)} ctx={ctx} />
          </g>
        );
      }

      if (sets === '2' && arr === 'subset') {
        return (
          <g>
            <rect x={80} y={40} width={480} height={335} rx={16} fill="#FFFFFF" stroke={ctx.palette.ink} strokeWidth={2} />
            <circle cx={320} cy={208} r={126} fill={fillA} stroke={ctx.palette.primary} strokeWidth={2.5} />
            <circle cx={350} cy={220} r={62} fill={fillB} stroke={ctx.palette.teal} strokeWidth={2.5} />
            <DraggableLabel id="vd-a" x={225} y={115} text={String(ctx.params.labelA)} ctx={ctx} color={ctx.palette.primary} fontSize={16} />
            <DraggableLabel id="vd-b" x={350} y={175} text={String(ctx.params.labelB)} ctx={ctx} color={ctx.palette.teal} fontSize={15} />
            <DraggableLabel id="vd-oa" x={245} y={220} text={String(ctx.params.onlyA)} ctx={ctx} />
            <DraggableLabel id="vd-ob" x={350} y={230} text={String(ctx.params.onlyB)} ctx={ctx} />
            <DraggableLabel id="vd-out" x={525} y={350} text={String(ctx.params.outside)} ctx={ctx} />
          </g>
        );
      }

      if (sets === '2' && arr === 'disjoint') {
        return (
          <g>
            <rect x={80} y={40} width={480} height={335} rx={16} fill="#FFFFFF" stroke={ctx.palette.ink} strokeWidth={2} />
            <circle cx={215} cy={208} r={92} fill={fillA} stroke={ctx.palette.primary} strokeWidth={2.5} />
            <circle cx={425} cy={208} r={92} fill={fillB} stroke={ctx.palette.teal} strokeWidth={2.5} />
            <DraggableLabel id="vd-a" x={150} y={108} text={String(ctx.params.labelA)} ctx={ctx} color={ctx.palette.primary} fontSize={16} />
            <DraggableLabel id="vd-b" x={490} y={108} text={String(ctx.params.labelB)} ctx={ctx} color={ctx.palette.teal} fontSize={16} />
            <DraggableLabel id="vd-oa" x={215} y={210} text={String(ctx.params.onlyA)} ctx={ctx} />
            <DraggableLabel id="vd-ob" x={425} y={210} text={String(ctx.params.onlyB)} ctx={ctx} />
            <DraggableLabel id="vd-out" x={525} y={350} text={String(ctx.params.outside)} ctx={ctx} />
          </g>
        );
      }

      const three = sets === '3';
      return (
        <g>
          <rect x={80} y={40} width={480} height={335} rx={16} fill="#FFFFFF" stroke={ctx.palette.ink} strokeWidth={2} />
          <circle cx={260} cy={three ? 185 : 210} r={105} fill={fillA} fillOpacity={0.7} stroke={ctx.palette.primary} strokeWidth={2.4} />
          <circle cx={380} cy={three ? 185 : 210} r={105} fill={fillB} fillOpacity={0.7} stroke={ctx.palette.teal} strokeWidth={2.4} />
          {sh === 'intersection' && !three && (
            <path
              d="M 320 123.5 A 105 105 0 0 1 320 296.5 A 105 105 0 0 1 320 123.5 Z"
              fill={ctx.palette.primary}
              fillOpacity={0.22}
            />
          )}
          {three && (
            <circle cx={320} cy={265} r={95} fill="rgba(243, 146, 0, 0.14)" stroke={ctx.palette.amber} strokeWidth={2.4} />
          )}
          <DraggableLabel id="vd-a" x={180} y={96} text={String(ctx.params.labelA)} ctx={ctx} color={ctx.palette.primary} fontSize={16} />
          <DraggableLabel id="vd-b" x={460} y={96} text={String(ctx.params.labelB)} ctx={ctx} color={ctx.palette.teal} fontSize={16} />
          {three && <DraggableLabel id="vd-c" x={320} y={340} text={String(ctx.params.labelC)} ctx={ctx} color={ctx.palette.amber} fontSize={16} />}
          <DraggableLabel id="vd-oa" x={210} y={205} text={String(ctx.params.onlyA)} ctx={ctx} />
          <DraggableLabel id="vd-ab" x={320} y={three ? 190 : 210} text={String(ctx.params.bothAB)} ctx={ctx} />
          <DraggableLabel id="vd-ob" x={430} y={205} text={String(ctx.params.onlyB)} ctx={ctx} />
          <DraggableLabel id="vd-out" x={525} y={350} text={String(ctx.params.outside)} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'tree-diagram',
    subject: 'math',
    category: 'Daten & Stochastik',
    title: 'Baumdiagramm (Wahrscheinlichkeit)',
    shortDescription: 'Interaktiver Baumdiagramm-Baukasten (1–3 Stufen, bis 4 Äste je Stufe, waagerecht/senkrecht & klickbare Lücken).',
    gradeHint: 'Kl. 7–10',
    tags: ['Baumdiagramm', 'Pfadregel', 'Wahrscheinlichkeit', 'Zufallsexperiment'],
    defaultParams: { tree: createClassicTree('coin') },
    controls: [],
    presets: [
      { id: 'coin', label: 'Münzwurf (2×)', params: { tree: createClassicTree('coin') } },
      { id: 'urn', label: 'Urne (3/5 vs 2/5)', params: { tree: createClassicTree('urn') } },
      { id: 'dice3', label: 'Würfel auf 6 (3 Stufen)', params: { tree: createClassicTree('dice3') } },
    ],
    customEditorComponent: TreeDiagramEditor,
    renderSvg: (ctx) => renderTreeDiagramSvg(getTreeState(ctx.params), ctx.palette, ctx.labelSize, ctx.blankMode),
  },
  {
    id: 'pie-chart',
    subject: 'math',
    category: 'Daten & Stochastik',
    title: 'Kreisdiagramm-Generator',
    shortDescription: 'Kreisdiagramme aus Tabellen, beschriftet mit Namen, Werten, Prozenten oder Mittelpunktswinkeln.',
    gradeHint: 'Kl. 6–9',
    tags: ['Kreisdiagramm', 'Prozent', 'Winkel'],
    defaultParams: { rows: 'Mathe: 40\nPhysik: 25\nChemie: 20\nBiologie: 15', mode: 'percent' },
    controls: [
      { key: 'rows', label: 'Sektoren (Name: Wert)', type: 'textarea', group: 'Daten' },
      { key: 'mode', label: 'Sektor-Beschriftung', type: 'radio', group: 'Anzeige', options: [{ value: 'percent', label: 'Prozent (%)' }, { value: 'angle', label: 'Winkel (°)' }, { value: 'value', label: 'Wert' }] },
    ],
    presets: [{ id: 'faecher', label: 'Lieblingsfächer', params: { rows: 'Mathe: 40\nPhysik: 25\nChemie: 20\nBiologie: 15', mode: 'percent' } }],
    renderSvg: (ctx) => {
      const items = String(ctx.params.rows || '')
        .split('\n')
        .map((l) => l.split(':').map((s) => s.trim()))
        .filter((p) => p.length >= 2 && Number(p[1]) > 0)
        .map(([name, v]) => ({ name, val: Number(v) }));
      const total = items.reduce((s, i) => s + i.val, 0) || 1;
      const colors = ctx.colorMode === 'bw'
        ? ['#E5E7EB', '#D1D5DB', '#9CA3AF', '#F3F4F6', '#6B7280']
        : ['#0B7BA7', '#00A896', '#F39200', '#3B82F6', '#14B8A6'];
      const cx = 250;
      const cy = 210;
      const R = 140;
      let start = -Math.PI / 2;

      return (
        <g>
          {items.map((it, idx) => {
            const frac = it.val / total;
            const ang = frac * Math.PI * 2;
            const end = start + ang;
            const x1 = cx + Math.cos(start) * R;
            const y1 = cy + Math.sin(start) * R;
            const x2 = cx + Math.cos(end) * R;
            const y2 = cy + Math.sin(end) * R;
            const mid = start + ang / 2;
            const large = ang > Math.PI ? 1 : 0;
            const lx = cx + Math.cos(mid) * (R * 0.65);
            const ly = cy + Math.sin(mid) * (R * 0.65);
            const lbl =
              ctx.params.mode === 'angle'
                ? `${Math.round(frac * 360)}°`
                : ctx.params.mode === 'value'
                ? formatGermanNumber(it.val, 1)
                : `${Math.round(frac * 100)} %`;
            start = end;
            return (
              <g key={idx}>
                <path d={`M ${cx} ${cy} L ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2} Z`} fill={colors[idx % colors.length]} fillOpacity={0.85} stroke="#FFFFFF" strokeWidth={2} />
                <DraggableLabel id={`pc-${idx}`} x={lx} y={ly} text={lbl} ctx={ctx} fontSize={12} />
                <rect x={440} y={100 + idx * 34} width={16} height={16} rx={4} fill={colors[idx % colors.length]} />
                <text x={464} y={113 + idx * 34} fontSize={13} fontWeight={600} fill={ctx.palette.ink}>{it.name}</text>
              </g>
            );
          })}
        </g>
      );
    },
  },
];
