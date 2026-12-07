import { FigureDefinition, SubjectId } from '../types/figure';
import { MATH_GRAPHS_FIGURES } from '../figures/math/graphsAndFunctions';
import { MATH_GEOMETRY_FIGURES } from '../figures/math/planeGeometry';
import { MATH_SOLIDS_FIGURES } from '../figures/math/solidsAndNets';
import { MATH_STATS_FIGURES } from '../figures/math/statisticsAndProbability';
import { MATH_EXTENSIONS_FIGURES } from '../figures/math/mathExtensions';
import { PHYSICS_MECHANICS_FIGURES } from '../figures/physics/mechanics';
import { PHYSICS_WAVES_ELECTRICITY_FIGURES } from '../figures/physics/wavesAndElectricity';
import { CHEMISTRY_LAB_THERMO_FIGURES } from '../figures/chemistry/labAndThermo';
import { CHEMISTRY_ATOMIC_EXTENSIONS_FIGURES } from '../figures/chemistry/atomicAndExtensions';
import { BIOLOGY_CORE_FIGURES } from '../figures/biology/coreBiology';
import { BIOLOGY_EXTENSIONS_FIGURES } from '../figures/biology/biologyExtensions';

export const LAB_DEFINITIONS: FigureDefinition[] = [
  {
    id: 'geometric-solids-lab',
    subject: 'math',
    category: 'Interaktive Labore',
    title: '3D-Körper-Labor',
    shortDescription:
      'Interaktive 3D-Körper (Quader, Würfel, Prisma, Pyramide, Zylinder, Kegel, Kugel, Tetraeder, Kegelstumpf) mit Einheitswürfeln, Körpernetz & Querschnitt.',
    gradeHint: 'Kl. 5–10',
    isInteractiveLab: true,
    tags: ['3D-Körper', 'Volumen', 'Oberfläche', 'Einheitswürfel', 'Körpernetz', 'Querschnitt'],
    defaultParams: {},
    controls: [],
    presets: [],
    renderSvg: () => null,
  },
  {
    id: 'algebra-tiles-lab',
    subject: 'math',
    category: 'Interaktive Labore',
    title: 'Algebra-Kachel-Labor',
    shortDescription:
      'Gleichungen an der Balkenwaage lösen, Faktoren multiplizieren, Polynome faktorisieren & mit QR-Code für Schüler freigeben.',
    gradeHint: 'Kl. 6–10',
    isInteractiveLab: true,
    tags: ['Algebra', 'Gleichungen', 'Waage', 'Binome', 'Faktorisieren', 'Schüler-Link'],
    defaultParams: {},
    controls: [],
    presets: [],
    renderSvg: () => null,
  },
];

export const ALL_FIGURES: FigureDefinition[] = [
  ...LAB_DEFINITIONS,
  ...MATH_GRAPHS_FIGURES,
  ...MATH_GEOMETRY_FIGURES,
  ...MATH_SOLIDS_FIGURES,
  ...MATH_STATS_FIGURES,
  ...MATH_EXTENSIONS_FIGURES,
  ...PHYSICS_MECHANICS_FIGURES,
  ...PHYSICS_WAVES_ELECTRICITY_FIGURES,
  ...CHEMISTRY_LAB_THERMO_FIGURES,
  ...CHEMISTRY_ATOMIC_EXTENSIONS_FIGURES,
  ...BIOLOGY_CORE_FIGURES,
  ...BIOLOGY_EXTENSIONS_FIGURES,
];

export const SUBJECT_META: Record<
  SubjectId,
  { label: string; shortLabel: string; accent: string; pillBg: string; pillText: string }
> = {
  math: {
    label: 'Mathematik',
    shortLabel: 'Mathe',
    accent: '#0B7BA7',
    pillBg: 'bg-[#E6F4F8]',
    pillText: 'text-[#004C6A]',
  },
  physics: {
    label: 'Physik',
    shortLabel: 'Physik',
    accent: '#F39200',
    pillBg: 'bg-[#FEF7EE]',
    pillText: 'text-[#A76300]',
  },
  chemistry: {
    label: 'Chemie',
    shortLabel: 'Chemie',
    accent: '#00A896',
    pillBg: 'bg-[#E6FAF7]',
    pillText: 'text-[#006B5F]',
  },
  biology: {
    label: 'Biologie',
    shortLabel: 'Biologie',
    accent: '#10B981',
    pillBg: 'bg-emerald-50',
    pillText: 'text-emerald-800',
  },
};

export function getFigureById(id: string): FigureDefinition | undefined {
  return ALL_FIGURES.find((f) => f.id === id);
}
