import { FigureDefinition } from '../../types/figure';
import { formatGermanNumber } from '../../utils/mathParser';
import { DraggableLabel, SvgAngleArc, SvgArrow, SvgRightAngle } from '../../utils/svgPrimitives';

export const MATH_GEOMETRY_FIGURES: FigureDefinition[] = [
  {
    id: 'triangle',
    subject: 'math',
    category: 'Ebene Geometrie',
    title: 'Dreieck-Generator (maßstäblich)',
    shortDescription: 'Dreiecke aus Seitenlängen und Winkeln maßstäblich gezeichnet, mit Höhen, rechtem Winkel und ziehbaren Beschriftungen.',
    gradeHint: 'Kl. 6–9',
    tags: ['Dreieck', 'Winkel', 'Seiten', 'Höhe', 'Rechtwinklig'],
    defaultParams: {
      a: 6,
      b: 5,
      gamma: 65,
      showHeight: true,
      showAngles: true,
      showRightAngle: false,
      labelA: 'a',
      labelB: 'b',
      labelC: 'c',
    },
    controls: [
      { key: 'a', label: 'Seite c / Grundseite', type: 'slider', min: 2, max: 10, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'b', label: 'Seite b', type: 'slider', min: 2, max: 10, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'gamma', label: 'Winkel α (bei A)', type: 'slider', min: 20, max: 140, step: 1, unit: '°', group: 'Maße' },
      { key: 'showHeight', label: 'Höhe h_c einzeichnen', type: 'checkbox', group: 'Darstellung' },
      { key: 'showAngles', label: 'Winkelbögen anzeigen', type: 'checkbox', group: 'Darstellung' },
      { key: 'labelA', label: 'Beschriftung a', type: 'text', group: 'Beschriftung' },
      { key: 'labelB', label: 'Beschriftung b', type: 'text', group: 'Beschriftung' },
      { key: 'labelC', label: 'Beschriftung c', type: 'text', group: 'Beschriftung' },
    ],
    presets: [
      { id: 'right', label: 'Rechtwinkliges Dreieck', params: { a: 7, b: 4.5, gamma: 90, showHeight: false, showAngles: true, labelA: 'a', labelB: '4,5 cm', labelC: '7 cm' } },
      { id: 'iso', label: 'Gleichschenkliges Dreieck', params: { a: 6, b: 6, gamma: 60, showHeight: true, showAngles: true, labelA: '6 cm', labelB: '6 cm', labelC: '6 cm' } },
    ],
    renderSvg: (ctx) => {
      const cLen = Number(ctx.params.a || 6);
      const bLen = Number(ctx.params.b || 5);
      const alphaRad = ((Number(ctx.params.gamma || 65)) * Math.PI) / 180;
      const scale = 38;
      const Ax = 160;
      const Ay = 320;
      const Bx = Ax + cLen * scale;
      const By = Ay;
      const Cx = Ax + Math.cos(alphaRad) * bLen * scale;
      const Cy = Ay - Math.sin(alphaRad) * bLen * scale;

      const aLen = Math.hypot(Bx - Cx, By - Cy) / scale;
      const betaDeg = (Math.atan2(Ay - Cy, Bx - Cx) * 180) / Math.PI;
      const gammaDeg = 180 - Number(ctx.params.gamma) - betaDeg;

      return (
        <g>
          <polygon
            points={`${Ax},${Ay} ${Bx},${By} ${Cx},${Cy}`}
            fill={ctx.palette.fillSoft}
            stroke={ctx.palette.ink}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          {ctx.params.showHeight && (
            <>
              <line x1={Cx} y1={Cy} x2={Cx} y2={Ay} stroke={ctx.palette.primary} strokeWidth={1.8} strokeDasharray="5 4" />
              <SvgRightAngle vx={Cx} vy={Ay} angle1={0} angle2={-Math.PI / 2} color={ctx.palette.primary} size={11} />
              <DraggableLabel id="tri-hc" x={Cx + 14} y={(Cy + Ay) / 2} text="h" ctx={ctx} color={ctx.palette.primary} fontStyle="italic" />
            </>
          )}
          {ctx.params.showAngles && (
            <>
              {Math.abs(Number(ctx.params.gamma) - 90) < 0.5 ? (
                <SvgRightAngle vx={Ax} vy={Ay} angle1={0} angle2={-Math.PI / 2} color={ctx.palette.amber} />
              ) : (
                <>
                  <SvgAngleArc vx={Ax} vy={Ay} startAngle={-alphaRad} endAngle={0} radius={28} color={ctx.palette.amber} />
                  <DraggableLabel id="tri-al" x={Ax + 36} y={Ay - 14} text={`${ctx.params.gamma}°`} ctx={ctx} color={ctx.palette.amber} fontSize={12} />
                </>
              )}
              <SvgAngleArc vx={Bx} vy={By} startAngle={Math.PI} endAngle={Math.PI + (betaDeg * Math.PI) / 180} radius={26} color={ctx.palette.teal} />
              <DraggableLabel id="tri-be" x={Bx - 36} y={By - 14} text={`${Math.round(betaDeg)}°`} ctx={ctx} color={ctx.palette.teal} fontSize={12} />
              <DraggableLabel id="tri-ga" x={Cx} y={Cy + 28} text={`${Math.round(gammaDeg)}°`} ctx={ctx} color={ctx.palette.muted} fontSize={12} />
            </>
          )}
          <DraggableLabel id="tri-A" x={Ax - 18} y={Ay + 12} text="A" ctx={ctx} fontWeight={700} />
          <DraggableLabel id="tri-B" x={Bx + 18} y={By + 12} text="B" ctx={ctx} fontWeight={700} />
          <DraggableLabel id="tri-C" x={Cx} y={Cy - 18} text="C" ctx={ctx} fontWeight={700} />
          <DraggableLabel id="tri-sc" x={(Ax + Bx) / 2} y={Ay + 22} text={ctx.params.labelC || `${formatGermanNumber(cLen, 1)} cm`} ctx={ctx} />
          <DraggableLabel id="tri-sb" x={(Ax + Cx) / 2 - 18} y={(Ay + Cy) / 2} text={ctx.params.labelB || `${formatGermanNumber(bLen, 1)} cm`} ctx={ctx} />
          <DraggableLabel id="tri-sa" x={(Bx + Cx) / 2 + 20} y={(By + Cy) / 2} text={ctx.params.labelA || `${formatGermanNumber(aLen, 1)} cm`} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'rectangle',
    subject: 'math',
    category: 'Ebene Geometrie',
    title: 'Rechteck & Quadrat',
    shortDescription: 'Maßstäbliche Rechtecke und Quadrate mit rechten Winkeln, Diagonalen und Gleichheitsstrichen.',
    gradeHint: 'Kl. 5–7',
    tags: ['Rechteck', 'Quadrat', 'Umfang', 'Flächeninhalt'],
    defaultParams: { w: 7, h: 4, showDiagonals: false, showRightAngles: true, unit: 'cm' },
    controls: [
      { key: 'w', label: 'Breite a', type: 'slider', min: 2, max: 10, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'h', label: 'Höhe b', type: 'slider', min: 2, max: 7, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'showDiagonals', label: 'Diagonalen einzeichnen', type: 'checkbox', group: 'Darstellung' },
      { key: 'showRightAngles', label: 'Rechte Winkel anzeigen', type: 'checkbox', group: 'Darstellung' },
      { key: 'unit', label: 'Einheit', type: 'text', group: 'Darstellung' },
    ],
    presets: [
      { id: 'rect', label: 'Rechteck 7×4 cm', params: { w: 7, h: 4, showDiagonals: false } },
      { id: 'sq', label: 'Quadrat 5×5 cm', params: { w: 5, h: 5, showDiagonals: true } },
    ],
    renderSvg: (ctx) => {
      const w = Number(ctx.params.w) * 44;
      const h = Number(ctx.params.h) * 44;
      const x = 320 - w / 2;
      const y = 210 - h / 2;
      return (
        <g>
          <rect x={x} y={y} width={w} height={h} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.4} />
          {ctx.params.showDiagonals && (
            <>
              <line x1={x} y1={y} x2={x + w} y2={y + h} stroke={ctx.palette.primary} strokeWidth={1.6} strokeDasharray="5 4" />
              <line x1={x + w} y1={y} x2={x} y2={y + h} stroke={ctx.palette.primary} strokeWidth={1.6} strokeDasharray="5 4" />
            </>
          )}
          {ctx.params.showRightAngles && (
            <>
              <SvgRightAngle vx={x} vy={y} angle1={0} angle2={Math.PI / 2} color={ctx.palette.ink} size={13} />
              <SvgRightAngle vx={x + w} vy={y + h} angle1={Math.PI} angle2={-Math.PI / 2} color={ctx.palette.ink} size={13} />
            </>
          )}
          <DraggableLabel id="r-a" x={320} y={y + h + 24} text={`a = ${formatGermanNumber(ctx.params.w, 1)} ${ctx.params.unit}`} ctx={ctx} />
          <DraggableLabel id="r-b" x={x - 42} y={210} text={`b = ${formatGermanNumber(ctx.params.h, 1)} ${ctx.params.unit}`} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'parallelogram',
    subject: 'math',
    category: 'Ebene Geometrie',
    title: 'Parallelogramm & Raute',
    shortDescription: 'Parallelogramme und Rauten maßstäblich mit Parallel-Pfeilen und eingezeichneter Höhe.',
    gradeHint: 'Kl. 6–8',
    tags: ['Parallelogramm', 'Raute', 'Höhe', 'Parallel'],
    defaultParams: { a: 6.5, b: 4, angle: 62, showHeight: true },
    controls: [
      { key: 'a', label: 'Grundseite a', type: 'slider', min: 3, max: 9, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'b', label: 'Seite b', type: 'slider', min: 2, max: 7, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'angle', label: 'Winkel α', type: 'slider', min: 30, max: 85, step: 1, unit: '°', group: 'Maße' },
      { key: 'showHeight', label: 'Höhe h_a einzeichnen', type: 'checkbox', group: 'Darstellung' },
    ],
    presets: [
      { id: 'para', label: 'Parallelogramm', params: { a: 6.5, b: 4, angle: 62 } },
      { id: 'raute', label: 'Raute (a = b)', params: { a: 5, b: 5, angle: 65 } },
    ],
    renderSvg: (ctx) => {
      const a = Number(ctx.params.a) * 42;
      const b = Number(ctx.params.b) * 42;
      const rad = (Number(ctx.params.angle) * Math.PI) / 180;
      const dx = Math.cos(rad) * b;
      const dy = Math.sin(rad) * b;
      const x0 = 320 - (a + dx) / 2;
      const y0 = 210 + dy / 2;
      return (
        <g>
          <polygon
            points={`${x0},${y0} ${x0 + a},${y0} ${x0 + a + dx},${y0 - dy} ${x0 + dx},${y0 - dy}`}
            fill={ctx.palette.fillSoft}
            stroke={ctx.palette.ink}
            strokeWidth={2.4}
          />
          {ctx.params.showHeight && (
            <>
              <line x1={x0 + dx} y1={y0 - dy} x2={x0 + dx} y2={y0} stroke={ctx.palette.primary} strokeWidth={1.8} strokeDasharray="5 4" />
              <SvgRightAngle vx={x0 + dx} vy={y0} angle1={0} angle2={-Math.PI / 2} color={ctx.palette.primary} size={11} />
              <DraggableLabel id="p-h" x={x0 + dx + 22} y={y0 - dy / 2} text={`h = ${formatGermanNumber(dy / 42, 1)} cm`} ctx={ctx} color={ctx.palette.primary} fontSize={12} />
            </>
          )}
          <DraggableLabel id="p-a" x={x0 + a / 2} y={y0 + 22} text={`a = ${formatGermanNumber(ctx.params.a, 1)} cm`} ctx={ctx} />
          <DraggableLabel id="p-b" x={x0 + dx / 2 - 26} y={y0 - dy / 2} text={`b = ${formatGermanNumber(ctx.params.b, 1)} cm`} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'trapezoid',
    subject: 'math',
    category: 'Ebene Geometrie',
    title: 'Trapez-Generator',
    shortDescription: 'Allgemeines, gleichschenkliges oder rechtwinkliges Trapez mit parallelen Grundseiten a, c und Höhe h.',
    gradeHint: 'Kl. 6–8',
    tags: ['Trapez', 'Flächeninhalt', 'Grundseiten', 'Höhe'],
    defaultParams: { a: 8, c: 4.5, h: 4, kind: 'isosceles' },
    controls: [
      { key: 'kind', label: 'Trapez-Art', type: 'radio', group: 'Form', options: [{ value: 'isosceles', label: 'Gleichschenklig' }, { value: 'right', label: 'Rechtwinklig' }, { value: 'general', label: 'Allgemein' }] },
      { key: 'a', label: 'Grundseite a', type: 'slider', min: 4, max: 10, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'c', label: 'Parallelseite c', type: 'slider', min: 2, max: 8, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'h', label: 'Höhe h', type: 'slider', min: 2, max: 6, step: 0.5, unit: 'cm', group: 'Maße' },
    ],
    presets: [
      { id: 'iso', label: 'Gleichschenkliges Trapez', params: { a: 8, c: 4.5, h: 4, kind: 'isosceles' } },
      { id: 'right', label: 'Rechtwinkliges Trapez', params: { a: 7.5, c: 4, h: 4, kind: 'right' } },
    ],
    renderSvg: (ctx) => {
      const a = Number(ctx.params.a) * 42;
      const c = Number(ctx.params.c) * 42;
      const h = Number(ctx.params.h) * 42;
      const x0 = 320 - a / 2;
      const y0 = 210 + h / 2;
      const shift = ctx.params.kind === 'right' ? 0 : ctx.params.kind === 'isosceles' ? (a - c) / 2 : (a - c) * 0.3;
      return (
        <g>
          <polygon
            points={`${x0},${y0} ${x0 + a},${y0} ${x0 + shift + c},${y0 - h} ${x0 + shift},${y0 - h}`}
            fill={ctx.palette.fillSoft}
            stroke={ctx.palette.ink}
            strokeWidth={2.4}
          />
          <line x1={x0 + shift + c * 0.25} y1={y0 - h} x2={x0 + shift + c * 0.25} y2={y0} stroke={ctx.palette.primary} strokeWidth={1.8} strokeDasharray="5 4" />
          <SvgRightAngle vx={x0 + shift + c * 0.25} vy={y0} angle1={0} angle2={-Math.PI / 2} color={ctx.palette.primary} size={10} />
          <DraggableLabel id="tr-a" x={320} y={y0 + 22} text={`a = ${formatGermanNumber(ctx.params.a, 1)} cm`} ctx={ctx} />
          <DraggableLabel id="tr-c" x={x0 + shift + c / 2} y={y0 - h - 20} text={`c = ${formatGermanNumber(ctx.params.c, 1)} cm`} ctx={ctx} />
          <DraggableLabel id="tr-h" x={x0 + shift + c * 0.25 + 26} y={210} text={`h = ${formatGermanNumber(ctx.params.h, 1)} cm`} ctx={ctx} color={ctx.palette.primary} />
        </g>
      );
    },
  },
  {
    id: 'kite',
    subject: 'math',
    category: 'Ebene Geometrie',
    title: 'Drachenviereck (Deltoid)',
    shortDescription: 'Drachenvierecke mit gleichlangen Seitenmarkierungen und senkrechten Diagonalen e, f.',
    gradeHint: 'Kl. 6–8',
    tags: ['Drachenviereck', 'Deltoid', 'Diagonalen'],
    defaultParams: { e: 7, f: 5, showDiagonals: true },
    controls: [
      { key: 'e', label: 'Symmetriediagonale e', type: 'slider', min: 3, max: 9, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'f', label: 'Querdiagonale f', type: 'slider', min: 2, max: 8, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'showDiagonals', label: 'Diagonalen e, f einzeichnen', type: 'checkbox', group: 'Darstellung' },
    ],
    presets: [{ id: 'std', label: 'Drachenviereck', params: { e: 7, f: 5, showDiagonals: true } }],
    renderSvg: (ctx) => {
      const e = Number(ctx.params.e) * 40;
      const f = Number(ctx.params.f) * 40;
      const top = 210 - e * 0.35;
      const bot = 210 + e * 0.65;
      const midY = 210 - e * 0.05;
      return (
        <g>
          <polygon
            points={`320,${top} ${320 + f / 2},${midY} 320,${bot} ${320 - f / 2},${midY}`}
            fill={ctx.palette.fillSoft}
            stroke={ctx.palette.ink}
            strokeWidth={2.4}
          />
          {ctx.params.showDiagonals && (
            <>
              <line x1={320} y1={top} x2={320} y2={bot} stroke={ctx.palette.primary} strokeWidth={1.8} strokeDasharray="5 4" />
              <line x1={320 - f / 2} y1={midY} x2={320 + f / 2} y2={midY} stroke={ctx.palette.amber} strokeWidth={1.8} strokeDasharray="5 4" />
              <SvgRightAngle vx={320} vy={midY} angle1={0} angle2={-Math.PI / 2} color={ctx.palette.ink} size={10} />
              <DraggableLabel id="k-e" x={338} y={bot - 40} text={`e = ${formatGermanNumber(ctx.params.e, 1)} cm`} ctx={ctx} color={ctx.palette.primary} />
              <DraggableLabel id="k-f" x={320 + f / 4} y={midY - 14} text={`f = ${formatGermanNumber(ctx.params.f, 1)} cm`} ctx={ctx} color={ctx.palette.amber} />
            </>
          )}
        </g>
      );
    },
  },
  {
    id: 'regular-polygon',
    subject: 'math',
    category: 'Ebene Geometrie',
    title: 'Regelmäßiges Vieleck (3–20 Ecken)',
    shortDescription: 'Regelmäßige n-Ecke mit Inkreisradius (Apothema), Umkreisradius und Mittelpunktswinkel.',
    gradeHint: 'Kl. 7–10',
    tags: ['Vieleck', 'Polygon', 'Sechseck', 'Achteck', 'Apothema'],
    defaultParams: { sides: 6, showApothem: true, showRadius: true, showCenterAngle: true },
    controls: [
      { key: 'sides', label: 'Anzahl Ecken (n)', type: 'slider', min: 3, max: 20, step: 1, group: 'Form' },
      { key: 'showApothem', label: 'Inkreisradius (a) einzeichnen', type: 'checkbox', group: 'Hilfslinien' },
      { key: 'showRadius', label: 'Umkreisradius (r) einzeichnen', type: 'checkbox', group: 'Hilfslinien' },
      { key: 'showCenterAngle', label: 'Mittelpunktswinkel beschriften', type: 'checkbox', group: 'Hilfslinien' },
    ],
    presets: [
      { id: 'hex', label: 'Sechseck (n=6)', params: { sides: 6, showApothem: true, showRadius: true } },
      { id: 'oct', label: 'Achteck (n=8)', params: { sides: 8, showApothem: true, showRadius: false } },
    ],
    renderSvg: (ctx) => {
      const n = Math.max(3, Math.min(20, Math.round(Number(ctx.params.sides || 6))));
      const R = 142;
      const cx = 320;
      const cy = 210;
      const pts = Array.from({ length: n }, (_, i) => {
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
        return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R };
      });
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      return (
        <g>
          <polygon
            points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
            fill={ctx.palette.fillSoft}
            stroke={ctx.palette.ink}
            strokeWidth={2.4}
          />
          <circle cx={cx} cy={cy} r={3.5} fill={ctx.palette.ink} />
          {ctx.params.showRadius && (
            <>
              <line x1={cx} y1={cy} x2={pts[0].x} y2={pts[0].y} stroke={ctx.palette.primary} strokeWidth={2} />
              <line x1={cx} y1={cy} x2={pts[1].x} y2={pts[1].y} stroke={ctx.palette.primary} strokeWidth={2} />
              <DraggableLabel id="rp-r" x={cx - 16} y={cy - R / 2} text="r" ctx={ctx} color={ctx.palette.primary} fontStyle="italic" />
            </>
          )}
          {ctx.params.showApothem && (
            <>
              <line x1={cx} y1={cy} x2={midX} y2={midY} stroke={ctx.palette.amber} strokeWidth={2} strokeDasharray="5 4" />
              <DraggableLabel id="rp-a" x={(cx + midX) / 2 + 14} y={(cy + midY) / 2} text="h_a" ctx={ctx} color={ctx.palette.amber} />
            </>
          )}
          {ctx.params.showCenterAngle && (
            <DraggableLabel id="rp-ang" x={cx + 22} y={cy - 24} text={`${formatGermanNumber(360 / n, 1)}°`} ctx={ctx} fontSize={12} />
          )}
          <DraggableLabel id="rp-n" x={cx} y={384} text={`Regelmäßiges ${n}-Eck`} ctx={ctx} fontSize={14} />
        </g>
      );
    },
  },
  {
    id: 'angles',
    subject: 'math',
    category: 'Ebene Geometrie',
    title: 'Winkel-Generator',
    shortDescription: 'Einzelwinkel, Nebenwinkel oder Winkel am Punkt (Vollwinkel) präzise beschriftet.',
    gradeHint: 'Kl. 5–7',
    tags: ['Winkel', 'Nebenwinkel', 'Vollwinkel', 'Scheitel'],
    defaultParams: { mode: 'supplementary', angle1: 58 },
    controls: [
      { key: 'mode', label: 'Winkelart', type: 'radio', group: 'Typ', options: [{ value: 'single', label: 'Einzelwinkel' }, { value: 'supplementary', label: 'Nebenwinkel (180°)' }, { value: 'around', label: 'Am Punkt (360°)' }] },
      { key: 'angle1', label: 'Winkel α', type: 'slider', min: 15, max: 165, step: 1, unit: '°', group: 'Maß' },
    ],
    presets: [
      { id: 'neben', label: 'Nebenwinkel 58° / 122°', params: { mode: 'supplementary', angle1: 58 } },
      { id: 'einzel', label: 'Spitzer Winkel 42°', params: { mode: 'single', angle1: 42 } },
    ],
    renderSvg: (ctx) => {
      const a1 = Number(ctx.params.angle1 || 58);
      const r1 = (a1 * Math.PI) / 180;
      const cx = 320;
      const cy = ctx.params.mode === 'around' ? 210 : 280;
      const len = 170;
      return (
        <g>
          {ctx.params.mode === 'single' && (
            <>
              <SvgArrow x1={cx} y1={cy} x2={cx + len} y2={cy} color={ctx.palette.ink} />
              <SvgArrow x1={cx} y1={cy} x2={cx + Math.cos(r1) * len} y2={cy - Math.sin(r1) * len} color={ctx.palette.ink} />
              <SvgAngleArc vx={cx} vy={cy} startAngle={-r1} endAngle={0} radius={44} color={ctx.palette.primary} fill={ctx.palette.fillSoft} />
              <DraggableLabel id="ang-1" x={cx + 66} y={cy - 24} text={`α = ${a1}°`} ctx={ctx} color={ctx.palette.primary} />
            </>
          )}
          {ctx.params.mode === 'supplementary' && (
            <>
              <line x1={120} y1={cy} x2={520} y2={cy} stroke={ctx.palette.ink} strokeWidth={2.4} />
              <SvgArrow x1={cx} y1={cy} x2={cx + Math.cos(r1) * len} y2={cy - Math.sin(r1) * len} color={ctx.palette.ink} />
              <SvgAngleArc vx={cx} vy={cy} startAngle={-r1} endAngle={0} radius={42} color={ctx.palette.primary} fill={ctx.palette.fillSoft} />
              <SvgAngleArc vx={cx} vy={cy} startAngle={Math.PI} endAngle={2 * Math.PI - r1} radius={48} color={ctx.palette.amber} />
              <DraggableLabel id="ang-s1" x={cx + 62} y={cy - 26} text={`${a1}°`} ctx={ctx} color={ctx.palette.primary} />
              <DraggableLabel id="ang-s2" x={cx - 66} y={cy - 28} text={`β = ${180 - a1}°`} ctx={ctx} color={ctx.palette.amber} />
            </>
          )}
          {ctx.params.mode === 'around' && (
            <>
              <SvgArrow x1={cx} y1={cy} x2={cx + len} y2={cy} color={ctx.palette.ink} />
              <SvgArrow x1={cx} y1={cy} x2={cx + Math.cos(r1) * len} y2={cy - Math.sin(r1) * len} color={ctx.palette.ink} />
              <SvgArrow x1={cx} y1={cy} x2={cx - 110} y2={cy + 95} color={ctx.palette.ink} />
              <SvgAngleArc vx={cx} vy={cy} startAngle={-r1} endAngle={0} radius={38} color={ctx.palette.primary} />
              <DraggableLabel id="ang-p1" x={cx + 58} y={cy - 20} text={`${a1}°`} ctx={ctx} color={ctx.palette.primary} />
              <DraggableLabel id="ang-p2" x={cx - 60} y={cy - 34} text={`${Math.round(220 - a1)}°`} ctx={ctx} color={ctx.palette.teal} />
              <DraggableLabel id="ang-p3" x={cx + 30} y={cy + 58} text="140°" ctx={ctx} color={ctx.palette.amber} />
            </>
          )}
        </g>
      );
    },
  },
  {
    id: 'parallel-lines',
    subject: 'math',
    category: 'Ebene Geometrie',
    title: 'Parallele Geraden & Schnittgerade',
    shortDescription: 'Stufen-, Wechsel- und Nachbarwinkel an zwei parallelen Geraden g || h.',
    gradeHint: 'Kl. 6–8',
    tags: ['Stufenwinkel', 'Wechselwinkel', 'Parallelen', 'Geraden'],
    defaultParams: { angle: 64 },
    controls: [{ key: 'angle', label: 'Schnittwinkel', type: 'slider', min: 25, max: 145, step: 1, unit: '°', group: 'Winkel' }],
    presets: [{ id: '64', label: '64° / 116°', params: { angle: 64 } }],
    renderSvg: (ctx) => {
      const deg = Number(ctx.params.angle || 64);
      const rad = (deg * Math.PI) / 180;
      const dx = 140 / Math.tan(rad);
      return (
        <g>
          <line x1={90} y1={145} x2={550} y2={145} stroke={ctx.palette.ink} strokeWidth={2.4} />
          <line x1={90} y1={285} x2={550} y2={285} stroke={ctx.palette.ink} strokeWidth={2.4} />
          <line x1={320 - dx * 1.15} y1={355} x2={320 + dx * 1.15} y2={75} stroke={ctx.palette.primary} strokeWidth={2.4} />
          <DraggableLabel id="pl-g" x={562} y={145} text="g" ctx={ctx} fontStyle="italic" />
          <DraggableLabel id="pl-h" x={562} y={285} text="h" ctx={ctx} fontStyle="italic" />
          <DraggableLabel id="pl-a1" x={320 + dx * 0.5 + 34} y={128} text={`${deg}°`} ctx={ctx} color={ctx.palette.primary} />
          <DraggableLabel id="pl-a2" x={320 - dx * 0.5 + 34} y={268} text={`α = ${deg}°`} ctx={ctx} color={ctx.palette.amber} />
          <DraggableLabel id="pl-b1" x={320 - dx * 0.5 - 38} y={268} text={`${180 - deg}°`} ctx={ctx} color={ctx.palette.teal} />
        </g>
      );
    },
  },
  {
    id: 'segment-addition',
    subject: 'math',
    category: 'Ebene Geometrie',
    title: 'Streckenaddition & Teilpunkte',
    shortDescription: 'Strecke mit Teilpunkten, Längen- oder Termangaben, geschweiften Klammern und Kongruenzstrichen.',
    gradeHint: 'Kl. 5–8',
    tags: ['Strecke', 'Teilstrecke', 'Gleichung', 'Kongruenz'],
    defaultParams: { leftLabel: '2x + 1', rightLabel: 'x + 5', totalLabel: '21 cm', congruent: false },
    controls: [
      { key: 'leftLabel', label: 'Teilstrecke AB', type: 'text', group: 'Beschriftung' },
      { key: 'rightLabel', label: 'Teilstrecke BC', type: 'text', group: 'Beschriftung' },
      { key: 'totalLabel', label: 'Gesamtstrecke AC', type: 'text', group: 'Beschriftung' },
      { key: 'congruent', label: 'Kongruenz-Striche (AB = BC)', type: 'checkbox', group: 'Darstellung' },
    ],
    presets: [
      { id: 'alg', label: 'Mit Termen (2x + 1)', params: { leftLabel: '2x + 1', rightLabel: 'x + 5', totalLabel: '21 cm', congruent: false } },
      { id: 'mid', label: 'Mittelpunkt B', params: { leftLabel: '3x', rightLabel: '3x', totalLabel: '24 cm', congruent: true } },
    ],
    renderSvg: (ctx) => {
      const y = 210;
      const Ax = 110;
      const Bx = 340;
      const Cx = 530;
      return (
        <g>
          <line x1={Ax} y1={y} x2={Cx} y2={y} stroke={ctx.palette.ink} strokeWidth={3} />
          {[Ax, Bx, Cx].map((px, i) => (
            <g key={i}>
              <circle cx={px} cy={y} r={5.5} fill={ctx.palette.primary} />
              <DraggableLabel id={`seg-p${i}`} x={px} y={y - 22} text={['A', 'B', 'C'][i]} ctx={ctx} fontWeight={700} />
            </g>
          ))}
          {ctx.params.congruent && (
            <>
              <line x1={(Ax + Bx) / 2} y1={y - 8} x2={(Ax + Bx) / 2} y2={y + 8} stroke={ctx.palette.amber} strokeWidth={2.2} />
              <line x1={(Bx + Cx) / 2} y1={y - 8} x2={(Bx + Cx) / 2} y2={y + 8} stroke={ctx.palette.amber} strokeWidth={2.2} />
            </>
          )}
          <DraggableLabel id="seg-l" x={(Ax + Bx) / 2} y={y + 26} text={String(ctx.params.leftLabel)} ctx={ctx} />
          <DraggableLabel id="seg-r" x={(Bx + Cx) / 2} y={y + 26} text={String(ctx.params.rightLabel)} ctx={ctx} />
          <path d={`M ${Ax} ${y + 52} L ${Ax} ${y + 62} L ${Cx} ${y + 62} L ${Cx} ${y + 52}`} fill="none" stroke={ctx.palette.muted} strokeWidth={1.6} />
          <DraggableLabel id="seg-tot" x={(Ax + Cx) / 2} y={y + 82} text={String(ctx.params.totalLabel)} ctx={ctx} color={ctx.palette.primary} />
        </g>
      );
    },
  },
  {
    id: 'circle',
    subject: 'math',
    category: 'Ebene Geometrie',
    title: 'Kreis-Generator (Radius, Sektor & Tangente)',
    shortDescription: 'Kreis mit Mittelpunkt, Radius, Durchmesser, Sehne, Tangente und schattiertem Kreissektor.',
    gradeHint: 'Kl. 7–10',
    tags: ['Kreis', 'Radius', 'Durchmesser', 'Kreissektor', 'Tangente', 'Sehne'],
    defaultParams: { r: 4.5, sectorAngle: 75, showSector: true, showDiameter: true, showTangent: false },
    controls: [
      { key: 'r', label: 'Radius r', type: 'slider', min: 1.5, max: 8, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'showSector', label: 'Kreissektor hervorheben', type: 'checkbox', group: 'Elemente' },
      { key: 'sectorAngle', label: 'Mittelpunktswinkel α', type: 'slider', min: 15, max: 300, step: 5, unit: '°', group: 'Elemente', showIf: (p) => Boolean(p.showSector) },
      { key: 'showDiameter', label: 'Durchmesser d einzeichnen', type: 'checkbox', group: 'Elemente' },
      { key: 'showTangent', label: 'Tangente anlegen', type: 'checkbox', group: 'Elemente' },
    ],
    presets: [
      { id: 'sec', label: 'Kreissektor 75°', params: { r: 4.5, sectorAngle: 75, showSector: true, showDiameter: false, showTangent: false } },
      { id: 'parts', label: 'Kreis-Begriffe komplett', params: { r: 4.5, showSector: false, showDiameter: true, showTangent: true } },
    ],
    renderSvg: (ctx) => {
      const cx = 320;
      const cy = 210;
      const R = 135;
      const rad = ((Number(ctx.params.sectorAngle || 75)) * Math.PI) / 180;
      const sx = cx + Math.cos(-rad) * R;
      const sy = cy + Math.sin(-rad) * R;
      const large = rad > Math.PI ? 1 : 0;

      return (
        <g>
          <circle cx={cx} cy={cy} r={R} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.4} />
          {ctx.params.showSector && (
            <>
              <path
                d={`M ${cx} ${cy} L ${cx + R} ${cy} A ${R} ${R} 0 ${large} 0 ${sx} ${sy} Z`}
                fill={ctx.palette.fillAccent}
                stroke={ctx.palette.teal}
                strokeWidth={2}
              />
              <DraggableLabel id="cir-ang" x={cx + 38} y={cy - 18} text={`α = ${ctx.params.sectorAngle}°`} ctx={ctx} color={ctx.palette.teal} fontSize={12} />
            </>
          )}
          <line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke={ctx.palette.primary} strokeWidth={2.4} />
          <DraggableLabel id="cir-r" x={cx + R / 2} y={cy + 18} text={`r = ${formatGermanNumber(ctx.params.r, 1)} cm`} ctx={ctx} color={ctx.palette.primary} />
          {ctx.params.showDiameter && (
            <>
              <line x1={cx - R} y1={cy} x2={cx} y2={cy} stroke={ctx.palette.amber} strokeWidth={2} strokeDasharray="5 4" />
              <DraggableLabel id="cir-d" x={cx - R / 2} y={cy - 18} text={`d = ${formatGermanNumber(ctx.params.r * 2, 1)} cm`} ctx={ctx} color={ctx.palette.amber} fontSize={12} />
            </>
          )}
          {ctx.params.showTangent && (
            <>
              <line x1={cx - 170} y1={cy - R} x2={cx + 170} y2={cy - R} stroke={ctx.palette.danger} strokeWidth={2.2} />
              <DraggableLabel id="cir-t" x={cx + 130} y={cy - R - 16} text="Tangente" ctx={ctx} color={ctx.palette.danger} fontSize={12} />
            </>
          )}
          <circle cx={cx} cy={cy} r={4} fill={ctx.palette.ink} />
          <DraggableLabel id="cir-m" x={cx - 14} y={cy + 14} text="M" ctx={ctx} fontWeight={700} />
        </g>
      );
    },
  },
  {
    id: 'length-reading',
    subject: 'math',
    category: 'Ebene Geometrie',
    title: 'Längenmessung am Lineal',
    shortDescription: 'Metrisches cm/mm-Lineal mit Messobjekt zum genauen Ablesen im Unterricht.',
    gradeHint: 'Kl. 5–6',
    tags: ['Lineal', 'Millimeter', 'Zentimeter', 'Messen'],
    defaultParams: { objectLength: 6.4, offset: 0, objectLabel: 'Stift / Balken' },
    controls: [
      { key: 'objectLength', label: 'Objektlänge', type: 'slider', min: 1, max: 11, step: 0.1, unit: 'cm', group: 'Messung' },
      { key: 'offset', label: 'Startpunkt auf Lineal', type: 'slider', min: 0, max: 4, step: 0.5, unit: 'cm', group: 'Messung' },
      { key: 'objectLabel', label: 'Bezeichnung', type: 'text', group: 'Messung' },
    ],
    presets: [
      { id: 'zero', label: 'Ab 0 cm (6,4 cm)', params: { objectLength: 6.4, offset: 0 } },
      { id: 'shifted', label: 'Versetzt ab 2 cm', params: { objectLength: 5.7, offset: 2 } },
    ],
    renderSvg: (ctx) => {
      const cmPx = 44;
      const startX = 48;
      const rulerY = 210;
      const maxCm = 12;
      const off = Number(ctx.params.offset || 0);
      const len = Number(ctx.params.objectLength || 6.4);

      return (
        <g>
          {/* Messobjekt */}
          <rect
            x={startX + off * cmPx}
            y={rulerY - 62}
            width={len * cmPx}
            height={44}
            rx={8}
            fill={ctx.palette.fillAccent}
            stroke={ctx.palette.teal}
            strokeWidth={2.2}
          />
          <DraggableLabel
            id="lr-obj"
            x={startX + (off + len / 2) * cmPx}
            y={rulerY - 40}
            text={ctx.blankMode ? '____ cm' : String(ctx.params.objectLabel)}
            ctx={ctx}
            color={ctx.palette.ink}
          />

          {/* Lineal */}
          <rect x={startX - 18} y={rulerY} width={maxCm * cmPx + 36} height={82} rx={6} fill="#FEF7EE" stroke={ctx.palette.ink} strokeWidth={2} />
          {Array.from({ length: maxCm * 10 + 1 }).map((_, mm) => {
            const x = startX + (mm / 10) * cmPx;
            const isCm = mm % 10 === 0;
            const isHalf = mm % 5 === 0 && !isCm;
            const tickH = isCm ? 26 : isHalf ? 18 : 11;
            return (
              <g key={mm}>
                <line x1={x} y1={rulerY} x2={x} y2={rulerY + tickH} stroke={ctx.palette.ink} strokeWidth={isCm ? 1.8 : 1} />
                {isCm && (
                  <text x={x} y={rulerY + 44} textAnchor="middle" fontSize={12} fontWeight={700} fill={ctx.palette.ink}>
                    {mm / 10}
                  </text>
                )}
              </g>
            );
          })}
          <text x={startX + maxCm * cmPx + 8} y={rulerY + 66} textAnchor="end" fontSize={12} fontWeight={700} fill={ctx.palette.muted}>
            cm
          </text>
        </g>
      );
    },
  },
];
