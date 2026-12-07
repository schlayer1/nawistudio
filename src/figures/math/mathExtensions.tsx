import { FigureDefinition } from '../../types/figure';
import { formatGermanNumber } from '../../utils/mathParser';
import { DraggableLabel, SvgRightAngle } from '../../utils/svgPrimitives';

export const MATH_EXTENSIONS_FIGURES: FigureDefinition[] = [
  {
    id: 'fractions-visual',
    subject: 'math',
    category: 'Brüche, Prozent & Sätze (Erweiterung)',
    title: 'Bruchstreifen & Bruchkreise',
    shortDescription: 'Visuelle Darstellung zweier Brüche als Kreis- oder Streifenmodell zum Vergleichen und Erweitern.',
    gradeHint: 'Kl. 5–6',
    isExtension: true,
    tags: ['Brüche', 'Bruchstreifen', 'Bruchkreis', 'Erweitern', 'Kürzen'],
    defaultParams: { mode: 'circle', num1: 3, den1: 4, num2: 6, den2: 8, compare: true },
    controls: [
      { key: 'mode', label: 'Darstellung', type: 'radio', group: 'Typ', options: [{ value: 'circle', label: 'Bruchkreise' }, { value: 'bar', label: 'Bruchstreifen' }] },
      { key: 'num1', label: 'Zähler 1', type: 'number', min: 0, max: 16, group: 'Bruch 1' },
      { key: 'den1', label: 'Nenner 1', type: 'number', min: 1, max: 16, group: 'Bruch 1' },
      { key: 'compare', label: 'Zweiten Bruch vergleichen', type: 'checkbox', group: 'Bruch 2' },
      { key: 'num2', label: 'Zähler 2', type: 'number', min: 0, max: 16, group: 'Bruch 2', showIf: (p) => Boolean(p.compare) },
      { key: 'den2', label: 'Nenner 2', type: 'number', min: 1, max: 16, group: 'Bruch 2', showIf: (p) => Boolean(p.compare) },
    ],
    presets: [
      { id: 'erw', label: 'Erweitern 3/4 = 6/8', params: { mode: 'circle', num1: 3, den1: 4, num2: 6, den2: 8, compare: true } },
      { id: 'streifen', label: 'Bruchstreifen 2/3 vs 4/6', params: { mode: 'bar', num1: 2, den1: 3, num2: 4, den2: 6, compare: true } },
    ],
    renderSvg: (ctx) => {
      const n1 = Math.max(0, Number(ctx.params.num1 || 0));
      const d1 = Math.max(1, Math.min(20, Number(ctx.params.den1 || 4)));
      const n2 = Math.max(0, Number(ctx.params.num2 || 0));
      const d2 = Math.max(1, Math.min(20, Number(ctx.params.den2 || 8)));

      const drawCircle = (cx: number, cy: number, n: number, d: number, id: string) => {
        const R = 95;
        return (
          <g>
            {Array.from({ length: d }).map((_, i) => {
              const a1 = -Math.PI / 2 + (i / d) * Math.PI * 2;
              const a2 = -Math.PI / 2 + ((i + 1) / d) * Math.PI * 2;
              const x1 = cx + Math.cos(a1) * R;
              const y1 = cy + Math.sin(a1) * R;
              const x2 = cx + Math.cos(a2) * R;
              const y2 = cy + Math.sin(a2) * R;
              const filled = i < n;
              return (
                <path
                  key={i}
                  d={`M ${cx} ${cy} L ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2} Z`}
                  fill={filled ? ctx.palette.primary : '#FFFFFF'}
                  fillOpacity={filled ? 0.78 : 1}
                  stroke={ctx.palette.ink}
                  strokeWidth={1.8}
                />
              );
            })}
            <DraggableLabel id={id} x={cx} y={cy + R + 28} text={`${n} / ${d}`} ctx={ctx} fontSize={16} />
          </g>
        );
      };

      if (ctx.params.mode === 'bar') {
        const drawBar = (y: number, n: number, d: number, id: string) => {
          const w = 440;
          const cw = w / d;
          return (
            <g>
              {Array.from({ length: d }).map((_, i) => (
                <rect
                  key={i}
                  x={100 + i * cw}
                  y={y}
                  width={cw}
                  height={56}
                  fill={i < n ? ctx.palette.teal : '#FFFFFF'}
                  fillOpacity={i < n ? 0.8 : 1}
                  stroke={ctx.palette.ink}
                  strokeWidth={1.8}
                />
              ))}
              <DraggableLabel id={id} x={320} y={y + 80} text={`${n} / ${d}`} ctx={ctx} fontSize={15} />
            </g>
          );
        };
        return (
          <g>
            {drawBar(100, n1, d1, 'fb-1')}
            {ctx.params.compare && drawBar(235, n2, d2, 'fb-2')}
          </g>
        );
      }

      return (
        <g>
          {drawCircle(ctx.params.compare ? 190 : 320, 200, n1, d1, 'fc-1')}
          {ctx.params.compare && drawCircle(450, 200, n2, d2, 'fc-2')}
        </g>
      );
    },
  },
  {
    id: 'percentage-bar',
    subject: 'math',
    category: 'Brüche, Prozent & Sätze (Erweiterung)',
    title: 'Prozentstreifen & Zinsbalken',
    shortDescription: 'Visualisiert Grundwert (100 %), Prozentwert und Prozentsatz als Streifendiagramm.',
    gradeHint: 'Kl. 7–8',
    isExtension: true,
    tags: ['Prozentrechnung', 'Grundwert', 'Prozentwert', 'Prozentstreifen'],
    defaultParams: { grundwert: 250, prozent: 35, unit: '€' },
    controls: [
      { key: 'grundwert', label: 'Grundwert G (100 %)', type: 'number', min: 1, group: 'Werte' },
      { key: 'prozent', label: 'Prozentsatz p (%)', type: 'slider', min: 5, max: 100, step: 5, unit: '%', group: 'Werte' },
      { key: 'unit', label: 'Einheit', type: 'text', group: 'Werte' },
    ],
    presets: [{ id: 'rabatt', label: '35 % von 250 €', params: { grundwert: 250, prozent: 35, unit: '€' } }],
    renderSvg: (ctx) => {
      const G = Number(ctx.params.grundwert || 100);
      const p = Number(ctx.params.prozent || 35);
      const W = (G * p) / 100;
      const x = 70;
      const w = 500;
      const partW = (p / 100) * w;
      return (
        <g>
          <rect x={x} y={170} width={w} height={64} rx={8} fill="#FFFFFF" stroke={ctx.palette.ink} strokeWidth={2.2} />
          <rect x={x} y={170} width={partW} height={64} rx={8} fill={ctx.palette.primary} fillOpacity={0.82} stroke={ctx.palette.ink} strokeWidth={2} />
          {[0, 25, 50, 75, 100].map((t) => (
            <g key={t}>
              <line x1={x + (t / 100) * w} y1={234} x2={x + (t / 100) * w} y2={248} stroke={ctx.palette.ink} />
              <text x={x + (t / 100) * w} y={266} textAnchor="middle" fontSize={12} fill={ctx.palette.muted}>{t} %</text>
            </g>
          ))}
          <DraggableLabel id="pb-w" x={x + partW / 2} y={144} text={`W = ${formatGermanNumber(W, 2)} ${ctx.params.unit} (${p} %)`} ctx={ctx} color={ctx.palette.primary} />
          <DraggableLabel id="pb-g" x={320} y={310} text={`Grundwert G = ${formatGermanNumber(G, 2)} ${ctx.params.unit} (100 %)`} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'pythagoras-squares',
    subject: 'math',
    category: 'Brüche, Prozent & Sätze (Erweiterung)',
    title: 'Satz des Pythagoras (Flächenbeweis)',
    shortDescription: 'Rechtwinkliges Dreieck mit den Kathetenquadraten a², b² und dem Hypotenusenquadrat c².',
    gradeHint: 'Kl. 9–10',
    isExtension: true,
    tags: ['Pythagoras', 'Kathete', 'Hypotenuse', 'Rechtwinkliges Dreieck'],
    defaultParams: { a: 3, b: 4, showValues: true },
    controls: [
      { key: 'a', label: 'Kathete a', type: 'slider', min: 2, max: 5, step: 0.5, unit: 'cm', group: 'Katheten' },
      { key: 'b', label: 'Kathete b', type: 'slider', min: 2, max: 5, step: 0.5, unit: 'cm', group: 'Katheten' },
      { key: 'showValues', label: 'Flächeninhalte anzeigen', type: 'checkbox', group: 'Darstellung' },
    ],
    presets: [{ id: '345', label: '3 – 4 – 5 Dreieck', params: { a: 3, b: 4, showValues: true } }],
    renderSvg: (ctx) => {
      const s = 26;
      const a = Number(ctx.params.a || 3) * s;
      const b = Number(ctx.params.b || 4) * s;
      const Ax = 255;
      const Ay = 235;
      const Bx = Ax + b;
      const By = Ay;
      const Cx = Ax;
      const Cy = Ay - a;
      const cVal = Math.hypot(ctx.params.a, ctx.params.b);
      // Hypotenusenquadrat nach außen (Normalenvektor von B->C)
      const dx = Cx - Bx;
      const dy = Cy - By;
      const nx = dy;
      const ny = -dx;
      const D = { x: Cx + nx, y: Cy + ny };
      const E = { x: Bx + nx, y: By + ny };

      return (
        <g>
          {/* Kathetenquadrat a² links */}
          <rect x={Ax - a} y={Cy} width={a} height={a} fill={ctx.palette.fillSoft} stroke={ctx.palette.primary} strokeWidth={2} />
          {/* Kathetenquadrat b² unten */}
          <rect x={Ax} y={Ay} width={b} height={b} fill={ctx.palette.fillAccent} stroke={ctx.palette.teal} strokeWidth={2} />
          {/* Hypotenusenquadrat c² */}
          <polygon points={`${Bx},${By} ${Cx},${Cy} ${D.x},${D.y} ${E.x},${E.y}`} fill="#FEF7EE" stroke={ctx.palette.amber} strokeWidth={2} />
          {/* Dreieck */}
          <polygon points={`${Ax},${Ay} ${Bx},${By} ${Cx},${Cy}`} fill="#FFFFFF" stroke={ctx.palette.ink} strokeWidth={2.5} />
          <SvgRightAngle vx={Ax} vy={Ay} angle1={0} angle2={-Math.PI / 2} color={ctx.palette.ink} size={12} />

          <DraggableLabel id="py-a" x={Ax - a / 2} y={Cy + a / 2} text={ctx.params.showValues ? `a² = ${formatGermanNumber(ctx.params.a ** 2, 1)}` : 'a²'} ctx={ctx} color={ctx.palette.primary} />
          <DraggableLabel id="py-b" x={Ax + b / 2} y={Ay + b / 2} text={ctx.params.showValues ? `b² = ${formatGermanNumber(ctx.params.b ** 2, 1)}` : 'b²'} ctx={ctx} color={ctx.palette.teal} />
          <DraggableLabel id="py-c" x={(Bx + D.x) / 2} y={(By + D.y) / 2} text={ctx.params.showValues ? `c² = ${formatGermanNumber(cVal ** 2, 1)}` : 'c²'} ctx={ctx} color={ctx.palette.amber} />
        </g>
      );
    },
  },
  {
    id: 'orthographic-views',
    subject: 'math',
    category: 'Brüche, Prozent & Sätze (Erweiterung)',
    title: 'Dreitafelprojektion (Vorne / Seite / Oben)',
    shortDescription: 'Bauklotz-Körper als Vorder-, Seiten- und Draufsicht zur Schulung des räumlichen Vorstellungsvermögens.',
    gradeHint: 'Kl. 6–9',
    isExtension: true,
    tags: ['Dreitafelprojektion', 'Ansichten', 'Draufsicht', 'Vorderansicht'],
    defaultParams: { pattern: 'l-tower' },
    controls: [
      {
        key: 'pattern',
        label: 'Körper-Vorlage',
        type: 'radio',
        group: 'Körper',
        options: [
          { value: 'l-tower', label: 'L-Turm (3-2-1)' },
          { value: 'bridge', label: 'Torbogen' },
          { value: 'stairs', label: 'Treppe' },
        ],
      },
    ],
    presets: [{ id: 'l', label: 'L-Turm', params: { pattern: 'l-tower' } }],
    renderSvg: (ctx) => {
      const s = 34;
      const drawGridCells = (ox: number, oy: number, cells: [number, number][], title: string, id: string) => (
        <g>
          {cells.map(([cx, cy], idx) => (
            <rect key={idx} x={ox + cx * s} y={oy - (cy + 1) * s} width={s} height={s} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
          ))}
          <DraggableLabel id={id} x={ox + s * 1.5} y={oy + 24} text={title} ctx={ctx} fontSize={13} />
        </g>
      );

      const pat = ctx.params.pattern || 'l-tower';
      const front: [number, number][] =
        pat === 'bridge'
          ? [[0, 0], [0, 1], [1, 1], [2, 0], [2, 1]]
          : pat === 'stairs'
          ? [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [2, 2]]
          : [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]];
      const side: [number, number][] =
        pat === 'bridge'
          ? [[0, 0], [0, 1]]
          : pat === 'stairs'
          ? [[0, 0], [0, 1], [0, 2]]
          : [[0, 0], [0, 1], [0, 2], [1, 0]];
      const top: [number, number][] =
        pat === 'bridge'
          ? [[0, 0], [1, 0], [2, 0]]
          : pat === 'stairs'
          ? [[0, 0], [1, 0], [2, 0]]
          : [[0, 0], [1, 0], [2, 0], [0, 1]];

      return (
        <g>
          {drawGridCells(80, 240, front, 'Vorderansicht', 'ov-f')}
          {drawGridCells(270, 240, side, 'Seitenansicht', 'ov-s')}
          {drawGridCells(445, 240, top, 'Draufsicht (von oben)', 'ov-t')}
        </g>
      );
    },
  },
];
