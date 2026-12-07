import { FigureDefinition } from '../../types/figure';
import { formatGermanNumber } from '../../utils/mathParser';
import { DraggableLabel, mapToSvg, SvgAngleArc, SvgArrow, SvgAxes } from '../../utils/svgPrimitives';
import {
  createClassicFreeBody,
  FreeBodyDiagramEditor,
  getFreeBodyState,
  renderFreeBodySvg,
} from './editors/FreeBodyDiagramEditor';

export const PHYSICS_MECHANICS_FIGURES: FigureDefinition[] = [
  {
    id: 'free-body-diagram',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Freikörperbild (Kräftediagramm)',
    shortDescription: 'Dynamisches Kräftediagramm: beliebig viele Kräfte (0°–360°), Beträge, Resultierende F_res und Körperdarstellung.',
    gradeHint: 'Kl. 7–10',
    tags: ['Freikörperbild', 'Kräfte', 'Gewichtskraft', 'Normalkraft', 'Reibung'],
    defaultParams: { fbd: createClassicFreeBody('default') },
    controls: [],
    presets: [
      { id: 'const', label: 'Gleichförmige Bewegung', params: { fbd: createClassicFreeBody('default') } },
      { id: 'acc', label: 'Beschleunigt nach rechts', params: { fbd: createClassicFreeBody('accelerated') } },
      { id: 'ang', label: 'Schräger Zug (30°)', params: { fbd: createClassicFreeBody('angled') } },
    ],
    customEditorComponent: FreeBodyDiagramEditor,
    renderSvg: (ctx) => renderFreeBodySvg(getFreeBodyState(ctx.params), ctx.palette, ctx.labelSize, ctx.blankMode),
  },
  {
    id: 'vector-diagram',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Vektordiagramm & Resultierende',
    shortDescription: 'Bis zu drei Vektoren im Gitternetz (Spitze-an-Schaft) inklusive resultierendem Gesamtpfeil.',
    gradeHint: 'Kl. 7–10',
    tags: ['Vektor', 'Kräfteparallelogramm', 'Resultierende', 'Kraftaddition'],
    defaultParams: { v1x: 4, v1y: 2, v2x: 3, v2y: -4, showResultant: true },
    controls: [
      { key: 'v1x', label: 'Vektor F₁ x', type: 'slider', min: -6, max: 6, step: 1, group: 'Vektor 1' },
      { key: 'v1y', label: 'Vektor F₁ y', type: 'slider', min: -5, max: 5, step: 1, group: 'Vektor 1' },
      { key: 'v2x', label: 'Vektor F₂ x', type: 'slider', min: -6, max: 6, step: 1, group: 'Vektor 2' },
      { key: 'v2y', label: 'Vektor F₂ y', type: 'slider', min: -5, max: 5, step: 1, group: 'Vektor 2' },
      { key: 'showResultant', label: 'Resultierende F_res zeichnen', type: 'checkbox', group: 'Darstellung' },
    ],
    presets: [{ id: 'add', label: 'Kräfteaddition', params: { v1x: 4, v1y: 2, v2x: 2, v2y: -3, showResultant: true } }],
    renderSvg: (ctx) => {
      const s = 32;
      const ox = 180;
      const oy = 240;
      const p1x = ox + Number(ctx.params.v1x) * s;
      const p1y = oy - Number(ctx.params.v1y) * s;
      const p2x = p1x + Number(ctx.params.v2x) * s;
      const p2y = p1y - Number(ctx.params.v2y) * s;
      const rx = Number(ctx.params.v1x) + Number(ctx.params.v2x);
      const ry = Number(ctx.params.v1y) + Number(ctx.params.v2y);
      const resMag = Math.hypot(rx, ry);

      return (
        <g>
          {Array.from({ length: 19 }).map((_, i) => (
            <line key={`vgx-${i}`} x1={40 + i * s} y1={30} x2={40 + i * s} y2={390} stroke={ctx.palette.grid} />
          ))}
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={`vgy-${i}`} x1={40} y1={30 + i * s} x2={600} y2={30 + i * s} stroke={ctx.palette.grid} />
          ))}
          <SvgArrow x1={ox} y1={oy} x2={p1x} y2={p1y} color={ctx.palette.primary} strokeWidth={2.8} />
          <SvgArrow x1={p1x} y1={p1y} x2={p2x} y2={p2y} color={ctx.palette.teal} strokeWidth={2.8} />
          <DraggableLabel id="vd-1" x={(ox + p1x) / 2 - 12} y={(oy + p1y) / 2 - 16} text="F₁" ctx={ctx} color={ctx.palette.primary} />
          <DraggableLabel id="vd-2" x={(p1x + p2x) / 2 + 16} y={(p1y + p2y) / 2} text="F₂" ctx={ctx} color={ctx.palette.teal} />
          {ctx.params.showResultant && (
            <>
              <SvgArrow x1={ox} y1={oy} x2={p2x} y2={p2y} color={ctx.palette.amber} strokeWidth={3} dashed />
              <DraggableLabel id="vd-r" x={(ox + p2x) / 2} y={(oy + p2y) / 2 + 20} text={`F_res (${formatGermanNumber(resMag, 1)})`} ctx={ctx} color={ctx.palette.amber} />
            </>
          )}
        </g>
      );
    },
  },
  {
    id: 'inclined-plane',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Schiefe Ebene & Hangabtriebskraft',
    shortDescription: 'Körper auf schiefer Ebene mit Neigungswinkel α, Gewichtskraft, Normalkraft und Hangabtriebskraft.',
    gradeHint: 'Kl. 8–10',
    tags: ['Schiefe Ebene', 'Hangabtriebskraft', 'Normalkraft', 'Kräftezerlegung'],
    defaultParams: { angle: 28, showComponents: true, mass: 4 },
    controls: [
      { key: 'angle', label: 'Neigungswinkel α', type: 'slider', min: 10, max: 55, step: 1, unit: '°', group: 'Ebene' },
      { key: 'mass', label: 'Masse m', type: 'number', min: 1, max: 50, unit: 'kg', group: 'Körper' },
      { key: 'showComponents', label: 'Kräftezerlegung (F_H, F_N) zeigen', type: 'checkbox', group: 'Kräfte' },
    ],
    presets: [{ id: 'std', label: '28°-Rampe (4 kg)', params: { angle: 28, showComponents: true, mass: 4 } }],
    renderSvg: (ctx) => {
      const deg = Number(ctx.params.angle || 28);
      const rad = (deg * Math.PI) / 180;
      const baseLen = 400;
      const x1 = 110;
      const y1 = 335;
      const x2 = x1 + baseLen;
      const h = Math.min(230, Math.tan(rad) * baseLen);
      const yTop = y1 - h;
      const bx = x1 + baseLen * 0.55;
      const by = y1 - Math.tan(rad) * (bx - x1);
      const Fg = Number(ctx.params.mass || 4) * 9.81;

      return (
        <g>
          <polygon points={`${x1},${y1} ${x2},${y1} ${x2},${yTop}`} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.4} />
          <SvgAngleArc vx={x1} vy={y1} startAngle={-rad} endAngle={0} radius={44} color={ctx.palette.primary} />
          <DraggableLabel id="ip-ang" x={x1 + 66} y={y1 - 16} text={`α = ${deg}°`} ctx={ctx} color={ctx.palette.primary} fontSize={12} />

          <g transform={`translate(${bx}, ${by}) rotate(${-deg})`}>
            <rect x={-26} y={-40} width={52} height={40} rx={4} fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2.2} />
          </g>
          {/* Schwerpunkt */}
          {(() => {
            const cx = bx - Math.sin(rad) * 20;
            const cy = by - Math.cos(rad) * 20;
            const fgLen = 95;
            const fnLen = fgLen * Math.cos(rad);
            const fhLen = fgLen * Math.sin(rad);
            const fnX = cx + Math.sin(rad) * fnLen;
            const fnY = cy + Math.cos(rad) * fnLen;
            const fhX = cx - Math.cos(rad) * fhLen;
            const fhY = cy + Math.sin(rad) * fhLen;
            return (
              <g>
                <SvgArrow x1={cx} y1={cy} x2={cx} y2={cy + fgLen} color={ctx.palette.ink} strokeWidth={2.6} />
                <DraggableLabel id="ip-fg" x={cx + 22} y={cy + fgLen - 8} text={`F_G = ${formatGermanNumber(Fg, 1)} N`} ctx={ctx} anchor="start" fontSize={12} />
                {ctx.params.showComponents && (
                  <>
                    <SvgArrow x1={cx} y1={cy} x2={fnX} y2={fnY} color={ctx.palette.teal} strokeWidth={2.4} />
                    <SvgArrow x1={cx} y1={cy} x2={fhX} y2={fhY} color={ctx.palette.amber} strokeWidth={2.4} />
                    <line x1={fnX} y1={fnY} x2={cx} y2={cy + fgLen} stroke={ctx.palette.muted} strokeDasharray="4 4" />
                    <line x1={fhX} y1={fhY} x2={cx} y2={cy + fgLen} stroke={ctx.palette.muted} strokeDasharray="4 4" />
                    <DraggableLabel id="ip-fn" x={fnX + 20} y={fnY - 4} text="F_N" ctx={ctx} color={ctx.palette.teal} fontSize={12} />
                    <DraggableLabel id="ip-fh" x={fhX - 18} y={fhY - 10} text="F_H" ctx={ctx} color={ctx.palette.amber} fontSize={12} />
                  </>
                )}
              </g>
            );
          })()}
        </g>
      );
    },
  },
  {
    id: 'pulley',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Rolle & Flaschenzug',
    shortDescription: 'Feste Rolle, lose Rolle oder Flaschenzug (Atwood-Maschine) mit Massestücken und Zugkraft.',
    gradeHint: 'Kl. 7–9',
    tags: ['Flaschenzug', 'Feste Rolle', 'Lose Rolle', 'Kraftwandler'],
    defaultParams: { mode: 'atwood', m1: 3, m2: 5 },
    controls: [
      { key: 'mode', label: 'Aufbau', type: 'radio', group: 'Typ', options: [{ value: 'atwood', label: 'Feste Rolle (2 Massen)' }, { value: 'block-tackle', label: 'Flaschenzug (2 Rollen)' }] },
      { key: 'm1', label: 'Masse m₁', type: 'number', min: 1, max: 50, unit: 'kg', group: 'Massen' },
      { key: 'm2', label: 'Masse m₂ / Last', type: 'number', min: 1, max: 50, unit: 'kg', group: 'Massen' },
    ],
    presets: [{ id: 'atw', label: 'Feste Rolle 3 kg / 5 kg', params: { mode: 'atwood', m1: 3, m2: 5 } }],
    renderSvg: (ctx) => {
      if (ctx.params.mode === 'block-tackle') {
        const lastN = Number(ctx.params.m2 || 6) * 10;
        return (
          <g>
            <line x1={180} y1={50} x2={460} y2={50} stroke={ctx.palette.ink} strokeWidth={4} />
            <circle cx={300} cy={105} r={28} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.4} />
            <line x1={300} y1={50} x2={300} y2={105} stroke={ctx.palette.ink} strokeWidth={2.5} />
            <circle cx={300} cy={235} r={28} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.4} />
            <line x1={272} y1={105} x2={272} y2={235} stroke={ctx.palette.primary} strokeWidth={2.4} />
            <line x1={328} y1={105} x2={328} y2={235} stroke={ctx.palette.primary} strokeWidth={2.4} />
            <SvgArrow x1={360} y1={105} x2={360} y2={210} color={ctx.palette.amber} strokeWidth={2.6} />
            <rect x={274} y={285} width={52} height={48} rx={4} fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2.2} />
            <line x1={300} y1={235} x2={300} y2={285} stroke={ctx.palette.ink} strokeWidth={2.2} />
            <DraggableLabel id="pul-f" x={392} y={160} text={`F_Z = ${formatGermanNumber(lastN / 2, 0)} N`} ctx={ctx} color={ctx.palette.amber} anchor="start" />
            <DraggableLabel id="pul-l" x={300} y={310} text={`${ctx.params.m2} kg`} ctx={ctx} />
          </g>
        );
      }
      return (
        <g>
          <line x1={220} y1={50} x2={420} y2={50} stroke={ctx.palette.ink} strokeWidth={4} />
          <line x1={320} y1={50} x2={320} y2={115} stroke={ctx.palette.ink} strokeWidth={2.6} />
          <circle cx={320} cy={115} r={34} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.6} />
          <circle cx={320} cy={115} r={5} fill={ctx.palette.ink} />
          <line x1={286} y1={115} x2={286} y2={250} stroke={ctx.palette.primary} strokeWidth={2.4} />
          <line x1={354} y1={115} x2={354} y2={285} stroke={ctx.palette.primary} strokeWidth={2.4} />
          <rect x={262} y={250} width={48} height={46} rx={4} fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <rect x={330} y={285} width={48} height={54} rx={4} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <DraggableLabel id="at-1" x={286} y={273} text={`${ctx.params.m1} kg`} ctx={ctx} />
          <DraggableLabel id="at-2" x={354} y={312} text={`${ctx.params.m2} kg`} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'projectile-motion',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Wurfparabel (Schräger & Waagerechter Wurf)',
    shortDescription: 'Flugbahn eines Projektils vom Boden oder einer Klippe mit Startgeschwindigkeit und Wurfwinkel.',
    gradeHint: 'Kl. 9–10 / Sek II',
    tags: ['Wurfparabel', 'Schräger Wurf', 'Waagerechter Wurf', 'Kinematik'],
    defaultParams: { v0: 18, angle: 45, h0: 0 },
    controls: [
      { key: 'v0', label: 'Startgeschwindigkeit v₀', type: 'slider', min: 5, max: 30, step: 1, unit: 'm/s', group: 'Start' },
      { key: 'angle', label: 'Abwurfwinkel α', type: 'slider', min: 0, max: 80, step: 5, unit: '°', group: 'Start' },
      { key: 'h0', label: 'Abwurfhöhe h₀', type: 'slider', min: 0, max: 20, step: 2, unit: 'm', group: 'Start' },
    ],
    presets: [
      { id: 'schraeg', label: 'Schräger Wurf 45°', params: { v0: 18, angle: 45, h0: 0 } },
      { id: 'waagerecht', label: 'Waagerechter Wurf (h₀ = 16 m)', params: { v0: 14, angle: 0, h0: 16 } },
    ],
    renderSvg: (ctx) => {
      const v0 = Number(ctx.params.v0 || 18);
      const rad = ((Number(ctx.params.angle || 0)) * Math.PI) / 180;
      const h0 = Number(ctx.params.h0 || 0);
      const g = 9.81;
      const vx = v0 * Math.cos(rad);
      const vy = v0 * Math.sin(rad);
      const tFlight = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g;
      const xRange = Math.max(10, vx * tFlight);
      const yPeak = h0 + (vy * vy) / (2 * g);
      const box = { x: 74, y: 40, w: 500, h: 310, xMin: 0, xMax: Math.ceil(xRange * 1.15), yMin: 0, yMax: Math.ceil(Math.max(10, yPeak * 1.2)), xLabel: 'x (m)', yLabel: 'y (m)' };
      const pts: string[] = [];
      for (let i = 0; i <= 60; i++) {
        const t = (i / 60) * tFlight;
        const x = vx * t;
        const y = h0 + vy * t - 0.5 * g * t * t;
        pts.push(`${i === 0 ? 'M' : 'L'} ${mapToSvg(x, box.xMin, box.xMax, box.x, box.w).toFixed(1)} ${mapToSvg(y, box.yMin, box.yMax, box.y + box.h, -box.h).toFixed(1)}`);
      }
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          <path d={pts.join(' ')} fill="none" stroke={ctx.palette.primary} strokeWidth={2.8} strokeDasharray="6 3" />
          <circle cx={mapToSvg(0, box.xMin, box.xMax, box.x, box.w)} cy={mapToSvg(h0, box.yMin, box.yMax, box.y + box.h, -box.h)} r={6} fill={ctx.palette.amber} />
          <DraggableLabel id="pm-info" x={410} y={56} text={`Wurfweite ≈ ${formatGermanNumber(xRange, 1)} m · Scheitelhöhe ≈ ${formatGermanNumber(yPeak, 1)} m`} ctx={ctx} color={ctx.palette.primary} fontSize={12} />
        </g>
      );
    },
  },
  {
    id: 'motion-graphs',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Bewegungsdiagramme (s-t / v-t / a-t)',
    shortDescription: 'Abschnittsweise Weg-Zeit-, Geschwindigkeits-Zeit- und Beschleunigungs-Zeit-Diagramme.',
    gradeHint: 'Kl. 7–10',
    tags: ['s-t-Diagramm', 'v-t-Diagramm', 'Bewegung', 'Geschwindigkeit'],
    defaultParams: { kind: 'vt', points: '0,0; 4,12; 8,12; 10,0' },
    controls: [
      { key: 'kind', label: 'Diagrammart', type: 'radio', group: 'Typ', options: [{ value: 'st', label: 's-t (Weg)' }, { value: 'vt', label: 'v-t (Geschw.)' }, { value: 'at', label: 'a-t (Beschl.)' }] },
      { key: 'points', label: 'Stützpunkte t,Wert (mit ;)', type: 'text', group: 'Verlauf' },
    ],
    presets: [{ id: 'trapez', label: 'Anfahren · Konstant · Bremsen', params: { kind: 'vt', points: '0,0; 4,12; 8,12; 10,0' } }],
    renderSvg: (ctx) => {
      const pts = String(ctx.params.points || '')
        .split(';')
        .map((s) => s.trim().split(',').map(Number))
        .filter((p) => p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]));
      const xMax = Math.max(...pts.map((p) => p[0]), 10);
      const yMax = Math.max(...pts.map((p) => p[1]), 10) * 1.2;
      const yLab = ctx.params.kind === 'st' ? 's (m)' : ctx.params.kind === 'at' ? 'a (m/s²)' : 'v (m/s)';
      const box = { x: 76, y: 40, w: 500, h: 315, xMin: 0, xMax, yMin: 0, yMax, xLabel: 't (s)', yLabel: yLab };
      const d = pts
        .map(([t, v], i) => `${i === 0 ? 'M' : 'L'} ${mapToSvg(t, 0, xMax, box.x, box.w).toFixed(1)} ${mapToSvg(v, 0, yMax, box.y + box.h, -box.h).toFixed(1)}`)
        .join(' ');
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          <path d={d} fill="none" stroke={ctx.palette.primary} strokeWidth={3} />
          {pts.map(([t, v], i) => (
            <circle key={i} cx={mapToSvg(t, 0, xMax, box.x, box.w)} cy={mapToSvg(v, 0, yMax, box.y + box.h, -box.h)} r={4.5} fill={ctx.palette.amber} />
          ))}
        </g>
      );
    },
  },
  {
    id: 'motion-map',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Bewegungskarte (Stroboskop-Punkte)',
    shortDescription: 'Punkte zu gleichen Zeitabständen mit Geschwindigkeitspfeilen für gleichförmige und beschleunigte Bewegungen.',
    gradeHint: 'Kl. 7–9',
    tags: ['Bewegungskarte', 'Stroboskop', 'Geschwindigkeitspfeil'],
    defaultParams: { pattern: 'accelerated', count: 6 },
    controls: [
      { key: 'pattern', label: 'Bewegungsart', type: 'radio', group: 'Typ', options: [{ value: 'uniform', label: 'Gleichförmig' }, { value: 'accelerated', label: 'Beschleunigt' }, { value: 'decelerated', label: 'Verzögert' }] },
      { key: 'count', label: 'Anzahl Zeitpunkte', type: 'slider', min: 4, max: 8, step: 1, group: 'Punkte' },
    ],
    presets: [{ id: 'acc', label: 'Gleichmäßig beschleunigt', params: { pattern: 'accelerated', count: 6 } }],
    renderSvg: (ctx) => {
      const n = Number(ctx.params.count || 6);
      const pat = ctx.params.pattern || 'accelerated';
      const pts = Array.from({ length: n }, (_, i) => {
        const u = i / Math.max(1, n - 1);
        const pos = pat === 'uniform' ? u : pat === 'accelerated' ? u * u : 1 - (1 - u) * (1 - u);
        const v = pat === 'uniform' ? 1 : pat === 'accelerated' ? 0.3 + u * 1.1 : 1.3 - u * 0.9;
        return { x: 80 + pos * 420, v };
      });
      return (
        <g>
          <line x1={60} y1={240} x2={580} y2={240} stroke={ctx.palette.ink} strokeWidth={2} />
          {pts.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={200} r={6} fill={ctx.palette.primary} />
              <SvgArrow x1={p.x} y1={200} x2={p.x + p.v * 52} y2={200} color={ctx.palette.amber} strokeWidth={2.4} />
              <DraggableLabel id={`mm-${i}`} x={p.x} y={262} text={`t_${i}`} ctx={ctx} fontSize={12} />
            </g>
          ))}
        </g>
      );
    },
  },
  {
    id: 'spring-scale',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Federkraftmesser ablesen',
    shortDescription: 'Skalierter Kraftmesser (Newton) mit verstellbarem Zeiger zum Ablesen im Physikunterricht.',
    gradeHint: 'Kl. 6–8',
    tags: ['Federkraftmesser', 'Newton', 'Kraftmessung'],
    defaultParams: { maxN: 10, forceN: 6.4 },
    controls: [
      { key: 'maxN', label: 'Messbereich', type: 'radio', group: 'Skala', options: [{ value: '5', label: '0–5 N' }, { value: '10', label: '0–10 N' }, { value: '20', label: '0–20 N' }] },
      { key: 'forceN', label: 'Angezeigte Kraft', type: 'slider', min: 0, max: 20, step: 0.2, unit: 'N', group: 'Kraft' },
    ],
    presets: [{ id: '64', label: '6,4 N (0–10 N Skala)', params: { maxN: 10, forceN: 6.4 } }],
    renderSvg: (ctx) => {
      const maxN = Number(ctx.params.maxN || 10);
      const force = Math.min(maxN, Math.max(0, Number(ctx.params.forceN || 0)));
      const top = 65;
      const h = 260;
      const py = top + (force / maxN) * h;
      return (
        <g>
          <circle cx={320} cy={38} r={14} fill="none" stroke={ctx.palette.ink} strokeWidth={3} />
          <rect x={282} y={52} width={76} height={292} rx={12} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.4} />
          {Array.from({ length: 11 }).map((_, i) => {
            const val = (i / 10) * maxN;
            const ty = top + (i / 10) * h;
            return (
              <g key={i}>
                <line x1={296} y1={ty} x2={322} y2={ty} stroke={ctx.palette.ink} strokeWidth={1.6} />
                <text x={330} y={ty + 4} fontSize={12} fontWeight={600} fill={ctx.palette.ink}>{formatGermanNumber(val, 1)}</text>
              </g>
            );
          })}
          <line x1={276} y1={py} x2={364} y2={py} stroke={ctx.palette.danger} strokeWidth={3.5} />
          <line x1={320} y1={344} x2={320} y2={382} stroke={ctx.palette.ink} strokeWidth={2.6} />
          <path d="M 320 382 A 10 10 0 1 1 308 394" fill="none" stroke={ctx.palette.ink} strokeWidth={2.6} />
          <DraggableLabel id="ss-val" x={420} y={py} text={`F = ${formatGermanNumber(force, 1)} N`} ctx={ctx} color={ctx.palette.danger} anchor="start" />
        </g>
      );
    },
  },
  {
    id: 'physics-length-reading',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Messschieber (Nonius) & Mikrometerschraube',
    shortDescription: 'Präzises Ablesen von Messschieber mit Nonius-Skala und Bügelmessschraube.',
    gradeHint: 'Kl. 7–10',
    tags: ['Messschieber', 'Nonius', 'Mikrometer', 'Längenmessung'],
    defaultParams: { tool: 'caliper', readingMm: 23.4 },
    controls: [
      { key: 'tool', label: 'Messgerät', type: 'radio', group: 'Gerät', options: [{ value: 'caliper', label: 'Messschieber (0,1 mm)' }, { value: 'micrometer', label: 'Bügelmessschraube (0,01 mm)' }] },
      { key: 'readingMm', label: 'Messwert (mm)', type: 'slider', min: 5, max: 45, step: 0.1, unit: 'mm', group: 'Messwert' },
    ],
    presets: [{ id: 'cal', label: 'Messschieber 23,4 mm', params: { tool: 'caliper', readingMm: 23.4 } }],
    renderSvg: (ctx) => {
      const mmVal = Number(ctx.params.readingMm || 23.4);
      const frac = Math.round((mmVal - Math.floor(mmVal)) * 10);
      const baseMm = Math.floor(mmVal);
      if (ctx.params.tool === 'micrometer') {
        return (
          <g>
            <rect x={110} y={175} width={220} height={70} rx={6} fill="#F1F5F9" stroke={ctx.palette.ink} strokeWidth={2.2} />
            <rect x={330} y={145} width={170} height={130} rx={8} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.2} />
            <line x1={120} y1={210} x2={330} y2={210} stroke={ctx.palette.ink} strokeWidth={2} />
            {Array.from({ length: 16 }).map((_, i) => (
              <line key={i} x1={130 + i * 12} y1={210} x2={130 + i * 12} y2={i % 5 === 0 ? 190 : 198} stroke={ctx.palette.ink} />
            ))}
            <DraggableLabel id="mic-v" x={320} y={330} text={`Messwert: ${formatGermanNumber(mmVal, 2)} mm`} ctx={ctx} color={ctx.palette.primary} fontSize={15} />
          </g>
        );
      }
      const xStart = 70;
      const pxPerMm = 9.5;
      const noniusX = xStart + mmVal * pxPerMm;
      return (
        <g>
          {/* Hauptskala */}
          <rect x={45} y={140} width={550} height={58} rx={4} fill="#F8FAFC" stroke={ctx.palette.ink} strokeWidth={2} />
          {Array.from({ length: 55 }).map((_, mm) => (
            <g key={mm}>
              <line x1={xStart + mm * pxPerMm} y1={198} x2={xStart + mm * pxPerMm} y2={mm % 10 === 0 ? 172 : mm % 5 === 0 ? 180 : 187} stroke={ctx.palette.ink} />
              {mm % 10 === 0 && (
                <text x={xStart + mm * pxPerMm} y={165} textAnchor="middle" fontSize={11} fontWeight={700} fill={ctx.palette.ink}>{mm / 10}</text>
              )}
            </g>
          ))}
          {/* Nonius-Schieber */}
          <rect x={noniusX - 10} y={198} width={115} height={64} rx={4} fill={ctx.palette.fillSoft} stroke={ctx.palette.primary} strokeWidth={2} />
          {Array.from({ length: 11 }).map((_, i) => (
            <g key={i}>
              <line x1={noniusX + i * 8.55} y1={198} x2={noniusX + i * 8.55} y2={220} stroke={i === frac ? ctx.palette.danger : ctx.palette.primary} strokeWidth={i === frac ? 2.2 : 1.3} />
              {i % 2 === 0 && <text x={noniusX + i * 8.55} y={235} textAnchor="middle" fontSize={10} fill={ctx.palette.ink}>{i}</text>}
            </g>
          ))}
          <DraggableLabel id="cal-res" x={320} y={315} text={`Ablesewert: ${baseMm},${frac} mm`} ctx={ctx} color={ctx.palette.primary} fontSize={15} />
        </g>
      );
    },
  },
  {
    id: 'circular-motion',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Kreisbewegung & Zentripetalkraft',
    shortDescription: 'Objekt auf einer Kreisbahn mit Tangentialgeschwindigkeit v und nach innen gerichteter Zentripetalkraft F_Z.',
    gradeHint: 'Kl. 10 / Sek II',
    tags: ['Kreisbewegung', 'Zentripetalkraft', 'Bahngeschwindigkeit'],
    defaultParams: { angleDeg: 45, showVelocity: true, showForce: true },
    controls: [
      { key: 'angleDeg', label: 'Position auf Bahn', type: 'slider', min: 0, max: 330, step: 15, unit: '°', group: 'Position' },
      { key: 'showVelocity', label: 'Geschwindigkeit v zeigen', type: 'checkbox', group: 'Vektoren' },
      { key: 'showForce', label: 'Zentripetalkraft F_Z zeigen', type: 'checkbox', group: 'Vektoren' },
    ],
    presets: [{ id: '45', label: 'Position 45°', params: { angleDeg: 45, showVelocity: true, showForce: true } }],
    renderSvg: (ctx) => {
      const cx = 320;
      const cy = 210;
      const R = 135;
      const rad = ((Number(ctx.params.angleDeg || 45)) * Math.PI) / 180;
      const ox = cx + Math.cos(-rad) * R;
      const oy = cy + Math.sin(-rad) * R;
      const vx = ox + Math.sin(-rad) * 75;
      const vy = oy - Math.cos(-rad) * 75;
      const fx = ox + (cx - ox) * 0.55;
      const fy = oy + (cy - oy) * 0.55;
      return (
        <g>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={ctx.palette.ink} strokeDasharray="6 4" strokeWidth={2} />
          <circle cx={cx} cy={cy} r={4} fill={ctx.palette.ink} />
          <line x1={cx} y1={cy} x2={ox} y2={oy} stroke={ctx.palette.muted} strokeWidth={1.4} />
          {ctx.params.showForce && (
            <>
              <SvgArrow x1={ox} y1={oy} x2={fx} y2={fy} color={ctx.palette.amber} strokeWidth={2.8} />
              <DraggableLabel id="cm-f" x={fx + 14} y={fy} text="F_Z" ctx={ctx} color={ctx.palette.amber} />
            </>
          )}
          {ctx.params.showVelocity && (
            <>
              <SvgArrow x1={ox} y1={oy} x2={vx} y2={vy} color={ctx.palette.primary} strokeWidth={2.8} />
              <DraggableLabel id="cm-v" x={vx + 14} y={vy} text="v" ctx={ctx} color={ctx.palette.primary} fontStyle="italic" />
            </>
          )}
          <circle cx={ox} cy={oy} r={10} fill={ctx.palette.teal} stroke={ctx.palette.ink} strokeWidth={2} />
        </g>
      );
    },
  },
  {
    id: 'roller-coaster',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Achterbahn (Energieerhaltung)',
    shortDescription: 'Achterbahnschiene mit Starthöhe, Tal, Looping und markierten Punkten A–D für E_pot / E_kin.',
    gradeHint: 'Kl. 8–10',
    tags: ['Energieerhaltung', 'Potentielle Energie', 'Kinetische Energie', 'Looping'],
    defaultParams: { hA: 45, hC: 22, showLoop: true },
    controls: [
      { key: 'hA', label: 'Starthöhe h_A (m)', type: 'slider', min: 25, max: 60, step: 5, unit: 'm', group: 'Höhen' },
      { key: 'hC', label: 'Hügelhöhe h_C (m)', type: 'slider', min: 10, max: 40, step: 2, unit: 'm', group: 'Höhen' },
      { key: 'showLoop', label: 'Looping einbinden', type: 'checkbox', group: 'Strecke' },
    ],
    presets: [{ id: 'std', label: 'Klassik mit Looping', params: { hA: 45, hC: 22, showLoop: true } }],
    renderSvg: (ctx) => {
      const hA = Number(ctx.params.hA || 45);
      const hC = Number(ctx.params.hC || 22);
      const yBase = 340;
      const yA = yBase - hA * 4.5;
      const yC = yBase - hC * 4.5;
      return (
        <g>
          <line x1={60} y1={yBase} x2={580} y2={yBase} stroke={ctx.palette.ink} strokeWidth={2} />
          <path
            d={`M 90 ${yA} C 150 ${yA}, 170 ${yBase}, 235 ${yBase} C 295 ${yBase}, 320 ${yC}, 395 ${yC} C 455 ${yC}, 490 ${yBase}, 560 ${yBase}`}
            fill="none"
            stroke={ctx.palette.primary}
            strokeWidth={3.5}
          />
          {ctx.params.showLoop && (
            <circle cx={265} cy={yBase - 58} r={58} fill="none" stroke={ctx.palette.primary} strokeWidth={3} />
          )}
          <circle cx={90} cy={yA} r={7} fill={ctx.palette.amber} />
          <circle cx={235} cy={yBase} r={7} fill={ctx.palette.teal} />
          <circle cx={395} cy={yC} r={7} fill={ctx.palette.amber} />
          <DraggableLabel id="rc-a" x={90} y={yA - 20} text={`A (h = ${hA} m)`} ctx={ctx} />
          <DraggableLabel id="rc-b" x={235} y={yBase + 22} text="B (h = 0 m)" ctx={ctx} />
          <DraggableLabel id="rc-c" x={395} y={yC - 20} text={`C (h = ${hC} m)`} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'lever',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Hebelgesetz (Klasse 1–3)',
    shortDescription: 'Ein- und zweiseitiger Hebel mit Drehpunkt, Kraftarm, Lastarm, Kraft und Last.',
    gradeHint: 'Kl. 7–9',
    tags: ['Hebelgesetz', 'Drehmoment', 'Kraftarm', 'Lastarm'],
    defaultParams: { f1: 30, l1: 4, l2: 2 },
    controls: [
      { key: 'f1', label: 'Kraft F₁ (links)', type: 'slider', min: 10, max: 80, step: 5, unit: 'N', group: 'Hebel' },
      { key: 'l1', label: 'Kraftarm l₁', type: 'slider', min: 1, max: 5, step: 0.5, unit: 'm', group: 'Hebel' },
      { key: 'l2', label: 'Lastarm l₂', type: 'slider', min: 1, max: 5, step: 0.5, unit: 'm', group: 'Hebel' },
    ],
    presets: [{ id: 'bal', label: 'Hebel im Gleichgewicht', params: { f1: 30, l1: 4, l2: 2 } }],
    renderSvg: (ctx) => {
      const f1 = Number(ctx.params.f1 || 30);
      const l1 = Number(ctx.params.l1 || 4);
      const l2 = Number(ctx.params.l2 || 2);
      const f2 = (f1 * l1) / l2;
      const pxPerM = 46;
      const pivotX = 320;
      const beamY = 200;
      const lx = pivotX - l1 * pxPerM;
      const rx = pivotX + l2 * pxPerM;
      return (
        <g>
          <polygon points={`${pivotX},${beamY + 6} ${pivotX - 24},${beamY + 58} ${pivotX + 24},${beamY + 58}`} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.4} />
          <line x1={lx - 18} y1={beamY} x2={rx + 18} y2={beamY} stroke={ctx.palette.ink} strokeWidth={7} strokeLinecap="round" />
          <SvgArrow x1={lx} y1={beamY + 8} x2={lx} y2={beamY + 95} color={ctx.palette.primary} strokeWidth={3} />
          <SvgArrow x1={rx} y1={beamY + 8} x2={rx} y2={beamY + 95} color={ctx.palette.amber} strokeWidth={3} />
          <DraggableLabel id="lev-l1" x={(lx + pivotX) / 2} y={beamY - 22} text={`l₁ = ${formatGermanNumber(l1, 1)} m`} ctx={ctx} />
          <DraggableLabel id="lev-l2" x={(rx + pivotX) / 2} y={beamY - 22} text={`l₂ = ${formatGermanNumber(l2, 1)} m`} ctx={ctx} />
          <DraggableLabel id="lev-f1" x={lx} y={beamY + 115} text={`F₁ = ${f1} N`} ctx={ctx} color={ctx.palette.primary} />
          <DraggableLabel id="lev-f2" x={rx} y={beamY + 115} text={`F₂ = ${formatGermanNumber(f2, 1)} N`} ctx={ctx} color={ctx.palette.amber} />
        </g>
      );
    },
  },
  {
    id: 'torque',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Drehmoment am Balken',
    shortDescription: 'Balken auf einem Drehpunkt oder zwei Stützen mit mehreren angehängten Massestücken.',
    gradeHint: 'Kl. 8–10',
    tags: ['Drehmoment', 'Balkenwaage', 'Gleichgewicht'],
    defaultParams: { weights: '-3:20; 2:30', showSupports: 'pivot' },
    controls: [
      { key: 'weights', label: 'Gewichte Pos(m):Kraft(N)', type: 'text', group: 'Kräfte' },
      { key: 'showSupports', label: 'Lagerung', type: 'radio', group: 'Balken', options: [{ value: 'pivot', label: 'Drehpunkt mittig' }, { value: 'two', label: '2 Stützen' }] },
    ],
    presets: [{ id: 'eq', label: 'Im Gleichgewicht', params: { weights: '-3:20; 2:30', showSupports: 'pivot' } }],
    renderSvg: (ctx) => {
      const items = String(ctx.params.weights || '')
        .split(';')
        .map((s) => s.trim().split(':').map(Number))
        .filter((p) => p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]));
      const cx = 320;
      const y = 195;
      return (
        <g>
          <rect x={80} y={y - 6} width={480} height={12} rx={4} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
          {ctx.params.showSupports === 'two' ? (
            <>
              <polygon points="150,201 130,245 170,245" fill={ctx.palette.ink} />
              <polygon points="490,201 470,245 510,245" fill={ctx.palette.ink} />
            </>
          ) : (
            <polygon points={`${cx},${y + 6} ${cx - 22},${y + 48} ${cx + 22},${y + 48}`} fill={ctx.palette.ink} />
          )}
          {items.map(([pos, force], idx) => {
            const px = cx + pos * 45;
            return (
              <g key={idx}>
                <SvgArrow x1={px} y1={y + 8} x2={px} y2={y + 92} color={ctx.palette.primary} strokeWidth={2.6} />
                <DraggableLabel id={`tq-${idx}`} x={px} y={y + 114} text={`${force} N (${pos} m)`} ctx={ctx} fontSize={12} />
              </g>
            );
          })}
        </g>
      );
    },
  },
  {
    id: 'pendulum',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Fadenpendel (Schwingung & Kräfte)',
    shortDescription: 'Ausgelenktes Fadenpendel mit Winkel θ, Fadenlänge l und optionalem Kräfte-Dreieck.',
    gradeHint: 'Kl. 8–10',
    tags: ['Pendel', 'Schwingung', 'Fadenpendel', 'Rückstellkraft'],
    defaultParams: { angle: 28, showForces: true, lengthLabel: 'l = 1,2 m' },
    controls: [
      { key: 'angle', label: 'Auslenkwinkel θ', type: 'slider', min: 10, max: 55, step: 1, unit: '°', group: 'Schwingung' },
      { key: 'showForces', label: 'Kräfte F_G & F_S einzeichnen', type: 'checkbox', group: 'Kräfte' },
      { key: 'lengthLabel', label: 'Längenangabe', type: 'text', group: 'Beschriftung' },
    ],
    presets: [{ id: 'std', label: 'Auslenkung 28°', params: { angle: 28, showForces: true } }],
    renderSvg: (ctx) => {
      const deg = Number(ctx.params.angle || 28);
      const rad = (deg * Math.PI) / 180;
      const cx = 320;
      const topY = 56;
      const L = 215;
      const bx = cx + Math.sin(rad) * L;
      const by = topY + Math.cos(rad) * L;
      return (
        <g>
          <line x1={230} y1={topY} x2={410} y2={topY} stroke={ctx.palette.ink} strokeWidth={4} />
          <line x1={cx} y1={topY} x2={cx} y2={topY + L + 35} stroke={ctx.palette.muted} strokeDasharray="5 4" strokeWidth={1.6} />
          <line x1={cx} y1={topY} x2={bx} y2={by} stroke={ctx.palette.ink} strokeWidth={2.4} />
          <SvgAngleArc vx={cx} vy={topY} startAngle={Math.PI / 2 - rad} endAngle={Math.PI / 2} radius={46} color={ctx.palette.primary} />
          <DraggableLabel id="pen-ang" x={cx + 26} y={topY + 62} text={`θ = ${deg}°`} ctx={ctx} color={ctx.palette.primary} fontSize={12} />
          <DraggableLabel id="pen-l" x={(cx + bx) / 2 + 24} y={(topY + by) / 2} text={String(ctx.params.lengthLabel)} ctx={ctx} />
          {ctx.params.showForces && (
            <>
              <SvgArrow x1={bx} y1={by} x2={bx} y2={by + 78} color={ctx.palette.amber} strokeWidth={2.6} />
              <SvgArrow x1={bx} y1={by} x2={bx - Math.sin(rad) * 65} y2={by - Math.cos(rad) * 65} color={ctx.palette.teal} strokeWidth={2.6} />
              <DraggableLabel id="pen-fg" x={bx + 22} y={by + 68} text="F_G" ctx={ctx} color={ctx.palette.amber} />
              <DraggableLabel id="pen-fs" x={bx - 36} y={by - 58} text="F_S" ctx={ctx} color={ctx.palette.teal} />
            </>
          )}
          <circle cx={bx} cy={by} r={16} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.4} />
        </g>
      );
    },
  },
  {
    id: 'spring',
    subject: 'physics',
    category: 'Mechanik & Kräfte',
    title: 'Schraubenfeder (Hookesches Gesetz)',
    shortDescription: 'Hängende oder stehende Schraubenfeder in Ruhelage vs. gedehntem Zustand mit Auslenkung Δs.',
    gradeHint: 'Kl. 7–9',
    tags: ['Feder', 'Hooke', 'Federkonstante', 'Auslenkung'],
    defaultParams: { extension: 45, massLabel: 'm = 200 g' },
    controls: [
      { key: 'extension', label: 'Dehnung Δs', type: 'slider', min: 10, max: 95, step: 5, group: 'Feder' },
      { key: 'massLabel', label: 'Masse / Kraft', type: 'text', group: 'Beschriftung' },
    ],
    presets: [{ id: 'hooke', label: 'Vergleich unbelastet ↔ gedehnt', params: { extension: 55, massLabel: 'm = 200 g' } }],
    renderSvg: (ctx) => {
      const ext = Number(ctx.params.extension || 45);
      const drawCoil = (x: number, yStart: number, len: number) => {
        const turns = 9;
        const step = len / turns;
        let d = `M ${x} ${yStart} L ${x} ${yStart + 14}`;
        for (let i = 0; i < turns; i++) {
          const y1 = yStart + 14 + i * step + step * 0.25;
          const y2 = yStart + 14 + i * step + step * 0.75;
          d += ` L ${x - 16} ${y1} L ${x + 16} ${y2}`;
        }
        d += ` L ${x} ${yStart + 14 + len + 12}`;
        return <path d={d} fill="none" stroke={ctx.palette.ink} strokeWidth={2.2} strokeLinejoin="round" />;
      };

      const y0 = 64;
      const baseLen = 140;
      const extLen = baseLen + ext;

      return (
        <g>
          <line x1={120} y1={y0} x2={520} y2={y0} stroke={ctx.palette.ink} strokeWidth={4} />
          {drawCoil(210, y0, baseLen)}
          <DraggableLabel id="sp-0" x={210} y={y0 + baseLen + 48} text="Ruhelage (s₀)" ctx={ctx} fontSize={12} />

          {drawCoil(410, y0, extLen)}
          <rect x={386} y={y0 + 26 + extLen} width={48} height={42} rx={6} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <DraggableLabel id="sp-m" x={410} y={y0 + 47 + extLen} text={String(ctx.params.massLabel)} ctx={ctx} fontSize={11} />
          <line x1={235} y1={y0 + 26 + baseLen} x2={380} y2={y0 + 26 + baseLen} stroke={ctx.palette.muted} strokeDasharray="5 4" />
          <SvgArrow x1={340} y1={y0 + 26 + baseLen} x2={340} y2={y0 + 26 + extLen} color={ctx.palette.amber} strokeWidth={2.4} />
          <DraggableLabel id="sp-ds" x={315} y={y0 + 26 + baseLen + ext / 2} text="Δs" ctx={ctx} color={ctx.palette.amber} />
        </g>
      );
    },
  },
];
