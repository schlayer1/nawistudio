import { FigureDefinition } from '../../types/figure';
import { formatGermanNumber } from '../../utils/mathParser';
import { DraggableLabel, mapToSvg, SvgArrow, SvgAxes, SvgDinCircuitSymbol } from '../../utils/svgPrimitives';
import {
  CircuitBuilderEditor,
  createClassicCircuit,
  getCircuitState,
  renderCircuitSvg,
} from './editors/CircuitBuilderEditor';

export const PHYSICS_WAVES_ELECTRICITY_FIGURES: FigureDefinition[] = [
  {
    id: 'waves',
    subject: 'physics',
    category: 'Wellen, Optik & E-Lehre',
    title: 'Wellen-Generator (Transversal & Longitudinal)',
    shortDescription: 'Sinusförmige Transversalwellen oder Druckwellen mit Amplitude, Wellenlänge λ auf Achsen.',
    gradeHint: 'Kl. 9–10',
    tags: ['Welle', 'Wellenlänge', 'Amplitude', 'Transversalwelle', 'Longitudinalwelle'],
    defaultParams: { waveType: 'transverse', amplitude: 2, wavelength: 4, showMarkers: true },
    controls: [
      { key: 'waveType', label: 'Wellenart', type: 'radio', group: 'Typ', options: [{ value: 'transverse', label: 'Transversalwelle' }, { value: 'longitudinal', label: 'Longitudinalwelle' }] },
      { key: 'amplitude', label: 'Amplitude A', type: 'slider', min: 1, max: 4, step: 0.5, unit: 'cm', group: 'Parameter' },
      { key: 'wavelength', label: 'Wellenlänge λ', type: 'slider', min: 2, max: 6, step: 0.5, unit: 'cm', group: 'Parameter' },
      { key: 'showMarkers', label: 'λ und A markieren', type: 'checkbox', group: 'Darstellung' },
    ],
    presets: [{ id: 'trans', label: 'Transversalwelle λ = 4 cm', params: { waveType: 'transverse', amplitude: 2, wavelength: 4, showMarkers: true } }],
    renderSvg: (ctx) => {
      const A = Number(ctx.params.amplitude || 2);
      const lam = Number(ctx.params.wavelength || 4);
      if (ctx.params.waveType === 'longitudinal') {
        const lines: number[] = [];
        for (let i = 0; i <= 72; i++) {
          const xBase = (i / 72) * 520;
          const disp = Math.sin((xBase / (lam * 42)) * Math.PI * 2) * 10;
          lines.push(60 + xBase + disp);
        }
        return (
          <g>
            {lines.map((lx, idx) => (
              <line key={idx} x1={lx} y1={140} x2={lx} y2={265} stroke={ctx.palette.primary} strokeWidth={2} />
            ))}
            <DraggableLabel id="wv-l1" x={165} y={295} text="Verdichtung" ctx={ctx} fontSize={12} />
            <DraggableLabel id="wv-l2" x={300} y={295} text="Verdünnung" ctx={ctx} fontSize={12} />
          </g>
        );
      }

      const box = { x: 64, y: 40, w: 520, h: 320, xMin: 0, xMax: 12, yMin: -5, yMax: 5, xLabel: 'x (cm)', yLabel: 'y (cm)' };
      const pts: string[] = [];
      for (let i = 0; i <= 200; i++) {
        const xv = (i / 200) * 12;
        const yv = A * Math.sin((xv / lam) * Math.PI * 2);
        pts.push(`${i === 0 ? 'M' : 'L'} ${mapToSvg(xv, 0, 12, box.x, box.w).toFixed(1)} ${mapToSvg(yv, -5, 5, box.y + box.h, -box.h).toFixed(1)}`);
      }
      const peak1 = mapToSvg(lam * 0.25, 0, 12, box.x, box.w);
      const peak2 = mapToSvg(lam * 1.25, 0, 12, box.x, box.w);
      const pyPeak = mapToSvg(A, -5, 5, box.y + box.h, -box.h);
      const pyZero = mapToSvg(0, -5, 5, box.y + box.h, -box.h);

      return (
        <g>
          <SvgAxes box={box} ctx={ctx} />
          <path d={pts.join(' ')} fill="none" stroke={ctx.palette.primary} strokeWidth={3} />
          {ctx.params.showMarkers && (
            <>
              <SvgArrow x1={peak1} y1={pyZero} x2={peak1} y2={pyPeak} color={ctx.palette.amber} strokeWidth={2.2} />
              <DraggableLabel id="wv-a" x={peak1 + 16} y={(pyZero + pyPeak) / 2} text={`A = ${formatGermanNumber(A, 1)}`} ctx={ctx} color={ctx.palette.amber} anchor="start" fontSize={12} />
              {peak2 <= box.x + box.w && (
                <>
                  <line x1={peak1} y1={pyPeak - 22} x2={peak2} y2={pyPeak - 22} stroke={ctx.palette.teal} strokeWidth={2.2} />
                  <DraggableLabel id="wv-lam" x={(peak1 + peak2) / 2} y={pyPeak - 36} text={`λ = ${formatGermanNumber(lam, 1)} cm`} ctx={ctx} color={ctx.palette.teal} fontSize={12} />
                </>
              )}
            </>
          )}
        </g>
      );
    },
  },
  {
    id: 'circuit-diagram',
    subject: 'physics',
    category: 'Wellen, Optik & E-Lehre',
    title: 'Schaltplan-Generator (DIN EN 60617)',
    shortDescription: 'Dynamischer Schaltungsbaukasten (Reihe, Parallel, Gemischt) mit Widerständen, Lampen, Schaltern, Motor, Diode, Sicherung & Messgeräten.',
    gradeHint: 'Kl. 7–10',
    tags: ['Schaltplan', 'Reihenschaltung', 'Parallelschaltung', 'DIN', 'Ohm'],
    defaultParams: { circuit: createClassicCircuit('series') },
    controls: [],
    presets: [
      { id: 'ser', label: 'Reihenschaltung 12 V', params: { circuit: createClassicCircuit('series') } },
      { id: 'par', label: 'Parallelschaltung 2 Lampen', params: { circuit: createClassicCircuit('parallel') } },
      { id: 'mix', label: 'Gemischte Schaltung', params: { circuit: createClassicCircuit('mixed') } },
    ],
    customEditorComponent: CircuitBuilderEditor,
    renderSvg: (ctx) => renderCircuitSvg(getCircuitState(ctx.params), ctx.palette, ctx.labelSize, ctx.blankMode),
  },
  {
    id: 'ray-diagram',
    subject: 'physics',
    category: 'Wellen, Optik & E-Lehre',
    title: 'Strahlenoptik (Linsen & Spiegel)',
    shortDescription: 'Sammel- und Zerstreuungslinsen mit ein-/ausblendbaren Hauptstrahlen (Parallel-, Mittelpunkts-, Brennpunktstrahl) & Bildkonstruktion.',
    gradeHint: 'Kl. 7–10',
    tags: ['Optik', 'Sammellinse', 'Zerstreuungslinse', 'Brennpunkt', 'Strahlengang'],
    defaultParams: { lensType: 'converging', f: 90, g: 170, hObj: 68, showRays: true, showFocalRay: true, showImage: true },
    controls: [
      { key: 'lensType', label: 'Optisches Element', type: 'radio', group: 'Typ', options: [{ value: 'converging', label: 'Sammellinse (+f)' }, { value: 'diverging', label: 'Zerstreuungslinse (−f)' }] },
      { key: 'f', label: 'Brennweite f', type: 'slider', min: 50, max: 130, step: 5, group: 'Geometrie' },
      { key: 'g', label: 'Gegenstandsweite g', type: 'slider', min: 60, max: 240, step: 10, group: 'Geometrie' },
      { key: 'hObj', label: 'Gegenstandsgröße G', type: 'slider', min: 30, max: 90, step: 5, group: 'Geometrie' },
      { key: 'showRays', label: 'Hauptstrahlen zeichnen', type: 'checkbox', group: 'Aufgaben-Modus' },
      { key: 'showFocalRay', label: 'Auch 3. Brennpunktstrahl zeigen', type: 'checkbox', group: 'Aufgaben-Modus' },
      { key: 'showImage', label: 'Bild B anzeigen (Aus für Test)', type: 'checkbox', group: 'Aufgaben-Modus' },
    ],
    presets: [
      { id: 'real', label: 'Reelles Bild (g > f)', params: { lensType: 'converging', f: 90, g: 175, hObj: 68, showRays: true, showFocalRay: true, showImage: true } },
      { id: 'lupe', label: 'Lupenwirkung (g < f)', params: { lensType: 'converging', f: 110, g: 70, hObj: 52, showRays: true, showImage: true } },
      { id: 'task', label: 'Konstruktionsaufgabe (ohne Strahlen)', params: { lensType: 'converging', f: 90, g: 180, hObj: 65, showRays: false, showImage: false } },
    ],
    renderSvg: (ctx) => {
      const cx = 320;
      const cy = 210;
      const f = ctx.params.lensType === 'diverging' ? -Number(ctx.params.f) : Number(ctx.params.f);
      const g = Number(ctx.params.g || 170);
      const h = Number(ctx.params.hObj || 68);
      const objX = cx - g;
      const objY = cy - h;

      const invB = 1 / f - 1 / g;
      const b = Math.abs(invB) > 1e-4 ? 1 / invB : 9999;
      const imgX = cx + b;
      const imgH = -h * (b / g);
      const imgY = cy - imgH;
      const fAbs = Math.abs(f);
      const raysOn = ctx.params.showRays !== false;
      const imageOn = !ctx.blankMode && ctx.params.showImage !== false;

      return (
        <g>
          <line x1={30} y1={cy} x2={610} y2={cy} stroke={ctx.palette.ink} strokeWidth={1.6} />
          <line x1={cx} y1={55} x2={cx} y2={365} stroke={ctx.palette.primary} strokeWidth={3} />
          {ctx.params.lensType === 'converging' ? (
            <>
              <polygon points={`${cx},50 ${cx - 8},64 ${cx + 8},64`} fill={ctx.palette.primary} />
              <polygon points={`${cx},370 ${cx - 8},356 ${cx + 8},356`} fill={ctx.palette.primary} />
            </>
          ) : (
            <>
              <path d={`M ${cx - 10} 50 L ${cx} 62 L ${cx + 10} 50`} fill="none" stroke={ctx.palette.primary} strokeWidth={2.4} />
              <path d={`M ${cx - 10} 370 L ${cx} 358 L ${cx + 10} 370`} fill="none" stroke={ctx.palette.primary} strokeWidth={2.4} />
            </>
          )}

          <circle cx={cx - fAbs} cy={cy} r={4} fill={ctx.palette.ink} />
          <circle cx={cx + fAbs} cy={cy} r={4} fill={ctx.palette.ink} />
          <circle cx={cx - 2 * fAbs} cy={cy} r={3} fill={ctx.palette.muted} />
          <circle cx={cx + 2 * fAbs} cy={cy} r={3} fill={ctx.palette.muted} />
          <DraggableLabel id="rd-f1" x={cx - fAbs} y={cy + 18} text="F" ctx={ctx} fontSize={12} />
          <DraggableLabel id="rd-f2" x={cx + fAbs} y={cy + 18} text="F'" ctx={ctx} fontSize={12} />

          <SvgArrow x1={objX} y1={cy} x2={objX} y2={objY} color={ctx.palette.teal} strokeWidth={3} />
          <DraggableLabel id="rd-g" x={objX - 16} y={objY} text="G" ctx={ctx} color={ctx.palette.teal} />

          {raysOn && Math.abs(b) < 420 && (
            <>
              <line x1={objX} y1={objY} x2={cx} y2={objY} stroke={ctx.palette.amber} strokeWidth={1.8} />
              <line x1={cx} y1={objY} x2={imgX} y2={imgY} stroke={ctx.palette.amber} strokeWidth={1.8} strokeDasharray={b < 0 ? '4 4' : undefined} />
              <line x1={objX} y1={objY} x2={imgX} y2={imgY} stroke={ctx.palette.primary} strokeWidth={1.8} strokeDasharray={b < 0 ? '4 4' : undefined} />
              {ctx.params.showFocalRay && (
                <>
                  <line x1={objX} y1={objY} x2={cx} y2={imgY} stroke={ctx.palette.teal} strokeWidth={1.6} />
                  <line x1={cx} y1={imgY} x2={imgX} y2={imgY} stroke={ctx.palette.teal} strokeWidth={1.6} strokeDasharray={b < 0 ? '4 4' : undefined} />
                </>
              )}
            </>
          )}
          {imageOn && Math.abs(b) < 420 && (
            <>
              <SvgArrow x1={imgX} y1={cy} x2={imgX} y2={imgY} color={ctx.palette.danger} strokeWidth={2.8} dashed={b < 0} />
              <DraggableLabel id="rd-b" x={imgX + 16} y={imgY} text="B" ctx={ctx} color={ctx.palette.danger} />
            </>
          )}
        </g>
      );
    },
  },
  {
    id: 'electric-and-magnetic-fields',
    subject: 'physics',
    category: 'Wellen, Optik & E-Lehre',
    title: 'Elektrische & Magnetische Felder',
    shortDescription: 'Feldlinien um Punktladungen, Plattenkondensator, Stabmagnet oder stromdurchflossenen Leiter.',
    gradeHint: 'Kl. 9–10 / Sek II',
    tags: ['Magnetfeld', 'Elektrisches Feld', 'Feldlinien', 'Kondensator', 'Stabmagnet'],
    defaultParams: { fieldType: 'bar-magnet' },
    controls: [
      {
        key: 'fieldType',
        label: 'Feldquelle',
        type: 'radio',
        group: 'Typ',
        options: [
          { value: 'bar-magnet', label: 'Stabmagnet' },
          { value: 'capacitor', label: 'Plattenkondensator' },
          { value: 'dipole', label: 'Elektrischer Dipol (+/−)' },
          { value: 'wire', label: 'Stromdurchflossener Leiter' },
        ],
      },
    ],
    presets: [
      { id: 'mag', label: 'Stabmagnet', params: { fieldType: 'bar-magnet' } },
      { id: 'cap', label: 'Plattenkondensator', params: { fieldType: 'capacitor' } },
    ],
    renderSvg: (ctx) => {
      const t = ctx.params.fieldType || 'bar-magnet';
      if (t === 'capacitor') {
        return (
          <g>
            <rect x={160} y={85} width={16} height={250} fill={ctx.palette.danger} opacity={0.85} />
            <rect x={464} y={85} width={16} height={250} fill={ctx.palette.primary} opacity={0.85} />
            {[110, 150, 190, 230, 270, 310].map((y, idx) => (
              <SvgArrow key={idx} x1={182} y1={y} x2={458} y2={y} color={ctx.palette.ink} strokeWidth={1.8} />
            ))}
            <DraggableLabel id="ef-p" x={168} y={64} text="+ + +" ctx={ctx} color={ctx.palette.danger} />
            <DraggableLabel id="ef-n" x={472} y={64} text="− − −" ctx={ctx} color={ctx.palette.primary} />
          </g>
        );
      }
      if (t === 'wire') {
        return (
          <g>
            {[55, 95, 135].map((r, idx) => (
              <circle key={idx} cx={320} cy={210} r={r} fill="none" stroke={ctx.palette.primary} strokeWidth={2} />
            ))}
            <circle cx={320} cy={210} r={16} fill="#FFFFFF" stroke={ctx.palette.ink} strokeWidth={2.4} />
            <circle cx={320} cy={210} r={5} fill={ctx.palette.ink} />
            <DraggableLabel id="wf-i" x={352} y={210} text="I (aus der Ebene)" ctx={ctx} anchor="start" />
          </g>
        );
      }
      if (t === 'dipole') {
        return (
          <g>
            {[-120, -65, 0, 65, 120].map((cyOff, idx) => (
              <path key={idx} d={`M 210 210 Q 320 ${210 + cyOff * 1.4} 430 210`} fill="none" stroke={ctx.palette.primary} strokeWidth={2} />
            ))}
            <circle cx={210} cy={210} r={22} fill={ctx.palette.danger} />
            <circle cx={430} cy={210} r={22} fill={ctx.palette.primary} />
            <text x={210} y={216} textAnchor="middle" fontSize={18} fontWeight={800} fill="#FFFFFF">+</text>
            <text x={430} y={216} textAnchor="middle" fontSize={18} fontWeight={800} fill="#FFFFFF">−</text>
          </g>
        );
      }
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M 220 210 C 220 ${210 + s * 120}, 420 ${210 + s * 120}, 420 210`} fill="none" stroke={ctx.palette.primary} strokeWidth={2} />
              <path d={`M 220 210 C 170 ${210 + s * 195}, 470 ${210 + s * 195}, 420 210`} fill="none" stroke={ctx.palette.primary} strokeWidth={1.6} />
            </g>
          ))}
          <rect x={210} y={185} width={110} height={50} fill={ctx.palette.danger} stroke={ctx.palette.ink} strokeWidth={2} />
          <rect x={320} y={185} width={110} height={50} fill={ctx.palette.teal} stroke={ctx.palette.ink} strokeWidth={2} />
          <text x={265} y={215} textAnchor="middle" fontSize={18} fontWeight={800} fill="#FFFFFF">N</text>
          <text x={375} y={215} textAnchor="middle" fontSize={18} fontWeight={800} fill="#FFFFFF">S</text>
        </g>
      );
    },
  },
  // 5 HBS-Erweiterungen Physik
  {
    id: 'refraction-prism',
    subject: 'physics',
    category: 'Optik & Thermodynamik (Erweiterung)',
    title: 'Lichtbrechung & Optisches Prisma (Snellius)',
    shortDescription: 'Einfallswinkel α, Brechungswinkel β am Übergang Luft ↔ Glas oder Dispersionsprisma.',
    gradeHint: 'Kl. 7–10',
    isExtension: true,
    tags: ['Brechung', 'Snellius', 'Optisches Prisma', 'Einfallslot'],
    defaultParams: { mode: 'interface', alpha: 45, n2: 1.5 },
    controls: [
      { key: 'mode', label: 'Aufbau', type: 'radio', group: 'Typ', options: [{ value: 'interface', label: 'Grenzfläche (Luft → Glas)' }, { value: 'prism', label: 'Dispersionsprisma' }] },
      { key: 'alpha', label: 'Einfallswinkel α', type: 'slider', min: 10, max: 75, step: 1, unit: '°', group: 'Strahl', showIf: (p) => p.mode === 'interface' },
      { key: 'n2', label: 'Brechungsindex n₂', type: 'slider', min: 1.2, max: 2.4, step: 0.1, group: 'Medium', showIf: (p) => p.mode === 'interface' },
    ],
    presets: [{ id: 'glas', label: 'Luft → Glas (n = 1,5)', params: { mode: 'interface', alpha: 45, n2: 1.5 } }],
    renderSvg: (ctx) => {
      if (ctx.params.mode === 'prism') {
        return (
          <g>
            <polygon points="220,320 420,320 320,115" fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.4} />
            <line x1={80} y1={245} x2={275} y2={208} stroke={ctx.palette.ink} strokeWidth={3} />
            <line x1={275} y1={208} x2={365} y2={212} stroke={ctx.palette.amber} strokeWidth={2.4} />
            <line x1={365} y1={212} x2={540} y2={240} stroke={ctx.palette.danger} strokeWidth={2.2} />
            <line x1={365} y1={212} x2={540} y2={265} stroke={ctx.palette.amber} strokeWidth={2.2} />
            <line x1={365} y1={212} x2={540} y2={290} stroke={ctx.palette.primary} strokeWidth={2.2} />
            <DraggableLabel id="pr-lbl" x={545} y={265} text="Spektrum" ctx={ctx} anchor="start" />
          </g>
        );
      }
      const alphaDeg = Number(ctx.params.alpha || 45);
      const n2 = Number(ctx.params.n2 || 1.5);
      const aRad = (alphaDeg * Math.PI) / 180;
      const bRad = Math.asin(Math.min(0.99, Math.sin(aRad) / n2));
      const bDeg = (bRad * 180) / Math.PI;
      const cx = 320;
      const cy = 210;
      const xIn = cx - Math.sin(aRad) * 160;
      const yIn = cy - Math.cos(aRad) * 160;
      const xOut = cx + Math.sin(bRad) * 160;
      const yOut = cy + Math.cos(bRad) * 160;
      return (
        <g>
          <rect x={60} y={cy} width={520} height={175} fill={ctx.palette.fillSoft} />
          <line x1={60} y1={cy} x2={580} y2={cy} stroke={ctx.palette.ink} strokeWidth={2} />
          <line x1={cx} y1={45} x2={cx} y2={375} stroke={ctx.palette.muted} strokeDasharray="6 4" strokeWidth={1.6} />
          <SvgArrow x1={xIn} y1={yIn} x2={cx} y2={cy} color={ctx.palette.amber} strokeWidth={2.8} />
          <SvgArrow x1={cx} y1={cy} x2={xOut} y2={yOut} color={ctx.palette.primary} strokeWidth={2.8} />
          <DraggableLabel id="rf-a" x={cx - 42} y={cy - 54} text={`α = ${alphaDeg}°`} ctx={ctx} color={ctx.palette.amber} />
          <DraggableLabel id="rf-b" x={cx + 42} y={cy + 62} text={`β = ${formatGermanNumber(bDeg, 1)}°`} ctx={ctx} color={ctx.palette.primary} />
          <DraggableLabel id="rf-n" x={520} y={cy + 145} text={`n₂ = ${formatGermanNumber(n2, 1)}`} ctx={ctx} fontSize={12} />
        </g>
      );
    },
  },
  {
    id: 'transformer',
    subject: 'physics',
    category: 'Optik & Thermodynamik (Erweiterung)',
    title: 'Transformator & Induktion',
    shortDescription: 'Eisenkern-Transformator mit Primär- und Sekundärspule (N₁, N₂, U₁, U₂) beschriftet.',
    gradeHint: 'Kl. 9–10',
    isExtension: true,
    tags: ['Transformator', 'Induktion', 'Spannung', 'Windungszahl'],
    defaultParams: { n1: 400, n2: 800, u1: 12 },
    controls: [
      { key: 'n1', label: 'Windungen N₁', type: 'number', min: 50, max: 2000, step: 50, group: 'Spulen' },
      { key: 'n2', label: 'Windungen N₂', type: 'number', min: 50, max: 2000, step: 50, group: 'Spulen' },
      { key: 'u1', label: 'Primärspannung U₁ (V)', type: 'number', min: 1, max: 230, group: 'Spannung' },
    ],
    presets: [{ id: 'up', label: 'Hochspannungstrafo (1:2)', params: { n1: 400, n2: 800, u1: 12 } }],
    renderSvg: (ctx) => {
      const n1 = Number(ctx.params.n1 || 400);
      const n2 = Number(ctx.params.n2 || 800);
      const u1 = Number(ctx.params.u1 || 12);
      const u2 = (u1 * n2) / Math.max(1, n1);
      return (
        <g>
          {/* Eisenkern */}
          <rect x={190} y={95} width={260} height={220} rx={10} fill="none" stroke="#64748B" strokeWidth={28} />
          {/* Spulenwicklungen */}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={`l-${i}`} x={168} y={135 + i * 28} width={44} height={14} rx={5} fill={ctx.palette.primary} />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={`r-${i}`} x={428} y={125 + i * 24} width={44} height={12} rx={5} fill={ctx.palette.amber} />
          ))}
          <DraggableLabel id="tr-n1" x={115} y={185} text={`N₁ = ${n1}`} ctx={ctx} color={ctx.palette.primary} />
          <DraggableLabel id="tr-u1" x={115} y={215} text={`U₁ = ${u1} V`} ctx={ctx} color={ctx.palette.primary} />
          <DraggableLabel id="tr-n2" x={530} y={185} text={`N₂ = ${n2}`} ctx={ctx} color={ctx.palette.amber} />
          <DraggableLabel id="tr-u2" x={530} y={215} text={`U₂ = ${formatGermanNumber(u2, 1)} V`} ctx={ctx} color={ctx.palette.amber} />
        </g>
      );
    },
  },
  {
    id: 'buoyancy-pressure',
    subject: 'physics',
    category: 'Optik & Thermodynamik (Erweiterung)',
    title: 'Auftrieb & Hydrostatischer Druck',
    shortDescription: 'Eingetauchter Körper mit Gewichtskraft F_G und Auftriebskraft F_A oder U-Rohr-Manometer.',
    gradeHint: 'Kl. 7–9',
    isExtension: true,
    tags: ['Auftrieb', 'Archimedes', 'Druck', 'U-Rohr'],
    defaultParams: { mode: 'buoyancy', fg: 12, fa: 8 },
    controls: [
      { key: 'mode', label: 'Darstellung', type: 'radio', group: 'Typ', options: [{ value: 'buoyancy', label: 'Auftrieb im Wasser' }, { value: 'utube', label: 'U-Rohr-Manometer' }] },
      { key: 'fg', label: 'Gewichtskraft F_G (N)', type: 'slider', min: 2, max: 20, step: 1, unit: 'N', group: 'Kräfte', showIf: (p) => p.mode === 'buoyancy' },
      { key: 'fa', label: 'Auftriebskraft F_A (N)', type: 'slider', min: 2, max: 20, step: 1, unit: 'N', group: 'Kräfte', showIf: (p) => p.mode === 'buoyancy' },
    ],
    presets: [{ id: 'sink', label: 'Sinken (F_G > F_A)', params: { mode: 'buoyancy', fg: 14, fa: 8 } }],
    renderSvg: (ctx) => {
      if (ctx.params.mode === 'utube') {
        return (
          <g>
            <path d="M 210 90 L 210 290 A 110 110 0 0 0 430 290 L 430 90" fill="none" stroke={ctx.palette.ink} strokeWidth={34} strokeLinecap="round" />
            <path d="M 210 90 L 210 290 A 110 110 0 0 0 430 290 L 430 90" fill="none" stroke="#FFFFFF" strokeWidth={28} strokeLinecap="round" />
            <path d="M 210 185 L 210 290 A 110 110 0 0 0 430 290 L 430 135" fill="none" stroke={ctx.palette.fillSoft} strokeWidth={26} />
            <DraggableLabel id="ut-h" x={495} y={160} text="Δh" ctx={ctx} color={ctx.palette.primary} />
          </g>
        );
      }
      return (
        <g>
          <rect x={165} y={135} width={310} height={220} fill={ctx.palette.fillSoft} stroke="none" />
          <path d="M 165 85 L 165 355 L 475 355 L 475 85" fill="none" stroke={ctx.palette.ink} strokeWidth={3} />
          <rect x={280} y={195} width={80} height={68} rx={6} fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2.4} />
          <SvgArrow x1={320} y1={229} x2={320} y2={229 + Number(ctx.params.fg) * 5} color={ctx.palette.amber} strokeWidth={2.8} />
          <SvgArrow x1={320} y1={229} x2={320} y2={229 - Number(ctx.params.fa) * 5} color={ctx.palette.teal} strokeWidth={2.8} />
          <DraggableLabel id="bu-fg" x={346} y={280} text={`F_G = ${ctx.params.fg} N`} ctx={ctx} color={ctx.palette.amber} anchor="start" />
          <DraggableLabel id="bu-fa" x={346} y={170} text={`F_A = ${ctx.params.fa} N`} ctx={ctx} color={ctx.palette.teal} anchor="start" />
        </g>
      );
    },
  },
  {
    id: 'pv-diagram',
    subject: 'physics',
    category: 'Optik & Thermodynamik (Erweiterung)',
    title: 'Thermodynamik (p-V-Diagramm)',
    shortDescription: 'Zustandsänderungen eines idealen Gases (isobar, isochor, isotherm, Kreisprozess) mit verrichteter Arbeit.',
    gradeHint: 'Kl. 10 / Sek II',
    isExtension: true,
    tags: ['Thermodynamik', 'p-V-Diagramm', 'Isotherm', 'Isobar', 'Carnot'],
    defaultParams: { process: 'cycle' },
    controls: [
      { key: 'process', label: 'Prozess', type: 'radio', group: 'Verlauf', options: [{ value: 'cycle', label: 'Kreisprozess' }, { value: 'isotherm', label: 'Isotherme Expansion' }] },
    ],
    presets: [{ id: 'cyc', label: 'Kreisprozess', params: { process: 'cycle' } }],
    renderSvg: (ctx) => {
      const box = { x: 78, y: 40, w: 495, h: 315, xMin: 0, xMax: 6, yMin: 0, yMax: 5, xLabel: 'V (L)', yLabel: 'p (bar)' };
      const toX = (v: number) => mapToSvg(v, 0, 6, box.x, box.w);
      const toY = (p: number) => mapToSvg(p, 0, 5, box.y + box.h, -box.h);
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          {ctx.params.process === 'cycle' ? (
            <>
              <rect x={toX(1.5)} y={toY(4)} width={toX(4.5) - toX(1.5)} height={toY(1.5) - toY(4)} fill={ctx.palette.fillSoft} stroke={ctx.palette.primary} strokeWidth={2.6} />
              <DraggableLabel id="pv-w" x={toX(3)} y={toY(2.75)} text="W_Nutz" ctx={ctx} color={ctx.palette.primary} />
            </>
          ) : (
            <path
              d={Array.from({ length: 50 }, (_, i) => {
                const v = 0.9 + (i / 49) * 4.5;
                const p = 4 / v;
                return `${i === 0 ? 'M' : 'L'} ${toX(v).toFixed(1)} ${toY(p).toFixed(1)}`;
              }).join(' ')}
              fill="none"
              stroke={ctx.palette.amber}
              strokeWidth={3}
            />
          )}
        </g>
      );
    },
  },
  {
    id: 'circuit-builder',
    subject: 'physics',
    category: 'Optik & Thermodynamik (Erweiterung)',
    title: 'Schaltzeichen-Baukasten (DIN erweitert)',
    shortDescription: 'Erweiterte Schaltung mit Sicherung, Diode/LED, Motor, Volt- und Amperemeter nach DIN EN 60617.',
    gradeHint: 'Kl. 8–10',
    isExtension: true,
    tags: ['Diode', 'LED', 'Motor', 'Sicherung', 'Voltmeter', 'DIN'],
    defaultParams: { topLeft: 'fuse', topRight: 'led', bottomLeft: 'switch-closed', showVoltmeter: true },
    controls: [
      { key: 'topLeft', label: 'Oben links', type: 'select', group: 'Bauteile', options: [{ value: 'fuse', label: 'Sicherung' }, { value: 'resistor', label: 'Widerstand' }, { value: 'ammeter', label: 'Amperemeter' }] },
      { key: 'topRight', label: 'Oben rechts', type: 'select', group: 'Bauteile', options: [{ value: 'led', label: 'LED' }, { value: 'diode', label: 'Diode' }, { value: 'motor', label: 'Motor (M)' }, { value: 'bulb', label: 'Lampe' }] },
      { key: 'bottomLeft', label: 'Schalter', type: 'radio', group: 'Bauteile', options: [{ value: 'switch-closed', label: 'Geschlossen' }, { value: 'switch-open', label: 'Offen' }] },
      { key: 'showVoltmeter', label: 'Voltmeter parallel schalten', type: 'checkbox', group: 'Messung' },
    ],
    presets: [{ id: 'led', label: 'LED mit Vorwiderstand', params: { topLeft: 'resistor', topRight: 'led', bottomLeft: 'switch-closed', showVoltmeter: true } }],
    renderSvg: (ctx) => {
      const c = ctx.palette.ink;
      return (
        <g>
          <rect x={125} y={105} width={390} height={215} fill="none" stroke={c} strokeWidth={2.2} />
          <SvgDinCircuitSymbol kind="battery" x={360} y={320} color={c} label="U" />
          <SvgDinCircuitSymbol kind={ctx.params.bottomLeft || 'switch-closed'} x={220} y={320} color={ctx.palette.amber} label="S" />
          <SvgDinCircuitSymbol kind={ctx.params.topLeft || 'fuse'} x={240} y={105} color={ctx.palette.primary} />
          <SvgDinCircuitSymbol kind={ctx.params.topRight || 'led'} x={400} y={105} color={ctx.palette.teal} />
          {ctx.params.showVoltmeter && (
            <>
              <path d="M 340 105 L 340 205 L 460 205 L 460 105" fill="none" stroke={ctx.palette.primary} strokeWidth={1.8} />
              <SvgDinCircuitSymbol kind="voltmeter" x={400} y={205} color={ctx.palette.primary} />
            </>
          )}
        </g>
      );
    },
  },
];
