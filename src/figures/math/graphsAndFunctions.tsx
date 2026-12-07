import { FigureDefinition } from '../../types/figure';
import { compileMathExpression, formatGermanNumber, parseNumberList } from '../../utils/mathParser';
import { DraggableLabel, mapToSvg, SvgAxes } from '../../utils/svgPrimitives';
import { CompositeShapeEditor } from './editors/CompositeShapeEditor';
import { Composite3DEditor } from './editors/Composite3DEditor';
import { TransformationsEditor } from './editors/TransformationsEditor';

export const MATH_GRAPHS_FIGURES: FigureDefinition[] = [
  {
    id: 'coordinate-grid',
    subject: 'math',
    category: 'Graphen & Funktionen',
    title: 'Koordinatensystem & Funktionsgraphen',
    shortDescription: 'Koordinatengitter mit bis zu 2 Funktionen (linear, quadratisch, trig.), Punkten und Achsenbeschriftung.',
    gradeHint: 'Kl. 6–10',
    tags: ['Koordinatensystem', 'Funktion', 'Gerade', 'Parabel', 'Sinus', 'Punkte'],
    defaultParams: {
      xMin: -6,
      xMax: 6,
      yMin: -5,
      yMax: 5,
      fn1: '0.5x + 1',
      fn2: 'x^2 - 3',
      points: '(2|2); (-2|0)',
      showGrid: true,
      showLabels: true,
    },
    controls: [
      { key: 'fn1', label: 'Funktion f(x)', type: 'text', group: 'Funktionen', placeholder: 'z. B. 2x - 1' },
      { key: 'fn2', label: 'Funktion g(x) (optional)', type: 'text', group: 'Funktionen', placeholder: 'z. B. x^2 - 3' },
      { key: 'points', label: 'Punkte (x|y)', type: 'text', group: 'Funktionen', placeholder: '(2|3); (-1|0)' },
      { key: 'xMin', label: 'x min', type: 'number', group: 'Achsenbereich', step: 1 },
      { key: 'xMax', label: 'x max', type: 'number', group: 'Achsenbereich', step: 1 },
      { key: 'yMin', label: 'y min', type: 'number', group: 'Achsenbereich', step: 1 },
      { key: 'yMax', label: 'y max', type: 'number', group: 'Achsenbereich', step: 1 },
      { key: 'showGrid', label: 'Koordinatengitter anzeigen', type: 'checkbox', group: 'Darstellung' },
      { key: 'showLabels', label: 'Funktionsnamen einblenden', type: 'checkbox', group: 'Darstellung' },
    ],
    presets: [
      { id: 'lin-quad', label: 'Gerade + Parabel', params: { fn1: '0.5x + 1', fn2: 'x^2 - 3', points: '(2|2); (-1,5|-0,75)' } },
      { id: 'trig', label: 'Sinus & Kosinus', params: { xMin: -6, xMax: 6, yMin: -2, yMax: 2, fn1: 'sin(x)', fn2: 'cos(x)', points: '' } },
      { id: 'blank-grid', label: 'Leeres Gitter', params: { fn1: '', fn2: '', points: '', xMin: -5, xMax: 5, yMin: -5, yMax: 5 } },
    ],
    renderSvg: (ctx) => {
      const { xMin, xMax, yMin, yMax, fn1, fn2, points, showGrid, showLabels } = ctx.params;
      const box = {
        x: 68,
        y: 36,
        w: 512,
        h: 336,
        xMin: Number(xMin),
        xMax: Number(xMax),
        yMin: Number(yMin),
        yMax: Number(yMax),
        showGrid: Boolean(showGrid),
      };

      const plotFn = (expr: string, color: string, dashed = false) => {
        if (!expr || !String(expr).trim()) return null;
        const compiled = compileMathExpression(String(expr));
        const segments: string[] = [];
        let cur = '';
        const steps = 220;
        for (let i = 0; i <= steps; i++) {
          const xv = box.xMin + (i / steps) * (box.xMax - box.xMin);
          const yv = compiled(xv);
          if (Number.isFinite(yv) && yv >= box.yMin - 5 && yv <= box.yMax + 5) {
            const px = mapToSvg(xv, box.xMin, box.xMax, box.x, box.w);
            const py = mapToSvg(yv, box.yMin, box.yMax, box.y + box.h, -box.h);
            cur += `${cur ? ' L ' : 'M '}${px.toFixed(1)} ${py.toFixed(1)}`;
          } else if (cur) {
            segments.push(cur);
            cur = '';
          }
        }
        if (cur) segments.push(cur);
        return segments.map((d, idx) => (
          <path
            key={idx}
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={2.6}
            strokeDasharray={dashed ? '7 4' : undefined}
          />
        ));
      };

      const ptMatches = Array.from(String(points || '').matchAll(/\(\s*([-+]?\d+(?:[.,]\d+)?)\s*[|;,]\s*([-+]?\d+(?:[.,]\d+)?)\s*\)/g));

      return (
        <g>
          <defs>
            <clipPath id="coordClip">
              <rect x={box.x} y={box.y} width={box.w} height={box.h} />
            </clipPath>
          </defs>
          <SvgAxes box={box} ctx={ctx} />
          <g clipPath="url(#coordClip)">
            {plotFn(fn1, ctx.palette.primary, false)}
            {plotFn(fn2, ctx.palette.amber, true)}
          </g>
          {ptMatches.map((m, idx) => {
            const pxVal = Number(m[1].replace(',', '.'));
            const pyVal = Number(m[2].replace(',', '.'));
            const px = mapToSvg(pxVal, box.xMin, box.xMax, box.x, box.w);
            const py = mapToSvg(pyVal, box.yMin, box.yMax, box.y + box.h, -box.h);
            const name = String.fromCharCode(65 + idx);
            return (
              <g key={idx}>
                <circle cx={px} cy={py} r={4.5} fill={ctx.palette.teal} stroke="#FFFFFF" strokeWidth={1.5} />
                <DraggableLabel
                  id={`pt-${idx}`}
                  x={px + 12}
                  y={py - 12}
                  text={`${name}(${formatGermanNumber(pxVal, 1)}|${formatGermanNumber(pyVal, 1)})`}
                  ctx={ctx}
                  color={ctx.palette.ink}
                  fontSize={12}
                />
              </g>
            );
          })}
          {showLabels && fn1 && (
            <DraggableLabel id="lbl-f" x={150} y={56} text={`f(x) = ${fn1}`} ctx={ctx} color={ctx.palette.primary} fontSize={13} />
          )}
          {showLabels && fn2 && (
            <DraggableLabel id="lbl-g" x={460} y={56} text={`g(x) = ${fn2}`} ctx={ctx} color={ctx.palette.amber} fontSize={13} />
          )}
        </g>
      );
    },
  },
  {
    id: 'number-line',
    subject: 'math',
    category: 'Graphen & Funktionen',
    title: 'Zahlengerade & Intervalle',
    shortDescription: 'Zahlengerade mit beliebigem Bereich, Punkten, offenen/geschlossenen Intervallen und Ungleichungen.',
    gradeHint: 'Kl. 5–8',
    tags: ['Zahlengerade', 'Zahlenstrahl', 'Ungleichung', 'Intervall', 'Ganze Zahlen'],
    defaultParams: {
      min: -5,
      max: 8,
      step: 1,
      points: '-3; 1,5; 5',
      intervalStart: -1,
      intervalEnd: 4,
      showInterval: true,
      leftClosed: true,
      rightClosed: false,
    },
    controls: [
      { key: 'min', label: 'Startwert', type: 'number', group: 'Skala', step: 1 },
      { key: 'max', label: 'Endwert', type: 'number', group: 'Skala', step: 1 },
      { key: 'step', label: 'Schrittweite', type: 'number', group: 'Skala', min: 0.1, step: 0.5 },
      { key: 'points', label: 'Markierte Punkte (mit ; trennen)', type: 'text', group: 'Punkte' },
      { key: 'showInterval', label: 'Intervall / Ungleichung einzeichnen', type: 'checkbox', group: 'Intervall' },
      { key: 'intervalStart', label: 'Intervall von', type: 'number', group: 'Intervall', showIf: (p) => Boolean(p.showInterval) },
      { key: 'intervalEnd', label: 'Intervall bis', type: 'number', group: 'Intervall', showIf: (p) => Boolean(p.showInterval) },
      { key: 'leftClosed', label: 'Links eingeschlossen (●)', type: 'checkbox', group: 'Intervall', showIf: (p) => Boolean(p.showInterval) },
      { key: 'rightClosed', label: 'Rechts eingeschlossen (●)', type: 'checkbox', group: 'Intervall', showIf: (p) => Boolean(p.showInterval) },
    ],
    presets: [
      { id: 'ganze', label: 'Ganze Zahlen', params: { min: -6, max: 6, step: 1, points: '-4; 0; 3', showInterval: false } },
      { id: 'intervall', label: 'Ungleichung -1 ≤ x < 4', params: { min: -4, max: 6, step: 1, points: '', showInterval: true, intervalStart: -1, intervalEnd: 4, leftClosed: true, rightClosed: false } },
      { id: 'dezimal', label: 'Dezimalzahlen', params: { min: 0, max: 2, step: 0.2, points: '0,4; 1,3', showInterval: false } },
    ],
    renderSvg: (ctx) => {
      const min = Number(ctx.params.min);
      const max = Number(ctx.params.max);
      const step = Math.max(0.1, Number(ctx.params.step || 1));
      const x1 = 56;
      const x2 = 584;
      const cy = 220;
      const toX = (v: number) => mapToSvg(v, min, max, x1, x2 - x1);
      const ticks: number[] = [];
      for (let v = min; v <= max + 1e-6; v += step) {
        ticks.push(Number(v.toFixed(3)));
        if (ticks.length > 40) break;
      }
      const pts = parseNumberList(String(ctx.params.points || ''));
      const iStart = Number(ctx.params.intervalStart);
      const iEnd = Number(ctx.params.intervalEnd);

      return (
        <g>
          <line x1={x1 - 16} y1={cy} x2={x2 + 16} y2={cy} stroke={ctx.palette.ink} strokeWidth={2.4} />
          <polygon points={`${x2 + 24},${cy} ${x2 + 12},${cy - 6} ${x2 + 12},${cy + 6}`} fill={ctx.palette.ink} />
          <polygon points={`${x1 - 24},${cy} ${x1 - 12},${cy - 6} ${x1 - 12},${cy + 6}`} fill={ctx.palette.ink} />

          {ticks.map((v) => {
            const px = toX(v);
            return (
              <g key={v}>
                <line x1={px} y1={cy - 9} x2={px} y2={cy + 9} stroke={ctx.palette.ink} strokeWidth={1.8} />
                <DraggableLabel id={`nl-${v}`} x={px} y={cy + 28} text={formatGermanNumber(v, 2)} ctx={ctx} fontSize={12} />
              </g>
            );
          })}

          {ctx.params.showInterval && (
            <g>
              <line x1={toX(iStart)} y1={cy - 44} x2={toX(iEnd)} y2={cy - 44} stroke={ctx.palette.primary} strokeWidth={4} />
              <circle cx={toX(iStart)} cy={cy - 44} r={6} fill={ctx.params.leftClosed ? ctx.palette.primary : '#FFFFFF'} stroke={ctx.palette.primary} strokeWidth={2.4} />
              <circle cx={toX(iEnd)} cy={cy - 44} r={6} fill={ctx.params.rightClosed ? ctx.palette.primary : '#FFFFFF'} stroke={ctx.palette.primary} strokeWidth={2.4} />
              <DraggableLabel
                id="nl-int"
                x={(toX(iStart) + toX(iEnd)) / 2}
                y={cy - 70}
                text={`${formatGermanNumber(iStart, 1)} ${ctx.params.leftClosed ? '≤' : '<'} x ${ctx.params.rightClosed ? '≤' : '<'} ${formatGermanNumber(iEnd, 1)}`}
                ctx={ctx}
                color={ctx.palette.primary}
              />
            </g>
          )}

          {pts.map((p, idx) => (
            <g key={`p-${idx}`}>
              <circle cx={toX(p)} cy={cy} r={6} fill={ctx.palette.amber} stroke="#FFFFFF" strokeWidth={1.6} />
              <DraggableLabel id={`nlp-${idx}`} x={toX(p)} y={cy - 22} text={formatGermanNumber(p, 2)} ctx={ctx} color={ctx.palette.amber} fontSize={12} />
            </g>
          ))}
        </g>
      );
    },
  },
  {
    id: 'mapping-diagram',
    subject: 'math',
    category: 'Graphen & Funktionen',
    title: 'Zuordnungs- & Pfeildiagramm',
    shortDescription: 'Eingabewerte (x) und Ausgabewerte (y) in Mengenscheiben mit Zuordnungspfeilen.',
    gradeHint: 'Kl. 7–9',
    tags: ['Zuordnung', 'Funktion', 'Pfeildiagramm', 'Definitionsmenge', 'Wertemenge'],
    defaultParams: {
      leftTitle: 'x (Eingabe)',
      rightTitle: 'y (Ausgabe)',
      pairs: '-2 -> 4\n-1 -> 1\n0 -> 0\n1 -> 1\n2 -> 4',
    },
    controls: [
      { key: 'leftTitle', label: 'Linke Menge', type: 'text', group: 'Beschriftung' },
      { key: 'rightTitle', label: 'Rechte Menge', type: 'text', group: 'Beschriftung' },
      { key: 'pairs', label: 'Zuordnungen (je Zeile: x -> y)', type: 'textarea', group: 'Werte' },
    ],
    presets: [
      { id: 'quad', label: 'Funktion x ↦ x²', params: { leftTitle: 'x', rightTitle: 'x²', pairs: '-2 -> 4\n-1 -> 1\n0 -> 0\n1 -> 1\n2 -> 4' } },
      { id: 'none', label: 'Keine Funktion', params: { leftTitle: 'Person', rightTitle: 'Hobby', pairs: 'Mia -> Fußball\nMia -> Klavier\nLeo -> Schach' } },
    ],
    renderSvg: (ctx) => {
      const lines = String(ctx.params.pairs || '')
        .split('\n')
        .map((l) => l.split(/->|↦|=>/).map((s) => s.trim()))
        .filter((p) => p.length >= 2 && p[0] && p[1]);
      const leftVals = Array.from(new Set(lines.map((p) => p[0])));
      const rightVals = Array.from(new Set(lines.map((p) => p[1])));
      const ly = (i: number) => 120 + (i * 220) / Math.max(1, leftVals.length - 1 || 1);
      const ry = (i: number) => 120 + (i * 220) / Math.max(1, rightVals.length - 1 || 1);

      return (
        <g>
          <ellipse cx={185} cy={225} rx={86} ry={145} fill={ctx.palette.fillSoft} stroke={ctx.palette.primary} strokeWidth={2.2} />
          <ellipse cx={455} cy={225} rx={86} ry={145} fill={ctx.palette.fillAccent} stroke={ctx.palette.teal} strokeWidth={2.2} />
          <DraggableLabel id="md-l" x={185} y={54} text={String(ctx.params.leftTitle)} ctx={ctx} color={ctx.palette.primary} />
          <DraggableLabel id="md-r" x={455} y={54} text={String(ctx.params.rightTitle)} ctx={ctx} color={ctx.palette.teal} />

          {lines.map(([l, r], idx) => {
            const li = leftVals.indexOf(l);
            const ri = rightVals.indexOf(r);
            const y1 = leftVals.length === 1 ? 225 : ly(li);
            const y2 = rightVals.length === 1 ? 225 : ry(ri);
            return (
              <line
                key={idx}
                x1={222}
                y1={y1}
                x2={416}
                y2={y2}
                stroke={ctx.palette.ink}
                strokeWidth={1.8}
                markerEnd="url(#mdArrow)"
              />
            );
          })}
          <defs>
            <marker id="mdArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <polygon points="0 0, 8 4, 0 8" fill={ctx.palette.ink} />
            </marker>
          </defs>

          {leftVals.map((v, i) => {
            const py = leftVals.length === 1 ? 225 : ly(i);
            return (
              <g key={`lv-${v}`}>
                <circle cx={216} cy={py} r={4} fill={ctx.palette.primary} />
                <DraggableLabel id={`ml-${i}`} x={175} y={py} text={v} ctx={ctx} fontSize={13} />
              </g>
            );
          })}
          {rightVals.map((v, i) => {
            const py = rightVals.length === 1 ? 225 : ry(i);
            return (
              <g key={`rv-${v}`}>
                <circle cx={424} cy={py} r={4} fill={ctx.palette.teal} />
                <DraggableLabel id={`mr-${i}`} x={465} y={py} text={v} ctx={ctx} fontSize={13} />
              </g>
            );
          })}
        </g>
      );
    },
  },
  {
    id: 'table-of-values',
    subject: 'math',
    category: 'Graphen & Funktionen',
    title: 'Wertetabelle-Generator',
    shortDescription: 'Horizontale oder vertikale Wertetabelle aus einer Funktionsvorschrift mit ausblendbaren Feldern für Tests.',
    gradeHint: 'Kl. 7–10',
    tags: ['Wertetabelle', 'Funktion', 'Zuordnung', 'Lückentest'],
    defaultParams: {
      expr: '2x - 1',
      xValues: '-2; -1; 0; 1; 2; 3',
      hideEverySecond: false,
      orientation: 'horizontal',
    },
    controls: [
      { key: 'expr', label: 'Funktionsgleichung f(x)', type: 'text', group: 'Regel' },
      { key: 'xValues', label: 'x-Werte (mit ; trennen)', type: 'text', group: 'Regel' },
      { key: 'orientation', label: 'Ausrichtung', type: 'radio', group: 'Layout', options: [{ value: 'horizontal', label: 'Waagerecht' }, { value: 'vertical', label: 'Senkrecht' }] },
      { key: 'hideEverySecond', label: 'Lücken für Schüler lassen', type: 'checkbox', group: 'Layout' },
    ],
    presets: [
      { id: 'lin', label: 'Linear 2x − 1', params: { expr: '2x - 1', xValues: '-2; -1; 0; 1; 2; 3', hideEverySecond: true } },
      { id: 'quad', label: 'Quadratisch x²', params: { expr: 'x^2', xValues: '-3; -2; -1; 0; 1; 2; 3', hideEverySecond: false } },
    ],
    renderSvg: (ctx) => {
      const fn = compileMathExpression(String(ctx.params.expr || 'x'));
      const xs = parseNumberList(String(ctx.params.xValues || '-2; -1; 0; 1; 2')).slice(0, 9);
      const horiz = ctx.params.orientation !== 'vertical';

      if (horiz) {
        const cols = xs.length + 1;
        const cw = Math.min(72, 540 / cols);
        const startX = 320 - (cols * cw) / 2;
        return (
          <g>
            <DraggableLabel id="tv-title" x={320} y={82} text={`Wertetabelle zu f(x) = ${ctx.params.expr}`} ctx={ctx} fontSize={15} />
            <rect x={startX} y={135} width={cols * cw} height={110} rx={8} fill="#FFFFFF" stroke={ctx.palette.ink} strokeWidth={2} />
            <line x1={startX} y1={190} x2={startX + cols * cw} y2={190} stroke={ctx.palette.ink} strokeWidth={1.8} />
            <rect x={startX} y={135} width={cw} height={110} fill={ctx.palette.fillSoft} opacity={0.6} />
            <text x={startX + cw / 2} y={163} textAnchor="middle" fontSize={14} fontWeight={700} fill={ctx.palette.ink}>x</text>
            <text x={startX + cw / 2} y={218} textAnchor="middle" fontSize={14} fontWeight={700} fill={ctx.palette.primary}>f(x)</text>
            {xs.map((xv, i) => {
              const cx = startX + (i + 1) * cw;
              const yv = fn(xv);
              const hide = ctx.blankMode || (ctx.params.hideEverySecond && i % 2 === 1);
              return (
                <g key={i}>
                  <line x1={cx} y1={135} x2={cx} y2={245} stroke={ctx.palette.ink} strokeWidth={1.4} />
                  <text x={cx + cw / 2} y={163} textAnchor="middle" fontSize={13} fontWeight={600} fill={ctx.palette.ink}>{formatGermanNumber(xv, 2)}</text>
                  <text x={cx + cw / 2} y={218} textAnchor="middle" fontSize={13} fontWeight={700} fill={ctx.palette.primary}>
                    {hide ? '___' : formatGermanNumber(yv, 2)}
                  </text>
                </g>
              );
            })}
          </g>
        );
      }

      const rh = Math.min(40, 290 / Math.max(2, xs.length + 1));
      const top = 70;
      return (
        <g>
          <rect x={210} y={top} width={220} height={(xs.length + 1) * rh} rx={8} fill="#FFFFFF" stroke={ctx.palette.ink} strokeWidth={2} />
          <line x1={320} y1={top} x2={320} y2={top + (xs.length + 1) * rh} stroke={ctx.palette.ink} strokeWidth={1.6} />
          <text x={265} y={top + rh / 2 + 4} textAnchor="middle" fontSize={14} fontWeight={700} fill={ctx.palette.ink}>x</text>
          <text x={375} y={top + rh / 2 + 4} textAnchor="middle" fontSize={14} fontWeight={700} fill={ctx.palette.primary}>f(x)</text>
          {xs.map((xv, i) => {
            const ry = top + (i + 1) * rh;
            const hide = ctx.blankMode || (ctx.params.hideEverySecond && i % 2 === 1);
            return (
              <g key={i}>
                <line x1={210} y1={ry} x2={430} y2={ry} stroke={ctx.palette.ink} strokeWidth={1.3} />
                <text x={265} y={ry + rh / 2 + 4} textAnchor="middle" fontSize={13} fill={ctx.palette.ink}>{formatGermanNumber(xv, 2)}</text>
                <text x={375} y={ry + rh / 2 + 4} textAnchor="middle" fontSize={13} fontWeight={700} fill={ctx.palette.primary}>
                  {hide ? '___' : formatGermanNumber(fn(xv), 2)}
                </text>
              </g>
            );
          })}
        </g>
      );
    },
  },
  {
    id: 'composite-shape',
    subject: 'math',
    category: 'Editoren (Interaktiv)',
    title: 'Zusammengesetzte Flächen-Editor',
    shortDescription: 'L-Formen & beliebige Flächen aus Rechtecken, Dreiecken und Halbkreisen interaktiv zusammensetzen.',
    gradeHint: 'Kl. 6–9',
    isEditor: true,
    tags: ['Flächeninhalt', 'Umfang', 'Zusammengesetzte Fläche', 'Editor'],
    defaultParams: {},
    controls: [],
    presets: [],
    renderSvg: () => null,
    customEditorComponent: CompositeShapeEditor,
  },
  {
    id: 'composite-3d-shape',
    subject: 'math',
    category: 'Editoren (Interaktiv)',
    title: 'Zusammengesetzte 3D-Körper-Editor',
    shortDescription: '3D-Körper aus Quadern, Zylindern, Pyramiden & Kegeln zusammenbauen oder Ausschnitte abziehen.',
    gradeHint: 'Kl. 8–10',
    isEditor: true,
    tags: ['Volumen', '3D-Körper', 'Zusammengesetzte Körper', 'Editor'],
    defaultParams: {},
    controls: [],
    presets: [],
    renderSvg: () => null,
    customEditorComponent: Composite3DEditor,
  },
  {
    id: 'transformations',
    subject: 'math',
    category: 'Editoren (Interaktiv)',
    title: 'Geometrische Transformationen-Editor',
    shortDescription: 'Polygone ins Koordinatensystem klicken und verschieben, spiegeln, drehen oder zentrisch strecken.',
    gradeHint: 'Kl. 6–9',
    isEditor: true,
    tags: ['Verschiebung', 'Spiegelung', 'Drehung', 'Streckung', 'Kongruenz'],
    defaultParams: { op: 'translate', dx: 3, dy: 2, k: 1.5, showImage: true },
    controls: [],
    presets: [],
    renderSvg: () => null,
    customEditorComponent: TransformationsEditor,
  },
];
