import { FigureDefinition } from '../../types/figure';
import { formatGermanNumber } from '../../utils/mathParser';
import { DraggableLabel } from '../../utils/svgPrimitives';

export const MATH_SOLIDS_FIGURES: FigureDefinition[] = [
  {
    id: 'prism',
    subject: 'math',
    category: 'Körper & Raumgeometrie',
    title: 'Prisma-Generator (Schrägbild)',
    shortDescription: 'Quader, Dreiecksprisma und Sechseckprisma maßstäblich im Schrägbild mit verdeckten Kanten.',
    gradeHint: 'Kl. 7–9',
    tags: ['Prisma', 'Quader', 'Schrägbild', 'Volumen'],
    defaultParams: { baseType: 'rect', a: 5, b: 3, h: 4 },
    controls: [
      { key: 'baseType', label: 'Grundfläche', type: 'radio', group: 'Form', options: [{ value: 'rect', label: 'Rechteck (Quader)' }, { value: 'tri', label: 'Dreieck' }, { value: 'hex', label: 'Sechseck' }] },
      { key: 'a', label: 'Breite a', type: 'slider', min: 2, max: 8, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'b', label: 'Tiefe b', type: 'slider', min: 2, max: 6, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'h', label: 'Körperhöhe h', type: 'slider', min: 2, max: 7, step: 0.5, unit: 'cm', group: 'Maße' },
    ],
    presets: [
      { id: 'quader', label: 'Quader 5×3×4', params: { baseType: 'rect', a: 5, b: 3, h: 4 } },
      { id: 'dreieck', label: 'Dreiecksprisma', params: { baseType: 'tri', a: 5, b: 3.5, h: 4.5 } },
    ],
    renderSvg: (ctx) => {
      const a = Number(ctx.params.a) * 34;
      const b = Number(ctx.params.b) * 20;
      const h = Number(ctx.params.h) * 34;
      const dx = b * 0.7;
      const dy = b * 0.48;
      if (ctx.params.baseType === 'tri') {
        const x0 = 230;
        const y0 = 310;
        return (
          <g>
            <polygon points={`${x0},${y0} ${x0 + a},${y0} ${x0 + a / 2},${y0 - h}`} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.2} />
            <line x1={x0} y1={y0} x2={x0 + dx} y2={y0 - dy} stroke={ctx.palette.ink} strokeDasharray="5 4" strokeWidth={1.6} />
            <line x1={x0 + a} y1={y0} x2={x0 + a + dx} y2={y0 - dy} stroke={ctx.palette.ink} strokeWidth={2.2} />
            <line x1={x0 + a / 2} y1={y0 - h} x2={x0 + a / 2 + dx} y2={y0 - h - dy} stroke={ctx.palette.ink} strokeWidth={2.2} />
            <line x1={x0 + dx} y1={y0 - dy} x2={x0 + a + dx} y2={y0 - dy} stroke={ctx.palette.ink} strokeDasharray="5 4" strokeWidth={1.6} />
            <line x1={x0 + dx} y1={y0 - dy} x2={x0 + a / 2 + dx} y2={y0 - h - dy} stroke={ctx.palette.ink} strokeDasharray="5 4" strokeWidth={1.6} />
            <line x1={x0 + a + dx} y1={y0 - dy} x2={x0 + a / 2 + dx} y2={y0 - h - dy} stroke={ctx.palette.ink} strokeWidth={2.2} />
            <DraggableLabel id="pr-a" x={x0 + a / 2} y={y0 + 20} text={`g = ${formatGermanNumber(ctx.params.a, 1)} cm`} ctx={ctx} />
            <DraggableLabel id="pr-h" x={x0 + a + dx + 24} y={y0 - dy - h / 2} text={`h_K = ${formatGermanNumber(ctx.params.b, 1)} cm`} ctx={ctx} />
          </g>
        );
      }
      const x0 = 210;
      const y0 = 315;
      return (
        <g>
          <rect x={x0} y={y0 - h} width={a} height={h} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <polygon points={`${x0},${y0 - h} ${x0 + dx},${y0 - h - dy} ${x0 + a + dx},${y0 - h - dy} ${x0 + a},${y0 - h}`} fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <polygon points={`${x0 + a},${y0 - h} ${x0 + a + dx},${y0 - h - dy} ${x0 + a + dx},${y0 - dy} ${x0 + a},${y0}`} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <line x1={x0} y1={y0} x2={x0 + dx} y2={y0 - dy} stroke={ctx.palette.ink} strokeDasharray="5 4" strokeWidth={1.5} />
          <line x1={x0 + dx} y1={y0 - dy} x2={x0 + a + dx} y2={y0 - dy} stroke={ctx.palette.ink} strokeDasharray="5 4" strokeWidth={1.5} />
          <line x1={x0 + dx} y1={y0 - dy} x2={x0 + dx} y2={y0 - h - dy} stroke={ctx.palette.ink} strokeDasharray="5 4" strokeWidth={1.5} />
          <DraggableLabel id="qu-a" x={x0 + a / 2} y={y0 + 20} text={`a = ${formatGermanNumber(ctx.params.a, 1)} cm`} ctx={ctx} />
          <DraggableLabel id="qu-b" x={x0 + a + dx / 2 + 24} y={y0 - dy / 2 + 12} text={`b = ${formatGermanNumber(ctx.params.b, 1)} cm`} ctx={ctx} />
          <DraggableLabel id="qu-h" x={x0 - 30} y={y0 - h / 2} text={`h = ${formatGermanNumber(ctx.params.h, 1)} cm`} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'cylinder',
    subject: 'math',
    category: 'Körper & Raumgeometrie',
    title: 'Zylinder-Generator',
    shortDescription: 'Gerade und schiefe Zylinder mit beschriftetem Radius, Durchmesser und Körperhöhe.',
    gradeHint: 'Kl. 8–10',
    tags: ['Zylinder', 'Volumen', 'Mantel', 'Radius'],
    defaultParams: { r: 3, h: 5, oblique: false },
    controls: [
      { key: 'r', label: 'Radius r', type: 'slider', min: 1.5, max: 5, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'h', label: 'Höhe h', type: 'slider', min: 2, max: 7, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'oblique', label: 'Schiefer Zylinder', type: 'checkbox', group: 'Form' },
    ],
    presets: [{ id: 'std', label: 'Gerader Zylinder', params: { r: 3, h: 5, oblique: false } }],
    renderSvg: (ctx) => {
      const rx = Number(ctx.params.r) * 32;
      const ry = rx * 0.3;
      const h = Number(ctx.params.h) * 34;
      const shift = ctx.params.oblique ? 55 : 0;
      const cx = 320 - shift / 2;
      const botY = 210 + h / 2;
      const topY = 210 - h / 2;
      return (
        <g>
          <path d={`M ${cx - rx} ${botY} A ${rx} ${ry} 0 0 0 ${cx + rx} ${botY}`} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <path d={`M ${cx - rx} ${botY} A ${rx} ${ry} 0 0 1 ${cx + rx} ${botY}`} fill="none" stroke={ctx.palette.ink} strokeWidth={1.6} strokeDasharray="5 4" />
          <line x1={cx - rx} y1={botY} x2={cx + shift - rx} y2={topY} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <line x1={cx + rx} y1={botY} x2={cx + shift + rx} y2={topY} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <ellipse cx={cx + shift} cy={topY} rx={rx} ry={ry} fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <line x1={cx + shift} y1={topY} x2={cx + shift + rx} y2={topY} stroke={ctx.palette.primary} strokeWidth={2.2} />
          <DraggableLabel id="cyl-r" x={cx + shift + rx / 2} y={topY - 14} text={`r = ${formatGermanNumber(ctx.params.r, 1)} cm`} ctx={ctx} color={ctx.palette.primary} />
          <DraggableLabel id="cyl-h" x={cx + shift + rx + 34} y={210} text={`h = ${formatGermanNumber(ctx.params.h, 1)} cm`} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'pyramid',
    subject: 'math',
    category: 'Körper & Raumgeometrie',
    title: 'Pyramiden-Generator',
    shortDescription: 'Quadratische & rechteckige Pyramiden mit eingezeichneter Körperhöhe h und Seitenhöhe h_s.',
    gradeHint: 'Kl. 8–10',
    tags: ['Pyramide', 'Seitenhöhe', 'Körperhöhe', 'Oberfläche'],
    defaultParams: { a: 5, h: 5.5, showSlant: true },
    controls: [
      { key: 'a', label: 'Grundkante a', type: 'slider', min: 3, max: 8, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'h', label: 'Körperhöhe h', type: 'slider', min: 2, max: 7, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'showSlant', label: 'Seitenhöhe h_s einzeichnen', type: 'checkbox', group: 'Hilfslinien' },
    ],
    presets: [{ id: 'sq', label: 'Quadratische Pyramide', params: { a: 5, h: 5.5, showSlant: true } }],
    renderSvg: (ctx) => {
      const a = Number(ctx.params.a) * 36;
      const h = Number(ctx.params.h) * 36;
      const dx = a * 0.42;
      const dy = a * 0.24;
      const x0 = 230;
      const y0 = 325;
      const cx = x0 + a / 2 + dx / 2;
      const cy = y0 - dy / 2;
      const apexX = cx;
      const apexY = cy - h;
      return (
        <g>
          <polygon points={`${x0},${y0} ${x0 + a},${y0} ${apexX},${apexY}`} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <polygon points={`${x0 + a},${y0} ${x0 + a + dx},${y0 - dy} ${apexX},${apexY}`} fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <line x1={x0} y1={y0} x2={x0 + dx} y2={y0 - dy} stroke={ctx.palette.ink} strokeDasharray="5 4" strokeWidth={1.6} />
          <line x1={x0 + dx} y1={y0 - dy} x2={x0 + a + dx} y2={y0 - dy} stroke={ctx.palette.ink} strokeDasharray="5 4" strokeWidth={1.6} />
          <line x1={x0 + dx} y1={y0 - dy} x2={apexX} y2={apexY} stroke={ctx.palette.ink} strokeDasharray="5 4" strokeWidth={1.6} />
          <line x1={cx} y1={cy} x2={apexX} y2={apexY} stroke={ctx.palette.primary} strokeWidth={2} strokeDasharray="5 4" />
          <DraggableLabel id="pyr-h" x={cx - 20} y={cy - h / 2} text={`h = ${formatGermanNumber(ctx.params.h, 1)}`} ctx={ctx} color={ctx.palette.primary} fontSize={12} />
          {ctx.params.showSlant && (
            <>
              <line x1={x0 + a / 2} y1={y0} x2={apexX} y2={apexY} stroke={ctx.palette.amber} strokeWidth={2} />
              <DraggableLabel id="pyr-hs" x={x0 + a / 2 + 22} y={(y0 + apexY) / 2 + 10} text="h_s" ctx={ctx} color={ctx.palette.amber} />
            </>
          )}
          <DraggableLabel id="pyr-a" x={x0 + a / 2} y={y0 + 20} text={`a = ${formatGermanNumber(ctx.params.a, 1)} cm`} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'cone',
    subject: 'math',
    category: 'Körper & Raumgeometrie',
    title: 'Kegel-Generator',
    shortDescription: 'Gerade Kegel mit Radius r, Höhe h und Mantellinie s.',
    gradeHint: 'Kl. 8–10',
    tags: ['Kegel', 'Mantellinie', 'Radius', 'Volumen'],
    defaultParams: { r: 3.5, h: 5.5 },
    controls: [
      { key: 'r', label: 'Radius r', type: 'slider', min: 1.5, max: 5.5, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'h', label: 'Höhe h', type: 'slider', min: 2, max: 7, step: 0.5, unit: 'cm', group: 'Maße' },
    ],
    presets: [{ id: 'std', label: 'Standardkegel', params: { r: 3.5, h: 5.5 } }],
    renderSvg: (ctx) => {
      const rx = Number(ctx.params.r) * 32;
      const ry = rx * 0.28;
      const h = Number(ctx.params.h) * 34;
      const cx = 320;
      const baseY = 320;
      const apexY = baseY - h;
      const s = Math.hypot(ctx.params.r, ctx.params.h);
      return (
        <g>
          <path d={`M ${cx - rx} ${baseY} A ${rx} ${ry} 0 0 0 ${cx + rx} ${baseY} L ${cx} ${apexY} Z`} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <path d={`M ${cx - rx} ${baseY} A ${rx} ${ry} 0 0 1 ${cx + rx} ${baseY}`} fill="none" stroke={ctx.palette.ink} strokeDasharray="5 4" strokeWidth={1.6} />
          <line x1={cx} y1={baseY} x2={cx} y2={apexY} stroke={ctx.palette.primary} strokeWidth={2} strokeDasharray="5 4" />
          <line x1={cx} y1={baseY} x2={cx + rx} y2={baseY} stroke={ctx.palette.amber} strokeWidth={2.2} />
          <DraggableLabel id="cone-r" x={cx + rx / 2} y={baseY + 22} text={`r = ${formatGermanNumber(ctx.params.r, 1)} cm`} ctx={ctx} color={ctx.palette.amber} />
          <DraggableLabel id="cone-h" x={cx - 24} y={baseY - h / 2} text={`h = ${formatGermanNumber(ctx.params.h, 1)}`} ctx={ctx} color={ctx.palette.primary} fontSize={12} />
          <DraggableLabel id="cone-s" x={cx + rx / 2 + 24} y={(baseY + apexY) / 2} text={`s = ${formatGermanNumber(s, 1)}`} ctx={ctx} fontSize={12} />
        </g>
      );
    },
  },
  {
    id: 'net',
    subject: 'math',
    category: 'Körper & Raumgeometrie',
    title: 'Körpernetz-Generator',
    shortDescription: 'Abgewickelte 2D-Netze für Würfel, Quader, Dreiecksprisma, Pyramide, Zylinder und Kegel.',
    gradeHint: 'Kl. 5–9',
    tags: ['Körpernetz', 'Netz', 'Oberfläche', 'Abwicklung'],
    defaultParams: { shape: 'cube', size: 3 },
    controls: [
      { key: 'shape', label: 'Körper', type: 'radio', group: 'Typ', options: [{ value: 'cube', label: 'Würfel' }, { value: 'prism', label: 'Dreiecksprisma' }, { value: 'pyramid', label: 'Pyramide' }, { value: 'cylinder', label: 'Zylinder' }] },
      { key: 'size', label: 'Kantenlänge / Radius', type: 'slider', min: 2, max: 5, step: 0.5, unit: 'cm', group: 'Maß' },
    ],
    presets: [
      { id: 'wuerfel', label: 'Würfelnetz', params: { shape: 'cube', size: 3 } },
      { id: 'zyl', label: 'Zylindernetz', params: { shape: 'cylinder', size: 3 } },
    ],
    renderSvg: (ctx) => {
      const s = Number(ctx.params.size || 3) * 20;
      const cx = 320;
      const cy = 210;
      if (ctx.params.shape === 'cylinder') {
        const w = s * 3.1;
        const h = s * 1.8;
        return (
          <g>
            <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
            <circle cx={cx} cy={cy - h / 2 - s * 0.55} r={s * 0.55} fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2} />
            <circle cx={cx} cy={cy + h / 2 + s * 0.55} r={s * 0.55} fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2} />
            <DraggableLabel id="net-c" x={cx} y={cy} text="Mantelfläche M = 2·π·r·h" ctx={ctx} fontSize={13} />
          </g>
        );
      }
      if (ctx.params.shape === 'pyramid') {
        return (
          <g>
            <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2} />
            <polygon points={`${cx - s / 2},${cy - s / 2} ${cx + s / 2},${cy - s / 2} ${cx},${cy - s * 1.4}`} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
            <polygon points={`${cx - s / 2},${cy + s / 2} ${cx + s / 2},${cy + s / 2} ${cx},${cy + s * 1.4}`} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
            <polygon points={`${cx - s / 2},${cy - s / 2} ${cx - s / 2},${cy + s / 2} ${cx - s * 1.4},${cy}`} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
            <polygon points={`${cx + s / 2},${cy - s / 2} ${cx + s / 2},${cy + s / 2} ${cx + s * 1.4},${cy}`} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
          </g>
        );
      }
      if (ctx.params.shape === 'prism') {
        const w = s * 1.2;
        const h = s * 2;
        return (
          <g>
            {[-1, 0, 1].map((i) => (
              <rect key={i} x={cx + (i - 0.5) * w} y={cy - h / 2} width={w} height={h} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
            ))}
            <polygon points={`${cx - w / 2},${cy - h / 2} ${cx + w / 2},${cy - h / 2} ${cx},${cy - h / 2 - w * 0.86}`} fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2} />
            <polygon points={`${cx - w / 2},${cy + h / 2} ${cx + w / 2},${cy + h / 2} ${cx},${cy + h / 2 + w * 0.86}`} fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2} />
          </g>
        );
      }
      // Würfelnetz
      const ox = cx - s;
      const oy = cy - s / 2;
      const cells: [number, number][] = [[0, 0], [1, 0], [2, 0], [-1, 0], [0, -1], [0, 1]];
      return (
        <g>
          {cells.map(([gx, gy], idx) => (
            <rect key={idx} x={ox + gx * s} y={oy + gy * s} width={s} height={s} fill={idx === 1 ? ctx.palette.fillAccent : ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
          ))}
          <DraggableLabel id="net-a" x={ox + s / 2} y={oy + s * 2 + 20} text={`a = ${formatGermanNumber(ctx.params.size, 1)} cm`} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'sphere',
    subject: 'math',
    category: 'Körper & Raumgeometrie',
    title: 'Kugel & Halbkugel',
    shortDescription: 'Kugel oder Halbkugel mit Äquator-Ellipse und Radius- oder Durchmesserbeschriftung.',
    gradeHint: 'Kl. 9–10',
    tags: ['Kugel', 'Halbkugel', 'Radius', 'Durchmesser'],
    defaultParams: { r: 4, hemisphere: false, showDiameter: false },
    controls: [
      { key: 'r', label: 'Radius r', type: 'slider', min: 2, max: 8, step: 0.5, unit: 'cm', group: 'Maße' },
      { key: 'hemisphere', label: 'Als Halbkugel zeichnen', type: 'checkbox', group: 'Form' },
      { key: 'showDiameter', label: 'Durchmesser d statt Radius r', type: 'checkbox', group: 'Beschriftung' },
    ],
    presets: [
      { id: 'kugel', label: 'Vollkugel', params: { r: 4, hemisphere: false } },
      { id: 'halb', label: 'Halbkugel', params: { r: 4, hemisphere: true } },
    ],
    renderSvg: (ctx) => {
      const R = 128;
      const cx = 320;
      const cy = ctx.params.hemisphere ? 255 : 210;
      const lbl = ctx.params.showDiameter
        ? `d = ${formatGermanNumber(ctx.params.r * 2, 1)} cm`
        : `r = ${formatGermanNumber(ctx.params.r, 1)} cm`;
      return (
        <g>
          <defs>
            <radialGradient id="sphSvgGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor={ctx.palette.fillSoft} />
              <stop offset="100%" stopColor={ctx.palette.primary} stopOpacity={0.35} />
            </radialGradient>
          </defs>
          {ctx.params.hemisphere ? (
            <>
              <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} Z`} fill="url(#sphSvgGrad)" stroke={ctx.palette.ink} strokeWidth={2.4} />
              <ellipse cx={cx} cy={cy} rx={R} ry={34} fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2} />
            </>
          ) : (
            <>
              <circle cx={cx} cy={cy} r={R} fill="url(#sphSvgGrad)" stroke={ctx.palette.ink} strokeWidth={2.4} />
              <ellipse cx={cx} cy={cy} rx={R} ry={32} fill="none" stroke={ctx.palette.ink} strokeDasharray="5 4" strokeWidth={1.6} />
            </>
          )}
          <line x1={ctx.params.showDiameter ? cx - R : cx} y1={cy} x2={cx + R} y2={cy} stroke={ctx.palette.amber} strokeWidth={2.4} />
          <circle cx={cx} cy={cy} r={3.5} fill={ctx.palette.ink} />
          <DraggableLabel id="sph-l" x={ctx.params.showDiameter ? cx : cx + R / 2} y={cy - 18} text={lbl} ctx={ctx} color={ctx.palette.amber} />
        </g>
      );
    },
  },
];
