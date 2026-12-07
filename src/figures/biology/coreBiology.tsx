import { FigureDefinition } from '../../types/figure';
import { DraggableLabel, mapToSvg, SvgArrow, SvgAxes } from '../../utils/svgPrimitives';
import {
  createClassicPedigree,
  getPedigreeState,
  PedigreeEditor,
  renderPedigreeSvg,
} from './editors/PedigreeEditor';
import {
  CladogramEditor,
  createClassicCladogram,
  getCladogramState,
  renderCladogramSvg,
} from './editors/CladogramEditor';
import {
  createClassicGel,
  GelElectrophoresisEditor,
  getGelState,
  renderGelSvg,
} from './editors/GelElectrophoresisEditor';
import {
  createClassicDnaSetup,
  DnaSynthesisEditor,
  getDnaState,
  renderDnaSynthesisSvg,
} from './editors/DnaSynthesisEditor';
import {
  createClassicPunnett,
  getPunnettState,
  PunnettEditor,
  renderPunnettSvg,
} from './editors/PunnettEditor';

export function computePunnettGrid(p1: string, p2: string, blank: boolean) {
  const g1 = p1.trim().slice(0, 2).split('');
  const g2 = p2.trim().slice(0, 2).split('');
  const a1 = g1.length === 2 ? g1 : ['T', 't'];
  const a2 = g2.length === 2 ? g2 : ['T', 't'];
  const cells = a2.map((r) =>
    a1.map((c) => {
      if (blank) return '___';
      const pair = [c, r].sort((x, y) => (x.toUpperCase() === y.toUpperCase() ? (x < y ? -1 : 1) : x.localeCompare(y)));
      return pair.join('');
    })
  );
  return { a1, a2, cells };
}

