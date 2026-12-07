import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CloudUpload,
  Copy,
  Download,
  Eye,
  EyeOff,
  FilePlus2,
  FunctionSquare,
  Image as ImageIcon,
  Play,
  Pause,
  RotateCcw,
} from 'lucide-react';
import { WorksheetItem } from '../../types/figure';
import {
  copySvgAsPngToClipboard,
  downloadPng,
  downloadSvg,
  serializeSvgElement,
} from '../../utils/exportFigure';
import { formatGermanNumber } from '../../utils/mathParser';
import { KitButton, SegmentedControl, StatusPill } from '../ui/Primitives';

export type SolidKind =
  | 'rectangular-prism'
  | 'cube'
  | 'triangular-prism'
  | 'square-pyramid'
  | 'cylinder'
  | 'cone'
  | 'sphere'
  | 'hexagonal-prism'
  | 'tetrahedron'
  | 'frustum';

export type SolidViewMode = 'solid' | 'cubes' | 'net' | 'slice';
export type SolidUnit = 'Einheiten' | 'mm' | 'cm' | 'm';

export interface SolidMetrics {
  surfaceArea: number;
  volume: number;
  formulaSA: string;
  formulaV: string;
  faces: { id: string; label: string; area: number }[];
}

export function computeSolidMetrics(
  kind: SolidKind,
  l: number,
  w: number,
  h: number,
  rTop = 1.5
): SolidMetrics {
  const pi = Math.PI;
  switch (kind) {
    case 'cube': {
      const a = l;
      return {
        surfaceArea: 6 * a * a,
        volume: a * a * a,
        formulaSA: 'O = 6 · a²',
        formulaV: 'V = a³',
        faces: [
          { id: 'T', label: 'Deckfläche', area: a * a },
          { id: 'F', label: 'Vorderfläche', area: a * a },
          { id: 'R', label: 'Rechte Seite', area: a * a },
        ],
      };
    }
    case 'rectangular-prism':
      return {
        surfaceArea: 2 * (l * w + l * h + w * h),
        volume: l * w * h,
        formulaSA: 'O = 2 · (l·b + l·h + b·h)',
        formulaV: 'V = l · b · h',
        faces: [
          { id: 'T', label: 'Deckfläche (l·b)', area: l * w },
          { id: 'F', label: 'Vorderfläche (l·h)', area: l * h },
          { id: 'R', label: 'Rechte Seite (b·h)', area: w * h },
        ],
      };
    case 'triangular-prism': {
      const baseArea = 0.5 * l * w;
      const hyp = Math.hypot(l / 2, w);
      const lateral = (l + 2 * hyp) * h;
      return {
        surfaceArea: 2 * baseArea + lateral,
        volume: baseArea * h,
        formulaSA: 'O = 2·G + u·h',
        formulaV: 'V = ½ · g · h_G · h_K',
        faces: [
          { id: 'T', label: 'Grund-/Deckfläche', area: baseArea },
          { id: 'F', label: 'Vorderseite', area: l * h },
          { id: 'R', label: 'Mantelfläche', area: hyp * h },
        ],
      };
    }
    case 'square-pyramid': {
      const hs = Math.hypot(l / 2, h);
      const base = l * l;
      return {
        surfaceArea: base + 2 * l * hs,
        volume: (base * h) / 3,
        formulaSA: 'O = a² + 2 · a · h_s',
        formulaV: 'V = ⅓ · a² · h',
        faces: [
          { id: 'T', label: 'Grundfläche (a²)', area: base },
          { id: 'F', label: 'Seitendreieck', area: 0.5 * l * hs },
        ],
      };
    }
    case 'cylinder': {
      const r = l / 2;
      return {
        surfaceArea: 2 * pi * r * r + 2 * pi * r * h,
        volume: pi * r * r * h,
        formulaSA: 'O = 2·π·r² + 2·π·r·h',
        formulaV: 'V = π · r² · h',
        faces: [
          { id: 'T', label: 'Kreisfläche (π·r²)', area: pi * r * r },
          { id: 'F', label: 'Mantel (2·π·r·h)', area: 2 * pi * r * h },
        ],
      };
    }
    case 'cone': {
      const r = l / 2;
      const s = Math.hypot(r, h);
      return {
        surfaceArea: pi * r * r + pi * r * s,
        volume: (pi * r * r * h) / 3,
        formulaSA: 'O = π·r² + π·r·s',
        formulaV: 'V = ⅓ · π · r² · h',
        faces: [
          { id: 'T', label: 'Grundkreis', area: pi * r * r },
          { id: 'F', label: 'Mantel (π·r·s)', area: pi * r * s },
        ],
      };
    }
    case 'sphere': {
      const r = l / 2;
      return {
        surfaceArea: 4 * pi * r * r,
        volume: (4 / 3) * pi * r * r * r,
        formulaSA: 'O = 4 · π · r²',
        formulaV: 'V = 4/3 · π · r³',
        faces: [{ id: 'F', label: 'Kugeloberfläche', area: 4 * pi * r * r }],
      };
    }
    case 'hexagonal-prism': {
      const a = l / 2;
      const base = ((3 * Math.sqrt(3)) / 2) * a * a;
      return {
        surfaceArea: 2 * base + 6 * a * h,
        volume: base * h,
        formulaSA: 'O = 2·G + 6·a·h',
        formulaV: 'V = (3√3/2)·a² · h',
        faces: [
          { id: 'T', label: 'Sechseck-Fläche', area: base },
          { id: 'F', label: 'Rechteckseite', area: a * h },
        ],
      };
    }
    case 'tetrahedron': {
      const a = l;
      return {
        surfaceArea: Math.sqrt(3) * a * a,
        volume: (a * a * a) / (6 * Math.sqrt(2)),
        formulaSA: 'O = √3 · a²',
        formulaV: 'V = a³ / (6√2)',
        faces: [{ id: 'F', label: 'Dreiecksfläche', area: (Math.sqrt(3) / 4) * a * a }],
      };
    }
    case 'frustum': {
      const r1 = l / 2;
      const r2 = Math.min(r1 * 0.85, Math.max(0.4, rTop));
      const s = Math.hypot(r1 - r2, h);
      return {
        surfaceArea: pi * (r1 * r1 + r2 * r2 + (r1 + r2) * s),
        volume: (pi * h * (r1 * r1 + r1 * r2 + r2 * r2)) / 3,
        formulaSA: 'O = π·(r₁² + r₂² + (r₁+r₂)·s)',
        formulaV: 'V = (π·h/3)·(r₁² + r₁·r₂ + r₂²)',
        faces: [
          { id: 'T', label: 'Deckkreis', area: pi * r2 * r2 },
          { id: 'F', label: 'Mantelfläche', area: pi * (r1 + r2) * s },
        ],
      };
    }
  }
}

