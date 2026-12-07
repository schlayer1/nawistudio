import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ALL_FIGURES } from '../src/registry/catalog';
import { compileMathExpression, formatGermanNumber, parseNumberList } from '../src/utils/mathParser';
import { computeElectronShells, getElementByZ, PSE_ELEMENTS } from '../src/data/pseElements';
import { computeSolidMetrics } from '../src/components/labs/GeometricSolidsLab';
import { parseLinearEquation } from '../src/components/labs/AlgebraTilesLab';
import { computePunnettGrid } from '../src/figures/biology/coreBiology';
import { getSharedR2Key, getTeacherSessionR2Key } from '../src/services/nawiCloudService';
import { formatTeacherName } from '../src/services/firebase';
import { HelpGuideView } from '../src/components/guide/HelpGuideView';
import { createClassicPedigree, generateProceduralPedigree } from '../src/figures/biology/editors/PedigreeEditor';
import { createClassicCladogram } from '../src/figures/biology/editors/CladogramEditor';
import { createClassicGel } from '../src/figures/biology/editors/GelElectrophoresisEditor';
import { computeStrands, createClassicDnaSetup } from '../src/figures/biology/editors/DnaSynthesisEditor';
import { createClassicPunnett } from '../src/figures/biology/editors/PunnettEditor';
import { createClassicCircuit } from '../src/figures/physics/editors/CircuitBuilderEditor';
import { createClassicFreeBody } from '../src/figures/physics/editors/FreeBodyDiagramEditor';
import { createClassicTwoWay } from '../src/figures/math/editors/TwoWayTableEditor';
import { createClassicTree } from '../src/figures/math/editors/TreeDiagramEditor';

