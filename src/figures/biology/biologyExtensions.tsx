import { FigureDefinition } from '../../types/figure';
import { DraggableLabel, mapToSvg, SvgAxes } from '../../utils/svgPrimitives';

export const BIOLOGY_EXTENSIONS_FIGURES: FigureDefinition[] = [
  {
    id: 'cell-diagram',
    subject: 'biology',
    category: 'Zellbiologie & Anatomie (Erweiterung)',
    title: 'Pflanzen- & Tierzelle (Lückenschema)',
    shortDescription: 'Beschriftbare Schemazeichnung von Pflanzenzelle, Tierzelle oder Bakterienzelle – inkl. Test-Lückenmodus.',
    gradeHint: 'Kl. 5–9',
    isExtension: true,
    tags: ['Pflanzenzelle', 'Tierzelle', 'Bakterium', 'Organellen', 'Zellkern'],
    defaultParams: { cellType: 'plant', showNumbers: false },
    controls: [
      { key: 'cellType', label: 'Zelltyp', type: 'radio', group: 'Zelle', options: [{ value: 'plant', label: 'Pflanzenzelle' }, { value: 'animal', label: 'Tierzelle' }, { value: 'bacteria', label: 'Bakterienzelle' }] },
      { key: 'showNumbers', label: 'Als Ziffern (1–6) für Tests zeigen', type: 'checkbox', group: 'Testmodus' },
    ],
    presets: [
      { id: 'pl', label: 'Pflanzenzelle', params: { cellType: 'plant', showNumbers: false } },
      { id: 'an', label: 'Tierzelle (Test-Nummern)', params: { cellType: 'animal', showNumbers: true } },
    ],
    renderSvg: (ctx) => {
      const t = ctx.params.cellType || 'plant';
      const num = Boolean(ctx.params.showNumbers);
      const lbl = (idx: number, name: string) => (num ? String(idx) : name);

      if (t === 'bacteria') {
        return (
          <g>
            <rect x={165} y={135} width={310} height={150} rx={75} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={5} />
            <path d="M 475 210 Q 520 185 555 215 Q 585 235 610 205" fill="none" stroke={ctx.palette.amber} strokeWidth={4} />
            <path d="M 245 210 Q 280 175 320 215 Q 355 245 385 200" fill="none" stroke={ctx.palette.primary} strokeWidth={3} />
            <circle cx={415} cy={190} r={14} fill="none" stroke={ctx.palette.teal} strokeWidth={2.5} />
            <DraggableLabel id="bc-1" x={315} y={96} text={lbl(1, 'Zellwand')} ctx={ctx} />
            <DraggableLabel id="bc-2" x={315} y={258} text={lbl(2, 'Bakterienchromosom')} ctx={ctx} color={ctx.palette.primary} />
            <DraggableLabel id="bc-3" x={415} y={152} text={lbl(3, 'Plasmid')} ctx={ctx} color={ctx.palette.teal} />
            <DraggableLabel id="bc-4" x={555} y={175} text={lbl(4, 'Geißel (Flagellum)')} ctx={ctx} color={ctx.palette.amber} />
          </g>
        );
      }

      if (t === 'animal') {
        return (
          <g>
            <ellipse cx={320} cy={210} rx={165} ry={125} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.8} />
            <circle cx={320} cy={205} r={42} fill="#DCE8F0" stroke={ctx.palette.primary} strokeWidth={2.4} />
            <circle cx={330} cy={200} r={12} fill={ctx.palette.primary} />
            <ellipse cx={225} cy={175} rx={24} ry={12} fill={ctx.palette.amber} opacity={0.85} />
            <ellipse cx={415} cy={245} rx={24} ry={12} fill={ctx.palette.amber} opacity={0.85} />
            <DraggableLabel id="ac-1" x={125} y={120} text={lbl(1, 'Zellmembran')} ctx={ctx} />
            <DraggableLabel id="ac-2" x={320} y={145} text={lbl(2, 'Zellkern')} ctx={ctx} color={ctx.palette.primary} />
            <DraggableLabel id="ac-3" x={195} y={240} text={lbl(3, 'Mitochondrium')} ctx={ctx} color={ctx.palette.amber} />
            <DraggableLabel id="ac-4" x={425} y={155} text={lbl(4, 'Zellplasma')} ctx={ctx} />
          </g>
        );
      }

      return (
        <g>
          {/* Zellwand + Membran */}
          <rect x={140} y={70} width={360} height={275} rx={36} fill="#E6FAF7" stroke={ctx.palette.teal} strokeWidth={6} />
          <rect x={152} y={82} width={336} height={251} rx={28} fill="#FFFFFF" stroke={ctx.palette.ink} strokeWidth={1.8} />
          {/* Vakuole */}
          <rect x={250} y={125} width={185} height={155} rx={40} fill={ctx.palette.fillSoft} stroke={ctx.palette.primary} strokeWidth={2} />
          {/* Zellkern */}
          <circle cx={205} cy={145} r={28} fill="#DCE8F0" stroke={ctx.palette.primary} strokeWidth={2.2} />
          {/* Chloroplasten */}
          <ellipse cx={210} cy={265} rx={22} ry={12} fill={ctx.palette.teal} />
          <ellipse cx={435} cy={112} rx={22} ry={12} fill={ctx.palette.teal} />
          <ellipse cx={390} cy={305} rx={22} ry={12} fill={ctx.palette.amber} />

          <DraggableLabel id="pc-1" x={90} y={96} text={lbl(1, 'Zellwand')} ctx={ctx} color={ctx.palette.teal} anchor="end" />
          <DraggableLabel id="pc-2" x={205} y={102} text={lbl(2, 'Zellkern')} ctx={ctx} color={ctx.palette.primary} />
          <DraggableLabel id="pc-3" x={342} y={202} text={lbl(3, 'Vakuole')} ctx={ctx} color={ctx.palette.primary} />
          <DraggableLabel id="pc-4" x={210} y={295} text={lbl(4, 'Chloroplast')} ctx={ctx} color={ctx.palette.teal} />
          <DraggableLabel id="pc-5" x={390} y={335} text={lbl(5, 'Mitochondrium')} ctx={ctx} color={ctx.palette.amber} />
        </g>
      );
    },
  },
  {
    id: 'plant-anatomy',
    subject: 'biology',
    category: 'Zellbiologie & Anatomie (Erweiterung)',
    title: 'Blattquerschnitt & Blütenbau',
    shortDescription: 'Schematischer Laubblattquerschnitt (Kutikula, Palisaden-, Schwammgewebe, Spaltöffnung) oder Blütenbau.',
    gradeHint: 'Kl. 5–9',
    isExtension: true,
    tags: ['Blattquerschnitt', 'Spaltöffnung', 'Blüte', 'Botanik'],
    defaultParams: { view: 'leaf' },
    controls: [{ key: 'view', label: 'Organ', type: 'radio', group: 'Anatomie', options: [{ value: 'leaf', label: 'Blattquerschnitt' }, { value: 'flower', label: 'Blütenbau' }] }],
    presets: [{ id: 'leaf', label: 'Laubblatt-Querschnitt', params: { view: 'leaf' } }],
    renderSvg: (ctx) => {
      if (ctx.params.view === 'flower') {
        return (
          <g>
            <line x1={320} y1={245} x2={320} y2={355} stroke={ctx.palette.teal} strokeWidth={8} />
            <ellipse cx={320} cy={220} rx={36} ry={48} fill={ctx.palette.fillAccent} stroke={ctx.palette.teal} strokeWidth={2.2} />
            <ellipse cx={230} cy={175} rx={48} ry={32} fill="#FEF7EE" stroke={ctx.palette.amber} strokeWidth={2} />
            <ellipse cx={410} cy={175} rx={48} ry={32} fill="#FEF7EE" stroke={ctx.palette.amber} strokeWidth={2} />
            <line x1={275} y1={220} x2={265} y2={135} stroke={ctx.palette.ink} strokeWidth={2} />
            <circle cx={265} cy={132} r={8} fill={ctx.palette.amber} />
            <DraggableLabel id="fl-1" x={165} y={130} text="Kronblatt" ctx={ctx} color={ctx.palette.amber} />
            <DraggableLabel id="fl-2" x={265} y={106} text="Staubblatt" ctx={ctx} />
            <DraggableLabel id="fl-3" x={395} y={245} text="Fruchtknoten" ctx={ctx} color={ctx.palette.teal} anchor="start" />
          </g>
        );
      }
      return (
        <g>
          <rect x={110} y={85} width={420} height={24} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
          {Array.from({ length: 10 }).map((_, i) => (
            <rect key={i} x={115 + i * 41} y={113} width={36} height={74} rx={6} fill={ctx.palette.fillAccent} stroke={ctx.palette.teal} strokeWidth={1.8} />
          ))}
          <circle cx={190} cy={235} r={22} fill={ctx.palette.fillSoft} stroke={ctx.palette.teal} strokeWidth={1.8} />
          <circle cx={290} cy={245} r={22} fill={ctx.palette.fillSoft} stroke={ctx.palette.teal} strokeWidth={1.8} />
          <circle cx={395} cy={232} r={22} fill={ctx.palette.fillSoft} stroke={ctx.palette.teal} strokeWidth={1.8} />
          <rect x={110} y={290} width={175} height={22} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
          <rect x={355} y={290} width={175} height={22} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2} />
          <DraggableLabel id="lf-1" x={95} y={96} text="Obere Epidermis" ctx={ctx} anchor="end" fontSize={11} />
          <DraggableLabel id="lf-2" x={95} y={150} text="Palisadengewebe" ctx={ctx} anchor="end" fontSize={11} color={ctx.palette.teal} />
          <DraggableLabel id="lf-3" x={95} y={235} text="Schwammgewebe" ctx={ctx} anchor="end" fontSize={11} />
          <DraggableLabel id="lf-4" x={320} y={338} text="Spaltöffnung (Stoma)" ctx={ctx} color={ctx.palette.primary} fontSize={12} />
        </g>
      );
    },
  },
  {
    id: 'food-web-pyramid',
    subject: 'biology',
    category: 'Ökologie & Stoffwechsel',
    title: 'Nahrungsnetz & Energiepyramide',
    shortDescription: 'Trophieebenen von Produzenten über Konsumenten bis Destruenten mit 10-%-Energiefluss.',
    gradeHint: 'Kl. 6–10',
    isExtension: true,
    tags: ['Energiepyramide', 'Nahrungskette', 'Produzenten', 'Konsumenten', 'Ökosystem'],
    defaultParams: { showEnergy: true },
    controls: [{ key: 'showEnergy', label: '10-%-Energiewerte (kcal / kJ) anzeigen', type: 'checkbox', group: 'Daten' }],
    presets: [{ id: 'std', label: 'Trophiepyramide Wald', params: { showEnergy: true } }],
    renderSvg: (ctx) => {
      const levels = [
        { y: 285, w: 420, label: 'Produzenten (Pflanzen)', energy: '10 000 kJ', fill: ctx.palette.fillAccent },
        { y: 215, w: 310, label: '1. Konsumenten (Pflanzenfresser)', energy: '1 000 kJ', fill: ctx.palette.fillSoft },
        { y: 145, w: 205, label: '2. Konsumenten (Fleischfresser)', energy: '100 kJ', fill: '#FEF7EE' },
        { y: 75, w: 105, label: '3. Konsumenten', energy: '10 kJ', fill: '#FEE2E2' },
      ];
      return (
        <g>
          {levels.map((lv, idx) => (
            <g key={idx}>
              <rect x={320 - lv.w / 2} y={lv.y} width={lv.w} height={58} rx={10} fill={lv.fill} stroke={ctx.palette.ink} strokeWidth={2} />
              <DraggableLabel
                id={`fw-${idx}`}
                x={320}
                y={lv.y + 29}
                text={ctx.params.showEnergy ? `${lv.label} · ${lv.energy}` : lv.label}
                ctx={ctx}
                fontSize={12}
              />
            </g>
          ))}
        </g>
      );
    },
  },
  {
    id: 'microscope-view',
    subject: 'biology',
    category: 'Zellbiologie & Anatomie (Erweiterung)',
    title: 'Mikroskop-Sichtfeld & Maßstab',
    shortDescription: 'Kreisrundes Mikroskop-Sichtfeld mit Gewebezellen, Gesamtvergrößerung und μm-Maßstabsbalken.',
    gradeHint: 'Kl. 5–9',
    isExtension: true,
    tags: ['Mikroskop', 'Sichtfeld', 'Vergrößerung', 'Zwiebelhaut', 'Maßstab'],
    defaultParams: { magnification: '400×', scaleUm: 50, specimen: 'Zwiebelhautzellen' },
    controls: [
      { key: 'specimen', label: 'Präparat', type: 'text', group: 'Präparat' },
      { key: 'magnification', label: 'Vergrößerung', type: 'radio', group: 'Optik', options: [{ value: '100×', label: '100×' }, { value: '400×', label: '400×' }, { value: '1000×', label: '1000×' }] },
      { key: 'scaleUm', label: 'Maßstabsbalken (µm)', type: 'number', min: 10, max: 500, group: 'Optik' },
    ],
    presets: [{ id: 'onion', label: 'Zwiebelhaut (400×)', params: { magnification: '400×', scaleUm: 50, specimen: 'Zwiebelhautzellen' } }],
    renderSvg: (ctx) => {
      return (
        <g>
          <defs>
            <clipPath id="microClip">
              <circle cx={320} cy={205} r={148} />
            </clipPath>
          </defs>
          <circle cx={320} cy={205} r={148} fill="#FFFDF7" stroke={ctx.palette.ink} strokeWidth={4} />
          <g clipPath="url(#microClip)">
            {[0, 1, 2, 3].map((r) =>
              [0, 1, 2].map((c) => {
                const x = 185 + c * 92 + (r % 2) * 38;
                const y = 95 + r * 58;
                return (
                  <g key={`${r}-${c}`}>
                    <rect x={x} y={y} width={88} height={54} rx={8} fill={ctx.palette.fillAccent} fillOpacity={0.55} stroke={ctx.palette.teal} strokeWidth={2} />
                    <circle cx={x + 44} cy={y + 27} r={7} fill={ctx.palette.primary} />
                  </g>
                );
              })
            )}
          </g>
          <line x1={430} y1={368} x2={510} y2={368} stroke={ctx.palette.ink} strokeWidth={4} />
          <DraggableLabel id="mv-sc" x={470} y={386} text={`${ctx.params.scaleUm} µm`} ctx={ctx} fontSize={12} />
          <DraggableLabel id="mv-sp" x={200} y={378} text={`${ctx.params.specimen} (${ctx.params.magnification})`} ctx={ctx} fontSize={13} />
        </g>
      );
    },
  },
  {
    id: 'action-potential',
    subject: 'biology',
    category: 'Neurobiologie & Genetik (Erweiterung)',
    title: 'Aktionspotential (Nervenzelle)',
    shortDescription: 'Membranpotential-Verlauf (mV gegen ms) mit Ruhepotential, Schwellenwert, Depolarisation, Repolarisation & Hyperpolarisation.',
    gradeHint: 'Sek II',
    isExtension: true,
    tags: ['Aktionspotential', 'Neurobiologie', 'Depolarisation', 'Ruhepotential'],
    defaultParams: { showPhases: true },
    controls: [{ key: 'showPhases', label: 'Phasen beschriften', type: 'checkbox', group: 'Darstellung' }],
    presets: [{ id: 'std', label: 'Aktionspotential (−70 bis +30 mV)', params: { showPhases: true } }],
    renderSvg: (ctx) => {
      const box = { x: 78, y: 40, w: 495, h: 315, xMin: 0, xMax: 6, yMin: -90, yMax: 45, xLabel: 'Zeit (ms)', yLabel: 'U (mV)' };
      const toX = (t: number) => mapToSvg(t, 0, 6, box.x, box.w);
      const toY = (v: number) => mapToSvg(v, -90, 45, box.y + box.h, -box.h);
      const curve = [
        [0, -70], [1, -70], [1.4, -55], [1.9, 32], [2.6, -72], [3.2, -82], [4.5, -70], [6, -70],
      ];
      const d = curve.map(([t, v], i) => `${i === 0 ? 'M' : 'L'} ${toX(t).toFixed(1)} ${toY(v).toFixed(1)}`).join(' ');
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          <line x1={box.x} y1={toY(-55)} x2={box.x + box.w} y2={toY(-55)} stroke={ctx.palette.amber} strokeDasharray="5 4" />
          <path d={d} fill="none" stroke={ctx.palette.primary} strokeWidth={3} strokeLinejoin="round" />
          {ctx.params.showPhases && (
            <>
              <DraggableLabel id="ap-rp" x={toX(0.6)} y={toY(-70) - 16} text="Ruhepotential" ctx={ctx} fontSize={11} />
              <DraggableLabel id="ap-sw" x={toX(4.8)} y={toY(-55) - 12} text="Schwellenwert (−55 mV)" ctx={ctx} color={ctx.palette.amber} fontSize={11} />
              <DraggableLabel id="ap-pk" x={toX(1.9)} y={toY(32) - 14} text="Depolarisation (+30 mV)" ctx={ctx} color={ctx.palette.primary} fontSize={11} />
              <DraggableLabel id="ap-hy" x={toX(3.3)} y={toY(-82) + 16} text="Hyperpolarisation" ctx={ctx} color={ctx.palette.teal} fontSize={11} />
            </>
          )}
        </g>
      );
    },
  },
  {
    id: 'cell-division',
    subject: 'biology',
    category: 'Neurobiologie & Genetik (Erweiterung)',
    title: 'Mitose-Phasen (Zellteilung)',
    shortDescription: 'Schematischer Ablauf von Prophase, Metaphase, Anaphase und Telophase (mit optionalem Lückenmodus).',
    gradeHint: 'Kl. 8–10 / Sek II',
    isExtension: true,
    tags: ['Mitose', 'Zellteilung', 'Chromosomen', 'Metaphase', 'Anaphase'],
    defaultParams: { showNames: true },
    controls: [{ key: 'showNames', label: 'Phasennamen anzeigen', type: 'checkbox', group: 'Testmodus' }],
    presets: [{ id: 'mit', label: '4 Mitose-Phasen', params: { showNames: true } }],
    renderSvg: (ctx) => {
      const phases = ['Prophase', 'Metaphase', 'Anaphase', 'Telophase'];
      return (
        <g>
          {phases.map((ph, idx) => {
            const cx = 100 + idx * 145;
            const cy = 205;
            return (
              <g key={ph}>
                <circle cx={cx} cy={cy} r={52} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.2} />
                {idx === 0 && (
                  <>
                    <path d={`M ${cx - 14} ${cy - 12} L ${cx + 12} ${cy + 14} M ${cx + 12} ${cy - 12} L ${cx - 14} ${cy + 14}`} stroke={ctx.palette.primary} strokeWidth={3} />
                  </>
                )}
                {idx === 1 && (
                  <>
                    <line x1={cx} y1={cy - 44} x2={cx} y2={cy + 44} stroke={ctx.palette.amber} strokeDasharray="3 3" />
                    <line x1={cx - 10} y1={cy - 18} x2={cx + 10} y2={cy - 18} stroke={ctx.palette.primary} strokeWidth={4} />
                    <line x1={cx - 10} y1={cy + 18} x2={cx + 10} y2={cy + 18} stroke={ctx.palette.primary} strokeWidth={4} />
                  </>
                )}
                {idx === 2 && (
                  <>
                    <line x1={cx - 26} y1={cy - 10} x2={cx - 14} y2={cy + 10} stroke={ctx.palette.primary} strokeWidth={4} />
                    <line x1={cx + 26} y1={cy - 10} x2={cx + 14} y2={cy + 10} stroke={ctx.palette.primary} strokeWidth={4} />
                  </>
                )}
                {idx === 3 && (
                  <>
                    <circle cx={cx - 22} cy={cy} r={18} fill="#FFFFFF" stroke={ctx.palette.teal} strokeWidth={2} />
                    <circle cx={cx + 22} cy={cy} r={18} fill="#FFFFFF" stroke={ctx.palette.teal} strokeWidth={2} />
                  </>
                )}
                <DraggableLabel
                  id={`cd-${idx}`}
                  x={cx}
                  y={cy + 78}
                  text={ctx.params.showNames && !ctx.blankMode ? ph : '________'}
                  ctx={ctx}
                  fontSize={13}
                />
              </g>
            );
          })}
        </g>
      );
    },
  },
  {
    id: 'climate-diagram',
    subject: 'biology',
    category: 'Ökologie & Stoffwechsel',
    title: 'Klimadiagramm (Walter-Lieth)',
    shortDescription: 'Temperatur- (°C) und Niederschlagskurve (mm) im 1:2-Verhältnis nach Walter-Lieth für Ökosysteme.',
    gradeHint: 'Kl. 6–10',
    isExtension: true,
    tags: ['Klimadiagramm', 'Walter-Lieth', 'Ökosystem', 'Niederschlag', 'Temperatur'],
    defaultParams: { station: 'Kahla / Thüringen (9,2 °C · 610 mm)' },
    controls: [
      {
        key: 'station',
        label: 'Klimazone / Station',
        type: 'select',
        group: 'Station',
        options: [
          { value: 'Kahla / Thüringen (9,2 °C · 610 mm)', label: 'Kahla / Thüringen (Gemäßigt)' },
          { value: 'Manaus / Tropen (27,1 °C · 2300 mm)', label: 'Tropischer Regenwald' },
          { value: 'Kairo / Wüste (21,8 °C · 25 mm)', label: 'Wüste (Arid)' },
        ],
      },
    ],
    presets: [{ id: 'kahla', label: 'Kahla / Thüringen', params: { station: 'Kahla / Thüringen (9,2 °C · 610 mm)' } }],
    renderSvg: (ctx) => {
      const st = String(ctx.params.station || '');
      const temps = st.includes('Tropen')
        ? [27, 27, 27, 27, 27, 27, 27, 28, 28, 28, 27, 27]
        : st.includes('Wüste')
        ? [14, 15, 18, 22, 26, 28, 29, 29, 27, 24, 19, 15]
        : [1, 2, 5, 9, 14, 17, 19, 18, 14, 9, 5, 2];
      const prec = st.includes('Tropen')
        ? [110, 120, 125, 120, 105, 80, 65, 55, 65, 85, 100, 115]
        : st.includes('Wüste')
        ? [5, 4, 3, 2, 1, 0, 0, 0, 0, 1, 3, 6]
        : [42, 36, 44, 48, 64, 72, 68, 62, 50, 44, 46, 48];
      const months = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
      const x0 = 85;
      const w = 470;
      const base = 325;
      const toX = (m: number) => x0 + (m / 11) * w;
      const tToY = (t: number) => base - t * 4.8;
      const pToY = (p: number) => base - (p / 2) * 4.8;

      const tPath = temps.map((t, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${tToY(t).toFixed(1)}`).join(' ');
      const pPath = prec.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${pToY(p).toFixed(1)}`).join(' ');

      return (
        <g>
          <DraggableLabel id="cl-st" x={320} y={36} text={st} ctx={ctx} fontSize={14} />
          <line x1={x0} y1={base} x2={x0 + w} y2={base} stroke={ctx.palette.ink} strokeWidth={2} />
          <line x1={x0} y1={70} x2={x0} y2={base} stroke={ctx.palette.danger} strokeWidth={2} />
          <line x1={x0 + w} y1={70} x2={x0 + w} y2={base} stroke={ctx.palette.primary} strokeWidth={2} />
          <path d={pPath} fill="none" stroke={ctx.palette.primary} strokeWidth={2.8} />
          <path d={tPath} fill="none" stroke={ctx.palette.danger} strokeWidth={2.8} />
          {months.map((m, i) => (
            <text key={i} x={toX(i)} y={base + 20} textAnchor="middle" fontSize={11} fontWeight={600}>{m}</text>
          ))}
          <DraggableLabel id="cl-t" x={58} y={145} text="°C" ctx={ctx} color={ctx.palette.danger} fontSize={12} />
          <DraggableLabel id="cl-p" x={582} y={145} text="mm" ctx={ctx} color={ctx.palette.primary} fontSize={12} />
        </g>
      );
    },
  },
];