const SOLID_LIST: { id: SolidKind; label: string; isExt?: boolean }[] = [
  { id: 'rectangular-prism', label: 'Quader' },
  { id: 'cube', label: 'Würfel' },
  { id: 'triangular-prism', label: 'Dreiseitiges Prisma' },
  { id: 'square-pyramid', label: 'Quadratische Pyramide' },
  { id: 'cylinder', label: 'Zylinder' },
  { id: 'cone', label: 'Kegel' },
  { id: 'sphere', label: 'Kugel' },
  { id: 'hexagonal-prism', label: 'Sechseckprisma', isExt: true },
  { id: 'tetrahedron', label: 'Tetraeder', isExt: true },
  { id: 'frustum', label: 'Kegelstumpf', isExt: true },
];

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function rotatePoint(p: Vec3, yawDeg: number, pitchDeg: number): Vec3 {
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;
  // Yaw um Y
  const x1 = p.x * Math.cos(yaw) + p.z * Math.sin(yaw);
  const z1 = -p.x * Math.sin(yaw) + p.z * Math.cos(yaw);
  // Pitch um X
  const y2 = p.y * Math.cos(pitch) - z1 * Math.sin(pitch);
  const z2 = p.y * Math.sin(pitch) + z1 * Math.cos(pitch);
  return { x: x1, y: y2, z: z2 };
}

function project(p: Vec3, scale = 34, cx = 320, cy = 225): { x: number; y: number; z: number } {
  const persp = 14 / (14 - p.z * 0.35);
  return {
    x: cx + p.x * scale * persp,
    y: cy - p.y * scale * persp,
    z: p.z,
  };
}

interface GeometricSolidsLabProps {
  initialState?: Record<string, any>;
  onStateChange?: (state: Record<string, any>) => void;
  onAddToWorksheet: (item: WorksheetItem) => void;
  onOpenCloudShare: (title: string, payload: Record<string, any>) => void;
  onBack: () => void;
  onNotify: (msg: string) => void;
}

