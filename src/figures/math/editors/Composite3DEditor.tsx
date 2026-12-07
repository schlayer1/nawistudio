import React, { useMemo, useRef, useState } from 'react';
import { Plus, RotateCcw, Trash2, ZoomIn, ZoomOut } from 'lucide-react';
import { FigureColorMode, LabelSize } from '../../../types/figure';
import { formatGermanNumber } from '../../../utils/mathParser';
import { KitButton } from '../../../components/ui/Primitives';

interface SolidBlock {
  id: string;
  kind: 'box' | 'cylinder' | 'cone' | 'pyramid';
  x: number;
  y: number;
  w: number;
  h: number;
  d: number;
  cut?: boolean;
}

const DEFAULT_BLOCKS: SolidBlock[] = [
  { id: 'b1', kind: 'box', x: 0, y: 0, w: 6, h: 3, d: 4 },
  { id: 'b2', kind: 'pyramid', x: 0, y: 3, w: 6, h: 3.2, d: 4 },
];

export const Composite3DEditor: React.FC<{
  params: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  colorMode: FigureColorMode;
  blankMode: boolean;
  labelSize: LabelSize;
  svgRef: React.RefObject<SVGSVGElement | null>;
}> = ({ params, onChange, colorMode, blankMode, labelSize, svgRef }) => {
  const blocks: SolidBlock[] = Array.isArray(params.blocks) ? params.blocks : DEFAULT_BLOCKS;
  const [selectedId, setSelectedId] = useState<string>(blocks[0]?.id || 'b1');
  const [yaw, setYaw] = useState(-32);
  const [pitch, setPitch] = useState(24);
  const [zoom, setZoom] = useState(1);
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);

  const selected = blocks.find((b) => b.id === selectedId) || blocks[0];
  const fontScale = labelSize === 'small' ? 0.85 : labelSize === 'large' ? 1.2 : 1;

  const totalVolume = useMemo(() => {
    return blocks.reduce((acc, b) => {
      let v = 0;
      const r = b.w / 2;
      if (b.kind === 'box') v = b.w * b.h * b.d;
      else if (b.kind === 'cylinder') v = Math.PI * r * r * b.h;
      else if (b.kind === 'cone') v = (Math.PI * r * r * b.h) / 3;
      else v = (b.w * b.d * b.h) / 3;
      return acc + (b.cut ? -v : v);
    }, 0);
  }, [blocks]);

  const addBlock = (kind: SolidBlock['kind'], cut = false) => {
    const id = `b-${Date.now()}`;
    const topY = blocks.reduce((m, b) => Math.max(m, b.y + (b.cut ? 0 : b.h)), 0);
    onChange({
      ...params,
      blocks: [...blocks, { id, kind, x: 0, y: cut ? 0 : topY, w: 4, h: 2.5, d: 3, cut }],
    });
    setSelectedId(id);
  };

  const updateBlock = (id: string, patch: Partial<SolidBlock>) => {
    onChange({
      ...params,
      blocks: blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });
  };

  // Echte 3D-Kamera-Projektion (drehbar!)
  const radYaw = (yaw * Math.PI) / 180;
  const radPitch = (pitch * Math.PI) / 180;
  const scale = 25 * zoom;
  const project = (x: number, y: number, z: number) => {
    const cy = y - 2.5;
    const rx = x * Math.cos(radYaw) - z * Math.sin(radYaw);
    const rz0 = x * Math.sin(radYaw) + z * Math.cos(radYaw);
    const ry = cy * Math.cos(radPitch) - rz0 * Math.sin(radPitch);
    const rz = cy * Math.sin(radPitch) + rz0 * Math.cos(radPitch);
    return { px: 320 + rx * scale, py: 235 - ry * scale, zDepth: rz };
  };

  const stroke = colorMode === 'bw' ? '#111827' : '#091D2E';
  const fillFront = colorMode === 'bw' ? '#E5E7EB' : '#A9D6E8';
  const fillTop = colorMode === 'bw' ? '#F9FAFB' : '#E6F4F8';
  const fillSide = colorMode === 'bw' ? '#D1D5DB' : '#7BC1DC';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-hbs-bg p-2.5 rounded-xl border border-hbs-blue/15">
        <div className="flex flex-wrap gap-1.5">
          <KitButton size="sm" variant="secondary" onClick={() => addBlock('box')}>
            <Plus className="w-3.5 h-3.5" /> Quader
          </KitButton>
          <KitButton size="sm" variant="secondary" onClick={() => addBlock('cylinder')}>
            <Plus className="w-3.5 h-3.5" /> Zylinder
          </KitButton>
          <KitButton size="sm" variant="secondary" onClick={() => addBlock('pyramid')}>
            <Plus className="w-3.5 h-3.5" /> Pyramide
          </KitButton>
          <KitButton size="sm" variant="secondary" onClick={() => addBlock('cone')}>
            <Plus className="w-3.5 h-3.5" /> Kegel
          </KitButton>
          <KitButton size="sm" variant="secondary" onClick={() => addBlock('box', true)}>
            − Ausschnitt
          </KitButton>
        </div>
        <div className="text-xs font-mono-geist font-bold text-hbs-blue-deep">
          V ≈ {blankMode ? '____' : `${formatGermanNumber(totalVolume, 1)} cm³`}
        </div>
      </div>

      {/* Kamera-Steuerung */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {(
            [
              { lbl: 'Standard', y: -32, p: 24 },
              { lbl: 'Vorne', y: 0, p: 8 },
              { lbl: 'Rechts', y: 90, p: 12 },
              { lbl: 'Links', y: -90, p: 12 },
              { lbl: 'Oben', y: 0, p: 78 },
            ] as const
          ).map((cam) => (
            <button
              key={cam.lbl}
              type="button"
              onClick={() => {
                setYaw(cam.y);
                setPitch(cam.p);
              }}
              className="min-h-[30px] px-2.5 rounded-xl text-[11px] font-semibold bg-white border border-hbs-blue/15 hover:border-hbs-blue/40 cursor-pointer"
            >
              {cam.lbl}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <KitButton size="sm" variant="ghost" aria-label="Vergrößern" onClick={() => setZoom((z) => Math.min(1.6, z + 0.15))}>
            <ZoomIn className="w-4 h-4" />
          </KitButton>
          <KitButton size="sm" variant="ghost" aria-label="Verkleinern" onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))}>
            <ZoomOut className="w-4 h-4" />
          </KitButton>
          <KitButton
            size="sm"
            variant="ghost"
            aria-label="Kamera zurücksetzen"
            onClick={() => {
              setYaw(-32);
              setPitch(24);
              setZoom(1);
            }}
          >
            <RotateCcw className="w-4 h-4" />
          </KitButton>
        </div>
      </div>

      <div
        className="rounded-2xl border border-hbs-blue/15 bg-white p-2 overflow-hidden touch-none"
        onPointerDown={(e) => {
          dragRef.current = { x: e.clientX, y: e.clientY, yaw, pitch };
          (e.currentTarget as HTMLDivElement).setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          setYaw(dragRef.current.yaw + (e.clientX - dragRef.current.x) * 0.55);
          setPitch(Math.max(-80, Math.min(80, dragRef.current.pitch + (e.clientY - dragRef.current.y) * 0.45)));
        }}
        onPointerUp={() => {
          dragRef.current = null;
        }}
      >
        <svg ref={svgRef} viewBox="0 0 640 420" className="w-full h-auto max-h-[440px] select-none cursor-grab active:cursor-grabbing">
          <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
          {blocks.map((b) => {
            const isSel = b.id === selected?.id;
            const x0 = b.x - b.w / 2;
            const x1 = b.x + b.w / 2;
            const z0 = -b.d / 2;
            const z1 = b.d / 2;
            const y0 = b.y;
            const y1 = b.y + b.h;

            const v = [
              project(x0, y0, z0),
              project(x1, y0, z0),
              project(x1, y0, z1),
              project(x0, y0, z1),
              project(x0, y1, z0),
              project(x1, y1, z0),
              project(x1, y1, z1),
              project(x0, y1, z1),
            ];
            const apex = project(b.x, y1, 0);
            const cTop = project(b.x, y1, 0);
            const cBot = project(b.x, y0, 0);

            const boxFaces = [
              { id: 'bot', idx: [0, 1, 2, 3], fill: fillSide },
              { id: 'back', idx: [0, 1, 5, 4], fill: fillSide },
              { id: 'left', idx: [0, 3, 7, 4], fill: fillSide },
              { id: 'right', idx: [1, 2, 6, 5], fill: fillSide },
              { id: 'front', idx: [3, 2, 6, 7], fill: fillFront },
              { id: 'top', idx: [4, 5, 6, 7], fill: fillTop },
            ].sort((fA, fB) => {
              const zA = fA.idx.reduce((s, k) => s + v[k].zDepth, 0) / 4;
              const zB = fB.idx.reduce((s, k) => s + v[k].zDepth, 0) / 4;
              return zA - zB;
            });

            return (
              <g
                key={b.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedId(b.id);
                }}
                style={{ cursor: 'pointer' }}
                stroke={isSel ? '#0B7BA7' : stroke}
                strokeWidth={isSel ? 2.4 : 1.8}
                strokeDasharray={b.cut ? '5 4' : undefined}
              >
                {b.kind === 'box' &&
                  boxFaces.map((f) => (
                    <polygon
                      key={f.id}
                      points={f.idx.map((k) => `${v[k].px.toFixed(1)},${v[k].py.toFixed(1)}`).join(' ')}
                      fill={b.cut ? '#FFFFFF' : f.fill}
                      fillOpacity={0.92}
                    />
                  ))}
                {b.kind === 'pyramid' && (
                  <>
                    <polygon points={`${v[0].px},${v[0].py} ${v[1].px},${v[1].py} ${apex.px},${apex.py}`} fill={fillSide} fillOpacity={0.85} />
                    <polygon points={`${v[3].px},${v[3].py} ${v[2].px},${v[2].py} ${apex.px},${apex.py}`} fill={fillFront} fillOpacity={0.9} />
                    <polygon points={`${v[2].px},${v[2].py} ${v[1].px},${v[1].py} ${apex.px},${apex.py}`} fill={fillSide} fillOpacity={0.9} />
                    <polygon points={`${v[0].px},${v[0].py} ${v[3].px},${v[3].py} ${apex.px},${apex.py}`} fill={fillFront} fillOpacity={0.82} />
                  </>
                )}
                {b.kind === 'cylinder' && (
                  <>
                    <rect
                      x={cBot.px - (b.w * scale) / 2}
                      y={cTop.py}
                      width={b.w * scale}
                      height={Math.max(8, cBot.py - cTop.py)}
                      fill={fillFront}
                    />
                    <ellipse
                      cx={cTop.px}
                      cy={cTop.py}
                      rx={(b.w * scale) / 2}
                      ry={Math.max(6, (b.d * scale) * 0.24)}
                      fill={fillTop}
                    />
                  </>
                )}
                {b.kind === 'cone' && (
                  <>
                    <polygon
                      points={`${cBot.px - (b.w * scale) / 2},${cBot.py} ${cBot.px + (b.w * scale) / 2},${cBot.py} ${apex.px},${apex.py}`}
                      fill={fillFront}
                    />
                    <ellipse
                      cx={cBot.px}
                      cy={cBot.py}
                      rx={(b.w * scale) / 2}
                      ry={Math.max(5, (b.d * scale) * 0.22)}
                      fill="none"
                    />
                  </>
                )}
                <text
                  x={v[5].px + 10}
                  y={(v[1].py + v[5].py) / 2}
                  stroke="none"
                  fill={stroke}
                  fontSize={11 * fontScale}
                  fontWeight={600}
                >
                  {blankMode ? '___' : `${b.w}×${b.d}×${b.h} cm${b.cut ? ' (−)' : ''}`}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="text-[11px] text-hbs-slate-muted text-center">
          Tipp: Ziehe mit Maus oder Finger über den Körper, um die 3D-Ansicht frei zu drehen.
        </p>
      </div>

      {selected && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-hbs-bg p-3 rounded-xl border border-hbs-blue/15">
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted">Breite / d (cm)</label>
            <input
              type="number"
              step={0.5}
              value={selected.w}
              onChange={(e) => updateBlock(selected.id, { w: Number(e.target.value) })}
              className="w-full min-h-[36px] px-2 rounded-lg bg-white border border-hbs-blue/20 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted">Höhe (cm)</label>
            <input
              type="number"
              step={0.5}
              value={selected.h}
              onChange={(e) => updateBlock(selected.id, { h: Number(e.target.value) })}
              className="w-full min-h-[36px] px-2 rounded-lg bg-white border border-hbs-blue/20 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted">Tiefe (cm)</label>
            <input
              type="number"
              step={0.5}
              value={selected.d}
              onChange={(e) => updateBlock(selected.id, { d: Number(e.target.value) })}
              className="w-full min-h-[36px] px-2 rounded-lg bg-white border border-hbs-blue/20 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-hbs-slate-muted">Ebene Y (cm)</label>
            <input
              type="number"
              step={0.5}
              value={selected.y}
              onChange={(e) => updateBlock(selected.id, { y: Number(e.target.value) })}
              className="w-full min-h-[36px] px-2 rounded-lg bg-white border border-hbs-blue/20 text-xs"
            />
          </div>
          <div className="flex items-end">
            <KitButton
              size="sm"
              variant="ghost"
              disabled={blocks.length <= 1}
              onClick={() => {
                const rest = blocks.filter((b) => b.id !== selected.id);
                onChange({ ...params, blocks: rest });
                setSelectedId(rest[0]?.id || '');
              }}
              className="w-full text-red-600"
            >
              <Trash2 className="w-3.5 h-3.5" /> Löschen
            </KitButton>
          </div>
        </div>
      )}
    </div>
  );
};
