import React, { useMemo, useState } from 'react';
import { Dices, Plus, Trash2, UserPlus, Users } from 'lucide-react';
import { FigureColorMode, FigureColorPalette, LabelSize } from '../../../types/figure';
import { KitButton } from '../../../components/ui/Primitives';

export type InheritanceMode =
  | 'autosomal-recessive'
  | 'autosomal-dominant'
  | 'x-recessive'
  | 'x-dominant'
  | 'y-linked';

export type PedigreeFamilySize = 'small' | 'medium' | 'large';
export type PersonSex = 'M' | 'F' | 'U';
export type PersonStatus = 'unaffected' | 'affected' | 'carrier';

export interface PedigreePerson {
  id: string;
  gen: number; // 0 = I, 1 = II, 2 = III, 3 = IV
  col: number; // relative column coordinate
  sex: PersonSex;
  status: PersonStatus;
  deceased?: boolean;
  note?: string;
  fatherId?: string;
  motherId?: string;
}

export interface PedigreeMarriage {
  a: string;
  b: string;
}

export interface PedigreeState {
  inheritance: InheritanceMode;
  generationsCount: 2 | 3 | 4;
  familySize: PedigreeFamilySize;
  title: string;
  showCarriers: boolean;
  showGenerations: boolean;
  showNumbers: boolean;
  showKey: boolean;
  people: PedigreePerson[];
  marriages: PedigreeMarriage[];
}

export const INHERITANCE_LABELS: Record<InheritanceMode, string> = {
  'autosomal-recessive': 'Autosomal-rezessiv',
  'autosomal-dominant': 'Autosomal-dominant',
  'x-recessive': 'X-chromosomal-rezessiv',
  'x-dominant': 'X-chromosomal-dominant',
  'y-linked': 'Y-chromosomal (holandrisch)',
};

const ROMAN = ['I', 'II', 'III', 'IV'];

export function computePersonLabels(people: PedigreePerson[]): Record<string, string> {
  const map: Record<string, string> = {};
  const byGen = new Map<number, PedigreePerson[]>();
  for (const p of people) {
    const arr = byGen.get(p.gen) || [];
    arr.push(p);
    byGen.set(p.gen, arr);
  }
  byGen.forEach((arr, gen) => {
    const sorted = [...arr].sort((a, b) => a.col - b.col);
    sorted.forEach((p, idx) => {
      map[p.id] = `${ROMAN[gen] || gen + 1}-${idx + 1}`;
    });
  });
  return map;
}