describe('NaWi Studio Kernfunktionen & Katalog', () => {
  it('enthält alle 116 eindeutigen Module aus allen 4 Fachbereichen', () => {
    expect(ALL_FIGURES.length).toBe(116);
    const ids = ALL_FIGURES.map((f) => f.id);
    expect(new Set(ids).size).toBe(ALL_FIGURES.length);

    expect(ALL_FIGURES.filter((f) => f.subject === 'math').length).toBe(42);
    expect(ALL_FIGURES.filter((f) => f.subject === 'physics').length).toBe(24);
    expect(ALL_FIGURES.filter((f) => f.subject === 'chemistry').length).toBe(32);
    expect(ALL_FIGURES.filter((f) => f.subject === 'biology').length).toBe(18);
  });

  it('rendert alle parametrischen SVG-Figuren ohne Laufzeitfehler', () => {
    const parametric = ALL_FIGURES.filter((f) => !f.isEditor && !f.isInteractiveLab);
    expect(parametric.length).toBeGreaterThanOrEqual(105);

    for (const fig of parametric) {
      const markup = renderToStaticMarkup(
        <svg viewBox="0 0 640 420">
          {fig.renderSvg({
            params: fig.defaultParams,
            labelOffsets: {},
            onLabelDrag: () => {},
            onToggleLabelBlank: () => {},
            blankMode: false,
            labelSize: 'medium',
            colorMode: 'hbs',
            fontScale: 1,
            palette: {
              ink: '#091D2E',
              muted: '#4A5568',
              primary: '#0B7BA7',
              teal: '#00A896',
              amber: '#F39200',
              danger: '#DC2626',
              bg: '#FFFFFF',
              grid: '#DCE8F0',
              fillSoft: '#E6F4F8',
              fillAccent: '#E6FAF7',
            },
          })}
        </svg>
      );
      expect(markup).toContain('<svg');
      expect(markup.length).toBeGreaterThan(30);
    }
  });

  it('parst mathematische Ausdrücke sicher ohne eval', () => {
    const fn = compileMathExpression('2x^2 - 3x + 1');
    expect(fn(2)).toBeCloseTo(3);
    expect(fn(-1)).toBeCloseTo(6);

    const trig = compileMathExpression('sin(pi/2)');
    expect(trig(0)).toBeCloseTo(1);

    expect(formatGermanNumber(3.5, 1)).toBe('3,5');
    expect(parseNumberList('1,5; 2; -3,25')).toEqual([1.5, 2, -3.25]);
  });

  it('liefert alle 118 PSE-Elemente und korrekte Bohr-Schalen', () => {
    expect(PSE_ELEMENTS.length).toBe(118);
    expect(getElementByZ(6).symbol).toBe('C');
    expect(getElementByZ(6).shells).toEqual([2, 4]);
    expect(computeElectronShells(10)).toEqual([2, 8]);
    expect(computeElectronShells(18)).toEqual([2, 8, 8]);
  });

  it('berechnet 3D-Körper Volumen/Oberfläche, Algebra-Gleichungen & Punnett-Quadrate', () => {
    const box = computeSolidMetrics('rectangular-prism', 3, 4, 5);
    expect(box.surfaceArea).toBe(94);
    expect(box.volume).toBe(60);

    const cyl = computeSolidMetrics('cylinder', 4, 4, 5);
    expect(cyl.volume).toBeCloseTo(Math.PI * 4 * 5);

    const eq = parseLinearEquation('2x + 3 = 7');
    expect(eq.solution).toBeCloseTo(2);

    const eq2 = parseLinearEquation('3x - 4 = x + 6');
    expect(eq2.solution).toBeCloseTo(5);

    const grid = computePunnettGrid('Tt', 'Tt', false);
    expect(grid.cells).toEqual([
      ['TT', 'Tt'],
      ['Tt', 'tt'],
    ]);
  });

  it('erzeugt strikt isolierte Cloudflare-R2-Pfade unter nawistudio/', () => {
    expect(getTeacherSessionR2Key('t-konitzer', 'sess-1')).toBe(
      'nawistudio/teachers/t-konitzer/sessions/sess-1.json'
    );
    expect(getSharedR2Key('AB12CD')).toBe('nawistudio/shared/ab12cd.json');
  });

  it('nutzt rein deutsche Modultitel, formatiert Lehrkraftnamen und rendert die Anleitung', () => {
    const englishCheck = /\b(Geometric Solids|Algebra Tiles|Dot-Plot|Dot & Cross|Labels|Presets)\b/;
    for (const fig of ALL_FIGURES) {
      expect(fig.title).not.toMatch(englishCheck);
      expect(fig.shortDescription).not.toMatch(englishCheck);
    }

    expect(formatTeacherName({ name: 'Könitzer T', gender: 'm' })).toBe('Herr Könitzer T');
    expect(formatTeacherName({ name: 'Funk', gender: 'f' })).toBe('Frau Funk');

    const guideHtml = renderToStaticMarkup(
      <HelpGuideView
        onBack={() => {}}
        onOpenLogin={() => {}}
        onOpenSessions={() => {}}
        onNavigateTarget={() => {}}
      />
    );
    expect(guideHtml).toContain('Anleitung für NaWi Studio');
    expect(guideHtml).toContain('Kollegium:');
  });

  it('unterstützt alle 1:1 interaktiven Biologie-, Physik-, Chemie- & Mathe-Editoren', () => {
    const pedClassic = createClassicPedigree('hemophilia');
    expect(pedClassic.people.length).toBeGreaterThanOrEqual(8);
    expect(pedClassic.inheritance).toBe('x-recessive');

    const pedRandom = generateProceduralPedigree('autosomal-recessive', 4, 'large');
    expect(pedRandom.people.length).toBeGreaterThanOrEqual(6);
    expect(pedRandom.generationsCount).toBe(4);

    const clado = createClassicCladogram('plants');
    expect(clado.rootChildren.length).toBeGreaterThan(0);

    const gel = createClassicGel('paternity');
    expect(gel.lanes.some((l) => l.kind === 'ladder')).toBe(true);
    expect(gel.lanes.some((l) => l.kind === 'sample')).toBe(true);

    const dna = computeStrands(createClassicDnaSetup('default'));
    expect(dna.mrna.join('')).toContain('AUG');
    expect(dna.codons[0].aa).toBe('Met');

    const punnett = createClassicPunnett('dihybrid');
    expect(punnett.cross).toBe('dihybrid');

    const circuit = createClassicCircuit('parallel');
    expect(circuit.topology).toBe('parallel');
    expect(circuit.elements.length).toBeGreaterThanOrEqual(2);

    const fbd = createClassicFreeBody('angled');
    expect(fbd.forces.some((f) => f.angleDeg === 30)).toBe(true);

    const twoWay = createClassicTwoWay('survey');
    expect(twoWay.values.length).toBe(2);

    const tree = createClassicTree('dice3');
    expect(tree.stages).toBe(3);

    // SVG-Rendering aller interaktiven Vorlagen testen
    const customFigChecks: Array<[string, Record<string, any>]> = [
      ['pedigree', { pedigree: pedRandom }],
      ['cladogram', { cladogram: clado }],
      ['gel-electrophoresis', { gel }],
      ['dna-protein-synthesis', { dnaState: createClassicDnaSetup('mrna-only') }],
      ['punnett-square', { punnett }],
      ['circuit-diagram', { circuit }],
      ['free-body-diagram', { fbd }],
      ['two-way-table', { twoWay }],
      ['tree-diagram', { tree }],
    ];
    for (const [id, params] of customFigChecks) {
      const fig = ALL_FIGURES.find((f) => f.id === id);
      expect(fig).toBeDefined();
      const svg = renderToStaticMarkup(
        <svg viewBox="0 0 600 400">
          {fig!.renderSvg({
            params,
            labelOffsets: {},
            onLabelDrag: () => {},
            onToggleLabelBlank: () => {},
            blankMode: false,
            labelSize: 'medium',
            colorMode: 'hbs',
            fontScale: 1,
            palette: {
              ink: '#091D2E',
              muted: '#475569',
              primary: '#0B7BA7',
              teal: '#00A896',
              amber: '#F39200',
              danger: '#DC2626',
              bg: '#FFFFFF',
              grid: '#E2E8F0',
              fillSoft: 'rgba(11, 123, 167, 0.14)',
              fillAccent: 'rgba(243, 146, 0, 0.16)',
            },
          })}
        </svg>
      );
      expect(svg).toContain('<svg');
      expect(svg.length).toBeGreaterThan(200);
    }
  });

  it('speichert keine fest einprogrammierten Google/Firebase-API-Keys im Quellcode', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const fbSource = fs.readFileSync(path.resolve(process.cwd(), 'src/services/firebase.ts'), 'utf8');
    expect(fbSource).not.toMatch(/AIza[0-9A-Za-z_-]{20,}/);
  });
});
