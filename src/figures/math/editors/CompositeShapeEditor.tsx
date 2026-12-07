import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { FigureColorMode, LabelSize } from '../../../types/figure';
import { formatGermanNumber } from '../../../utils/mathParser';
import { KitButton } from '../../../components/ui/Primitives';

interface ShapePiece {
  id: string;
  kind: 'rect' | 'triangle' | 'semicircle';
  x: number;
  y: number;
  w: number;
  h: number;
  subtract?: boolean;
}

const DEFAULT_PIECES: ShapePiece[] = [
  { id: 'p1', kind: 'rect', x: 160, y: 120, w: 220, h: 100 },
  { id: 'p2', kind: 'rect', x: 160, y: 220, w: 100, h: 110 },
  { id: 'p3', kind: 'semicircle', x: 380, y: 120, w: 100, h: 100 },
];

const SHAPE_STARTERS: { id: string; label: string; pieces: ShapePiece[] }[] = [
  { id: 'rect', label: 'Rechteck', pieces: [{ id: 's1', kind: 'rect', x: 200, y: 140, w: 240, h: 140 }] },
  { id: 'triangle', label: 'Dreieck', pieces: [{ id: 's2', kind: 'triangle', x: 210, y: 120, w: 220, h: 160 }] },
  { id: 'semicircle', label: 'Halbkreis', pieces: [{ id: 's3', kind: 'semicircle', x: 260, y: 120, w: 140, h: 160 }] },
  {
    id: 'lshape',
    label: 'L-Form',
    pieces: [
      { id: 'l1', kind: 'rect', x: 180, y: 100, w: 100, h: 220 },
      { id: 'l2', kind: 'rect', x: 280, y: 220, w: 180, h: 100 },
    ],
  },
  {
    id: 'house',
    label: 'Haus',
    pieces: [
      { id: 'h1', kind: 'rect', x: 220, y: 190, w: 200, h: 130 },
      { id: 'h2', kind: 'triangle', x: 220, y: 90, w: 200, h: 100 },
    ],
  },
  {
    id: 'arch',
    label: 'Torbogen',
    pieces: [
      { id: 'a1', kind: 'rect', x: 160, y: 120, w: 220, h: 160 },
      { id: 'a2', kind: 'semicircle', x: 380, y: 120, w: 80, h: 160 },
    ],
  },
];