export function createClassicPedigree(key: string): PedigreeState {
  if (key === 'huntington') {
    const huntingtonPeople: PedigreePerson[] = [
      { id: 'p1', gen: 0, col: 2.2, sex: 'M', status: 'affected', deceased: true },
      { id: 'p2', gen: 0, col: 4.2, sex: 'F', status: 'unaffected' },
      { id: 'p3', gen: 1, col: 0.8, sex: 'F', status: 'unaffected', fatherId: 'p1', motherId: 'p2' },
      { id: 'p4', gen: 1, col: 2.0, sex: 'M', status: 'affected', fatherId: 'p1', motherId: 'p2' },
      { id: 'p5', gen: 1, col: 3.4, sex: 'F', status: 'unaffected' },
      { id: 'p6', gen: 1, col: 4.6, sex: 'F', status: 'affected', fatherId: 'p1', motherId: 'p2' },
      { id: 'p7', gen: 1, col: 5.8, sex: 'M', status: 'unaffected', fatherId: 'p1', motherId: 'p2' },
      { id: 'p8', gen: 2, col: 1.4, sex: 'F', status: 'affected', fatherId: 'p4', motherId: 'p5' },
      { id: 'p9', gen: 2, col: 2.8, sex: 'M', status: 'unaffected', fatherId: 'p4', motherId: 'p5' },
      { id: 'p10', gen: 2, col: 4.6, sex: 'M', status: 'affected', fatherId: 'p7', motherId: 'p6' },
    ];
    return {
      inheritance: 'autosomal-dominant',
      generationsCount: 3,
      familySize: 'medium',
      title: 'Chorea Huntington (Autosomal-dominant)',
      showCarriers: false,
      showGenerations: true,
      showNumbers: true,
      showKey: true,
      people: huntingtonPeople,
      marriages: [
        { a: 'p1', b: 'p2' },
        { a: 'p4', b: 'p5' },
      ],
    };
  }

  if (key === 'hemophilia') {
    return {
      inheritance: 'x-recessive',
      generationsCount: 4,
      familySize: 'large',
      title: 'Hämophilie (Königshaus – X-chromosomal-rezessiv)',
      showCarriers: true,
      showGenerations: true,
      showNumbers: true,
      showKey: true,
      people: [
        { id: 'h1', gen: 0, col: 2.5, sex: 'M', status: 'unaffected', deceased: true },
        { id: 'h2', gen: 0, col: 4.5, sex: 'F', status: 'carrier', note: 'Victoria', deceased: true },
        { id: 'h3', gen: 1, col: 1.0, sex: 'F', status: 'carrier', fatherId: 'h1', motherId: 'h2' },
        { id: 'h4', gen: 1, col: 2.2, sex: 'M', status: 'unaffected' },
        { id: 'h5', gen: 1, col: 3.5, sex: 'M', status: 'unaffected', fatherId: 'h1', motherId: 'h2' },
        { id: 'h6', gen: 1, col: 5.0, sex: 'M', status: 'affected', fatherId: 'h1', motherId: 'h2', deceased: true },
        { id: 'h7', gen: 1, col: 6.2, sex: 'F', status: 'carrier', fatherId: 'h1', motherId: 'h2' },
        { id: 'h8', gen: 2, col: 0.7, sex: 'M', status: 'affected', fatherId: 'h4', motherId: 'h3' },
        { id: 'h9', gen: 2, col: 1.9, sex: 'F', status: 'carrier', fatherId: 'h4', motherId: 'h3' },
        { id: 'h10', gen: 2, col: 3.1, sex: 'M', status: 'unaffected' },
        { id: 'h11', gen: 2, col: 5.2, sex: 'F', status: 'unaffected', fatherId: 'h4', motherId: 'h3' },
        { id: 'h12', gen: 3, col: 1.7, sex: 'M', status: 'affected', fatherId: 'h10', motherId: 'h9' },
        { id: 'h13', gen: 3, col: 2.9, sex: 'F', status: 'unaffected', fatherId: 'h10', motherId: 'h9' },
      ],
      marriages: [
        { a: 'h1', b: 'h2' },
        { a: 'h3', b: 'h4' },
        { a: 'h9', b: 'h10' },
      ],
    };
  }

  if (key === 'colorblind') {
    return {
      inheritance: 'x-recessive',
      generationsCount: 3,
      familySize: 'medium',
      title: 'Rot-Grün-Sehschwäche (X-chromosomal-rezessiv)',
      showCarriers: true,
      showGenerations: true,
      showNumbers: true,
      showKey: true,
      people: [
        { id: 'c1', gen: 0, col: 2.2, sex: 'M', status: 'affected' },
        { id: 'c2', gen: 0, col: 4.0, sex: 'F', status: 'unaffected' },
        { id: 'c3', gen: 1, col: 1.5, sex: 'F', status: 'carrier', fatherId: 'c1', motherId: 'c2' },
        { id: 'c4', gen: 1, col: 2.8, sex: 'M', status: 'unaffected' },
        { id: 'c5', gen: 1, col: 4.5, sex: 'M', status: 'unaffected', fatherId: 'c1', motherId: 'c2' },
        { id: 'c6', gen: 2, col: 1.1, sex: 'M', status: 'affected', fatherId: 'c4', motherId: 'c3' },
        { id: 'c7', gen: 2, col: 2.2, sex: 'M', status: 'unaffected', fatherId: 'c4', motherId: 'c3' },
        { id: 'c8', gen: 2, col: 3.3, sex: 'F', status: 'carrier', fatherId: 'c4', motherId: 'c3' },
      ],
      marriages: [
        { a: 'c1', b: 'c2' },
        { a: 'c3', b: 'c4' },
      ],
    };
  }

  if (key === 'rickets') {
    return {
      inheritance: 'x-dominant',
      generationsCount: 3,
      familySize: 'medium',
      title: 'Vitamin-D-resistente Rachitis (X-dominant)',
      showCarriers: false,
      showGenerations: true,
      showNumbers: true,
      showKey: true,
      people: [
        { id: 'r1', gen: 0, col: 2.2, sex: 'M', status: 'affected' },
        { id: 'r2', gen: 0, col: 4.0, sex: 'F', status: 'unaffected' },
        { id: 'r3', gen: 1, col: 1.2, sex: 'F', status: 'affected', fatherId: 'r1', motherId: 'r2' },
        { id: 'r4', gen: 1, col: 2.5, sex: 'M', status: 'unaffected' },
        { id: 'r5', gen: 1, col: 4.2, sex: 'M', status: 'unaffected', fatherId: 'r1', motherId: 'r2' },
        { id: 'r6', gen: 1, col: 5.4, sex: 'F', status: 'affected', fatherId: 'r1', motherId: 'r2' },
        { id: 'r7', gen: 2, col: 1.2, sex: 'M', status: 'affected', fatherId: 'r4', motherId: 'r3' },
        { id: 'r8', gen: 2, col: 2.5, sex: 'F', status: 'unaffected', fatherId: 'r4', motherId: 'r3' },
      ],
      marriages: [
        { a: 'r1', b: 'r2' },
        { a: 'r3', b: 'r4' },
      ],
    };
  }

  if (key === 'y-linked') {
    return {
      inheritance: 'y-linked',
      generationsCount: 3,
      familySize: 'medium',
      title: 'Y-chromosomaler Erbgang',
      showCarriers: false,
      showGenerations: true,
      showNumbers: true,
      showKey: true,
      people: [
        { id: 'y1', gen: 0, col: 2.4, sex: 'M', status: 'affected' },
        { id: 'y2', gen: 0, col: 4.0, sex: 'F', status: 'unaffected' },
        { id: 'y3', gen: 1, col: 1.5, sex: 'M', status: 'affected', fatherId: 'y1', motherId: 'y2' },
        { id: 'y4', gen: 1, col: 2.7, sex: 'F', status: 'unaffected' },
        { id: 'y5', gen: 1, col: 4.4, sex: 'F', status: 'unaffected', fatherId: 'y1', motherId: 'y2' },
        { id: 'y6', gen: 2, col: 1.5, sex: 'M', status: 'affected', fatherId: 'y3', motherId: 'y4' },
        { id: 'y7', gen: 2, col: 2.7, sex: 'F', status: 'unaffected', fatherId: 'y3', motherId: 'y4' },
      ],
      marriages: [
        { a: 'y1', b: 'y2' },
        { a: 'y3', b: 'y4' },
      ],
    };
  }

  // Standard: Autosomal-rezessiv (Mukoviszidose / Albinismus)
  return {
    inheritance: 'autosomal-recessive',
    generationsCount: 3,
    familySize: 'medium',
    title: key === 'albinism' ? 'Albinismus (Autosomal-rezessiv)' : key === 'cf' ? 'Mukoviszidose (Autosomal-rezessiv)' : '',
    showCarriers: false,
    showGenerations: true,
    showNumbers: true,
    showKey: true,
    people: [
      { id: 'p1', gen: 0, col: 1.6, sex: 'M', status: 'carrier' },
      { id: 'p2', gen: 0, col: 2.8, sex: 'F', status: 'carrier' },
      { id: 'p3', gen: 0, col: 4.5, sex: 'M', status: 'unaffected' },
      { id: 'p4', gen: 0, col: 5.7, sex: 'F', status: 'carrier' },
      { id: 'p5', gen: 1, col: 1.0, sex: 'F', status: 'unaffected', fatherId: 'p1', motherId: 'p2' },
      { id: 'p6', gen: 1, col: 2.2, sex: 'M', status: 'affected', fatherId: 'p1', motherId: 'p2' },
      { id: 'p7', gen: 1, col: 3.4, sex: 'F', status: 'carrier', fatherId: 'p1', motherId: 'p2' },
      { id: 'p8', gen: 1, col: 4.8, sex: 'M', status: 'carrier', fatherId: 'p3', motherId: 'p4' },
      { id: 'p9', gen: 1, col: 6.0, sex: 'F', status: 'unaffected', fatherId: 'p3', motherId: 'p4' },
      { id: 'p10', gen: 2, col: 3.2, sex: 'M', status: 'affected', fatherId: 'p8', motherId: 'p7' },
      { id: 'p11', gen: 2, col: 4.4, sex: 'F', status: 'unaffected', fatherId: 'p8', motherId: 'p7' },
      { id: 'p12', gen: 2, col: 5.6, sex: 'M', status: 'carrier', fatherId: 'p8', motherId: 'p7' },
    ],
    marriages: [
      { a: 'p1', b: 'p2' },
      { a: 'p3', b: 'p4' },
      { a: 'p7', b: 'p8' },
    ],
  };
}

