import React, { useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { FigureColorMode, LabelSize } from '../../../types/figure';
import { KitButton, SegmentedControl } from '../../../components/ui/Primitives';

interface AtomNode {
  id: string;
  el: string;
  x: number;
  y: number;
}

interface BondEdge {
  id: string;
  a: string;
  b: string;
  order: 1 | 2 | 3;
}

type ViewStyle = 'skeletal' | 'carbons' | 'condensed' | 'full';

const DEFAULT_ATOMS: AtomNode[] = [
  { id: 'a1', el: 'C', x: 180, y: 210 },
  { id: 'a2', el: 'C', x: 245, y: 172 },
  { id: 'a3', el: 'C', x: 310, y: 210 },
  { id: 'a4', el: 'C', x: 375, y: 172 },
  { id: 'a5', el: 'O', x: 375, y: 100 },
  { id: 'a6', el: 'O', x: 440, y: 210 },
];

const DEFAULT_BONDS: BondEdge[] = [
  { id: 'b1', a: 'a1', b: 'a2', order: 1 },
  { id: 'b2', a: 'a2', b: 'a3', order: 1 },
  { id: 'b3', a: 'a3', b: 'a4', order: 1 },
  { id: 'b4', a: 'a4', b: 'a5', order: 2 },
  { id: 'b5', a: 'a4', b: 'a6', order: 1 },
];

export const OrganicStructureEditor: React.FC<{
  params: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  colorMode: FigureColorMode;
  blankMode: boolean;
  labelSize: LabelSize;
  svgRef: React.RefObject<SVGSVGElement | null>;
}> = ({ params, onChange, colorMode, blankMode, labelSize, svgRef }) => {
  const atoms: AtomNode[] = Array.isArray(params.atoms) ? params.atoms : DEFAULT_ATOMS;
  const bonds: BondEdge[] = Array.isArray(params.bonds) ? params.bonds : DEFAULT_BONDS;
  const viewStyle: ViewStyle = params.viewStyle || 'skeletal';
  const caption: string = params.caption ?? 'Butansäure';
  const numberCarbons: boolean = Boolean(params.numberCarbons);
  const labelCh3Ends: boolean = Boolean(params.labelCh3Ends);

  const [mode, setMode] = useState<'draw' | 'move' | 'delete'>('draw');
  const [activeEl, setActiveEl] = useState<string>('C');
  const [bondOrder, setBondOrder] = useState<1 | 2 | 3>(1);
  const [connectFrom, setConnectFrom] = useState<string | null>(null);
  const [dragAtomId, setDragAtomId] = useState<string | null>(null);
  const fontScale = labelSize === 'small' ? 0.85 : labelSize === 'large' ? 1.2 : 1;

  const addRing = (sides: 5 | 6, aromatic = false) => {
    const cx = 320;
    const cy = 220;
    const r = 56;
    const baseIdx = Date.now();
    const newAtoms: AtomNode[] = [];
    const newBonds: BondEdge[] = [];
    for (let i = 0; i < sides; i++) {
      const a = -Math.PI / 2 + (i / sides) * Math.PI * 2;
      newAtoms.push({
        id: `r-${baseIdx}-${i}`,
        el: 'C',
        x: Math.round(cx + Math.cos(a) * r),
        y: Math.round(cy + Math.sin(a) * r),
      });
    }
    for (let i = 0; i < sides; i++) {
      const next = (i + 1) % sides;
      newBonds.push({
        id: `rb-${baseIdx}-${i}`,
        a: newAtoms[i].id,
        b: newAtoms[next].id,
        order: aromatic && i % 2 === 0 ? 2 : 1,
      });
    }
    onChange({ ...params, atoms: [...atoms, ...newAtoms], bonds: [...bonds, ...newBonds] });
  };

  const toSvgCoords = (e: React.PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * 640),
      y: Math.round(((e.clientY - rect.top) / rect.height) * 420),
    };
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const { x, y } = toSvgCoords(e);
    const hit = atoms.find((a) => Math.hypot(a.x - x, a.y - y) < 20);
    if (mode === 'delete') {
      if (hit) {
        onChange({
          ...params,
          atoms: atoms.filter((a) => a.id !== hit.id),
          bonds: bonds.filter((b) => b.a !== hit.id && b.b !== hit.id),
        });
        setConnectFrom(null);
      }
      return;
    }
    if (mode === 'move') {
      if (hit) setDragAtomId(hit.id);
      return;
    }
    if (hit) {
      if (connectFrom && connectFrom !== hit.id) {
        onChange({
          ...params,
          bonds: [...bonds, { id: `b-${Date.now()}`, a: connectFrom, b: hit.id, order: bondOrder }],
        });
        setConnectFrom(null);
      } else {
        setConnectFrom(hit.id);
      }
      return;
    }
    const newId = `a-${Date.now()}`;
    const nextAtoms = [...atoms, { id: newId, el: activeEl, x, y }];
    const nextBonds = connectFrom
      ? [...bonds, { id: `b-${Date.now()}`, a: connectFrom, b: newId, order: bondOrder }]
      : bonds;
    onChange({ ...params, atoms: nextAtoms, bonds: nextBonds });
    setConnectFrom(newId);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (mode !== 'move' || !dragAtomId) return;
    const { x, y } = toSvgCoords(e);
    onChange({
      ...params,
      atoms: atoms.map((a) => (a.id === dragAtomId ? { ...a, x, y } : a)),
    });
  };

  const valenceH = (atom: AtomNode) => {
    const maxVal = atom.el === 'C' ? 4 : atom.el === 'N' || atom.el === 'P' ? 3 : atom.el === 'O' || atom.el === 'S' ? 2 : 1;
    const used = bonds
      .filter((b) => b.a === atom.id || b.b === atom.id)
      .reduce((s, b) => s + b.order, 0);
    return Math.max(0, maxVal - used);
  };

  const ink = colorMode === 'bw' ? '#111827' : '#091D2E';
  let cCounter = 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-hbs-bg p-2.5 rounded-xl border border-hbs-blue/15">
        <SegmentedControl
          compact
          layoutGroupId="org-view-style"
          ariaLabel="Strukturdarstellung"
          value={viewStyle}
          onChange={(v) => onChange({ ...params, viewStyle: v })}
          options={[
            { id: 'skeletal', label: 'Skelett' },
            { id: 'carbons', label: 'Mit C' },
            { id: 'condensed', label: 'Halbstruktur' },
            { id: 'full', label: 'Valenzstrich' },
          ]}
        />
        <div className="flex flex-wrap gap-1">
          {['C', 'H', 'O', 'N', 'S', 'P', 'F', 'Cl', 'Br', 'I'].map((el) => (
            <button
              key={el}
              type="button"
              onClick={() => { setActiveEl(el); setMode('draw'); }}
              className={`min-h-[34px] px-2 rounded-lg text-xs font-bold border cursor-pointer ${
                activeEl === el && mode === 'draw' ? 'bg-hbs-blue text-white border-hbs-blue' : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
              }`}
            >
              {el}
            </button>
          ))}
          {([1, 2, 3] as const).map((ord) => (
            <button
              key={ord}
              type="button"
              onClick={() => setBondOrder(ord)}
              className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold border cursor-pointer ${
                bondOrder === ord ? 'bg-hbs-teal text-white border-hbs-teal' : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
              }`}
            >
              {ord === 1 ? '—' : ord === 2 ? '=' : '≡'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 items-center">
          {(
            [
              { id: 'draw', lbl: 'Zeichnen' },
              { id: 'move', lbl: 'Verschieben' },
              { id: 'delete', lbl: 'Löschen' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`min-h-[34px] px-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                mode === m.id ? 'bg-hbs-slate-dark text-white border-hbs-slate-dark' : 'bg-white text-hbs-slate-dark border-hbs-blue/15'
              }`}
            >
              {m.lbl}
            </button>
          ))}
          <KitButton size="sm" variant="secondary" onClick={() => addRing(5)}>+ Cyclopentan</KitButton>
          <KitButton size="sm" variant="secondary" onClick={() => addRing(6)}>+ Cyclohexan</KitButton>
          <KitButton size="sm" variant="secondary" onClick={() => addRing(6, true)}>+ Benzol</KitButton>
          <KitButton size="sm" variant="ghost" onClick={() => onChange({ ...params, labelCh3Ends: !labelCh3Ends })}>
            {labelCh3Ends ? 'CH₃-Enden an' : 'CH₃-Enden aus'}
          </KitButton>
          <KitButton size="sm" variant="ghost" onClick={() => onChange({ ...params, numberCarbons: !numberCarbons })}>
            {numberCarbons ? 'C-Nummern an' : 'C-Nummern aus'}
          </KitButton>
        </div>
        <div className="flex gap-1.5">
          <KitButton size="sm" variant="ghost" onClick={() => onChange({ ...params, atoms: DEFAULT_ATOMS, bonds: DEFAULT_BONDS, caption: 'Butansäure' })}>
            <RotateCcw className="w-4 h-4" />
          </KitButton>
          <KitButton size="sm" variant="ghost" onClick={() => { onChange({ ...params, atoms: [], bonds: [] }); setConnectFrom(null); }}>
            <Trash2 className="w-4 h-4 text-red-600" />
          </KitButton>
        </div>
      </div>

      <div className="rounded-2xl border border-hbs-blue/15 bg-white p-2 overflow-hidden">
        <svg
          ref={svgRef}
          viewBox="0 0 640 420"
          onPointerDown={handleSvgPointerDown}
          onPointerMove={handleSvgPointerMove}
          onPointerUp={() => setDragAtomId(null)}
          className={`w-full h-auto max-h-[440px] select-none ${
            mode === 'move' ? 'cursor-grab' : mode === 'delete' ? 'cursor-not-allowed' : 'cursor-crosshair'
          }`}
        >
          <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
          {bonds.map((b) => {
            const a1 = atoms.find((a) => a.id === b.a);
            const a2 = atoms.find((a) => a.id === b.b);
            if (!a1 || !a2) return null;
            const dx = a2.x - a1.x;
            const dy = a2.y - a1.y;
            const len = Math.max(1, Math.hypot(dx, dy));
            const nx = (-dy / len) * 4;
            const ny = (dx / len) * 4;
            return (
              <g key={b.id} stroke={ink} strokeWidth={2.2}>
                {b.order === 1 && <line x1={a1.x} y1={a1.y} x2={a2.x} y2={a2.y} />}
                {b.order === 2 && (
                  <>
                    <line x1={a1.x + nx} y1={a1.y + ny} x2={a2.x + nx} y2={a2.y + ny} />
                    <line x1={a1.x - nx} y1={a1.y - ny} x2={a2.x - nx} y2={a2.y - ny} />
                  </>
                )}
                {b.order === 3 && (
                  <>
                    <line x1={a1.x} y1={a1.y} x2={a2.x} y2={a2.y} />
                    <line x1={a1.x + nx * 1.4} y1={a1.y + ny * 1.4} x2={a2.x + nx * 1.4} y2={a2.y + ny * 1.4} />
                    <line x1={a1.x - nx * 1.4} y1={a1.y - ny * 1.4} x2={a2.x - nx * 1.4} y2={a2.y - ny * 1.4} />
                  </>
                )}
              </g>
            );
          })}

          {atoms.map((a) => {
            if (a.el === 'C') cCounter++;
            const hCount = valenceH(a);
            const deg = bonds.filter((b) => b.a === a.id || b.b === a.id).length;
            const isTerminalCh3 = a.el === 'C' && deg === 1 && hCount === 3;
            const showC = a.el !== 'C' || viewStyle !== 'skeletal' || (labelCh3Ends && isTerminalCh3);
            const labelText =
              a.el === 'C'
                ? viewStyle === 'condensed' || (labelCh3Ends && isTerminalCh3)
                  ? `CH${hCount > 1 ? hCount : ''}`
                  : 'C'
                : hCount > 0 && viewStyle !== 'full'
                ? `${a.el}${hCount > 1 ? `H${hCount}` : 'H'}`
                : a.el;
            const isSel = a.id === connectFrom;

            return (
              <g key={a.id}>
                {viewStyle === 'full' &&
                  Array.from({ length: hCount }).map((_, hi) => {
                    const ang = (hi / Math.max(1, hCount)) * Math.PI * 2 - Math.PI / 2;
                    const hx = a.x + Math.cos(ang) * 32;
                    const hy = a.y + Math.sin(ang) * 32;
                    return (
                      <g key={hi}>
                        <line x1={a.x} y1={a.y} x2={hx} y2={hy} stroke={ink} strokeWidth={1.6} />
                        <circle cx={hx} cy={hy} r={9} fill="#FFFFFF" />
                        <text x={hx} y={hy + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={ink}>H</text>
                      </g>
                    );
                  })}

                {showC && (
                  <>
                    <circle cx={a.x} cy={a.y} r={13} fill="#FFFFFF" stroke={isSel ? '#0B7BA7' : 'none'} strokeWidth={2} />
                    <text
                      x={a.x}
                      y={a.y + 5}
                      textAnchor="middle"
                      fontSize={Math.round(14 * fontScale)}
                      fontWeight={700}
                      fill={a.el === 'O' ? '#DC2626' : a.el === 'N' ? '#0B7BA7' : ink}
                    >
                      {labelText}
                    </text>
                  </>
                )}
                {!showC && isSel && <circle cx={a.x} cy={a.y} r={7} fill="rgba(11,123,167,0.3)" stroke="#0B7BA7" />}
                {numberCarbons && a.el === 'C' && (
                  <text x={a.x} y={a.y - 16} textAnchor="middle" fontSize={10} fontWeight={700} fill="#00A896">
                    {cCounter}
                  </text>
                )}
              </g>
            );
          })}

          {caption && (
            <text x={320} y={388} textAnchor="middle" fontSize={15} fontWeight={700} fill={ink}>
              {blankMode ? '________________' : caption}
            </text>
          )}
        </svg>
      </div>

      <input
        type="text"
        value={caption}
        onChange={(e) => onChange({ ...params, caption: e.target.value })}
        placeholder="Molekülname / Bildunterschrift (z. B. Butansäure)"
        className="w-full min-h-[40px] px-3 rounded-xl bg-white border border-hbs-blue/20 text-xs sm:text-sm"
      />
    </div>
  );
};