export const GeometricSolidsLab: React.FC<GeometricSolidsLabProps> = ({
  initialState,
  onStateChange,
  onAddToWorksheet,
  onOpenCloudShare,
  onBack,
  onNotify,
}) => {
  const [kind, setKind] = useState<SolidKind>(initialState?.kind || 'rectangular-prism');
  const [view, setView] = useState<SolidViewMode>(initialState?.view || 'solid');
  const [unit, setUnit] = useState<SolidUnit>(initialState?.unit || 'cm');
  const [length, setLength] = useState<number>(initialState?.length ?? 3);
  const [width, setWidth] = useState<number>(initialState?.width ?? 4);
  const [height, setHeight] = useState<number>(initialState?.height ?? 5);
  const [yaw, setYaw] = useState<number>(initialState?.yaw ?? -32);
  const [pitch, setPitch] = useState<number>(initialState?.pitch ?? 24);
  const [slicePos, setSlicePos] = useState<number>(initialState?.slicePos ?? 0.5);
  const [hideAnswers, setHideAnswers] = useState<boolean>(initialState?.hideAnswers ?? false);
  const [showFormulas, setShowFormulas] = useState<boolean>(initialState?.showFormulas ?? true);
  const [activeFace, setActiveFace] = useState<string | null>(null);
  const [activeEdge, setActiveEdge] = useState<'l' | 'w' | 'h' | null>(null);
  const [spinning, setSpinning] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);

  React.useEffect(() => {
    onStateChange?.({ kind, view, unit, length, width, height, yaw, pitch, slicePos, hideAnswers, showFormulas });
  }, [kind, view, unit, length, width, height, yaw, pitch, slicePos, hideAnswers, showFormulas, onStateChange]);

  React.useEffect(() => {
    if (!spinning) return;
    const id = window.setInterval(() => {
      setYaw((y) => (y + 2) % 360);
    }, 36);
    return () => window.clearInterval(id);
  }, [spinning]);

  const effectiveW = kind === 'cube' || kind === 'tetrahedron' || kind === 'sphere' ? length : width;
  const effectiveH = kind === 'cube' || kind === 'sphere' ? length : height;

  const metrics = useMemo(
    () => computeSolidMetrics(kind, length, effectiveW, effectiveH, Math.max(0.5, length * 0.28)),
    [kind, length, effectiveW, effectiveH]
  );

  const unitSq = unit === 'Einheiten' ? 'FE' : `${unit}²`;
  const unitCu = unit === 'Einheiten' ? 'VE' : `${unit}³`;

  const renderSolidSvg = () => {
    if (view === 'net') {
      // Sauberes 2D-Körpernetz mit Bemaßung
      return renderNetSvg();
    }

    const scale = 28;
    const tx = (v: Vec3) => project(rotatePoint(v, yaw, pitch), scale);

    if (kind === 'sphere') {
      const rPx = (length / 2) * scale * 1.45;
      const sliceY = 220 + (0.5 - slicePos) * rPx * 1.6;
      const dy = Math.abs(sliceY - 220);
      const rSlice = dy < rPx ? Math.sqrt(Math.max(0, rPx * rPx - dy * dy)) : 0;
      return (
        <g>
          <defs>
            <radialGradient id="sphereGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#E6F4F8" />
              <stop offset="60%" stopColor="#7CC2DB" />
              <stop offset="100%" stopColor="#0B7BA7" />
            </radialGradient>
          </defs>
          <circle cx={320} cy={220} r={rPx} fill="url(#sphereGrad)" stroke="#091D2E" strokeWidth={2.2} />
          <ellipse cx={320} cy={220} rx={rPx} ry={rPx * 0.28} fill="none" stroke="#091D2E" strokeDasharray="5 4" strokeWidth={1.4} />
          <line x1={320} y1={220} x2={320 + rPx} y2={220} stroke="#F39200" strokeWidth={2.5} />
          <text x={320 + rPx / 2} y={208} textAnchor="middle" fontSize={13} fontWeight={700} fill="#091D2E">
            r = {formatGermanNumber(length / 2, 1)} {unit !== 'Einheiten' ? unit : ''}
          </text>
          {view === 'slice' && rSlice > 4 && (
            <ellipse
              cx={320}
              cy={sliceY}
              rx={rSlice}
              ry={rSlice * 0.32}
              fill="rgba(243, 146, 0, 0.45)"
              stroke="#C97600"
              strokeWidth={2}
            />
          )}
        </g>
      );
    }

    if (kind === 'cylinder' || kind === 'cone' || kind === 'frustum') {
      const rBot = (length / 2) * 0.9;
      const rTop = kind === 'cone' ? 0.01 : kind === 'frustum' ? Math.max(0.4, rBot * 0.52) : rBot;
      const hh = effectiveH * 0.75;
      const segs = 28;
      const botPts: Vec3[] = [];
      const topPts: Vec3[] = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        botPts.push({ x: Math.cos(a) * rBot, y: -hh, z: Math.sin(a) * rBot });
        topPts.push({ x: Math.cos(a) * rTop, y: hh, z: Math.sin(a) * rTop });
      }
      const pBot = botPts.map(tx);
      const pTop = topPts.map(tx);
      const topPath = pTop.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';
      const botPath = pBot.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';
      const minXTop = pBot.reduce((acc, p, idx) => (p.x < acc.x ? { x: p.x, y: p.y, idx } : acc), { x: 9999, y: 0, idx: 0 });
      const maxXTop = pBot.reduce((acc, p, idx) => (p.x > acc.x ? { x: p.x, y: p.y, idx } : acc), { x: -9999, y: 0, idx: 0 });

      const ySliceVal = -hh + slicePos * 2 * hh;
      const rSlice = rBot + (rTop - rBot) * slicePos;
      const slicePts = Array.from({ length: segs }, (_, i) => {
        const a = (i / segs) * Math.PI * 2;
        return tx({ x: Math.cos(a) * rSlice, y: ySliceVal, z: Math.sin(a) * rSlice });
      });

      return (
        <g>
          <path d={botPath} fill="#D9ECF4" stroke="#091D2E" strokeWidth={1.8} />
          <polygon
            points={`${pBot[minXTop.idx].x},${pBot[minXTop.idx].y} ${pBot[maxXTop.idx].x},${pBot[maxXTop.idx].y} ${pTop[maxXTop.idx].x},${pTop[maxXTop.idx].y} ${pTop[minXTop.idx].x},${pTop[minXTop.idx].y}`}
            fill={activeFace === 'F' ? 'rgba(243,146,0,0.35)' : 'rgba(11, 123, 167, 0.25)'}
            stroke="none"
          />
          <line x1={pBot[minXTop.idx].x} y1={pBot[minXTop.idx].y} x2={pTop[minXTop.idx].x} y2={pTop[minXTop.idx].y} stroke="#091D2E" strokeWidth={2.2} />
          <line x1={pBot[maxXTop.idx].x} y1={pBot[maxXTop.idx].y} x2={pTop[maxXTop.idx].x} y2={pTop[maxXTop.idx].y} stroke="#091D2E" strokeWidth={2.2} />
          {kind !== 'cone' && (
            <path
              d={topPath}
              fill={activeFace === 'T' ? 'rgba(0,168,150,0.45)' : '#E6F4F8'}
              stroke="#091D2E"
              strokeWidth={2}
            />
          )}
          {view === 'slice' && (
            <path
              d={slicePts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z'}
              fill="rgba(243, 146, 0, 0.5)"
              stroke="#C97600"
              strokeWidth={2}
            />
          )}
        </g>
      );
    }

    // Polyeder (Quader, Würfel, Dreiseitiges Prisma, Sechseckprisma, Pyramide, Tetraeder)
    const lx = length * 0.72;
    const wz = effectiveW * 0.72;
    const hy = effectiveH * 0.72;

    let verts: Vec3[] = [];
    let faces: { id: string; indices: number[]; fill: string }[] = [];

    if (kind === 'rectangular-prism' || kind === 'cube') {
      verts = [
        { x: -lx, y: -hy, z: -wz },
        { x: lx, y: -hy, z: -wz },
        { x: lx, y: -hy, z: wz },
        { x: -lx, y: -hy, z: wz },
        { x: -lx, y: hy, z: -wz },
        { x: lx, y: hy, z: -wz },
        { x: lx, y: hy, z: wz },
        { x: -lx, y: hy, z: wz },
      ];
      faces = [
        { id: 'B', indices: [0, 1, 2, 3], fill: '#D5E8F1' },
        { id: 'Back', indices: [0, 1, 5, 4], fill: '#DCEEF6' },
        { id: 'L', indices: [0, 3, 7, 4], fill: '#C8E2EE' },
        { id: 'R', indices: [1, 2, 6, 5], fill: activeFace === 'R' ? '#FDE2B8' : '#BCE0EE' },
        { id: 'F', indices: [3, 2, 6, 7], fill: activeFace === 'F' ? '#FDE2B8' : '#8ECAE2' },
        { id: 'T', indices: [4, 5, 6, 7], fill: activeFace === 'T' ? '#B2EDE5' : '#E6F4F8' },
      ];
    } else if (kind === 'triangular-prism') {
      verts = [
        { x: -lx, y: -hy, z: wz },
        { x: lx, y: -hy, z: wz },
        { x: 0, y: -hy, z: -wz },
        { x: -lx, y: hy, z: wz },
        { x: lx, y: hy, z: wz },
        { x: 0, y: hy, z: -wz },
      ];
      faces = [
        { id: 'B', indices: [0, 1, 2], fill: '#D5E8F1' },
        { id: 'L', indices: [0, 2, 5, 3], fill: '#C8E2EE' },
        { id: 'R', indices: [1, 2, 5, 4], fill: activeFace === 'R' ? '#FDE2B8' : '#BCE0EE' },
        { id: 'F', indices: [0, 1, 4, 3], fill: activeFace === 'F' ? '#FDE2B8' : '#8ECAE2' },
        { id: 'T', indices: [3, 4, 5], fill: activeFace === 'T' ? '#B2EDE5' : '#E6F4F8' },
      ];
    } else if (kind === 'hexagonal-prism') {
      const r = lx * 0.9;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        verts.push({ x: Math.cos(a) * r, y: -hy, z: Math.sin(a) * r });
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        verts.push({ x: Math.cos(a) * r, y: hy, z: Math.sin(a) * r });
      }
      faces.push({ id: 'B', indices: [0, 1, 2, 3, 4, 5], fill: '#D5E8F1' });
      for (let i = 0; i < 6; i++) {
        const n = (i + 1) % 6;
        faces.push({ id: i === 1 ? 'F' : `S${i}`, indices: [i, n, n + 6, i + 6], fill: i % 2 === 0 ? '#9CD2E7' : '#BCE0EE' });
      }
      faces.push({ id: 'T', indices: [6, 7, 8, 9, 10, 11], fill: activeFace === 'T' ? '#B2EDE5' : '#E6F4F8' });
    } else if (kind === 'square-pyramid') {
      verts = [
        { x: -lx, y: -hy, z: -wz },
        { x: lx, y: -hy, z: -wz },
        { x: lx, y: -hy, z: wz },
        { x: -lx, y: -hy, z: wz },
        { x: 0, y: hy, z: 0 },
      ];
      faces = [
        { id: 'T', indices: [0, 1, 2, 3], fill: activeFace === 'T' ? '#B2EDE5' : '#D5E8F1' },
        { id: 'Back', indices: [0, 1, 4], fill: '#C8E2EE' },
        { id: 'L', indices: [0, 3, 4], fill: '#BCE0EE' },
        { id: 'R', indices: [1, 2, 4], fill: '#9CD2E7' },
        { id: 'F', indices: [3, 2, 4], fill: activeFace === 'F' ? '#FDE2B8' : '#7BC1DC' },
      ];
    } else {
      // Tetraeder
      const r = lx * 1.1;
      verts = [
        { x: 0, y: -hy, z: r },
        { x: r * 0.866, y: -hy, z: -r * 0.5 },
        { x: -r * 0.866, y: -hy, z: -r * 0.5 },
        { x: 0, y: hy, z: 0 },
      ];
      faces = [
        { id: 'B', indices: [0, 1, 2], fill: '#D5E8F1' },
        { id: 'L', indices: [0, 2, 3], fill: '#BCE0EE' },
        { id: 'R', indices: [1, 2, 3], fill: '#9CD2E7' },
        { id: 'F', indices: [0, 1, 3], fill: activeFace === 'F' ? '#FDE2B8' : '#7BC1DC' },
      ];
    }

    const projected = verts.map(tx);
    // Painter's Algorithmus nach mittlerer Z-Tiefe
    const sortedFaces = [...faces].sort((a, b) => {
      const za = a.indices.reduce((s, idx) => s + projected[idx].z, 0) / a.indices.length;
      const zb = b.indices.reduce((s, idx) => s + projected[idx].z, 0) / b.indices.length;
      return za - zb;
    });

    // Einheitswürfel-Ansicht für Quader / Würfel
    const unitCubes: React.ReactNode[] = [];
    if (view === 'cubes' && (kind === 'rectangular-prism' || kind === 'cube')) {
      const nx = Math.max(1, Math.min(6, Math.round(length)));
      const nz = Math.max(1, Math.min(6, Math.round(effectiveW)));
      const ny = Math.max(1, Math.min(6, Math.round(effectiveH)));
      const dx = (2 * lx) / nx;
      const dz = (2 * wz) / nz;
      const dy = (2 * hy) / ny;
      for (let ix = 0; ix <= nx; ix++) {
        const px = -lx + ix * dx;
        const a = tx({ x: px, y: hy, z: -wz });
        const b = tx({ x: px, y: hy, z: wz });
        const c = tx({ x: px, y: -hy, z: wz });
        unitCubes.push(<line key={`cx1-${ix}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#0B7BA7" strokeOpacity={0.55} />);
        unitCubes.push(<line key={`cx2-${ix}`} x1={b.x} y1={b.y} x2={c.x} y2={c.y} stroke="#0B7BA7" strokeOpacity={0.55} />);
      }
      for (let iz = 0; iz <= nz; iz++) {
        const pz = -wz + iz * dz;
        const a = tx({ x: -lx, y: hy, z: pz });
        const b = tx({ x: lx, y: hy, z: pz });
        const c = tx({ x: lx, y: -hy, z: pz });
        unitCubes.push(<line key={`cz1-${iz}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#0B7BA7" strokeOpacity={0.55} />);
        unitCubes.push(<line key={`cz2-${iz}`} x1={b.x} y1={b.y} x2={c.x} y2={c.y} stroke="#0B7BA7" strokeOpacity={0.55} />);
      }
      for (let iy = 0; iy <= ny; iy++) {
        const py = -hy + iy * dy;
        const a = tx({ x: -lx, y: py, z: wz });
        const b = tx({ x: lx, y: py, z: wz });
        const c = tx({ x: lx, y: py, z: -wz });
        unitCubes.push(<line key={`cy1-${iy}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#0B7BA7" strokeOpacity={0.55} />);
        unitCubes.push(<line key={`cy2-${iy}`} x1={b.x} y1={b.y} x2={c.x} y2={c.y} stroke="#0B7BA7" strokeOpacity={0.55} />);
      }
    }

    // Querschnitt-Ebene
    let slicePoly: string | null = null;
    if (view === 'slice') {
      const sy = -hy + slicePos * 2 * hy;
      const shrink =
        kind === 'square-pyramid' || kind === 'tetrahedron' ? 1 - slicePos : 1;
      const sx = lx * shrink;
      const sz = wz * shrink;
      const sPts =
        kind === 'triangular-prism'
          ? [tx({ x: -lx, y: sy, z: wz }), tx({ x: lx, y: sy, z: wz }), tx({ x: 0, y: sy, z: -wz })]
          : kind === 'tetrahedron'
          ? [
              tx({ x: 0, y: sy, z: lx * 1.1 * shrink }),
              tx({ x: lx * 0.95 * shrink, y: sy, z: -lx * 0.55 * shrink }),
              tx({ x: -lx * 0.95 * shrink, y: sy, z: -lx * 0.55 * shrink }),
            ]
          : [
              tx({ x: -sx, y: sy, z: -sz }),
              tx({ x: sx, y: sy, z: -sz }),
              tx({ x: sx, y: sy, z: sz }),
              tx({ x: -sx, y: sy, z: sz }),
            ];
      slicePoly = sPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    }

    // Hervorhebung der Kanten l/w/h
    const edgeOverlay = () => {
      if (kind !== 'rectangular-prism' && kind !== 'cube') return null;
      const eL = [projected[3], projected[2]];
      const eW = [projected[2], projected[1]];
      const eH = [projected[2], projected[6]];
      return (
        <g>
          {activeEdge === 'l' && (
            <line x1={eL[0].x} y1={eL[0].y} x2={eL[1].x} y2={eL[1].y} stroke="#F39200" strokeWidth={5} strokeLinecap="round" />
          )}
          {activeEdge === 'w' && (
            <line x1={eW[0].x} y1={eW[0].y} x2={eW[1].x} y2={eW[1].y} stroke="#00A896" strokeWidth={5} strokeLinecap="round" />
          )}
          {activeEdge === 'h' && (
            <line x1={eH[0].x} y1={eH[0].y} x2={eH[1].x} y2={eH[1].y} stroke="#DC2626" strokeWidth={5} strokeLinecap="round" />
          )}
        </g>
      );
    };

    return (
      <g>
        {sortedFaces.map((f, idx) => (
          <polygon
            key={`${f.id}-${idx}`}
            points={f.indices.map((vi) => `${projected[vi].x.toFixed(1)},${projected[vi].y.toFixed(1)}`).join(' ')}
            fill={f.fill}
            fillOpacity={0.88}
            stroke="#091D2E"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        ))}
        {unitCubes}
        {slicePoly && (
          <polygon
            points={slicePoly}
            fill="rgba(243, 146, 0, 0.52)"
            stroke="#C97600"
            strokeWidth={2.4}
          />
        )}
        {edgeOverlay()}
      </g>
    );
  };

  const renderNetSvg = () => {
    const unitLbl = unit === 'Einheiten' ? '' : ` ${unit}`;
    if (kind === 'cylinder') {
      const r = 34;
      const mw = 214;
      const mh = 120;
      return (
        <g>
          <rect x={213} y={150} width={mw} height={mh} fill="#E6F4F8" stroke="#091D2E" strokeWidth={2} />
          <circle cx={320} cy={106} r={r} fill="#BFE4F0" stroke="#091D2E" strokeWidth={2} />
          <circle cx={320} cy={314} r={r} fill="#BFE4F8" stroke="#091D2E" strokeWidth={2} />
          <text x={320} y={214} textAnchor="middle" fontSize={13} fontWeight={700} fill="#091D2E">
            Mantel u · h = {formatGermanNumber(Math.PI * length * effectiveH, 1)}
          </text>
          <text x={320} y={108} textAnchor="middle" fontSize={12} fontWeight={600} fill="#091D2E">
            r = {formatGermanNumber(length / 2, 1)}{unitLbl}
          </text>
        </g>
      );
    }
    if (kind === 'cone') {
      return (
        <g>
          <path d="M 320 190 L 200 100 A 150 150 0 0 1 440 100 Z" fill="#E6F4F8" stroke="#091D2E" strokeWidth={2} />
          <circle cx={320} cy={270} r={54} fill="#BFE4F0" stroke="#091D2E" strokeWidth={2} />
          <text x={320} y={274} textAnchor="middle" fontSize={13} fontWeight={700} fill="#091D2E">
            r = {formatGermanNumber(length / 2, 1)}{unitLbl}
          </text>
          <text x={320} y={120} textAnchor="middle" fontSize={13} fontWeight={700} fill="#091D2E">
            Mantelsektor (s = {formatGermanNumber(Math.hypot(length / 2, effectiveH), 1)}{unitLbl})
          </text>
        </g>
      );
    }
    if (kind === 'square-pyramid') {
      const a = 96;
      const cx = 320;
      const cy = 210;
      return (
        <g>
          <rect x={cx - a / 2} y={cy - a / 2} width={a} height={a} fill="#BFE4F0" stroke="#091D2E" strokeWidth={2} />
          <polygon points={`${cx - a / 2},${cy - a / 2} ${cx + a / 2},${cy - a / 2} ${cx},${cy - a / 2 - 86}`} fill="#E6F4F8" stroke="#091D2E" strokeWidth={2} />
          <polygon points={`${cx - a / 2},${cy + a / 2} ${cx + a / 2},${cy + a / 2} ${cx},${cy + a / 2 + 86}`} fill="#E6F4F8" stroke="#091D2E" strokeWidth={2} />
          <polygon points={`${cx - a / 2},${cy - a / 2} ${cx - a / 2},${cy + a / 2} ${cx - a / 2 - 86},${cy}`} fill="#E6F4F8" stroke="#091D2E" strokeWidth={2} />
          <polygon points={`${cx + a / 2},${cy - a / 2} ${cx + a / 2},${cy + a / 2} ${cx + a / 2 + 86},${cy}`} fill="#E6F4F8" stroke="#091D2E" strokeWidth={2} />
          <text x={cx} y={cy + 4} textAnchor="middle" fontSize={13} fontWeight={700} fill="#091D2E">
            a = {formatGermanNumber(length, 1)}{unitLbl}
          </text>
        </g>
      );
    }
    // Standard Quader/Würfel/Prisma Kreuznetz
    const bw = 92;
    const bh = 70;
    const bd = 56;
    const ox = 274;
    const oy = 175;
    return (
      <g>
        <rect x={ox} y={oy} width={bw} height={bh} fill="#8ECAE2" stroke="#091D2E" strokeWidth={2} />
        <rect x={ox} y={oy - bd} width={bw} height={bd} fill="#E6F4F8" stroke="#091D2E" strokeWidth={2} />
        <rect x={ox} y={oy + bh} width={bw} height={bd} fill="#E6F4F8" stroke="#091D2E" strokeWidth={2} />
        <rect x={ox - bd} y={oy} width={bd} height={bh} fill="#BCE0EE" stroke="#091D2E" strokeWidth={2} />
        <rect x={ox + bw} y={oy} width={bd} height={bh} fill="#BCE0EE" stroke="#091D2E" strokeWidth={2} />
        <rect x={ox + bw + bd} y={oy} width={bw} height={bh} fill="#D5E8F1" stroke="#091D2E" strokeWidth={2} />
        <text x={ox + bw / 2} y={oy + bh / 2 + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="#091D2E">
          {formatGermanNumber(length, 1)} × {formatGermanNumber(effectiveH, 1)}{unitLbl}
        </text>
      </g>
    );
  };

  const handleAddWorksheet = () => {
    if (!svgRef.current) return;
    onAddToWorksheet({
      uid: `ws-solid-${Date.now()}`,
      figureId: 'geometric-solids-lab',
      title: `3D-Körper: ${SOLID_LIST.find((s) => s.id === kind)?.label || kind}`,
      subject: 'math',
      params: { kind, view, unit, length, width, height },
      labelOffsets: {},
      blankMode: hideAnswers,
      labelSize: 'medium',
      colorMode: 'hbs',
      svgMarkup: serializeSvgElement(svgRef.current),
      taskPrompt: `Berechne Oberfläche (O) und Volumen (V) des Körpers (Maße in ${unit}).`,
    });
    onNotify('3D-Körper auf das Sammel-Arbeitsblatt übernommen.');
  };

  return (
    <div className="space-y-4">
      <div className="hbs-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <KitButton variant="secondary" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
            <span>Übersicht</span>
          </KitButton>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-outfit text-lg sm:text-xl font-semibold text-hbs-slate-dark">
                3D-Körper-Labor (Geometrische Körper)
              </h1>
              <StatusPill tone="waiting" label="Interaktiv · 4 Ansichten" />
            </div>
            <p className="text-xs sm:text-sm text-hbs-slate-muted">
              Drehen, Einheitswürfel zählen, Körpernetz entfalten &amp; Querschnitte untersuchen.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <KitButton
            variant="secondary"
            size="sm"
            onClick={() =>
              onOpenCloudShare(`3D-Körper: ${SOLID_LIST.find((s) => s.id === kind)?.label}`, {
                lab: 'solids',
                kind,
                view,
                unit,
                length,
                width,
                height,
              })
            }
          >
            <CloudUpload className="w-4 h-4 text-hbs-blue" />
            <span>Tafelcode &amp; Teilen</span>
          </KitButton>
          <KitButton variant="teal" size="sm" onClick={handleAddWorksheet}>
            <FilePlus2 className="w-4 h-4" />
            <span>Auf Arbeitsblatt</span>
          </KitButton>
        </div>
      </div>

      {/* Körper-Auswahl */}
      <div className="hbs-card p-3 sm:p-4">
        <div className="flex flex-wrap gap-1.5">
          {SOLID_LIST.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setKind(s.id)}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                kind === s.id
                  ? 'bg-hbs-blue text-white border-hbs-blue shadow-sm'
                  : 'bg-white text-hbs-slate-dark border-hbs-blue/15 hover:border-hbs-blue/40'
              }`}
            >
              <span>{s.label}</span>
              {s.isExt && (
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-hbs-teal/20 text-hbs-teal-deep font-bold">
                  +
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 3D-Bühne */}
        <div className="lg:col-span-7 xl:col-span-8 hbs-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-hbs-blue/10">
            <SegmentedControl
              layoutGroupId="solid-view-tabs"
              ariaLabel="Ansichtsmodus"
              value={view}
              onChange={setView}
              options={[
                { id: 'solid', label: 'Körper' },
                { id: 'cubes', label: 'Einheitswürfel' },
                { id: 'net', label: 'Körpernetz' },
                { id: 'slice', label: 'Querschnitt' },
              ]}
            />
            <div className="flex flex-wrap gap-1.5">
              <KitButton
                variant="primary"
                size="sm"
                onClick={async () => {
                  if (!svgRef.current) return;
                  await copySvgAsPngToClipboard(svgRef.current);
                  onNotify('3D-Körper als PNG kopiert.');
                }}
              >
                <Copy className="w-4 h-4" />
                <span>Kopieren</span>
              </KitButton>
              <KitButton
                variant="secondary"
                size="sm"
                onClick={() => svgRef.current && downloadPng(svgRef.current, `koerper-${kind}`)}
              >
                <ImageIcon className="w-4 h-4" />
                <span>PNG</span>
              </KitButton>
              <KitButton
                variant="secondary"
                size="sm"
                onClick={() => svgRef.current && downloadSvg(svgRef.current, `koerper-${kind}`)}
              >
                <Download className="w-4 h-4" />
                <span>SVG</span>
              </KitButton>
            </div>
          </div>

          <div
            tabIndex={0}
            aria-label="Interaktive 3D-Bühne: Ziehen zum Drehen oder Pfeiltasten verwenden"
            className="rounded-2xl border border-hbs-blue/15 bg-white p-2 flex items-center justify-center overflow-hidden touch-none focus:outline-none focus:ring-2 focus:ring-hbs-blue/40"
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setYaw((y) => y - 12);
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                setYaw((y) => y + 12);
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setPitch((p) => Math.max(-80, p - 10));
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setPitch((p) => Math.min(80, p + 10));
              }
            }}
            onPointerDown={(e) => {
              dragRef.current = { x: e.clientX, y: e.clientY, yaw, pitch };
              (e.currentTarget as HTMLDivElement).setPointerCapture?.(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!dragRef.current) return;
              setYaw(dragRef.current.yaw + (e.clientX - dragRef.current.x) * 0.6);
              setPitch(
                Math.max(-80, Math.min(80, dragRef.current.pitch + (e.clientY - dragRef.current.y) * 0.5))
              );
            }}
            onPointerUp={() => {
              dragRef.current = null;
            }}
          >
            <svg
              ref={svgRef}
              viewBox="0 0 640 420"
              className="w-full h-auto max-h-[480px] select-none cursor-grab active:cursor-grabbing"
              role="img"
              aria-label={`3D-Ansicht ${kind}`}
            >
              <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
              {renderSolidSvg()}
            </svg>
          </div>

          {/* Rotations- & Schnittsteuerung */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <KitButton variant="secondary" size="sm" aria-label="Links drehen" onClick={() => setYaw((y) => y - 15)}>
                <ArrowLeft className="w-4 h-4" />
              </KitButton>
              <KitButton variant="secondary" size="sm" aria-label="Nach hinten kippen" onClick={() => setPitch((p) => Math.min(80, p + 10))}>
                <ArrowUp className="w-4 h-4" />
              </KitButton>
              <KitButton variant="secondary" size="sm" aria-label="Nach vorne kippen" onClick={() => setPitch((p) => Math.max(-80, p - 10))}>
                <ArrowDown className="w-4 h-4" />
              </KitButton>
              <KitButton variant="secondary" size="sm" aria-label="Rechts drehen" onClick={() => setYaw((y) => y + 15)}>
                <ArrowRight className="w-4 h-4" />
              </KitButton>
              <KitButton
                variant="ghost"
                size="sm"
                aria-label="Ansicht zurücksetzen"
                onClick={() => {
                  setYaw(-32);
                  setPitch(24);
                  setSpinning(false);
                }}
              >
                <RotateCcw className="w-4 h-4" />
              </KitButton>
              <KitButton variant={spinning ? 'teal' : 'secondary'} size="sm" onClick={() => setSpinning((s) => !s)}>
                {spinning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{spinning ? 'Stopp' : 'Drehen'}</span>
              </KitButton>
            </div>

            {view === 'slice' && (
              <div className="flex items-center gap-2 flex-1 max-w-xs">
                <span className="text-xs font-semibold text-hbs-slate-dark whitespace-nowrap">Schnitthöhe:</span>
                <input
                  type="range"
                  min={0.05}
                  max={0.95}
                  step={0.02}
                  value={slicePos}
                  onChange={(e) => setSlicePos(Number(e.target.value))}
                  className="w-full accent-[#F39200]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Rechte Spalte: Maße, Flächen-Buttons, Ergebnisse & Formeln */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          <div className="hbs-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono-geist text-[11px] uppercase tracking-[0.14em] text-hbs-slate-muted font-semibold">
                Abmessungen &amp; Einheit
              </span>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as SolidUnit)}
                className="min-h-[36px] px-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs font-semibold"
              >
                <option value="Einheiten">Einheiten</option>
                <option value="mm">mm</option>
                <option value="cm">cm</option>
                <option value="m">m</option>
              </select>
            </div>

            {/* Länge / Durchmesser / Kante a */}
            <div className="hbs-subcard p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setActiveEdge((e) => (e === 'l' ? null : 'l'))}
                  className="font-semibold text-hbs-slate-dark hover:text-hbs-blue cursor-pointer"
                >
                  {kind === 'cylinder' || kind === 'cone' || kind === 'sphere' || kind === 'frustum'
                    ? 'Durchmesser d'
                    : kind === 'cube' || kind === 'tetrahedron'
                    ? 'Kantenlänge a'
                    : 'Länge l'}
                </button>
                <span className="font-mono-geist font-bold text-hbs-blue-deep">
                  {formatGermanNumber(length, 1)} {unit !== 'Einheiten' ? unit : ''}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={8}
                step={0.1}
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-full accent-[#0B7BA7]"
              />
            </div>

            {kind !== 'cube' && kind !== 'tetrahedron' && kind !== 'sphere' && kind !== 'cylinder' && kind !== 'cone' && kind !== 'frustum' && kind !== 'square-pyramid' && kind !== 'hexagonal-prism' && (
              <div className="hbs-subcard p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveEdge((e) => (e === 'w' ? null : 'w'))}
                    className="font-semibold text-hbs-slate-dark hover:text-hbs-teal cursor-pointer"
                  >
                    Breite b
                  </button>
                  <span className="font-mono-geist font-bold text-hbs-teal-deep">
                    {formatGermanNumber(width, 1)} {unit !== 'Einheiten' ? unit : ''}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={8}
                  step={0.1}
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value))}
                  className="w-full accent-[#00A896]"
                />
              </div>
            )}

            {kind !== 'cube' && kind !== 'sphere' && kind !== 'tetrahedron' && (
              <div className="hbs-subcard p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveEdge((e) => (e === 'h' ? null : 'h'))}
                    className="font-semibold text-hbs-slate-dark hover:text-red-600 cursor-pointer"
                  >
                    Höhe h
                  </button>
                  <span className="font-mono-geist font-bold text-hbs-slate-dark">
                    {formatGermanNumber(height, 1)} {unit !== 'Einheiten' ? unit : ''}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={8}
                  step={0.1}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="w-full accent-[#F39200]"
                />
              </div>
            )}
          </div>

          {/* Flächen-Inspektor */}
          <div className="hbs-card p-4 space-y-2.5">
            <div className="font-mono-geist text-[11px] uppercase tracking-[0.14em] text-hbs-slate-muted font-semibold">
              Flächen inspizieren
            </div>
            <div className="flex flex-wrap gap-1.5">
              {metrics.faces.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFace((cur) => (cur === f.id ? null : f.id))}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    activeFace === f.id
                      ? 'bg-hbs-amber text-white border-hbs-amber'
                      : 'bg-hbs-bg text-hbs-slate-dark border-hbs-blue/15'
                  }`}
                >
                  {f.label}: {hideAnswers ? '___' : `${formatGermanNumber(f.area, 2)} ${unitSq}`}
                </button>
              ))}
            </div>
          </div>

          {/* Ergebnisse & Formeln */}
          <div className="hbs-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-geist text-[11px] uppercase tracking-[0.14em] text-hbs-slate-muted font-semibold">
                Ergebnisse
              </span>
              <div className="flex gap-1.5">
                <KitButton
                  variant={hideAnswers ? 'action' : 'secondary'}
                  size="sm"
                  onClick={() => setHideAnswers((v) => !v)}
                >
                  {hideAnswers ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{hideAnswers ? 'Aufdecken' : 'Verbergen'}</span>
                </KitButton>
                <KitButton
                  variant={showFormulas ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setShowFormulas((v) => !v)}
                >
                  <FunctionSquare className="w-3.5 h-3.5" />
                  <span>Formeln</span>
                </KitButton>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="hbs-subcard p-3">
                <div className="text-[11px] text-hbs-slate-muted font-semibold">Oberfläche O</div>
                <div className="font-outfit text-2xl font-light text-hbs-blue-deep tabular-nums mt-0.5">
                  {hideAnswers ? '____' : formatGermanNumber(metrics.surfaceArea, 2)}
                </div>
                <div className="text-[11px] text-hbs-slate-muted">{unitSq}</div>
                {showFormulas && (
                  <div className="font-mono-geist text-[11px] text-hbs-slate-dark mt-1.5 pt-1.5 border-t border-hbs-blue/10">
                    {metrics.formulaSA}
                  </div>
                )}
              </div>

              <div className="hbs-subcard p-3">
                <div className="text-[11px] text-hbs-slate-muted font-semibold">Volumen V</div>
                <div className="font-outfit text-2xl font-light text-hbs-teal-deep tabular-nums mt-0.5">
                  {hideAnswers ? '____' : formatGermanNumber(metrics.volume, 2)}
                </div>
                <div className="text-[11px] text-hbs-slate-muted">{unitCu}</div>
                {showFormulas && (
                  <div className="font-mono-geist text-[11px] text-hbs-slate-dark mt-1.5 pt-1.5 border-t border-hbs-blue/10">
                    {metrics.formulaV}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