export function generateProceduralPedigree(
  inheritance: InheritanceMode,
  generationsCount: 2 | 3 | 4,
  familySize: PedigreeFamilySize,
  base?: Partial<PedigreeState>
): PedigreeState {
  const childMin = familySize === 'small' ? 2 : familySize === 'medium' ? 3 : 4;
  const uid = () => `p-${Math.random().toString(36).slice(2, 7)}`;
  const people: PedigreePerson[] = [];
  const marriages: PedigreeMarriage[] = [];

  const rollStatus = (fStatus: PersonStatus, mStatus: PersonStatus, sex: PersonSex): PersonStatus => {
    const r = Math.random();
    if (inheritance === 'y-linked') {
      return sex === 'M' && fStatus === 'affected' ? 'affected' : 'unaffected';
    }
    if (inheritance === 'x-dominant') {
      if (fStatus === 'affected') return sex === 'F' ? 'affected' : 'unaffected';
      if (mStatus === 'affected') return r < 0.5 ? 'affected' : 'unaffected';
      return 'unaffected';
    }
    if (inheritance === 'x-recessive') {
      if (mStatus === 'carrier' && fStatus === 'unaffected') {
        if (sex === 'M') return r < 0.55 ? 'affected' : 'unaffected';
        return r < 0.5 ? 'carrier' : 'unaffected';
      }
      if (fStatus === 'affected' && sex === 'F') return mStatus === 'carrier' && r < 0.5 ? 'affected' : 'carrier';
      return 'unaffected';
    }
    if (inheritance === 'autosomal-dominant') {
      if (fStatus === 'affected' || mStatus === 'affected') return r < 0.55 ? 'affected' : 'unaffected';
      return 'unaffected';
    }
    // autosomal-recessive
    if ((fStatus === 'carrier' || fStatus === 'affected') && (mStatus === 'carrier' || mStatus === 'affected')) {
      if (r < 0.35) return 'affected';
      if (r < 0.75) return 'carrier';
      return 'unaffected';
    }
    if (fStatus === 'affected' || mStatus === 'affected' || fStatus === 'carrier' || mStatus === 'carrier') {
      return r < 0.5 ? 'carrier' : 'unaffected';
    }
    return 'unaffected';
  };

  // Generation I: 1 oder 2 Paare
  const pairsGen0 = familySize === 'small' ? 1 : 2;
  const g0Parents: [PedigreePerson, PedigreePerson][] = [];
  for (let i = 0; i < pairsGen0; i++) {
    const baseCol = pairsGen0 === 1 ? 2.5 : 1.4 + i * 3.2;
    const f: PedigreePerson = {
      id: uid(),
      gen: 0,
      col: baseCol,
      sex: 'M',
      status:
        inheritance === 'autosomal-dominant' || inheritance === 'y-linked' || (inheritance === 'x-dominant' && i === 0)
          ? i === 0
            ? 'affected'
            : 'unaffected'
          : inheritance === 'autosomal-recessive'
          ? 'carrier'
          : 'unaffected',
    };
    const m: PedigreePerson = {
      id: uid(),
      gen: 0,
      col: baseCol + 1.2,
      sex: 'F',
      status:
        inheritance === 'x-recessive' || inheritance === 'autosomal-recessive'
          ? 'carrier'
          : 'unaffected',
    };
    people.push(f, m);
    marriages.push({ a: f.id, b: m.id });
    g0Parents.push([f, m]);
  }

  let currentCouples: [PedigreePerson, PedigreePerson][] = g0Parents;

  for (let gen = 1; gen < generationsCount; gen++) {
    const nextCouples: [PedigreePerson, PedigreePerson][] = [];
    const totalKids: PedigreePerson[] = [];
    currentCouples.forEach(([f, m], cIdx) => {
      const kCount = cIdx === 0 ? childMin : Math.max(2, childMin - 1);
      const center = (f.col + m.col) / 2;
      const spread = (kCount - 1) * 1.05;
      for (let k = 0; k < kCount; k++) {
        const sex: PersonSex = (k + cIdx + gen) % 2 === 0 ? 'M' : 'F';
        const col = center - spread / 2 + k * 1.05;
        let st = rollStatus(f.status, m.status, sex);
        if (gen === 1 && cIdx === 0 && k === 0 && inheritance === 'autosomal-recessive') {
          st = 'affected';
        }
        const kid: PedigreePerson = {
          id: uid(),
          gen,
          col,
          sex,
          status: st,
          fatherId: f.id,
          motherId: m.id,
        };
        totalKids.push(kid);
        people.push(kid);
      }
    });

    if (gen < generationsCount - 1 && totalKids.length > 0) {
      const anchor = totalKids[Math.min(totalKids.length - 1, Math.floor(totalKids.length / 2))];
      const partnerSex: PersonSex = anchor.sex === 'M' ? 'F' : 'M';
      const partner: PedigreePerson = {
        id: uid(),
        gen,
        col: anchor.col + 1.15,
        sex: partnerSex,
        status: inheritance === 'autosomal-recessive' ? 'carrier' : 'unaffected',
      };
      people.push(partner);
      // Shift later siblings to prevent overlap
      people.forEach((p) => {
        if (p.gen === gen && p.id !== anchor.id && p.id !== partner.id && p.col > anchor.col + 0.1) {
          p.col += 1.2;
        }
      });
      const father = anchor.sex === 'M' ? anchor : partner;
      const mother = anchor.sex === 'F' ? anchor : partner;
      marriages.push({ a: father.id, b: mother.id });
      nextCouples.push([father, mother]);
    }
    currentCouples = nextCouples;
  }

  return {
    inheritance,
    generationsCount,
    familySize,
    title: base?.title ?? '',
    showCarriers: base?.showCarriers ?? inheritance.includes('recessive'),
    showGenerations: base?.showGenerations ?? true,
    showNumbers: base?.showNumbers ?? true,
    showKey: base?.showKey ?? true,
    people,
    marriages,
  };
}

