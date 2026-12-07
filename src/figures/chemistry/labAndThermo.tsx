import { FigureDefinition } from '../../types/figure';
import { formatGermanNumber } from '../../utils/mathParser';
import { DraggableLabel, mapToSvg, SvgArrow, SvgAxes } from '../../utils/svgPrimitives';

export const CHEMISTRY_LAB_THERMO_FIGURES: FigureDefinition[] = [
  {
    id: 'volume-reading',
    subject: 'chemistry',
    category: 'Labormessung & Geräte',
    title: 'Volumenmessung (Messzylinder, Bürette, Becherglas)',
    shortDescription: 'Messzylinder, Bürette oder Becherglas mit gekrümmtem Meniskus zum exakten Ablesen in mL.',
    gradeHint: 'Kl. 5–9',
    tags: ['Messzylinder', 'Meniskus', 'Volumen', 'Bürette', 'Becherglas'],
    defaultParams: { vessel: 'cylinder', volumeMl: 34, maxMl: 50 },
    controls: [
      { key: 'vessel', label: 'Gefäß', type: 'radio', group: 'Typ', options: [{ value: 'cylinder', label: 'Messzylinder' }, { value: 'buret', label: 'Bürette' }, { value: 'beaker', label: 'Becherglas' }] },
      { key: 'maxMl', label: 'Skalenmaximum (mL)', type: 'radio', group: 'Skala', options: [{ value: '25', label: '25 mL' }, { value: '50', label: '50 mL' }, { value: '100', label: '100 mL' }] },
      { key: 'volumeMl', label: 'Flüssigkeitsstand (mL)', type: 'slider', min: 2, max: 100, step: 1, unit: 'mL', group: 'Stand' },
    ],
    presets: [{ id: '34', label: 'Messzylinder 34 mL', params: { vessel: 'cylinder', volumeMl: 34, maxMl: 50 } }],
    renderSvg: (ctx) => {
      const maxMl = Number(ctx.params.maxMl || 50);
      const vol = Math.min(maxMl, Math.max(0, Number(ctx.params.volumeMl || 34)));
      const isBuret = ctx.params.vessel === 'buret';
      const isBeaker = ctx.params.vessel === 'beaker';
      const w = isBeaker ? 180 : isBuret ? 54 : 88;
      const x = 320 - w / 2;
      const top = 65;
      const bot = 355;
      const h = bot - top;
      const fillFrac = isBuret ? 1 - vol / maxMl : vol / maxMl;
      const liqY = bot - fillFrac * (h - 24);

      return (
        <g>
          {/* Flüssigkeit mit Meniskus */}
          <path
            d={`M ${x} ${liqY} Q ${320} ${liqY + 10} ${x + w} ${liqY} L ${x + w} ${bot} L ${x} ${bot} Z`}
            fill={ctx.palette.fillSoft}
            stroke={ctx.palette.primary}
            strokeWidth={2}
          />
          <path d={`M ${x} ${top} L ${x} ${bot} L ${x + w} ${bot} L ${x + w} ${top}`} fill="none" stroke={ctx.palette.ink} strokeWidth={2.5} />
          {!isBeaker && <rect x={x - 24} y={bot} width={w + 48} height={12} rx={4} fill={ctx.palette.ink} />}
          {Array.from({ length: 11 }).map((_, i) => {
            const val = isBuret ? (i / 10) * maxMl : ((10 - i) / 10) * maxMl;
            const ty = top + 24 + (i / 10) * (h - 24);
            return (
              <g key={i}>
                <line x1={x} y1={ty} x2={x + (i % 2 === 0 ? 24 : 14)} y2={ty} stroke={ctx.palette.ink} strokeWidth={1.5} />
                {i % 2 === 0 && <text x={x + w + 12} y={ty + 4} fontSize={12} fontWeight={600} fill={ctx.palette.ink}>{Math.round(val)}</text>}
              </g>
            );
          })}
          <DraggableLabel id="vr-lbl" x={x - 36} y={liqY + 6} text={`${formatGermanNumber(vol, 1)} mL`} ctx={ctx} color={ctx.palette.primary} anchor="end" />
        </g>
      );
    },
  },
  {
    id: 'volume-by-displacement',
    subject: 'chemistry',
    category: 'Labormessung & Geräte',
    title: 'Volumen durch Verdrängung (Differenzmethode)',
    shortDescription: 'Zwei Messzylinder vor und nach dem Eintauchen eines Körpers zur Bestimmung des Volumens ΔV.',
    gradeHint: 'Kl. 6–8',
    tags: ['Verdrängung', 'Dichte', 'Messzylinder', 'Volumenbestimmung'],
    defaultParams: { v1: 25, vObj: 14 },
    controls: [
      { key: 'v1', label: 'Startvolumen V₁ (mL)', type: 'slider', min: 10, max: 40, step: 1, unit: 'mL', group: 'Messung' },
      { key: 'vObj', label: 'Körpervolumen ΔV (mL)', type: 'slider', min: 5, max: 30, step: 1, unit: 'mL', group: 'Messung' },
    ],
    presets: [{ id: 'std', label: '25 mL → 39 mL (ΔV = 14 mL)', params: { v1: 25, vObj: 14 } }],
    renderSvg: (ctx) => {
      const v1 = Number(ctx.params.v1 || 25);
      const dv = Number(ctx.params.vObj || 14);
      const v2 = v1 + dv;
      const drawCyl = (cx: number, vol: number, withStone: boolean, lbl: string, id: string) => {
        const x = cx - 42;
        const bot = 340;
        const h = 240;
        const liqY = bot - (vol / 60) * h;
        return (
          <g>
            <rect x={x} y={liqY} width={84} height={bot - liqY} fill={ctx.palette.fillSoft} />
            {withStone && <ellipse cx={cx} cy={bot - 22} rx={22} ry={16} fill="#64748B" stroke={ctx.palette.ink} strokeWidth={1.8} />}
            <path d={`M ${x} 95 L ${x} ${bot} L ${x + 84} ${bot} L ${x + 84} 95`} fill="none" stroke={ctx.palette.ink} strokeWidth={2.4} />
            {[10, 20, 30, 40, 50].map((m) => (
              <g key={m}>
                <line x1={x} y1={bot - (m / 60) * h} x2={x + 18} y2={bot - (m / 60) * h} stroke={ctx.palette.ink} />
                <text x={x + 92} y={bot - (m / 60) * h + 4} fontSize={11} fill={ctx.palette.muted}>{m}</text>
              </g>
            ))}
            <DraggableLabel id={id} x={cx} y={372} text={lbl} ctx={ctx} color={ctx.palette.primary} />
          </g>
        );
      };
      return (
        <g>
          {drawCyl(195, v1, false, `Vorher: V₁ = ${v1} mL`, 'vd-1')}
          <SvgArrow x1={270} y1={220} x2={365} y2={220} color={ctx.palette.amber} strokeWidth={2.8} />
          {drawCyl(445, v2, true, `Nachher: V₂ = ${v2} mL`, 'vd-2')}
        </g>
      );
    },
  },
  {
    id: 'gas-syringe',
    subject: 'chemistry',
    category: 'Labormessung & Geräte',
    title: 'Kolbenprober (Gasvolumen)',
    shortDescription: 'Kolbenprober mit eingestelltem Gasvolumen, wahlweise einzeln oder angeschlossen an einen Erlenmeyerkolben.',
    gradeHint: 'Kl. 7–10',
    tags: ['Kolbenprober', 'Gasvolumen', 'Reaktionsgeschwindigkeit'],
    defaultParams: { volumeMl: 42, withFlask: true },
    controls: [
      { key: 'volumeMl', label: 'Gasvolumen (mL)', type: 'slider', min: 0, max: 100, step: 2, unit: 'mL', group: 'Kolbenprober' },
      { key: 'withFlask', label: 'Erlenmeyerkolben anschließen', type: 'checkbox', group: 'Aufbau' },
    ],
    presets: [{ id: 'flask', label: 'Gasentwicklung am Kolben', params: { volumeMl: 42, withFlask: true } }],
    renderSvg: (ctx) => {
      const vol = Number(ctx.params.volumeMl || 42);
      const x0 = ctx.params.withFlask ? 260 : 160;
      const pistonX = x0 + (vol / 100) * 180;
      return (
        <g>
          {ctx.params.withFlask && (
            <g>
              <path d="M 120 205 L 120 235 L 85 335 L 185 335 L 150 235 L 150 205 Z" fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.4} />
              <rect x={118} y={190} width={34} height={18} fill="#64748B" />
              <path d="M 135 190 L 135 150 L 260 150" fill="none" stroke={ctx.palette.ink} strokeWidth={4} />
            </g>
          )}
          <rect x={x0} y={125} width={220} height={50} rx={4} fill="#FFFFFF" stroke={ctx.palette.ink} strokeWidth={2.2} />
          <rect x={pistonX} y={128} width={16} height={44} fill={ctx.palette.primary} />
          <line x1={pistonX + 16} y1={150} x2={pistonX + 95} y2={150} stroke={ctx.palette.ink} strokeWidth={6} />
          {[0, 20, 40, 60, 80, 100].map((v) => {
            const tx = x0 + (v / 100) * 180;
            return (
              <g key={v}>
                <line x1={tx} y1={125} x2={tx} y2={137} stroke={ctx.palette.ink} />
                <text x={tx} y={115} textAnchor="middle" fontSize={11} fill={ctx.palette.muted}>{v}</text>
              </g>
            );
          })}
          <DraggableLabel id="gs-v" x={x0 + 110} y={210} text={`V = ${vol} mL`} ctx={ctx} color={ctx.palette.primary} />
        </g>
      );
    },
  },
  {
    id: 'chromatography',
    subject: 'chemistry',
    category: 'Labormessung & Geräte',
    title: 'Papierchromatographie (Rf-Wert)',
    shortDescription: 'Chromatographiepapier mit Startlinie, Laufmittelfront und getrennten Farbflecken zur Rf-Berechnung.',
    gradeHint: 'Kl. 7–10',
    tags: ['Chromatographie', 'Rf-Wert', 'Trennverfahren'],
    defaultParams: { rf1: 0.25, rf2: 0.62, rf3: 0.82 },
    controls: [
      { key: 'rf1', label: 'Rf Fleck 1', type: 'slider', min: 0.1, max: 0.95, step: 0.05, group: 'Flecken' },
      { key: 'rf2', label: 'Rf Fleck 2', type: 'slider', min: 0.1, max: 0.95, step: 0.05, group: 'Flecken' },
      { key: 'rf3', label: 'Rf Fleck 3', type: 'slider', min: 0.1, max: 0.95, step: 0.05, group: 'Flecken' },
    ],
    presets: [{ id: 'ink', label: 'Filzstift-Trennung', params: { rf1: 0.25, rf2: 0.62, rf3: 0.82 } }],
    renderSvg: (ctx) => {
      const top = 65;
      const base = 335;
      const dist = base - top;
      const spots = [
        { x: 240, rf: Number(ctx.params.rf1), c: ctx.palette.primary, n: 'A' },
        { x: 320, rf: Number(ctx.params.rf2), c: ctx.palette.amber, n: 'B' },
        { x: 400, rf: Number(ctx.params.rf3), c: ctx.palette.teal, n: 'C' },
      ];
      return (
        <g>
          <rect x={190} y={40} width={260} height={335} fill="#FFFDF9" stroke={ctx.palette.ink} strokeWidth={2} />
          <line x1={190} y1={base} x2={450} y2={base} stroke={ctx.palette.ink} strokeWidth={1.6} />
          <line x1={190} y1={top} x2={450} y2={top} stroke={ctx.palette.primary} strokeDasharray="6 4" strokeWidth={1.8} />
          <DraggableLabel id="chr-s" x={175} y={base} text="Startlinie" ctx={ctx} anchor="end" fontSize={12} />
          <DraggableLabel id="chr-f" x={175} y={top} text="Laufmittelfront" ctx={ctx} anchor="end" fontSize={12} color={ctx.palette.primary} />
          {spots.map((s) => {
            const sy = base - s.rf * dist;
            return (
              <g key={s.n}>
                <ellipse cx={s.x} cy={sy} rx={16} ry={11} fill={s.c} fillOpacity={0.85} />
                <DraggableLabel id={`chr-${s.n}`} x={s.x} y={sy - 20} text={`${s.n} (${formatGermanNumber(s.rf, 2)})`} ctx={ctx} fontSize={11} />
              </g>
            );
          })}
        </g>
      );
    },
  },
  {
    id: 'chem-length-reading',
    subject: 'chemistry',
    category: 'Labormessung & Geräte',
    title: 'Längenmessung im Labor',
    shortDescription: 'Metrische Skala zum Ablesen von Kristall-, Gefäß- oder Streckenlängen in cm/mm.',
    gradeHint: 'Kl. 5–7',
    tags: ['Lineal', 'Längenmessung', 'Zentimeter', 'Millimeter'],
    defaultParams: { lengthCm: 4.8 },
    controls: [{ key: 'lengthCm', label: 'Länge (cm)', type: 'slider', min: 0.5, max: 10, step: 0.1, unit: 'cm', group: 'Messwert' }],
    presets: [{ id: '48', label: '4,8 cm', params: { lengthCm: 4.8 } }],
    renderSvg: (ctx) => {
      const len = Number(ctx.params.lengthCm || 4.8);
      return (
        <g>
          <rect x={80} y={145} width={len * 45} height={36} rx={6} fill={ctx.palette.fillAccent} stroke={ctx.palette.teal} strokeWidth={2} />
          <rect x={60} y={200} width={520} height={68} rx={4} fill="#FEF7EE" stroke={ctx.palette.ink} strokeWidth={2} />
          {Array.from({ length: 11 }).map((_, cm) => (
            <g key={cm}>
              <line x1={80 + cm * 45} y1={200} x2={80 + cm * 45} y2={228} stroke={ctx.palette.ink} strokeWidth={1.8} />
              <text x={80 + cm * 45} y={248} textAnchor="middle" fontSize={12} fontWeight={700}>{cm}</text>
            </g>
          ))}
          <DraggableLabel id="clr-l" x={80 + len * 22.5} y={126} text={`${formatGermanNumber(len, 1)} cm`} ctx={ctx} color={ctx.palette.teal} />
        </g>
      );
    },
  },
  {
    id: 'mass-reading',
    subject: 'chemistry',
    category: 'Labormessung & Geräte',
    title: 'Waage ablesen (Digital- & Balkenwaage)',
    shortDescription: 'Laborwaage (digital oder Dreifachbalkenwaage) zur Massenbestimmung in Gramm.',
    gradeHint: 'Kl. 5–8',
    tags: ['Waage', 'Masse', 'Gramm', 'Balkenwaage'],
    defaultParams: { scaleType: 'digital', massG: 142.35 },
    controls: [
      { key: 'scaleType', label: 'Waagentyp', type: 'radio', group: 'Gerät', options: [{ value: 'digital', label: 'Digitalwaage' }, { value: 'beam', label: 'Balkenwaage' }] },
      { key: 'massG', label: 'Masse (g)', type: 'number', min: 0, max: 610, step: 0.05, unit: 'g', group: 'Messwert' },
    ],
    presets: [{ id: 'dig', label: 'Digitalwaage 142,35 g', params: { scaleType: 'digital', massG: 142.35 } }],
    renderSvg: (ctx) => {
      const m = Number(ctx.params.massG || 142.35);
      if (ctx.params.scaleType === 'beam') {
        const hundreds = Math.floor(m / 100) * 100;
        const tens = Math.floor((m % 100) / 10) * 10;
        const ones = m % 10;
        return (
          <g>
            {[0, 1, 2].map((b) => (
              <g key={b}>
                <line x1={110} y1={130 + b * 70} x2={530} y2={130 + b * 70} stroke={ctx.palette.ink} strokeWidth={4} />
                {Array.from({ length: 11 }).map((_, t) => (
                  <text key={t} x={130 + t * 38} y={120 + b * 70} textAnchor="middle" fontSize={10} fill={ctx.palette.muted}>
                    {b === 0 ? t * 100 : b === 1 ? t * 10 : t}
                  </text>
                ))}
              </g>
            ))}
            <rect x={122 + (hundreds / 100) * 38} y={122} width={16} height={18} rx={3} fill={ctx.palette.primary} />
            <rect x={122 + (tens / 10) * 38} y={192} width={16} height={18} rx={3} fill={ctx.palette.teal} />
            <rect x={122 + ones * 38} y={262} width={16} height={18} rx={3} fill={ctx.palette.amber} />
            <DraggableLabel id="bm-v" x={320} y={355} text={`Masse = ${formatGermanNumber(m, 2)} g`} ctx={ctx} color={ctx.palette.primary} />
          </g>
        );
      }
      return (
        <g>
          <rect x={180} y={110} width={280} height={24} rx={8} fill="#CBD5E1" stroke={ctx.palette.ink} strokeWidth={2} />
          <rect x={280} y={134} width={80} height={22} fill="#64748B" />
          <rect x={140} y={156} width={360} height={160} rx={20} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.5} />
          <rect x={200} y={196} width={240} height={74} rx={10} fill="#091D2E" />
          <text x={320} y={243} textAnchor="middle" fontSize={30} fontWeight={700} fontFamily="Geist Mono, monospace" fill="#00A896">
            {ctx.blankMode ? '____ g' : `${formatGermanNumber(m, 2)} g`}
          </text>
        </g>
      );
    },
  },
  {
    id: 'temperature-reading',
    subject: 'chemistry',
    category: 'Labormessung & Geräte',
    title: 'Thermometer (Flüssigkeit & Digital)',
    shortDescription: 'Flüssigkeits- oder Digitalthermometer in °C zum Ablesen positiver und negativer Temperaturen.',
    gradeHint: 'Kl. 5–8',
    tags: ['Thermometer', 'Temperatur', 'Celsius'],
    defaultParams: { mode: 'liquid', tempC: 24 },
    controls: [
      { key: 'mode', label: 'Typ', type: 'radio', group: 'Gerät', options: [{ value: 'liquid', label: 'Flüssigkeitsthermometer' }, { value: 'digital', label: 'Digitalthermometer' }] },
      { key: 'tempC', label: 'Temperatur (°C)', type: 'slider', min: -20, max: 100, step: 1, unit: '°C', group: 'Wert' },
    ],
    presets: [{ id: 'rt', label: '24 °C (Zimmertemperatur)', params: { mode: 'liquid', tempC: 24 } }],
    renderSvg: (ctx) => {
      const t = Number(ctx.params.tempC ?? 24);
      if (ctx.params.mode === 'digital') {
        return (
          <g>
            <rect x={190} y={130} width={260} height={150} rx={22} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.4} />
            <rect x={225} y={168} width={190} height={72} rx={10} fill="#091D2E" />
            <text x={320} y={214} textAnchor="middle" fontSize={28} fontWeight={700} fontFamily="Geist Mono, monospace" fill="#F39200">
              {ctx.blankMode ? '___ °C' : `${formatGermanNumber(t, 1)} °C`}
            </text>
          </g>
        );
      }
      const fillTop = mapToSvg(t, -20, 100, 315, -240);
      return (
        <g>
          <rect x={302} y={55} width={36} height={275} rx={18} fill="#FFFFFF" stroke={ctx.palette.ink} strokeWidth={2.2} />
          <rect x={312} y={fillTop} width={16} height={335 - fillTop} fill={ctx.palette.danger} />
          <circle cx={320} cy={345} r={24} fill={ctx.palette.danger} stroke={ctx.palette.ink} strokeWidth={2.2} />
          {[-20, 0, 20, 40, 60, 80, 100].map((v) => {
            const y = mapToSvg(v, -20, 100, 315, -240);
            return (
              <g key={v}>
                <line x1={338} y1={y} x2={358} y2={y} stroke={ctx.palette.ink} strokeWidth={1.6} />
                <text x={366} y={y + 4} fontSize={12} fontWeight={600}>{v} °C</text>
              </g>
            );
          })}
          <DraggableLabel id="th-v" x={270} y={fillTop} text={`${t} °C`} ctx={ctx} color={ctx.palette.danger} anchor="end" />
        </g>
      );
    },
  },
  {
    id: 'ph-reading',
    subject: 'chemistry',
    category: 'Labormessung & Geräte',
    title: 'pH-Wert & Indikatorpapier',
    shortDescription: 'Digitales pH-Meter oder Universalindikator-Farbskala für pH 0 bis 14.',
    gradeHint: 'Kl. 8–10',
    tags: ['pH-Wert', 'Säure', 'Lauge', 'Indikator'],
    defaultParams: { mode: 'paper', ph: 3.5 },
    controls: [
      { key: 'mode', label: 'Anzeige', type: 'radio', group: 'Typ', options: [{ value: 'paper', label: 'Indikatorpapier (0–14)' }, { value: 'meter', label: 'pH-Meter digital' }] },
      { key: 'ph', label: 'pH-Wert', type: 'slider', min: 0, max: 14, step: 0.5, group: 'Messwert' },
    ],
    presets: [{ id: 'acid', label: 'Sauer (pH 3,5)', params: { mode: 'paper', ph: 3.5 } }],
    renderSvg: (ctx) => {
      const ph = Number(ctx.params.ph ?? 7);
      const phColors = ['#DC2626','#EF4444','#F97316','#F59E0B','#EAB308','#84CC16','#22C55E','#10B981','#14B8A6','#06B6D4','#0EA5E9','#3B82F6','#6366F1','#4F46E5','#4338CA'];
      if (ctx.params.mode === 'meter') {
        return (
          <g>
            <rect x={200} y={120} width={240} height={170} rx={20} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.4} />
            <rect x={230} y={155} width={180} height={68} rx={10} fill="#091D2E" />
            <text x={320} y={198} textAnchor="middle" fontSize={28} fontWeight={700} fill="#00A896">
              pH {ctx.blankMode ? '___' : formatGermanNumber(ph, 1)}
            </text>
          </g>
        );
      }
      return (
        <g>
          {phColors.map((col, idx) => (
            <g key={idx}>
              <rect x={55 + idx * 35} y={140} width={33} height={90} rx={4} fill={col} stroke={ctx.palette.ink} strokeWidth={1} />
              <text x={71.5 + idx * 35} y={248} textAnchor="middle" fontSize={11} fontWeight={700}>{idx}</text>
            </g>
          ))}
          <rect x={55 + Math.round(ph) * 35} y={272} width={33} height={70} rx={4} fill={phColors[Math.round(ph)]} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <DraggableLabel id="ph-lbl" x={320} y={372} text={`Probe: pH = ${formatGermanNumber(ph, 1)} (${ph < 7 ? 'sauer' : ph > 7 ? 'alkalisch' : 'neutral'})`} ctx={ctx} />
        </g>
      );
    },
  },
  {
    id: 'titration-curve',
    subject: 'chemistry',
    category: 'Reaktionen, Energetik & Gleichgewicht',
    title: 'Titrationskurve (Säure-Base)',
    shortDescription: 'Titrationskurve (starke/schwache Säuren & Basen) mit exaktem Äquivalenzpunkt, Halbäquivalenzpunkt & Achsen-Hilfslinien.',
    gradeHint: 'Kl. 10 / Sek II',
    tags: ['Titration', 'Äquivalenzpunkt', 'Pufferbereich', 'Säure-Base', 'pH', 'pKs'],
    defaultParams: { kind: 'weak-strong', cAcid: 0.1, vAcid: 25, cBase: 0.1, pka: 4.76, showHalfEq: true, showLines: true },
    controls: [
      {
        key: 'kind',
        label: 'System',
        type: 'select',
        group: 'Titration',
        options: [
          { value: 'strong-strong', label: 'Starke Säure + starke Base (HCl + NaOH)' },
          { value: 'weak-strong', label: 'Schwache Säure + starke Base (CH₃COOH + NaOH)' },
          { value: 'strong-base-strong-acid', label: 'Starke Base + starke Säure (NaOH + HCl)' },
          { value: 'weak-base-strong-acid', label: 'Schwache Base + starke Säure (NH₃ + HCl)' },
        ],
      },
      { key: 'vAcid', label: 'Vorlage-Volumen (mL)', type: 'slider', min: 10, max: 40, step: 5, unit: 'mL', group: 'Konzentrationen' },
      { key: 'cAcid', label: 'c(Vorlage) [mol/L]', type: 'slider', min: 0.05, max: 0.2, step: 0.05, unit: 'M', group: 'Konzentrationen' },
      { key: 'cBase', label: 'c(Maßlösung) [mol/L]', type: 'slider', min: 0.05, max: 0.2, step: 0.05, unit: 'M', group: 'Konzentrationen' },
      { key: 'pka', label: 'pKs (bei schwachen Systemen)', type: 'slider', min: 2, max: 9.5, step: 0.25, group: 'Säurekonstante' },
      { key: 'showHalfEq', label: 'Halbäquivalenzpunkt (pKs) markieren', type: 'checkbox', group: 'Markierungen' },
      { key: 'showLines', label: 'Hilfslinien zu den Achsen', type: 'checkbox', group: 'Markierungen' },
    ],
    presets: [
      { id: 'ss', label: 'HCl + NaOH (25 mL, 0,1 M)', params: { kind: 'strong-strong', vAcid: 25, cAcid: 0.1, cBase: 0.1, showHalfEq: false } },
      { id: 'ws', label: 'Essigsäure + NaOH (pKs 4,76)', params: { kind: 'weak-strong', vAcid: 25, cAcid: 0.1, cBase: 0.1, pka: 4.76, showHalfEq: true } },
      { id: 'wb', label: 'Ammoniak + HCl (Base + Säure)', params: { kind: 'weak-base-strong-acid', vAcid: 25, cAcid: 0.1, cBase: 0.1, pka: 9.25, showHalfEq: true } },
    ],
    renderSvg: (ctx) => {
      const kind = String(ctx.params.kind || 'weak-strong');
      const vA = Number(ctx.params.vAcid || 25);
      const cA = Number(ctx.params.cAcid || 0.1);
      const cB = Number(ctx.params.cBase || 0.1);
      const pka = Number(ctx.params.pka || 4.76);
      const veq = Math.max(5, Math.min(45, (vA * cA) / Math.max(0.01, cB)));
      const isBaseFirst = kind.includes('base-strong');
      const isWeak = kind.startsWith('weak');
      const box = { x: 74, y: 40, w: 500, h: 315, xMin: 0, xMax: 50, yMin: 0, yMax: 14, xLabel: isBaseFirst ? 'V(HCl) [mL]' : 'V(NaOH) [mL]', yLabel: 'pH' };
      const pts: string[] = [];
      for (let i = 0; i <= 120; i++) {
        const v = (i / 120) * 50;
        const diff = v - veq;
        let ph = isBaseFirst
          ? 7 - 5.9 * (2 / Math.PI) * Math.atan(diff * 0.9)
          : 7 + 5.9 * (2 / Math.PI) * Math.atan(diff * 0.9);
        if (isWeak && !isBaseFirst && v < veq) ph = pka + Math.log10(Math.max(0.05, v / Math.max(0.5, veq - v)));
        if (isWeak && isBaseFirst && v < veq) ph = pka - Math.log10(Math.max(0.05, v / Math.max(0.5, veq - v)));
        ph = Math.max(0.6, Math.min(13.4, ph));
        pts.push(`${i === 0 ? 'M' : 'L'} ${mapToSvg(v, 0, 50, box.x, box.w).toFixed(1)} ${mapToSvg(ph, 0, 14, box.y + box.h, -box.h).toFixed(1)}`);
      }
      const eqPh = kind === 'weak-strong' ? 8.73 : kind === 'weak-base-strong-acid' ? 5.27 : 7;
      const eqX = mapToSvg(veq, 0, 50, box.x, box.w);
      const eqY = mapToSvg(eqPh, 0, 14, box.y + box.h, -box.h);
      const hEqX = mapToSvg(veq / 2, 0, 50, box.x, box.w);
      const hEqY = mapToSvg(pka, 0, 14, box.y + box.h, -box.h);
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          <path d={pts.join(' ')} fill="none" stroke={ctx.palette.primary} strokeWidth={3} />
          {ctx.params.showLines !== false && (
            <>
              <line x1={eqX} y1={eqY} x2={eqX} y2={box.y + box.h} stroke={ctx.palette.amber} strokeDasharray="4 4" strokeWidth={1.6} />
              <line x1={box.x} y1={eqY} x2={eqX} y2={eqY} stroke={ctx.palette.amber} strokeDasharray="4 4" strokeWidth={1.6} />
            </>
          )}
          <circle cx={eqX} cy={eqY} r={5.5} fill={ctx.palette.amber} />
          <DraggableLabel id="tit-eq" x={eqX + 20} y={eqY} text={`ÄP (${formatGermanNumber(veq, 1)} mL | pH ${formatGermanNumber(eqPh, 1)})`} ctx={ctx} color={ctx.palette.amber} anchor="start" />
          {isWeak && ctx.params.showHalfEq && (
            <>
              <circle cx={hEqX} cy={hEqY} r={5} fill={ctx.palette.teal} />
              <DraggableLabel id="tit-heq" x={hEqX} y={hEqY - 16} text={`HÄP: pKs = ${formatGermanNumber(pka, 2)}`} ctx={ctx} color={ctx.palette.teal} fontSize={11} />
            </>
          )}
        </g>
      );
    },
  },
  {
    id: 'heating-cooling-curve',
    subject: 'chemistry',
    category: 'Reaktionen, Energetik & Gleichgewicht',
    title: 'Heiz- & Abkühlkurve (Aggregatzustände)',
    shortDescription: 'Temperatur-Zeit-Kurve mit Schmelz- und Siedepunkt-Plateaus für Wasser, Ethanol oder eigene Stoffe.',
    gradeHint: 'Kl. 6–9',
    tags: ['Schmelzpunkt', 'Siedepunkt', 'Aggregatzustand', 'Heizkurve'],
    defaultParams: { substance: 'water', cooling: false },
    controls: [
      { key: 'substance', label: 'Stoff', type: 'radio', group: 'Stoff', options: [{ value: 'water', label: 'Wasser (0°C / 100°C)' }, { value: 'ethanol', label: 'Ethanol (−114°C / 78°C)' }] },
      { key: 'cooling', label: 'Als Abkühlkurve zeigen', type: 'checkbox', group: 'Verlauf' },
    ],
    presets: [{ id: 'w', label: 'Heizkurve Wasser', params: { substance: 'water', cooling: false } }],
    renderSvg: (ctx) => {
      const box = { x: 76, y: 40, w: 495, h: 315, xMin: 0, xMax: 10, yMin: -20, yMax: 120, xLabel: 'Zeit t (min)', yLabel: 'T (°C)' };
      const smp = ctx.params.substance === 'ethanol' ? -15 : 0;
      const sdp = ctx.params.substance === 'ethanol' ? 78 : 100;
      const seq = ctx.params.cooling
        ? [[0, 115], [1.5, sdp], [3.5, sdp], [6, smp], [8, smp], [10, -18]]
        : [[0, -18], [1.5, smp], [3.5, smp], [6, sdp], [8, sdp], [10, 115]];
      const d = seq.map(([t, temp], i) => `${i === 0 ? 'M' : 'L'} ${mapToSvg(t, 0, 10, box.x, box.w).toFixed(1)} ${mapToSvg(temp, -20, 120, box.y + box.h, -box.h).toFixed(1)}`).join(' ');
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          <path d={d} fill="none" stroke={ctx.palette.danger} strokeWidth={3} />
          <DraggableLabel id="hc-1" x={mapToSvg(2.5, 0, 10, box.x, box.w)} y={mapToSvg(ctx.params.cooling ? sdp : smp, -20, 120, box.y + box.h, -box.h) - 16} text={ctx.params.cooling ? 'Kondensieren' : 'Schmelzen'} ctx={ctx} fontSize={11} />
          <DraggableLabel id="hc-2" x={mapToSvg(7, 0, 10, box.x, box.w)} y={mapToSvg(ctx.params.cooling ? smp : sdp, -20, 120, box.y + box.h, -box.h) - 16} text={ctx.params.cooling ? 'Erstarren' : 'Sieden'} ctx={ctx} fontSize={11} />
        </g>
      );
    },
  },
  {
    id: 'phase-diagram',
    subject: 'chemistry',
    category: 'Reaktionen, Energetik & Gleichgewicht',
    title: 'Phasendiagramm (p-T-Diagramm)',
    shortDescription: 'Druck-Temperatur-Phasendiagramm mit fest/flüssig/gasförmig, Tripelpunkt und kritischem Punkt.',
    gradeHint: 'Kl. 10 / Sek II',
    tags: ['Phasendiagramm', 'Tripelpunkt', 'Kritischer Punkt'],
    defaultParams: { substance: 'water' },
    controls: [{ key: 'substance', label: 'Stoff', type: 'radio', group: 'Stoff', options: [{ value: 'water', label: 'Wasser (Anomalie)' }, { value: 'co2', label: 'Kohlenstoffdioxid (CO₂)' }] }],
    presets: [{ id: 'h2o', label: 'Wasser', params: { substance: 'water' } }],
    renderSvg: (ctx) => {
      const isWater = ctx.params.substance !== 'co2';
      const tx = 260;
      const ty = 240;
      return (
        <g>
          <line x1={74} y1={355} x2={570} y2={355} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <line x1={74} y1={355} x2={74} y2={42} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <path d={`M 90 340 Q 185 315 ${tx} ${ty}`} fill="none" stroke={ctx.palette.ink} strokeWidth={2.4} />
          <path d={`M ${tx} ${ty} L ${isWater ? tx - 28 : tx + 42} 70`} fill="none" stroke={ctx.palette.primary} strokeWidth={2.4} />
          <path d={`M ${tx} ${ty} Q 380 205 470 115`} fill="none" stroke={ctx.palette.amber} strokeWidth={2.4} />
          <circle cx={tx} cy={ty} r={6} fill={ctx.palette.danger} />
          <circle cx={470} cy={115} r={6} fill={ctx.palette.teal} />
          <DraggableLabel id="pd-s" x={155} y={165} text="fest" ctx={ctx} fontSize={15} />
          <DraggableLabel id="pd-l" x={335} y={135} text="flüssig" ctx={ctx} fontSize={15} color={ctx.palette.primary} />
          <DraggableLabel id="pd-g" x={425} y={295} text="gasförmig" ctx={ctx} fontSize={15} color={ctx.palette.amber} />
          <DraggableLabel id="pd-t" x={tx + 12} y={ty + 18} text="Tripelpunkt" ctx={ctx} color={ctx.palette.danger} anchor="start" fontSize={11} />
          <DraggableLabel id="pd-k" x={470} y={96} text="Krit. Punkt" ctx={ctx} color={ctx.palette.teal} fontSize={11} />
        </g>
      );
    },
  },
  {
    id: 'potential-energy-diagram',
    subject: 'chemistry',
    category: 'Reaktionen, Energetik & Gleichgewicht',
    title: 'Reaktionsenergie-Profil (Ea & ΔH)',
    shortDescription: 'Endo- und exotherme Reaktionsverläufe mit Aktivierungsenergie, Reaktionsenthalpie und optionalem Katalysator.',
    gradeHint: 'Kl. 8–10',
    tags: ['Aktivierungsenergie', 'Exotherm', 'Endotherm', 'Katalysator', 'Enthalpie'],
    defaultParams: { reactionType: 'exo', showCatalyst: true },
    controls: [
      { key: 'reactionType', label: 'Reaktionstyp', type: 'radio', group: 'Energetik', options: [{ value: 'exo', label: 'Exotherm (ΔH < 0)' }, { value: 'endo', label: 'Endotherm (ΔH > 0)' }] },
      { key: 'showCatalyst', label: 'Weg mit Katalysator zeigen', type: 'checkbox', group: 'Katalyse' },
    ],
    presets: [{ id: 'exo', label: 'Exotherm mit Katalysator', params: { reactionType: 'exo', showCatalyst: true } }],
    renderSvg: (ctx) => {
      const exo = ctx.params.reactionType !== 'endo';
      const yStart = exo ? 160 : 275;
      const yEnd = exo ? 285 : 165;
      const yPeak = 82;
      const yCat = 128;
      return (
        <g>
          <line x1={74} y1={350} x2={570} y2={350} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <line x1={74} y1={350} x2={74} y2={42} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <path d={`M 90 ${yStart} L 170 ${yStart} C 235 ${yStart}, 255 ${yPeak}, 305 ${yPeak} C 355 ${yPeak}, 385 ${yEnd}, 450 ${yEnd} L 540 ${yEnd}`} fill="none" stroke={ctx.palette.primary} strokeWidth={3} />
          {ctx.params.showCatalyst && (
            <path d={`M 170 ${yStart} C 235 ${yStart}, 260 ${yCat}, 305 ${yCat} C 350 ${yCat}, 385 ${yEnd}, 450 ${yEnd}`} fill="none" stroke={ctx.palette.teal} strokeDasharray="6 4" strokeWidth={2.4} />
          )}
          <SvgArrow x1={305} y1={yStart} x2={305} y2={yPeak} color={ctx.palette.amber} strokeWidth={2.2} />
          <SvgArrow x1={485} y1={yStart} x2={485} y2={yEnd} color={ctx.palette.danger} strokeWidth={2.4} />
          <DraggableLabel id="pe-ed" x={130} y={yStart - 16} text="Edukte" ctx={ctx} fontSize={12} />
          <DraggableLabel id="pe-pr" x={515} y={yEnd + 18} text="Produkte" ctx={ctx} fontSize={12} />
          <DraggableLabel id="pe-ea" x={320} y={(yStart + yPeak) / 2} text="E_A" ctx={ctx} color={ctx.palette.amber} anchor="start" />
          <DraggableLabel id="pe-dh" x={500} y={(yStart + yEnd) / 2} text="ΔH" ctx={ctx} color={ctx.palette.danger} anchor="start" />
        </g>
      );
    },
  },
  {
    id: 'bond-energy-curve',
    subject: 'chemistry',
    category: 'Reaktionen, Energetik & Gleichgewicht',
    title: 'Bindungsenergiekurve (Lennard-Jones)',
    shortDescription: 'Potentielle Energie in Abhängigkeit vom Kernabstand für kovalente Bindungen.',
    gradeHint: 'Sek II',
    tags: ['Bindungsenergie', 'Kernabstand', 'Potentielle Energie'],
    defaultParams: { bondLengthPm: 74, bondEnergyKj: 436 },
    controls: [
      { key: 'bondLengthPm', label: 'Bindungslänge (pm)', type: 'slider', min: 60, max: 180, step: 5, unit: 'pm', group: 'Bindung' },
      { key: 'bondEnergyKj', label: 'Bindungsenergie (kJ/mol)', type: 'slider', min: 150, max: 600, step: 20, unit: 'kJ/mol', group: 'Bindung' },
    ],
    presets: [{ id: 'h2', label: 'H–H (74 pm, 436 kJ/mol)', params: { bondLengthPm: 74, bondEnergyKj: 436 } }],
    renderSvg: (ctx) => {
      const box = { x: 78, y: 40, w: 495, h: 315, xMin: 0, xMax: 300, yMin: -650, yMax: 300, xLabel: 'Abstand r (pm)', yLabel: 'E (kJ/mol)' };
      const r0 = Number(ctx.params.bondLengthPm || 74);
      const de = Number(ctx.params.bondEnergyKj || 436);
      const pts: string[] = [];
      for (let i = 10; i <= 140; i++) {
        const r = 35 + (i / 140) * 255;
        const a = 0.028;
        const e = de * (Math.exp(-2 * a * (r - r0)) - 2 * Math.exp(-a * (r - r0)));
        if (e <= 300) {
          pts.push(`${pts.length === 0 ? 'M' : 'L'} ${mapToSvg(r, 0, 300, box.x, box.w).toFixed(1)} ${mapToSvg(e, -650, 300, box.y + box.h, -box.h).toFixed(1)}`);
        }
      }
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} />
          <path d={pts.join(' ')} fill="none" stroke={ctx.palette.primary} strokeWidth={2.8} />
          <circle cx={mapToSvg(r0, 0, 300, box.x, box.w)} cy={mapToSvg(-de, -650, 300, box.y + box.h, -box.h)} r={5} fill={ctx.palette.amber} />
          <DraggableLabel id="be-l" x={360} y={295} text={`r₀ = ${r0} pm · E = −${de} kJ/mol`} ctx={ctx} color={ctx.palette.amber} />
        </g>
      );
    },
  },
  {
    id: 'equilibrium-graph',
    subject: 'chemistry',
    category: 'Reaktionen, Energetik & Gleichgewicht',
    title: 'Chemisches Gleichgewicht (Le Chatelier)',
    shortDescription: 'Konzentrations-Zeit-Diagramm bis zum Gleichgewicht mit Störung und Neueinstellung.',
    gradeHint: 'Kl. 10 / Sek II',
    tags: ['Gleichgewicht', 'Le Chatelier', 'Konzentration', 'Massenwirkungsgesetz'],
    defaultParams: { showDisturbance: true },
    controls: [{ key: 'showDisturbance', label: 'Störung bei t₁ einzeichnen', type: 'checkbox', group: 'Verlauf' }],
    presets: [{ id: 'std', label: 'Einstellung + Störung', params: { showDisturbance: true } }],
    renderSvg: (ctx) => {
      const box = { x: 74, y: 40, w: 500, h: 315, xMin: 0, xMax: 10, yMin: 0, yMax: 10, xLabel: 'Zeit t', yLabel: 'c (mol/L)' };
      const toX = (t: number) => mapToSvg(t, 0, 10, box.x, box.w);
      const toY = (c: number) => mapToSvg(c, 0, 10, box.y + box.h, -box.h);
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          <path d={`M ${toX(0)} ${toY(8.5)} Q ${toX(2.5)} ${toY(4.2)} ${toX(5)} ${toY(4)} ${ctx.params.showDisturbance ? `L ${toX(5.1)} ${toY(6.8)} Q ${toX(7)} ${toY(5.3)} ${toX(10)} ${toY(5.2)}` : `L ${toX(10)} ${toY(4)}`}`} fill="none" stroke={ctx.palette.primary} strokeWidth={2.8} />
          <path d={`M ${toX(0)} ${toY(0.5)} Q ${toX(2.5)} ${toY(5.5)} ${toX(5)} ${toY(5.8)} ${ctx.params.showDisturbance ? `Q ${toX(7)} ${toY(6.9)} ${toX(10)} ${toY(7)}` : `L ${toX(10)} ${toY(5.8)}`}`} fill="none" stroke={ctx.palette.teal} strokeWidth={2.8} />
          <DraggableLabel id="eq-ed" x={150} y={82} text="c(Edukte)" ctx={ctx} color={ctx.palette.primary} />
          <DraggableLabel id="eq-pr" x={150} y={285} text="c(Produkte)" ctx={ctx} color={ctx.palette.teal} />
          {ctx.params.showDisturbance && (
            <>
              <line x1={toX(5)} y1={box.y} x2={toX(5)} y2={box.y + box.h} stroke={ctx.palette.amber} strokeDasharray="5 4" />
              <DraggableLabel id="eq-st" x={toX(5)} y={52} text="Störung (t₁)" ctx={ctx} color={ctx.palette.amber} fontSize={11} />
            </>
          )}
        </g>
      );
    },
  },
  {
    id: 'rate-law-graphs',
    subject: 'chemistry',
    category: 'Reaktionen, Energetik & Gleichgewicht',
    title: 'Reaktionsordnung (0., 1., 2. Ordnung)',
    shortDescription: 'Vergleich von [A], ln[A] und 1/[A] gegen die Zeit nebeneinander zur Bestimmung der Ordnung.',
    gradeHint: 'Sek II',
    tags: ['Reaktionsordnung', 'Kinetik', 'Geschwindigkeitsgesetz'],
    defaultParams: { order: '1' },
    controls: [
      { key: 'order', label: 'Wahre Reaktionsordnung', type: 'radio', group: 'Kinetik', options: [{ value: '0', label: '0. Ordnung' }, { value: '1', label: '1. Ordnung' }, { value: '2', label: '2. Ordnung' }] },
    ],
    presets: [{ id: '1st', label: '1. Ordnung (ln[A] linear)', params: { order: '1' } }],
    renderSvg: (ctx) => {
      const ord = ctx.params.order || '1';
      const panels = [
        { x: 45, title: '[A] vs t', linear: ord === '0' },
        { x: 235, title: 'ln[A] vs t', linear: ord === '1' },
        { x: 425, title: '1/[A] vs t', linear: ord === '2' },
      ];
      return (
        <g>
          {panels.map((p, idx) => (
            <g key={idx}>
              <rect x={p.x} y={90} width={165} height={220} rx={10} fill="#FFFFFF" stroke={p.linear ? ctx.palette.teal : ctx.palette.grid} strokeWidth={p.linear ? 2.4 : 1.5} />
              <line x1={p.x + 22} y1={280} x2={p.x + 150} y2={280} stroke={ctx.palette.ink} />
              <line x1={p.x + 22} y1={280} x2={p.x + 22} y2={125} stroke={ctx.palette.ink} />
              {p.linear ? (
                <line x1={p.x + 25} y1={idx === 2 ? 265 : 140} x2={p.x + 145} y2={idx === 2 ? 140 : 265} stroke={ctx.palette.teal} strokeWidth={3} />
              ) : (
                <path d={idx === 2 ? `M ${p.x + 25} 265 Q ${p.x + 95} 250 ${p.x + 145} 145` : `M ${p.x + 25} 140 Q ${p.x + 55} 245 ${p.x + 145} 268`} fill="none" stroke={ctx.palette.muted} strokeWidth={2.2} />
              )}
              <DraggableLabel id={`rl-${idx}`} x={p.x + 82} y={72} text={p.title} ctx={ctx} color={p.linear ? ctx.palette.teal : ctx.palette.ink} fontSize={13} />
            </g>
          ))}
        </g>
      );
    },
  },
  {
    id: 'half-life-graph',
    subject: 'chemistry',
    category: 'Reaktionen, Energetik & Gleichgewicht',
    title: 'Radioaktive Zerfallskurve (Halbwertszeit)',
    shortDescription: 'Exponentieller Zerfall radioaktiver Isotope (z. B. C-14, I-131, Co-60) mit Halbwertszeiten.',
    gradeHint: 'Kl. 9–10 / Sek II',
    tags: ['Halbwertszeit', 'Radioaktivität', 'Zerfallskurve', 'Isotop'],
    defaultParams: { isotope: 'I-131', halfLives: 4 },
    controls: [
      { key: 'isotope', label: 'Isotop', type: 'select', group: 'Isotop', options: [{ value: 'I-131', label: 'Iod-131 (T½ = 8 Tage)' }, { value: 'C-14', label: 'Kohlenstoff-14 (T½ = 5730 J.)' }, { value: 'Co-60', label: 'Cobalt-60 (T½ = 5,27 J.)' }] },
      { key: 'halfLives', label: 'Anzahl Halbwertszeiten', type: 'slider', min: 2, max: 6, step: 1, group: 'Achse' },
    ],
    presets: [{ id: 'i131', label: 'Iod-131 (4 Halbwertszeiten)', params: { isotope: 'I-131', halfLives: 4 } }],
    renderSvg: (ctx) => {
      const n = Number(ctx.params.halfLives || 4);
      const tHalf = ctx.params.isotope === 'C-14' ? 5730 : ctx.params.isotope === 'Co-60' ? 5.27 : 8;
      const unit = ctx.params.isotope === 'I-131' ? 'Tage' : 'Jahre';
      const maxT = n * tHalf;
      const box = { x: 76, y: 40, w: 495, h: 315, xMin: 0, xMax: maxT, yMin: 0, yMax: 100, xLabel: `t (${unit})`, yLabel: 'Restanteil (%)' };
      const pts: string[] = [];
      for (let i = 0; i <= 100; i++) {
        const t = (i / 100) * maxT;
        const pct = 100 * Math.pow(0.5, t / tHalf);
        pts.push(`${i === 0 ? 'M' : 'L'} ${mapToSvg(t, 0, maxT, box.x, box.w).toFixed(1)} ${mapToSvg(pct, 0, 100, box.y + box.h, -box.h).toFixed(1)}`);
      }
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          <path d={pts.join(' ')} fill="none" stroke={ctx.palette.primary} strokeWidth={3} />
          {[1, 2, 3].map((k) => {
            if (k > n) return null;
            const px = mapToSvg(k * tHalf, 0, maxT, box.x, box.w);
            const py = mapToSvg(100 * Math.pow(0.5, k), 0, 100, box.y + box.h, -box.h);
            return <circle key={k} cx={px} cy={py} r={5} fill={ctx.palette.amber} />;
          })}
          <DraggableLabel id="hl-lbl" x={420} y={62} text={`${ctx.params.isotope} · T½ = ${formatGermanNumber(tHalf, 2)} ${unit}`} ctx={ctx} color={ctx.palette.primary} />
        </g>
      );
    },
  },
  {
    id: 'electrochemical-cells',
    subject: 'chemistry',
    category: 'Reaktionen, Energetik & Gleichgewicht',
    title: 'Galvanische Zelle (Daniell-Element)',
    shortDescription: 'Zwei wählbare Halbzellen (Mg, Al, Zn, Fe, Ni, Pb, Cu, Ag) mit automatischer U₀-Spannung, Anode/Kathode & Messgerät.',
    gradeHint: 'Kl. 9–10 / Sek II',
    tags: ['Galvanische Zelle', 'Daniell-Element', 'Anode', 'Kathode', 'Salzbrücke'],
    defaultParams: { leftMetal: 'Zn', rightMetal: 'Cu', meter: 'digital' },
    controls: [
      {
        key: 'leftMetal',
        label: 'Linke Halbzelle',
        type: 'select',
        group: 'Elektroden',
        options: [
          { value: 'Mg', label: 'Magnesium (E° = −2,37 V)' },
          { value: 'Al', label: 'Aluminium (E° = −1,66 V)' },
          { value: 'Zn', label: 'Zink (E° = −0,76 V)' },
          { value: 'Fe', label: 'Eisen (E° = −0,44 V)' },
          { value: 'Ni', label: 'Nickel (E° = −0,25 V)' },
          { value: 'Pb', label: 'Blei (E° = −0,13 V)' },
          { value: 'Cu', label: 'Kupfer (E° = +0,34 V)' },
          { value: 'Ag', label: 'Silber (E° = +0,80 V)' },
        ],
      },
      {
        key: 'rightMetal',
        label: 'Rechte Halbzelle',
        type: 'select',
        group: 'Elektroden',
        options: [
          { value: 'Mg', label: 'Magnesium (E° = −2,37 V)' },
          { value: 'Al', label: 'Aluminium (E° = −1,66 V)' },
          { value: 'Zn', label: 'Zink (E° = −0,76 V)' },
          { value: 'Fe', label: 'Eisen (E° = −0,44 V)' },
          { value: 'Ni', label: 'Nickel (E° = −0,25 V)' },
          { value: 'Pb', label: 'Blei (E° = −0,13 V)' },
          { value: 'Cu', label: 'Kupfer (E° = +0,34 V)' },
          { value: 'Ag', label: 'Silber (E° = +0,80 V)' },
        ],
      },
      {
        key: 'meter',
        label: 'Messgerät / Brücke',
        type: 'radio',
        group: 'Anzeige',
        options: [
          { value: 'digital', label: 'Digitalvoltmeter' },
          { value: 'dial', label: 'Zeigervoltmeter' },
          { value: 'wire', label: 'Drahtverbindung' },
        ],
      },
    ],
    presets: [
      { id: 'daniell', label: 'Zn / Cu (1,10 V)', params: { leftMetal: 'Zn', rightMetal: 'Cu', meter: 'digital' } },
      { id: 'znag', label: 'Zn / Ag (1,56 V)', params: { leftMetal: 'Zn', rightMetal: 'Ag', meter: 'digital' } },
      { id: 'feag', label: 'Fe / Cu (0,78 V)', params: { leftMetal: 'Fe', rightMetal: 'Cu', meter: 'dial' } },
    ],
    renderSvg: (ctx) => {
      const pot: Record<string, number> = { Mg: -2.37, Al: -1.66, Zn: -0.76, Fe: -0.44, Ni: -0.25, Pb: -0.13, Cu: 0.34, Ag: 0.80 };
      const lm = String(ctx.params.leftMetal || 'Zn');
      const rm = String(ctx.params.rightMetal || 'Cu');
      const eL = pot[lm] ?? -0.76;
      const eR = pot[rm] ?? 0.34;
      const uCell = Math.abs(eR - eL);
      const leftIsAnode = eL <= eR;
      const voltageTxt = ctx.blankMode ? '___ V' : `${uCell.toFixed(2).replace('.', ',')} V`;
      return (
        <g>
          <rect x={100} y={175} width={150} height={155} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <rect x={390} y={175} width={150} height={155} fill={ctx.palette.fillAccent} stroke={ctx.palette.ink} strokeWidth={2.2} />
          <rect x={140} y={120} width={28} height={175} fill={lm === 'Cu' ? '#D97706' : '#94A3B8'} stroke={ctx.palette.ink} strokeWidth={2} />
          <rect x={472} y={120} width={28} height={175} fill={rm === 'Cu' ? '#D97706' : '#94A3B8'} stroke={ctx.palette.ink} strokeWidth={2} />
          <path d="M 215 245 L 215 140 L 425 140 L 425 245" fill="none" stroke="#E2E8F0" strokeWidth={22} />
          <path d="M 215 245 L 215 140 L 425 140 L 425 245" fill="none" stroke={ctx.palette.ink} strokeWidth={2} />
          <path d="M 154 120 L 154 62 L 486 62 L 486 120" fill="none" stroke={ctx.palette.ink} strokeWidth={2.4} />
          {ctx.params.meter !== 'wire' && (
            <>
              <rect x={275} y={36} width={90} height={46} rx={10} fill="#FFFFFF" stroke={ctx.palette.primary} strokeWidth={2.4} />
              <text x={320} y={64} textAnchor="middle" fontSize={14} fontWeight={800} fill={ctx.palette.primary}>
                {ctx.params.meter === 'dial' ? 'V (Zeiger)' : voltageTxt}
              </text>
            </>
          )}
          <DraggableLabel id="ec-l" x={154} y={355} text={`${lm} (${leftIsAnode ? 'Anode −' : 'Kathode +'})`} ctx={ctx} />
          <DraggableLabel id="ec-r" x={486} y={355} text={`${rm} (${leftIsAnode ? 'Kathode +' : 'Anode −'})`} ctx={ctx} />
          <DraggableLabel id="ec-sb" x={320} y={142} text="Salzbrücke" ctx={ctx} fontSize={11} />
          <text x={320} y={392} textAnchor="middle" fontSize={11.5} fontWeight={600} fill={ctx.palette.muted}>
            {ctx.blankMode ? 'E°_Zelle = ___ V' : `E°_Zelle = ${formatGermanNumber(uCell, 2)} V`}
          </text>
        </g>
      );
    },
  },
];