export const CompositeShapeEditor: React.FC<{
  params: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  colorMode: FigureColorMode;
  blankMode: boolean;
  labelSize: LabelSize;
  svgRef: React.RefObject<SVGSVGElement | null>;
}> = ({ params, onChange, colorMode, blankMode, labelSize, svgRef }) => {
  const pieces: ShapePiece[] = Array.isArray(params.pieces) ? params.pieces : DEFAULT_PIECES;
  const [selectedId, setSelectedId] = useState<string>(pieces[0]?.id || 'p1');
  const scalePx = 20; // 20px = 1 cm
  const fontScale = labelSize === 'small' ? 0.85 : labelSize === 'large' ? 1.2 : 1;

  const selected = pieces.find((p) => p.id === selectedId) || pieces[0];

  const stats = useMemo(() => {
    let areaCm2 = 0;
    let perimeterCm = 0;
    for (const p of pieces) {
      const wCm = p.w / scalePx;
      const hCm = p.h / scalePx;
      let a = 0;
      let per = 0;
      if (p.kind === 'rect') {
        a = wCm * hCm;
        per = 2 * (wCm + hCm);
      } else if (p.kind === 'triangle') {
        a = 0.5 * wCm * hCm;
        per = wCm + 2 * Math.hypot(wCm / 2, hCm);
      } else {
        const r = hCm / 2;
        a = 0.5 * Math.PI * r * r;
        per = Math.PI * r + hCm;
      }
      areaCm2 += p.subtract ? -a : a;
      perimeterCm += per;
    }
    return { areaCm2, perimeterCm };
  }, [pieces]);

  const updatePiece = (id: string, patch: Partial<ShapePiece>) => {
    onChange({
      ...params,
      pieces: pieces.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const addPiece = (kind: ShapePiece['kind'], subtract = false) => {
    const id = `p-${Date.now()}`;
    const next: ShapePiece = {
      id,
      kind,
      x: 240,
      y: 150,
      w: 100,
      h: 80,
      subtract,
    };
    onChange({ ...params, pieces: [...pieces, next] });
    setSelectedId(id);
  };

  const fillMain = colorMode === 'bw' ? '#E5E7EB' : '#D9F0F7';
  const fillSub = '#FFFFFF';
  const stroke = colorMode === 'bw' ? '#111827' : '#091D2E';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5 bg-white p-2 rounded-xl border border-hbs-blue/15">
        <span className="text-[11px] font-bold text-hbs-slate-muted px-1">Startform:</span>
        {SHAPE_STARTERS.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => {
              onChange({ ...params, pieces: st.pieces });
              setSelectedId(st.pieces[0].id);
            }}
            className="min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold bg-hbs-blue-soft text-hbs-blue-deep hover:bg-hbs-blue hover:text-white transition cursor-pointer"
          >
            {st.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 bg-hbs-bg p-2.5 rounded-xl border border-hbs-blue/15">
        <div className="flex flex-wrap gap-1.5">
          <KitButton size="sm" variant="secondary" onClick={() => addPiece('rect')}>
            <Plus className="w-3.5 h-3.5" /> Rechteck
          </KitButton>
          <KitButton size="sm" variant="secondary" onClick={() => addPiece('triangle')}>
            <Plus className="w-3.5 h-3.5" /> Dreieck
          </KitButton>
          <KitButton size="sm" variant="secondary" onClick={() => addPiece('semicircle')}>
            <Plus className="w-3.5 h-3.5" /> Halbkreis
          </KitButton>
          <KitButton size="sm" variant="secondary" onClick={() => addPiece('rect', true)}>
            − Ausschnitt
          </KitButton>
        </div>
        <div className="text-xs font-mono-geist font-bold text-hbs-blue-deep flex gap-3">
          <span>A ≈ {blankMode ? '____' : `${formatGermanNumber(stats.areaCm2, 1)} cm²`}</span>
          <span>U ≈ {blankMode ? '____' : `${formatGermanNumber(stats.perimeterCm, 1)} cm`}</span>
        </div>
      </div>

      <div className="rounded-2xl border border-hbs-blue/15 bg-white p-2 overflow-hidden">
        <svg ref={svgRef} viewBox="0 0 640 420" className="w-full h-auto max-h-[460px] select-none">
          <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
          {/* Raster */}
          {Array.from({ length: 32 }).map((_, i) => (
            <line key={`vx-${i}`} x1={i * 20} y1={0} x2={i * 20} y2={420} stroke="#F1F5F9" />
          ))}
          {Array.from({ length: 21 }).map((_, i) => (
            <line key={`hy-${i}`} x1={0} y1={i * 20} x2={640} y2={i * 20} stroke="#F1F5F9" />
          ))}

          {pieces.map((p) => {
            const isSel = p.id === selected?.id;
            const fill = p.subtract ? fillSub : fillMain;
            const wLbl = blankMode ? '___' : `${formatGermanNumber(p.w / scalePx, 1)} cm`;
            const hLbl = blankMode ? '___' : `${formatGermanNumber(p.h / scalePx, 1)} cm`;
            return (
              <g key={p.id} onClick={() => setSelectedId(p.id)} style={{ cursor: 'pointer' }}>
                {p.kind === 'rect' && (
                  <rect
                    x={p.x}
                    y={p.y}
                    width={p.w}
                    height={p.h}
                    fill={fill}
                    stroke={isSel ? '#0B7BA7' : stroke}
                    strokeWidth={isSel ? 2.6 : 2}
                    strokeDasharray={p.subtract ? '5 4' : undefined}
                  />
                )}
                {p.kind === 'triangle' && (
                  <polygon
                    points={`${p.x},${p.y + p.h} ${p.x + p.w},${p.y + p.h} ${p.x + p.w / 2},${p.y}`}
                    fill={fill}
                    stroke={isSel ? '#0B7BA7' : stroke}
                    strokeWidth={isSel ? 2.6 : 2}
                  />
                )}
                {p.kind === 'semicircle' && (
                  <path
                    d={`M ${p.x} ${p.y} A ${p.h / 2} ${p.h / 2} 0 0 1 ${p.x} ${p.y + p.h} Z`}
                    fill={fill}
                    stroke={isSel ? '#0B7BA7' : stroke}
                    strokeWidth={isSel ? 2.6 : 2}
                  />
                )}
                <text
                  x={p.x + p.w / 2}
                  y={p.y - 8}
                  textAnchor="middle"
                  fontSize={Math.round(12 * fontScale)}
                  fontWeight={600}
                  fill={stroke}
                >
                  {p.kind === 'semicircle' ? `d = ${hLbl}` : wLbl}
                </text>
                {p.kind !== 'semicircle' && (
                  <text
                    x={p.x - 10}
                    y={p.y + p.h / 2}
                    textAnchor="end"
                    fontSize={Math.round(12 * fontScale)}
                    fontWeight={600}
                    fill={stroke}
                  >
                    {hLbl}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {selected && (
        <div className="hbs-subcard p-3 grid grid-cols-2 sm:grid-cols-5 gap-2 items-end">
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted">X (Raster)</label>
            <input
              type="number"
              step={20}
              value={selected.x}
              onChange={(e) => updatePiece(selected.id, { x: Number(e.target.value) })}
              className="w-full min-h-[36px] px-2 rounded-lg border border-hbs-blue/20 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted">Y (Raster)</label>
            <input
              type="number"
              step={20}
              value={selected.y}
              onChange={(e) => updatePiece(selected.id, { y: Number(e.target.value) })}
              className="w-full min-h-[36px] px-2 rounded-lg border border-hbs-blue/20 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted">Breite (cm)</label>
            <input
              type="number"
              step={0.5}
              min={1}
              value={selected.w / scalePx}
              onChange={(e) => updatePiece(selected.id, { w: Math.max(20, Number(e.target.value) * scalePx) })}
              className="w-full min-h-[36px] px-2 rounded-lg border border-hbs-blue/20 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted">Höhe (cm)</label>
            <input
              type="number"
              step={0.5}
              min={1}
              value={selected.h / scalePx}
              onChange={(e) => updatePiece(selected.id, { h: Math.max(20, Number(e.target.value) * scalePx) })}
              className="w-full min-h-[36px] px-2 rounded-lg border border-hbs-blue/20 text-xs"
            />
          </div>
          <KitButton
            size="sm"
            variant="danger"
            disabled={pieces.length <= 1}
            onClick={() => {
              const rest = pieces.filter((p) => p.id !== selected.id);
              onChange({ ...params, pieces: rest });
              setSelectedId(rest[0]?.id || '');
            }}
          >
            <Trash2 className="w-3.5 h-3.5" /> Löschen
          </KitButton>
        </div>
      )}
    </div>
  );
};