export function getPedigreeState(params: Record<string, any>): PedigreeState {
  if (params?.pedigree && Array.isArray(params.pedigree.people)) {
    return params.pedigree as PedigreeState;
  }
  return createClassicPedigree('cf');
}

export function renderPedigreeSvg(
  state: PedigreeState,
  palette: FigureColorPalette,
  labelSize: LabelSize,
  blankMode: boolean,
  selectedPersonId?: string | null,
  onSelectPerson?: (id: string) => void
) {
  const people = state.people;
  const cols = people.map((p) => p.col);
  const minCol = Math.min(...cols, 0);
  const maxCol = Math.max(...cols, 6);
  const colSpan = Math.max(4, maxCol - minCol);

  const leftPad = state.showGenerations ? 85 : 55;
  const rightPad = 55;
  const topPad = state.title ? 66 : 46;
  const bottomPad = state.showKey ? 68 : 34;
  const usableW = 640 - leftPad - rightPad;
  const usableH = 420 - topPad - bottomPad;
  const genCount = Math.max(2, Math.max(...people.map((p) => p.gen + 1), state.generationsCount));
  const rowStep = genCount > 1 ? usableH / (genCount - 1) : 0;

  const posMap = new Map<string, { x: number; y: number; p: PedigreePerson }>();
  people.forEach((p) => {
    const x = leftPad + ((p.col - minCol) / colSpan) * usableW;
    const y = topPad + p.gen * rowStep;
    posMap.set(p.id, { x, y, p });
  });

  const labels = computePersonLabels(people);
  const r = genCount >= 4 ? 14 : 17;
  const lblFont = labelSize === 'large' ? 12 : labelSize === 'small' ? 9.5 : 10.5;
  const fillAffected = palette.primary;

  // Paare und deren Kinder zeichnen
  const connectors: React.ReactNode[] = [];
  state.marriages.forEach((m, mIdx) => {
    const posA = posMap.get(m.a);
    const posB = posMap.get(m.b);
    if (!posA || !posB) return;
    const left = posA.x <= posB.x ? posA : posB;
    const right = posA.x <= posB.x ? posB : posA;
    connectors.push(
      <line
        key={`mar-${mIdx}`}
        x1={left.x + r}
        y1={left.y}
        x2={right.x - r}
        y2={right.y}
        stroke={palette.ink}
        strokeWidth={2}
      />
    );

    const children = people.filter(
      (p) =>
        (p.fatherId === m.a && p.motherId === m.b) ||
        (p.fatherId === m.b && p.motherId === m.a)
    );
    if (children.length > 0) {
      const midX = (left.x + right.x) / 2;
      const childPositions = children
        .map((c) => posMap.get(c.id))
        .filter(Boolean) as { x: number; y: number; p: PedigreePerson }[];
      if (childPositions.length > 0) {
        const childY = childPositions[0].y;
        const barY = (left.y + childY) / 2;
        const xs = childPositions.map((c) => c.x);
        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);

        connectors.push(
          <line key={`drop-${mIdx}`} x1={midX} y1={left.y} x2={midX} y2={barY} stroke={palette.ink} strokeWidth={2} />
        );
        if (childPositions.length > 1) {
          connectors.push(
            <line key={`sib-${mIdx}`} x1={minX} y1={barY} x2={maxX} y2={barY} stroke={palette.ink} strokeWidth={2} />
          );
          if (midX < minX || midX > maxX) {
            connectors.push(
              <line
                key={`sib-bridge-${mIdx}`}
                x1={midX}
                y1={barY}
                x2={midX < minX ? minX : maxX}
                y2={barY}
                stroke={palette.ink}
                strokeWidth={2}
              />
            );
          }
        } else if (Math.abs(midX - minX) > 1) {
          connectors.push(
            <line key={`sib-1-${mIdx}`} x1={midX} y1={barY} x2={minX} y2={barY} stroke={palette.ink} strokeWidth={2} />
          );
        }

        childPositions.forEach((cp, ci) => {
          connectors.push(
            <line key={`ch-${mIdx}-${ci}`} x1={cp.x} y1={barY} x2={cp.x} y2={cp.y - r} stroke={palette.ink} strokeWidth={2} />
          );
        });
      }
    }
  });

  return (
    <g>
      {state.title && (
        <text x={320} y={26} textAnchor="middle" fontSize={14} fontWeight={700} fill={palette.ink}>
          {state.title}
        </text>
      )}

      {/* Generations-Nummern links (I, II, III, IV) */}
      {state.showGenerations &&
        Array.from({ length: genCount }).map((_, gIdx) => (
          <text
            key={`gen-${gIdx}`}
            x={26}
            y={topPad + gIdx * rowStep + 5}
            fontSize={13}
            fontWeight={800}
            fill={palette.muted}
          >
            {ROMAN[gIdx] || gIdx + 1}
          </text>
        ))}

      {connectors}

      {/* Personen */}
      {people.map((p) => {
        const pos = posMap.get(p.id);
        if (!pos) return null;
        const isSelected = selectedPersonId === p.id;
        const isAffected = p.status === 'affected';
        const isCarrier = p.status === 'carrier' && state.showCarriers;
        const fill = isAffected ? fillAffected : '#FFFFFF';
        const clickable = Boolean(onSelectPerson);

        return (
          <g
            key={p.id}
            onClick={onSelectPerson ? () => onSelectPerson(p.id) : undefined}
            style={{ cursor: clickable ? 'pointer' : 'default' }}
          >
            {isSelected && (
              <circle
                data-export-ignore="true"
                cx={pos.x}
                cy={pos.y}
                r={r + 6}
                fill="none"
                stroke="#F39200"
                strokeWidth={2.5}
                strokeDasharray="4 3"
              />
            )}

            {p.sex === 'F' ? (
              <circle cx={pos.x} cy={pos.y} r={r} fill={fill} stroke={palette.ink} strokeWidth={2.2} />
            ) : p.sex === 'M' ? (
              <rect
                x={pos.x - r}
                y={pos.y - r}
                width={r * 2}
                height={r * 2}
                fill={fill}
                stroke={palette.ink}
                strokeWidth={2.2}
              />
            ) : (
              <polygon
                points={`${pos.x},${pos.y - r} ${pos.x + r},${pos.y} ${pos.x},${pos.y + r} ${pos.x - r},${pos.y}`}
                fill={fill}
                stroke={palette.ink}
                strokeWidth={2.2}
              />
            )}

            {isCarrier && (
              <circle cx={pos.x} cy={pos.y} r={r * 0.34} fill={fillAffected} />
            )}

            {p.deceased && (
              <line
                x1={pos.x - r - 4}
                y1={pos.y + r + 4}
                x2={pos.x + r + 4}
                y2={pos.y - r - 4}
                stroke={palette.ink}
                strokeWidth={2.2}
              />
            )}

            {state.showNumbers && (
              <text
                x={pos.x}
                y={pos.y + r + 15}
                textAnchor="middle"
                fontSize={lblFont}
                fontWeight={700}
                fill={palette.ink}
              >
                {blankMode ? '___' : labels[p.id]}
              </text>
            )}

            {p.note && !blankMode && (
              <text
                x={pos.x}
                y={pos.y + r + (state.showNumbers ? 27 : 15)}
                textAnchor="middle"
                fontSize={9.5}
                fontWeight={600}
                fill={palette.primary}
              >
                {p.note}
              </text>
            )}
          </g>
        );
      })}

      {/* Legende */}
      {state.showKey && (
        <g transform="translate(88, 392)">
          <rect x={0} y={-8} width={12} height={12} fill="#FFFFFF" stroke={palette.ink} strokeWidth={1.6} />
          <text x={18} y={2} fontSize={10.5} fill={palette.muted} fontWeight={600}>
            männlich
          </text>

          <circle cx={82} cy={-2} r={6} fill="#FFFFFF" stroke={palette.ink} strokeWidth={1.6} />
          <text x={94} y={2} fontSize={10.5} fill={palette.muted} fontWeight={600}>
            weiblich
          </text>

          <rect x={152} y={-8} width={12} height={12} fill={fillAffected} stroke={palette.ink} strokeWidth={1.6} />
          <text x={170} y={2} fontSize={10.5} fill={palette.muted} fontWeight={600}>
            {blankMode ? '_______' : 'betroffen'}
          </text>

          {state.showCarriers && (
            <>
              <circle cx={238} cy={-2} r={6} fill="#FFFFFF" stroke={palette.ink} strokeWidth={1.6} />
              <circle cx={238} cy={-2} r={2.3} fill={fillAffected} />
              <text x={250} y={2} fontSize={10.5} fill={palette.muted} fontWeight={600}>
                {blankMode ? '_______' : 'Konduktor (Überträger)'}
              </text>
            </>
          )}
        </g>
      )}
    </g>
  );
}