export const BIOLOGY_CORE_FIGURES: FigureDefinition[] = [
  {
    id: 'population-growth',
    subject: 'biology',
    category: 'Ökologie & Stoffwechsel',
    title: 'Populationswachstum (J- & S-Kurve)',
    shortDescription: 'Exponentielles Wachstum (J-Kurve) und logistisches Wachstum bis zur Umweltkapazität K (S-Kurve).',
    gradeHint: 'Kl. 8–10 / Sek II',
    tags: ['Populationswachstum', 'Kapazitätsgrenze', 'Logistisch', 'Exponentiell'],
    defaultParams: { curveType: 'logistic', capacity: 800, showK: true },
    controls: [
      { key: 'curveType', label: 'Wachstumsmodell', type: 'radio', group: 'Modell', options: [{ value: 'logistic', label: 'Logistisch (S-Kurve)' }, { value: 'exponential', label: 'Exponentiell (J-Kurve)' }] },
      { key: 'capacity', label: 'Kapazitätsgrenze K', type: 'slider', min: 300, max: 1000, step: 100, group: 'Parameter' },
      { key: 'showK', label: 'Kapazitätslinie K anzeigen', type: 'checkbox', group: 'Darstellung' },
    ],
    presets: [{ id: 'log', label: 'Logistisch (K = 800)', params: { curveType: 'logistic', capacity: 800, showK: true } }],
    renderSvg: (ctx) => {
      const K = Number(ctx.params.capacity || 800);
      const box = { x: 76, y: 40, w: 495, h: 315, xMin: 0, xMax: 12, yMin: 0, yMax: 1100, xLabel: 'Zeit t', yLabel: 'Individuen N' };
      const pts: string[] = [];
      for (let i = 0; i <= 80; i++) {
        const t = (i / 80) * 12;
        const N =
          ctx.params.curveType === 'exponential'
            ? Math.min(1080, 20 * Math.exp(0.35 * t))
            : K / (1 + ((K - 25) / 25) * Math.exp(-0.75 * t));
        pts.push(`${i === 0 ? 'M' : 'L'} ${mapToSvg(t, 0, 12, box.x, box.w).toFixed(1)} ${mapToSvg(N, 0, 1100, box.y + box.h, -box.h).toFixed(1)}`);
      }
      const ky = mapToSvg(K, 0, 1100, box.y + box.h, -box.h);
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          {ctx.params.curveType === 'logistic' && ctx.params.showK && (
            <>
              <line x1={box.x} y1={ky} x2={box.x + box.w} y2={ky} stroke={ctx.palette.amber} strokeDasharray="6 4" strokeWidth={2} />
              <DraggableLabel id="pg-k" x={box.x + 115} y={ky - 14} text={`Kapazitätsgrenze K = ${K}`} ctx={ctx} color={ctx.palette.amber} fontSize={12} />
            </>
          )}
          <path d={pts.join(' ')} fill="none" stroke={ctx.palette.teal} strokeWidth={3} />
        </g>
      );
    },
  },
  {
    id: 'punnett-square',
    subject: 'biology',
    category: 'Genetik & Evolution',
    title: 'Punnett-Quadrat (Kreuzungsschema)',
    shortDescription: 'Interaktives Kreuzungsschema (Monohybrid 2×2, Dihybrid 4×4, X-chromosomal & Kodominanz) mit klickbaren Lückenfeldern.',
    gradeHint: 'Kl. 9–10 / Sek II',
    tags: ['Punnett', 'Mendel', 'Genetik', 'Erbgang', 'Kreuzungsschema', 'Dihybrid'],
    defaultParams: { punnett: createClassicPunnett('mendel') },
    controls: [],
    presets: [
      { id: 'mendel', label: 'Mendel Tt × Tt', params: { punnett: createClassicPunnett('mendel') } },
      { id: 'dihybrid', label: 'Dihybrid 4×4 (RrYy × RrYy)', params: { punnett: createClassicPunnett('dihybrid') } },
      { id: 'xlinked', label: 'Rot-Grün-Sehschwäche (X-chr.)', params: { punnett: createClassicPunnett('colorblind') } },
      { id: 'abo', label: 'AB0-Blutgruppen (Kodominanz)', params: { punnett: createClassicPunnett('abo') } },
    ],
    customEditorComponent: PunnettEditor,
    renderSvg: (ctx) => renderPunnettSvg(getPunnettState(ctx.params), ctx.palette, ctx.labelSize, ctx.blankMode),
  },
  {
    id: 'pedigree',
    subject: 'biology',
    category: 'Genetik & Evolution',
    title: 'Stammbaumanalyse (Familienstammbaum)',
    shortDescription: 'Interaktiver Stammbaum-Baukasten (2–4 Generationen, alle 5 Erbgänge, klickbare Personen, Konduktoren & Klassiker).',
    gradeHint: 'Kl. 9–10 / Sek II',
    tags: ['Stammbaumanalyse', 'Autosomal', 'Rezessiv', 'Dominant', 'X-chromosomal', 'Genetik'],
    defaultParams: { pedigree: createClassicPedigree('cf') },
    controls: [],
    presets: [
      { id: 'cf', label: 'Mukoviszidose (Autosomal-rezessiv)', params: { pedigree: createClassicPedigree('cf') } },
      { id: 'huntington', label: 'Chorea Huntington (Autosomal-dom.)', params: { pedigree: createClassicPedigree('huntington') } },
      { id: 'hemophilia', label: 'Hämophilie (4 Generationen, X-rez.)', params: { pedigree: createClassicPedigree('hemophilia') } },
      { id: 'rickets', label: 'Vitamin-D-Rachitis (X-dominant)', params: { pedigree: createClassicPedigree('rickets') } },
    ],
    customEditorComponent: PedigreeEditor,
    renderSvg: (ctx) => renderPedigreeSvg(getPedigreeState(ctx.params), ctx.palette, ctx.labelSize, ctx.blankMode),
  },
  {
    id: 'cladogram',
    subject: 'biology',
    category: 'Genetik & Evolution',
    title: 'Kladogramm (Stammbaum)',
    shortDescription: 'Hierarchischer Stammbaum-Baukasten mit verschachtelten Kladen, Apomorphien, Diagonal-/Rechteckstil und Lücken.',
    gradeHint: 'Kl. 9–10 / Sek II',
    tags: ['Kladogramm', 'Evolution', 'Stammbaum', 'Verwandtschaft'],
    defaultParams: { cladogram: createClassicCladogram('vertebrates') },
    controls: [],
    presets: [
      { id: 'vert', label: 'Wirbeltiere', params: { cladogram: createClassicCladogram('vertebrates') } },
      { id: 'plants', label: 'Landpflanzen', params: { cladogram: createClassicCladogram('plants') } },
      { id: 'apes', label: 'Menschenaffen', params: { cladogram: createClassicCladogram('apes') } },
    ],
    customEditorComponent: CladogramEditor,
    renderSvg: (ctx) => renderCladogramSvg(getCladogramState(ctx.params), ctx.palette, ctx.labelSize, ctx.blankMode),
  },
  {
    id: 'predator-prey',
    subject: 'biology',
    category: 'Ökologie & Stoffwechsel',
    title: 'Räuber-Beute-Zyklen (Lotka-Volterra)',
    shortDescription: 'Phasenverschobene Populationsschwankungen von Beute (z. B. Hase) und Räuber (z. B. Luchs).',
    gradeHint: 'Kl. 8–10 / Sek II',
    tags: ['Räuber-Beute', 'Lotka-Volterra', 'Ökologie', 'Populationszyklus'],
    defaultParams: { preyName: 'Schneeschuhhase', predName: 'Kanadischer Luchs' },
    controls: [
      { key: 'preyName', label: 'Beutetier', type: 'text', group: 'Arten' },
      { key: 'predName', label: 'Räuber', type: 'text', group: 'Arten' },
    ],
    presets: [{ id: 'hl', label: 'Hase & Luchs', params: { preyName: 'Schneeschuhhase', predName: 'Kanadischer Luchs' } }],
    renderSvg: (ctx) => {
      const box = { x: 74, y: 42, w: 500, h: 310, xMin: 0, xMax: 24, yMin: 0, yMax: 120, xLabel: 'Zeit (Jahre)', yLabel: 'Population' };
      const preyPts: string[] = [];
      const predPts: string[] = [];
      for (let i = 0; i <= 120; i++) {
        const t = (i / 120) * 24;
        const prey = 65 + 42 * Math.sin(t * 0.78);
        const pred = 42 + 28 * Math.sin(t * 0.78 - 1.25);
        preyPts.push(`${i === 0 ? 'M' : 'L'} ${mapToSvg(t, 0, 24, box.x, box.w).toFixed(1)} ${mapToSvg(prey, 0, 120, box.y + box.h, -box.h).toFixed(1)}`);
        predPts.push(`${i === 0 ? 'M' : 'L'} ${mapToSvg(t, 0, 24, box.x, box.w).toFixed(1)} ${mapToSvg(pred, 0, 120, box.y + box.h, -box.h).toFixed(1)}`);
      }
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          <path d={preyPts.join(' ')} fill="none" stroke={ctx.palette.teal} strokeWidth={2.8} />
          <path d={predPts.join(' ')} fill="none" stroke={ctx.palette.amber} strokeWidth={2.8} strokeDasharray="6 3" />
          <DraggableLabel id="pp-1" x={450} y={56} text={`— ${ctx.params.preyName}`} ctx={ctx} color={ctx.palette.teal} fontSize={12} />
          <DraggableLabel id="pp-2" x={450} y={76} text={`-- ${ctx.params.predName}`} ctx={ctx} color={ctx.palette.amber} fontSize={12} />
        </g>
      );
    },
  },
  {
    id: 'enzyme-activity',
    subject: 'biology',
    category: 'Ökologie & Stoffwechsel',
    title: 'Enzymaktivität (Temperatur / pH / Substrat)',
    shortDescription: 'Reaktionsgeschwindigkeit bekannter Enzyme (z. B. Mensch 37 °C vs. Taq-Polymerase, Pepsin vs. Trypsin) inklusive Vergleichskurve.',
    gradeHint: 'Kl. 9–10 / Sek II',
    tags: ['Enzym', 'RGT-Regel', 'Denaturierung', 'Substratsättigung', 'pH-Optimum'],
    defaultParams: { factor: 'temp', enzyme1: 'human', showSecond: false, enzyme2: 'taq', optimum: 37 },
    controls: [
      { key: 'factor', label: 'Einflussfaktor', type: 'radio', group: 'Abhängigkeit', options: [{ value: 'temp', label: 'Temperatur (°C)' }, { value: 'ph', label: 'pH-Wert' }, { value: 'substrate', label: 'Substratkonzentration' }] },
      {
        key: 'enzyme1',
        label: 'Enzym 1',
        type: 'select',
        group: 'Enzym 1',
        options: [
          { value: 'human', label: 'Menschliches Enzym (37 °C / pH 7)' },
          { value: 'taq', label: 'Taq-Polymerase (72 °C / pH 8)' },
          { value: 'pepsin', label: 'Pepsin (Magen, pH 2)' },
          { value: 'amylase', label: 'Speichel-Amylase (pH 6,8)' },
          { value: 'trypsin', label: 'Trypsin (Dünndarm, pH 8,2)' },
          { value: 'custom', label: 'Eigenes Optimum (Regler)' },
        ],
      },
      { key: 'optimum', label: 'Optimum (bei Eigenes)', type: 'slider', min: 2, max: 85, step: 1, group: 'Enzym 1' },
      { key: 'showSecond', label: 'Zweite Vergleichskurve zeigen', type: 'checkbox', group: 'Vergleich' },
      {
        key: 'enzyme2',
        label: 'Enzym 2 (Vergleich)',
        type: 'select',
        group: 'Vergleich',
        options: [
          { value: 'taq', label: 'Taq-Polymerase (72 °C)' },
          { value: 'pepsin', label: 'Pepsin (pH 2)' },
          { value: 'trypsin', label: 'Trypsin (pH 8,2)' },
        ],
      },
    ],
    presets: [
      { id: 'body', label: 'Mensch vs. Taq-Polymerase', params: { factor: 'temp', enzyme1: 'human', showSecond: true, enzyme2: 'taq' } },
      { id: 'digest', label: 'Pepsin vs. Trypsin (pH)', params: { factor: 'ph', enzyme1: 'pepsin', showSecond: true, enzyme2: 'trypsin' } },
    ],
    renderSvg: (ctx) => {
      const f = ctx.params.factor || 'temp';
      const xMax = f === 'ph' ? 14 : f === 'substrate' ? 10 : 95;
      const box = { x: 76, y: 40, w: 495, h: 315, xMin: 0, xMax, yMin: 0, yMax: 100, xLabel: f === 'ph' ? 'pH-Wert' : f === 'substrate' ? '[S]' : 'T (°C)', yLabel: 'Aktivität (%)' };
      const getOpt = (id: string) => {
        if (f === 'ph') return id === 'pepsin' ? 2 : id === 'trypsin' ? 8.2 : id === 'amylase' ? 6.8 : id === 'taq' ? 8 : id === 'custom' ? Math.min(12, Math.max(2, Number(ctx.params.optimum || 7))) : 7;
        return id === 'taq' ? 72 : id === 'custom' ? Number(ctx.params.optimum || 37) : 37;
      };
      const getLabel = (id: string) =>
        id === 'taq' ? 'Taq-Polymerase' : id === 'pepsin' ? 'Pepsin' : id === 'trypsin' ? 'Trypsin' : id === 'amylase' ? 'Amylase' : 'Menschliches Enzym';
      const buildCurve = (opt: number, km: number) => {
        const pts: string[] = [];
        for (let i = 0; i <= 90; i++) {
          const xv = (i / 90) * xMax;
          let yv = 0;
          if (f === 'substrate') {
            yv = (95 * xv) / (km + xv);
          } else if (f === 'ph') {
            yv = 90 * Math.exp(-0.32 * (xv - opt) ** 2);
          } else {
            yv = xv <= opt ? 92 * Math.exp(-0.0038 * (xv - opt) ** 2) : 92 * Math.exp(-0.025 * (xv - opt) ** 2);
          }
          pts.push(`${i === 0 ? 'M' : 'L'} ${mapToSvg(xv, 0, xMax, box.x, box.w).toFixed(1)} ${mapToSvg(yv, 0, 100, box.y + box.h, -box.h).toFixed(1)}`);
        }
        return pts.join(' ');
      };
      const opt1 = getOpt(String(ctx.params.enzyme1 || 'human'));
      const opt2 = getOpt(String(ctx.params.enzyme2 || 'taq'));
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          <path d={buildCurve(opt1, 1.4)} fill="none" stroke={ctx.palette.primary} strokeWidth={3} />
          <DraggableLabel id="enz-lbl" x={230} y={56} text={f === 'substrate' ? `${getLabel(ctx.params.enzyme1)} (v_max)` : `${getLabel(ctx.params.enzyme1)}: Optimum ${opt1}`} ctx={ctx} color={ctx.palette.primary} fontSize={11.5} />
          {ctx.params.showSecond && (
            <>
              <path d={buildCurve(opt2, 3.0)} fill="none" stroke={ctx.palette.teal} strokeWidth={2.8} strokeDasharray="6 3" />
              <DraggableLabel id="enz-lbl2" x={450} y={78} text={f === 'substrate' ? `${getLabel(ctx.params.enzyme2)} (gehemmt)` : `${getLabel(ctx.params.enzyme2)}: ${opt2}`} ctx={ctx} color={ctx.palette.teal} fontSize={11.5} />
            </>
          )}
        </g>
      );
    },
  },
  {
    id: 'dna-protein-synthesis',
    subject: 'biology',
    category: 'Genetik & Evolution',
    title: 'DNA & Proteinbiosynthese (Codesonne)',
    shortDescription: '5-zeilige Transkription & Translation mit einstellbarem Eingabestrang, Leseraster, Einzelzeilen-Lücken und Fehlern.',
    gradeHint: 'Kl. 10 / Sek II',
    tags: ['DNA', 'mRNA', 'Transkription', 'Translation', 'Proteinbiosynthese'],
    defaultParams: { dnaState: createClassicDnaSetup('default') },
    controls: [],
    presets: [
      { id: 'std', label: 'Matrizenstrang ab TAC', params: { dnaState: createClassicDnaSetup('default') } },
      { id: 'mrna', label: 'mRNA übersetzen (tRNA/AS leer)', params: { dnaState: createClassicDnaSetup('mrna-only') } },
      { id: 'err', label: 'Mit 1 Basenpaarungsfehler', params: { dnaState: createClassicDnaSetup('mc-1-mistake') } },
    ],
    customEditorComponent: DnaSynthesisEditor,
    renderSvg: (ctx) => renderDnaSynthesisSvg(getDnaState(ctx.params), ctx.palette, ctx.labelSize, ctx.blankMode),
  },
  {
    id: 'photosynthesis-rate',
    subject: 'biology',
    category: 'Ökologie & Stoffwechsel',
    title: 'Photosyntheserate (Limitierende Faktoren)',
    shortDescription: 'Abhängigkeit der Photosyntheserate von Lichtintensität, CO₂-Konzentration oder Temperatur.',
    gradeHint: 'Kl. 8–10 / Sek II',
    tags: ['Photosynthese', 'Limitierender Faktor', 'Lichtkompensationspunkt'],
    defaultParams: { factor: 'light', showCompare: true },
    controls: [
      { key: 'factor', label: 'Faktor', type: 'radio', group: 'Faktor', options: [{ value: 'light', label: 'Lichtintensität' }, { value: 'co2', label: 'CO₂-Gehalt' }] },
      { key: 'showCompare', label: 'Zweite Vergleichskurve (höheres CO₂ / Temp.)', type: 'checkbox', group: 'Vergleich' },
    ],
    presets: [{ id: 'std', label: 'Lichtabhängigkeit + CO₂-Erhöhung', params: { factor: 'light', showCompare: true } }],
    renderSvg: (ctx) => {
      const box = { x: 76, y: 40, w: 495, h: 315, xMin: 0, xMax: 10, yMin: 0, yMax: 100, xLabel: ctx.params.factor === 'co2' ? 'CO₂ (%)' : 'Lichtintensität', yLabel: 'Rate (%)' };
      const drawSat = (maxVal: number, col: string) => {
        const pts: string[] = [];
        for (let i = 0; i <= 70; i++) {
          const x = (i / 70) * 10;
          const y = (maxVal * x) / (1.8 + x);
          pts.push(`${i === 0 ? 'M' : 'L'} ${mapToSvg(x, 0, 10, box.x, box.w).toFixed(1)} ${mapToSvg(y, 0, 100, box.y + box.h, -box.h).toFixed(1)}`);
        }
        return <path d={pts.join(' ')} fill="none" stroke={col} strokeWidth={2.8} />;
      };
      return (
        <g>
          <SvgAxes box={box} ctx={ctx} zeroAxes={false} />
          {drawSat(65, ctx.palette.primary)}
          {ctx.params.showCompare && drawSat(95, ctx.palette.teal)}
          <DraggableLabel id="ph-1" x={460} y={165} text="Standard" ctx={ctx} color={ctx.palette.primary} fontSize={12} />
          {ctx.params.showCompare && <DraggableLabel id="ph-2" x={460} y={82} text="Optimiert" ctx={ctx} color={ctx.palette.teal} fontSize={12} />}
        </g>
      );
    },
  },
  {
    id: 'osmosis',
    subject: 'biology',
    category: 'Ökologie & Stoffwechsel',
    title: 'Osmose & Tonizität',
    shortDescription: '5 Szenen (Rotes Blutkörperchen, Pflanzenzelle, Geteiltes Becherglas, U-Rohr, Dialyseschlauch) inkl. Dreier-Vergleich & Teilchendichte.',
    gradeHint: 'Kl. 8–10 / Sek II',
    tags: ['Osmose', 'Plasmolyse', 'Deplasmolyse', 'Tonizität', 'Membran'],
    defaultParams: {
      scene: 'blood-three',
      tonicity: 'hypertonic',
      soluteName: 'NaCl',
      insideConc: 0.9,
      outsideConc: 1.8,
      unit: '%',
      showArrows: true,
    },
    controls: [
      {
        key: 'scene',
        label: 'Szene',
        type: 'select',
        group: 'Szene',
        options: [
          { value: 'blood-three', label: 'Rotes Blutkörperchen (Dreier-Vergleich)' },
          { value: 'plant', label: 'Pflanzenzelle (Turgor / Plasmolyse)' },
          { value: 'beaker', label: 'Geteiltes Becherglas' },
          { value: 'utube', label: 'U-Rohr mit Membran' },
          { value: 'dialysis', label: 'Dialyseschlauch im Glas' },
        ],
      },
      {
        key: 'tonicity',
        label: 'Außenlösung (Einzelszene)',
        type: 'radio',
        group: 'Konzentration',
        options: [
          { value: 'hypotonic', label: 'Hypotonisch' },
          { value: 'isotonic', label: 'Isotonisch' },
          { value: 'hypertonic', label: 'Hypertonisch' },
        ],
      },
      { key: 'soluteName', label: 'Gelöster Stoff', type: 'text', group: 'Stoff' },
      { key: 'insideConc', label: 'Konzentration innen (%)', type: 'slider', min: 0.2, max: 5, step: 0.1, unit: '%', group: 'Stoff' },
      { key: 'outsideConc', label: 'Konzentration außen (%)', type: 'slider', min: 0.2, max: 5, step: 0.1, unit: '%', group: 'Stoff' },
      { key: 'showArrows', label: 'Wasserfluss-Pfeile zeigen', type: 'checkbox', group: 'Darstellung' },
    ],
    presets: [
      { id: 'blood3', label: 'Blutkörperchen (3 Lösungen)', params: { scene: 'blood-three', soluteName: 'NaCl', insideConc: 0.9 } },
      { id: 'plas', label: 'Pflanzenzelle (Plasmolyse)', params: { scene: 'plant', tonicity: 'hypertonic', insideConc: 0.9, outsideConc: 3.0 } },
      { id: 'utube', label: 'U-Rohr (Osmotischer Druck)', params: { scene: 'utube', tonicity: 'hypertonic', insideConc: 0.5, outsideConc: 2.5 } },
    ],
    renderSvg: (ctx) => {
      const sc = String(ctx.params.scene || 'blood-three');
      const sol = String(ctx.params.soluteName || 'NaCl');
      const ton = ctx.params.tonicity || 'hypertonic';
      const arrows = ctx.params.showArrows !== false;

      if (sc === 'blood-three') {
        const cases = [
          { x: 115, title: 'Hypotonisch', sub: 'schwillt / platzt', out: '0,45 %', rx: 46, ry: 34 },
          { x: 320, title: 'Isotonisch', sub: 'kein Nettofluss', out: '0,9 %', rx: 38, ry: 22 },
          { x: 525, title: 'Hypertonisch', sub: 'schrumpft', out: '1,8 %', rx: 28, ry: 18 },
        ];
        return (
          <g>
            {cases.map((c, idx) => (
              <g key={idx}>
                <rect x={c.x - 85} y={70} width={170} height={240} rx={14} fill={ctx.palette.fillSoft} stroke={ctx.palette.primary} strokeWidth={1.8} />
                <text x={c.x} y={52} textAnchor="middle" fontSize={13} fontWeight={800} fill={ctx.palette.ink}>
                  {ctx.blankMode ? '________' : c.title}
                </text>
                <ellipse
                  cx={c.x}
                  cy={190}
                  rx={c.rx}
                  ry={c.ry}
                  fill="#FCA5A5"
                  stroke="#B91C1C"
                  strokeWidth={idx === 2 ? 2.8 : 2.2}
                  strokeDasharray={idx === 2 ? '5 3' : undefined}
                />
                {arrows && idx === 0 && <SvgArrow x1={c.x - 72} y1={190} x2={c.x - 36} y2={190} color={ctx.palette.primary} strokeWidth={2.5} />}
                {arrows && idx === 2 && <SvgArrow x1={c.x + 25} y1={190} x2={c.x + 70} y2={190} color={ctx.palette.amber} strokeWidth={2.5} />}
                <text x={c.x} y={288} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={ctx.palette.muted}>
                  Außen: {c.out} {sol}
                </text>
                <text x={c.x} y={334} textAnchor="middle" fontSize={11} fontWeight={700} fill={ctx.palette.teal}>
                  {ctx.blankMode ? '________' : c.sub}
                </text>
              </g>
            ))}
            <text x={320} y={376} textAnchor="middle" fontSize={11} fill={ctx.palette.muted}>
              Innenkonzentration: {Number(ctx.params.insideConc || 0.9).toFixed(1).replace('.', ',')} % {sol}
            </text>
          </g>
        );
      }

      if (sc === 'utube') {
        return (
          <g>
            <path d="M 200 85 L 200 285 A 120 120 0 0 0 440 285 L 440 85" fill="none" stroke={ctx.palette.ink} strokeWidth={38} strokeLinecap="round" />
            <path d="M 200 195 L 200 285 A 120 120 0 0 0 440 285 L 440 115" fill="none" stroke={ctx.palette.fillSoft} strokeWidth={30} />
            <line x1={320} y1={372} x2={320} y2={406} stroke={ctx.palette.danger} strokeDasharray="5 3" strokeWidth={3} />
            <DraggableLabel id="os-m" x={320} y={356} text="Semipermeable Membran" ctx={ctx} color={ctx.palette.danger} fontSize={12} />
            <text x={135} y={180} textAnchor="end" fontSize={11} fontWeight={700} fill={ctx.palette.ink}>
              {Number(ctx.params.insideConc || 0.5).toFixed(1).replace('.', ',')} % {sol}
            </text>
            <text x={505} y={135} fontSize={11} fontWeight={700} fill={ctx.palette.primary}>
              {Number(ctx.params.outsideConc || 2.5).toFixed(1).replace('.', ',')} % {sol}
            </text>
          </g>
        );
      }

      if (sc === 'beaker' || sc === 'dialysis') {
        const isDial = sc === 'dialysis';
        return (
          <g>
            <rect x={160} y={80} width={320} height={250} rx={14} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.4} />
            {isDial ? (
              <ellipse cx={320} cy={205} rx={65} ry={88} fill={ctx.palette.fillAccent} stroke={ctx.palette.teal} strokeWidth={2.4} strokeDasharray="7 4" />
            ) : (
              <line x1={320} y1={85} x2={320} y2={330} stroke={ctx.palette.danger} strokeWidth={3} strokeDasharray="6 4" />
            )}
            {arrows && <SvgArrow x1={230} y1={205} x2={310} y2={205} color={ctx.palette.primary} strokeWidth={2.8} />}
            <DraggableLabel id="os-in" x={235} y={130} text={`${Number(ctx.params.insideConc || 0.9).toFixed(1).replace('.', ',')} % ${sol}`} ctx={ctx} />
            <DraggableLabel id="os-out" x={405} y={130} text={`${Number(ctx.params.outsideConc || 1.8).toFixed(1).replace('.', ',')} % ${sol}`} ctx={ctx} color={ctx.palette.teal} />
            <DraggableLabel id="os-cap" x={320} y={368} text={isDial ? 'Dialyseschlauch (semipermeabel)' : 'Geteiltes Becherglas mit Membran'} ctx={ctx} color={ctx.palette.muted} />
          </g>
        );
      }

      // Pflanzenzelle Standard
      const innerScale = ton === 'hypotonic' ? 1 : ton === 'isotonic' ? 0.88 : 0.62;
      return (
        <g>
          <rect x={165} y={85} width={310} height={240} rx={16} fill={ctx.palette.fillSoft} stroke={ctx.palette.primary} strokeWidth={2} />
          <rect x={225} y={135} width={190} height={140} rx={22} fill="#FFFFFF" stroke={ctx.palette.ink} strokeWidth={3} />
          <rect
            x={320 - 85 * innerScale}
            y={205 - 60 * innerScale}
            width={170 * innerScale}
            height={120 * innerScale}
            rx={18}
            fill={ctx.palette.fillAccent}
            stroke={ctx.palette.teal}
            strokeWidth={2.2}
          />
          {arrows && ton === 'hypotonic' && <SvgArrow x1={185} y1={205} x2={245} y2={205} color={ctx.palette.primary} strokeWidth={2.6} />}
          {arrows && ton === 'hypertonic' && <SvgArrow x1={270} y1={205} x2={195} y2={205} color={ctx.palette.amber} strokeWidth={2.6} />}
          <DraggableLabel
            id="os-lbl"
            x={320}
            y={360}
            text={ton === 'hypotonic' ? 'Hypotonisch: Wassereinstrom (Turgor)' : ton === 'isotonic' ? 'Isotonisch: Gleichgewicht' : 'Hypertonisch: Wasserausstrom (Plasmolyse)'}
            ctx={ctx}
          />
        </g>
      );
    },
  },
  {
    id: 'gel-electrophoresis',
    subject: 'biology',
    category: 'Labor & Molekularbiologie',
    title: 'Gelelektrophorese (DNA-Banden)',
    shortDescription: 'Dynamisches Agarosegel mit Spuren-Editor (Proben, 100bp/1kb/λ-Leiter, Bandenstärke x2/x0.5, Agarose-% & UV/Blau-Optik).',
    gradeHint: 'Kl. 10 / Sek II',
    tags: ['Gelelektrophorese', 'DNA-Fingerabdruck', 'PCR'],
    defaultParams: { gel: createClassicGel('crime') },
    controls: [],
    presets: [
      { id: 'crime', label: 'Tatort-Analyse', params: { gel: createClassicGel('crime') } },
      { id: 'paternity', label: 'Vaterschaftstest', params: { gel: createClassicGel('paternity') } },
      { id: 'rest', label: 'Restriktionsverdau + Lineal', params: { gel: createClassicGel('restriction') } },
    ],
    customEditorComponent: GelElectrophoresisEditor,
    renderSvg: (ctx) => renderGelSvg(getGelState(ctx.params), ctx.palette, ctx.labelSize, ctx.blankMode),
  },
  {
    id: 'micropipette-reading',
    subject: 'biology',
    category: 'Labor & Molekularbiologie',
    title: 'Mikropipette ablesen (µL)',
    shortDescription: 'Volumen-Display einer Labor-Mikropipette (P10, P200, P1000) zum Ablesen üben.',
    gradeHint: 'Kl. 9–10 / Sek II',
    tags: ['Mikropipette', 'Volumen', 'Mikroliter', 'Labor'],
    defaultParams: { model: 'P200', volumeUl: 145 },
    controls: [
      { key: 'model', label: 'Pipetten-Typ', type: 'radio', group: 'Gerät', options: [{ value: 'P20', label: 'P20 (2–20 µL)' }, { value: 'P200', label: 'P200 (20–200 µL)' }, { value: 'P1000', label: 'P1000 (100–1000 µL)' }] },
      { key: 'volumeUl', label: 'Volumen (µL)', type: 'slider', min: 2, max: 1000, step: 1, unit: 'µL', group: 'Anzeige' },
    ],
    presets: [{ id: '145', label: 'P200: 145 µL', params: { model: 'P200', volumeUl: 145 } }],
    renderSvg: (ctx) => {
      const m = ctx.params.model || 'P200';
      const max = m === 'P20' ? 20 : m === 'P1000' ? 1000 : 200;
      const v = Math.min(max, Math.max(0, Number(ctx.params.volumeUl || 145)));
      const digits = m === 'P20' ? [Math.floor(v / 10), Math.floor(v % 10), Math.round((v * 10) % 10)] : m === 'P1000' ? [Math.floor(v / 1000), Math.floor((v % 1000) / 100), Math.floor((v % 100) / 10)] : [Math.floor(v / 100), Math.floor((v % 100) / 10), Math.floor(v % 10)];

      return (
        <g>
          <rect x={245} y={45} width={150} height={325} rx={30} fill={ctx.palette.fillSoft} stroke={ctx.palette.ink} strokeWidth={2.6} />
          <text x={320} y={82} textAnchor="middle" fontSize={14} fontWeight={800} fill={ctx.palette.primary}>{m}</text>
          <rect x={282} y={108} width={76} height={155} rx={10} fill="#091D2E" />
          {digits.map((d, i) => (
            <g key={i}>
              <rect x={294} y={120 + i * 44} width={52} height={36} rx={6} fill="#FFFFFF" />
              <text x={320} y={145 + i * 44} textAnchor="middle" fontSize={22} fontWeight={800} fontFamily="Geist Mono, monospace" fill={i === 2 && m === 'P20' ? '#DC2626' : '#091D2E'}>
                {ctx.blankMode ? '?' : d}
              </text>
            </g>
          ))}
          <DraggableLabel id="mp-v" x={320} y={320} text={`${v} µL`} ctx={ctx} color={ctx.palette.primary} fontSize={15} />
        </g>
      );
    },
  },
];