interface PedigreeEditorProps {
  params: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  colorMode: FigureColorMode;
  blankMode: boolean;
  labelSize: LabelSize;
  svgRef: React.RefObject<SVGSVGElement | null>;
}

export const PedigreeEditor: React.FC<PedigreeEditorProps> = ({
  params,
  onChange,
  colorMode,
  blankMode,
  labelSize,
  svgRef,
}) => {
  const state = useMemo(() => getPedigreeState(params), [params]);
  const [selectedId, setSelectedId] = useState<string | null>(state.people[0]?.id || null);

  const palette: FigureColorPalette =
    colorMode === 'bw'
      ? {
          ink: '#000000',
          muted: '#333333',
          primary: '#111111',
          teal: '#333333',
          amber: '#555555',
          danger: '#000000',
          bg: '#FFFFFF',
          grid: '#CBD5E1',
          fillSoft: '#E2E8F0',
          fillAccent: '#F1F5F9',
        }
      : {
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
        };

  const commitState = (next: PedigreeState) => {
    onChange({ ...params, pedigree: next });
  };

  const labels = useMemo(() => computePersonLabels(state.people), [state.people]);
  const selectedPerson = state.people.find((p) => p.id === selectedId) || null;

  const updatePerson = (id: string, patch: Partial<PedigreePerson>) => {
    commitState({
      ...state,
      people: state.people.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const handleAddPartner = (target: PedigreePerson) => {
    const newId = `p-${Date.now().toString(36).slice(-4)}`;
    const partnerSex: PersonSex = target.sex === 'M' ? 'F' : 'M';
    const partner: PedigreePerson = {
      id: newId,
      gen: target.gen,
      col: target.col + 1.0,
      sex: partnerSex,
      status: 'unaffected',
    };
    const shifted = state.people.map((p) =>
      p.gen === target.gen && p.id !== target.id && p.col > target.col
        ? { ...p, col: p.col + 1.1 }
        : p
    );
    commitState({
      ...state,
      people: [...shifted, partner],
      marriages: [...state.marriages, { a: target.id, b: newId }],
    });
    setSelectedId(newId);
  };

  const handleAddChild = (target: PedigreePerson, sex: PersonSex) => {
    // Paar finden, in dem target ist
    let marriage = state.marriages.find((m) => m.a === target.id || m.b === target.id);
    let peopleCopy = [...state.people];
    let marriagesCopy = [...state.marriages];

    if (!marriage) {
      const partnerId = `p-${Date.now().toString(36).slice(-4)}b`;
      const partner: PedigreePerson = {
        id: partnerId,
        gen: target.gen,
        col: target.col + 1.0,
        sex: target.sex === 'M' ? 'F' : 'M',
        status: 'unaffected',
      };
      peopleCopy.push(partner);
      marriage = { a: target.id, b: partnerId };
      marriagesCopy.push(marriage);
    }

    const pA = peopleCopy.find((p) => p.id === marriage!.a)!;
    const pB = peopleCopy.find((p) => p.id === marriage!.b)!;
    const fatherId = pA.sex === 'M' ? pA.id : pB.id;
    const motherId = fatherId === pA.id ? pB.id : pA.id;

    const existingKids = peopleCopy.filter(
      (p) =>
        (p.fatherId === fatherId && p.motherId === motherId) ||
        (p.fatherId === motherId && p.motherId === fatherId)
    );
    const nextGen = Math.min(3, target.gen + 1);
    const baseCol =
      existingKids.length > 0
        ? Math.max(...existingKids.map((k) => k.col)) + 1.0
        : (pA.col + pB.col) / 2;

    const childId = `p-${Date.now().toString(36).slice(-5)}`;
    const child: PedigreePerson = {
      id: childId,
      gen: nextGen,
      col: baseCol,
      sex,
      status: 'unaffected',
      fatherId,
      motherId,
    };

    commitState({
      ...state,
      generationsCount: Math.max(state.generationsCount, (nextGen + 1) as 2 | 3 | 4) as 2 | 3 | 4,
      people: [...peopleCopy, child],
      marriages: marriagesCopy,
    });
    setSelectedId(childId);
  };

  const handleDeletePerson = (targetId: string) => {
    if (state.people.length <= 2) return;
    commitState({
      ...state,
      people: state.people.filter((p) => p.id !== targetId),
      marriages: state.marriages.filter((m) => m.a !== targetId && m.b !== targetId),
    });
    setSelectedId(null);
  };

  return (
    <div className="space-y-4">
      {/* Aktive SVG-Zeichenfläche (Klick auf Person wählt aus!) */}
      <div className="rounded-2xl border border-hbs-blue/15 bg-white p-2 sm:p-4 shadow-inner">
        <svg
          ref={svgRef}
          viewBox="0 0 640 420"
          className="w-full h-auto max-h-[520px] select-none"
          role="img"
          aria-label="Interaktiver Familienstammbaum"
        >
          <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
          {renderPedigreeSvg(state, palette, labelSize, blankMode, selectedId, setSelectedId)}
        </svg>
        <p className="text-[11px] text-hbs-slate-muted text-center mt-1">
          Tipp: Klicke direkt auf eine Person im Stammbaum, um Geschlecht, Merkmal, Konduktor-Status oder Kinder zu bearbeiten.
        </p>
      </div>

      {/* Ausgewählte Person direkt bearbeiten */}
      <div className="hbs-subcard p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-hbs-blue" />
            <span className="text-xs font-bold text-hbs-slate-dark">Person ändern:</span>
            <select
              aria-label="Person im Stammbaum auswählen"
              value={selectedId || ''}
              onChange={(e) => setSelectedId(e.target.value || null)}
              className="min-h-[36px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs font-semibold"
            >
              <option value="">Person wählen…</option>
              {state.people.map((p) => (
                <option key={p.id} value={p.id}>
                  {labels[p.id]} ({p.sex === 'M' ? '□ m' : p.sex === 'F' ? '○ w' : '◇ ?'})
                </option>
              ))}
            </select>
          </div>

          {selectedPerson && (
            <div className="flex flex-wrap items-center gap-1.5">
              <KitButton size="sm" variant="secondary" onClick={() => handleAddChild(selectedPerson, 'M')}>
                <Plus className="w-3.5 h-3.5" /> Sohn
              </KitButton>
              <KitButton size="sm" variant="secondary" onClick={() => handleAddChild(selectedPerson, 'F')}>
                <Plus className="w-3.5 h-3.5" /> Tochter
              </KitButton>
              <KitButton size="sm" variant="ghost" onClick={() => handleAddPartner(selectedPerson)}>
                <UserPlus className="w-3.5 h-3.5" /> Partner
              </KitButton>
              <KitButton
                size="sm"
                variant="ghost"
                aria-label="Person entfernen"
                onClick={() => handleDeletePerson(selectedPerson.id)}
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
              </KitButton>
            </div>
          )}
        </div>

        {selectedPerson && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-2 border-t border-hbs-blue/10">
            <div>
              <span className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Symbol / Geschlecht</span>
              <div className="flex gap-1">
                {(['M', 'F', 'U'] as PersonSex[]).map((sex) => (
                  <button
                    key={sex}
                    type="button"
                    onClick={() => updatePerson(selectedPerson.id, { sex })}
                    className={`flex-1 min-h-[34px] rounded-xl text-xs font-bold border cursor-pointer ${
                      selectedPerson.sex === sex
                        ? 'bg-hbs-blue text-white border-hbs-blue'
                        : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                    }`}
                  >
                    {sex === 'M' ? '□ m' : sex === 'F' ? '○ w' : '◇ ?'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Merkmal / Status</span>
              <div className="flex gap-1">
                {(
                  [
                    { id: 'unaffected', lbl: 'Gesund' },
                    { id: 'affected', lbl: 'Betroffen' },
                    { id: 'carrier', lbl: 'Konduktor' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() =>
                      updatePerson(selectedPerson.id, {
                        status: st.id,
                      })
                    }
                    className={`flex-1 min-h-[34px] px-1.5 rounded-xl text-[11px] font-bold border cursor-pointer ${
                      selectedPerson.status === st.id
                        ? 'bg-hbs-teal text-white border-hbs-teal'
                        : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                    }`}
                  >
                    {st.lbl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">Notiz / Genotyp</span>
              <input
                type="text"
                value={selectedPerson.note || ''}
                onChange={(e) => updatePerson(selectedPerson.id, { note: e.target.value })}
                placeholder="z. B. Aa, XᵃY"
                className="w-full min-h-[34px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs"
              />
            </div>

            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 text-xs font-semibold text-hbs-slate-dark cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(selectedPerson.deceased)}
                  onChange={(e) => updatePerson(selectedPerson.id, { deceased: e.target.checked })}
                  className="w-4 h-4 accent-[#0B7BA7]"
                />
                <span>Verstorben (†)</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Stammbaum-Steuerung (wie im Original: Klassiker, Erbgang, Generationen, Größe, Neuer Stammbaum, Anzeigen) */}
      <div className="hbs-subcard p-3.5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">
              Klassische Beispiele
            </label>
            <select
              aria-label="Klassische Stammbaum-Beispiele"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  commitState(createClassicPedigree(e.target.value));
                  setSelectedId(null);
                }
              }}
              className="w-full min-h-[38px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs font-semibold"
            >
              <option value="" disabled>
                Beispiel wählen…
              </option>
              <option value="hemophilia">Hämophilie (Königshaus)</option>
              <option value="huntington">Chorea Huntington</option>
              <option value="cf">Mukoviszidose</option>
              <option value="albinism">Albinismus</option>
              <option value="colorblind">Rot-Grün-Sehschwäche</option>
              <option value="rickets">Vitamin-D-Rachitis</option>
              <option value="y-linked">Y-chromosomal</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">
              Erbgang
            </label>
            <select
              aria-label="Erbgang"
              value={state.inheritance}
              onChange={(e) => {
                const inh = e.target.value as InheritanceMode;
                commitState(
                  generateProceduralPedigree(inh, state.generationsCount, state.familySize, {
                    ...state,
                    showCarriers: inh.includes('recessive'),
                  })
                );
              }}
              className="w-full min-h-[38px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs font-semibold"
            >
              {Object.entries(INHERITANCE_LABELS).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-[11px] font-semibold text-hbs-slate-muted mb-1">
              Generationen &amp; Größe
            </span>
            <div className="flex gap-1">
              {([2, 3, 4] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() =>
                    commitState(
                      generateProceduralPedigree(state.inheritance, g, state.familySize, state)
                    )
                  }
                  className={`flex-1 min-h-[38px] rounded-xl text-xs font-bold border cursor-pointer ${
                    state.generationsCount === g
                      ? 'bg-hbs-blue text-white border-hbs-blue'
                      : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                  }`}
                >
                  {g}
                </button>
              ))}
              {(
                [
                  { id: 'small', lbl: 'K' },
                  { id: 'medium', lbl: 'M' },
                  { id: 'large', lbl: 'G' },
                ] as const
              ).map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  title={sz.id === 'small' ? 'Klein' : sz.id === 'medium' ? 'Mittel' : 'Groß'}
                  onClick={() =>
                    commitState(
                      generateProceduralPedigree(state.inheritance, state.generationsCount, sz.id, state)
                    )
                  }
                  className={`flex-1 min-h-[38px] rounded-xl text-xs font-bold border cursor-pointer ${
                    state.familySize === sz.id
                      ? 'bg-hbs-teal text-white border-hbs-teal'
                      : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
                  }`}
                >
                  {sz.lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-end">
            <KitButton
              variant="action"
              size="sm"
              className="w-full"
              onClick={() => {
                commitState(
                  generateProceduralPedigree(
                    state.inheritance,
                    state.generationsCount,
                    state.familySize,
                    state
                  )
                );
                setSelectedId(null);
              }}
            >
              <Dices className="w-4 h-4" />
              <span>Neuer Stammbaum</span>
            </KitButton>
          </div>
        </div>

        {/* Anzeige & Titel */}
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-hbs-blue/10">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-hbs-slate-dark cursor-pointer">
            <input
              type="checkbox"
              checked={state.showCarriers}
              onChange={(e) => commitState({ ...state, showCarriers: e.target.checked })}
              className="w-4 h-4 accent-[#0B7BA7]"
            />
            <span>Konduktoren anzeigen</span>
          </label>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-hbs-slate-dark cursor-pointer">
            <input
              type="checkbox"
              checked={state.showGenerations}
              onChange={(e) => commitState({ ...state, showGenerations: e.target.checked })}
              className="w-4 h-4 accent-[#0B7BA7]"
            />
            <span>Generationen (I–IV)</span>
          </label>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-hbs-slate-dark cursor-pointer">
            <input
              type="checkbox"
              checked={state.showNumbers}
              onChange={(e) => commitState({ ...state, showNumbers: e.target.checked })}
              className="w-4 h-4 accent-[#0B7BA7]"
            />
            <span>Nummern</span>
          </label>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-hbs-slate-dark cursor-pointer">
            <input
              type="checkbox"
              checked={state.showKey}
              onChange={(e) => commitState({ ...state, showKey: e.target.checked })}
              className="w-4 h-4 accent-[#0B7BA7]"
            />
            <span>Legende</span>
          </label>
          <input
            type="text"
            value={state.title}
            onChange={(e) => commitState({ ...state, title: e.target.value })}
            placeholder="Optionaler Diagrammtitel…"
            className="flex-1 min-w-[180px] min-h-[36px] px-3 rounded-xl bg-white border border-hbs-blue/20 text-xs"
          />
        </div>
      </div>
    </div>
  );
};
