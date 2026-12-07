import React, { useRef } from 'react';
import { FigureRenderContext } from '../types/figure';

export const DraggableLabel: React.FC<{
  id: string;
  x: number;
  y: number;
  text: string;
  ctx: FigureRenderContext;
  color?: string;
  fontSize?: number;
  fontWeight?: number | string;
  fontStyle?: 'normal' | 'italic';
  anchor?: 'start' | 'middle' | 'end';
  blankable?: boolean;
  blankText?: string;
}> = ({
  id,
  x,
  y,
  text,
  ctx,
  color,
  fontSize = 14,
  fontWeight = 600,
  fontStyle = 'normal',
  anchor = 'middle',
  blankable = true,
  blankText = '____',
}) => {
  const dragRef = useRef<{ startX: number; startY: number; origDx: number; origDy: number; moved: boolean } | null>(null);
  const offset = ctx.labelOffsets[id] || { dx: 0, dy: 0, hidden: false };
  const finalX = x + offset.dx;
  const finalY = y + offset.dy;
  const isBlank = blankable && (ctx.blankMode || offset.hidden);
  const display = isBlank ? blankText : text;
  const scaledSize = Math.round(fontSize * ctx.fontScale);

  const handlePointerDown = (e: React.PointerEvent<SVGGElement>) => {
    e.stopPropagation();
    (e.currentTarget as SVGGElement).setPointerCapture?.(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origDx: offset.dx,
      origDy: offset.dy,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGGElement>) => {
    if (!dragRef.current) return;
    const dxScreen = e.clientX - dragRef.current.startX;
    const dyScreen = e.clientY - dragRef.current.startY;
    if (Math.abs(dxScreen) > 3 || Math.abs(dyScreen) > 3) {
      dragRef.current.moved = true;
    }
    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const vb = (svg.getAttribute('viewBox') || '0 0 640 420').split(/\s+/).map(Number);
    const scaleX = (vb[2] || 640) / Math.max(1, rect.width);
    const scaleY = (vb[3] || 420) / Math.max(1, rect.height);
    ctx.onLabelDrag(
      id,
      Math.round(dragRef.current.origDx + dxScreen * scaleX),
      Math.round(dragRef.current.origDy + dyScreen * scaleY)
    );
  };

  const handlePointerUp = (e: React.PointerEvent<SVGGElement>) => {
    if (dragRef.current && !dragRef.current.moved && e.altKey && blankable) {
      ctx.onToggleLabelBlank(id);
    }
    dragRef.current = null;
  };

  if (!text && !isBlank) return null;

  return (
    <g
      transform={`translate(${finalX}, ${finalY})`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{ cursor: 'grab', userSelect: 'none' }}
    >
      <text
        x={0}
        y={0}
        textAnchor={anchor}
        dominantBaseline="central"
        fontSize={scaledSize}
        fontWeight={fontWeight}
        fontStyle={fontStyle}
        fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
        stroke="#FFFFFF"
        strokeWidth={4}
        strokeLinejoin="round"
        paintOrder="stroke"
        fill={isBlank ? ctx.palette.muted : color || ctx.palette.ink}
      >
        {display}
      </text>
    </g>
  );
};

export const SvgArrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  strokeWidth?: number;
  headSize?: number;
  dashed?: boolean;
}> = ({ x1, y1, x2, y2, color, strokeWidth = 2.4, headSize = 9, dashed = false }) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return null;
  const angle = Math.atan2(dy, dx);
  const hx = x2 - Math.cos(angle) * (headSize * 0.7);
  const hy = y2 - Math.sin(angle) * (headSize * 0.7);
  const leftX = x2 - Math.cos(angle - Math.PI / 6) * headSize;
  const leftY = y2 - Math.sin(angle - Math.PI / 6) * headSize;
  const rightX = x2 - Math.cos(angle + Math.PI / 6) * headSize;
  const rightY = y2 - Math.sin(angle + Math.PI / 6) * headSize;

  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={hx}
        y2={hy}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={dashed ? '6 4' : undefined}
        strokeLinecap="round"
      />
      <polygon points={`${x2},${y2} ${leftX},${leftY} ${rightX},${rightY}`} fill={color} />
    </g>
  );
};

export const SvgRightAngle: React.FC<{
  vx: number;
  vy: number;
  angle1: number;
  angle2: number;
  size?: number;
  color: string;
}> = ({ vx, vy, angle1, angle2, size = 14, color }) => {
  const p1x = vx + Math.cos(angle1) * size;
  const p1y = vy + Math.sin(angle1) * size;
  const p2x = vx + Math.cos(angle2) * size;
  const p2y = vy + Math.sin(angle2) * size;
  const px = p1x + Math.cos(angle2) * size;
  const py = p1y + Math.sin(angle2) * size;
  return (
    <path
      d={`M ${p1x} ${p1y} L ${px} ${py} L ${p2x} ${p2y}`}
      fill="none"
      stroke={color}
      strokeWidth={1.6}
    />
  );
};

export const SvgAngleArc: React.FC<{
  vx: number;
  vy: number;
  startAngle: number;
  endAngle: number;
  radius?: number;
  color: string;
  fill?: string;
}> = ({ vx, vy, startAngle, endAngle, radius = 26, color, fill = 'none' }) => {
  let diff = endAngle - startAngle;
  while (diff < 0) diff += Math.PI * 2;
  while (diff > Math.PI * 2) diff -= Math.PI * 2;
  const largeArc = diff > Math.PI ? 1 : 0;
  const x1 = vx + Math.cos(startAngle) * radius;
  const y1 = vy + Math.sin(startAngle) * radius;
  const x2 = vx + Math.cos(endAngle) * radius;
  const y2 = vy + Math.sin(endAngle) * radius;

  const d =
    fill !== 'none'
      ? `M ${vx} ${vy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`
      : `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;

  return <path d={d} fill={fill} stroke={color} strokeWidth={1.6} />;
};

export interface AxesBox {
  x: number;
  y: number;
  w: number;
  h: number;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xStep?: number;
  yStep?: number;
  xLabel?: string;
  yLabel?: string;
  showGrid?: boolean;
  commaDecimal?: boolean;
}

export function mapToSvg(val: number, min: number, max: number, startPx: number, spanPx: number): number {
  if (max === min) return startPx + spanPx / 2;
  return startPx + ((val - min) / (max - min)) * spanPx;
}

export function fmtTick(v: number, comma = true): string {
  const clean = Math.abs(v) < 1e-9 ? 0 : Number(v.toFixed(2));
  return comma ? String(clean).replace('.', ',') : String(clean);
}

export const SvgAxes: React.FC<{
  box: AxesBox;
  ctx: FigureRenderContext;
  zeroAxes?: boolean;
}> = ({ box, ctx, zeroAxes = true }) => {
  const {
    x,
    y,
    w,
    h,
    xMin,
    xMax,
    yMin,
    yMax,
    xStep = Math.max(1, Math.round((xMax - xMin) / 10)),
    yStep = Math.max(1, Math.round((yMax - yMin) / 8)),
    xLabel = 'x',
    yLabel = 'y',
    showGrid = true,
    commaDecimal = true,
  } = box;

  const toX = (xv: number) => mapToSvg(xv, xMin, xMax, x, w);
  const toY = (yv: number) => mapToSvg(yv, yMin, yMax, y + h, -h);

  const axisY = zeroAxes && yMin <= 0 && yMax >= 0 ? toY(0) : y + h;
  const axisX = zeroAxes && xMin <= 0 && xMax >= 0 ? toX(0) : x;

  const xTicks: number[] = [];
  const startXt = Math.ceil(xMin / xStep) * xStep;
  for (let xv = startXt; xv <= xMax + 1e-6; xv += xStep) {
    xTicks.push(Number(xv.toFixed(4)));
  }

  const yTicks: number[] = [];
  const startYt = Math.ceil(yMin / yStep) * yStep;
  for (let yv = startYt; yv <= yMax + 1e-6; yv += yStep) {
    yTicks.push(Number(yv.toFixed(4)));
  }

  return (
    <g>
      {showGrid && (
        <g stroke={ctx.palette.grid} strokeWidth={1}>
          {xTicks.map((xv) => (
            <line key={`gx-${xv}`} x1={toX(xv)} y1={y} x2={toX(xv)} y2={y + h} />
          ))}
          {yTicks.map((yv) => (
            <line key={`gy-${yv}`} x1={x} y1={toY(yv)} x2={x + w} y2={toY(yv)} />
          ))}
        </g>
      )}

      {/* Achsen */}
      <SvgArrow x1={x - 6} y1={axisY} x2={x + w + 14} y2={axisY} color={ctx.palette.ink} strokeWidth={2} headSize={8} />
      <SvgArrow x1={axisX} y1={y + h + 6} x2={axisX} y2={y - 14} color={ctx.palette.ink} strokeWidth={2} headSize={8} />

      {/* X-Ticks */}
      {xTicks.map((xv) => {
        if (zeroAxes && Math.abs(xv) < 1e-6 && xMin < 0 && yMin < 0) return null;
        const px = toX(xv);
        return (
          <g key={`xt-${xv}`}>
            <line x1={px} y1={axisY - 4} x2={px} y2={axisY + 4} stroke={ctx.palette.ink} strokeWidth={1.4} />
            <text
              x={px}
              y={axisY + 16}
              textAnchor="middle"
              fontSize={Math.round(11 * ctx.fontScale)}
              fill={ctx.palette.muted}
              fontFamily="Geist Mono, monospace"
            >
              {fmtTick(xv, commaDecimal)}
            </text>
          </g>
        );
      })}

      {/* Y-Ticks */}
      {yTicks.map((yv) => {
        if (zeroAxes && Math.abs(yv) < 1e-6) return null;
        const py = toY(yv);
        return (
          <g key={`yt-${yv}`}>
            <line x1={axisX - 4} y1={py} x2={axisX + 4} y2={py} stroke={ctx.palette.ink} strokeWidth={1.4} />
            <text
              x={axisX - 9}
              y={py + 4}
              textAnchor="end"
              fontSize={Math.round(11 * ctx.fontScale)}
              fill={ctx.palette.muted}
              fontFamily="Geist Mono, monospace"
            >
              {fmtTick(yv, commaDecimal)}
            </text>
          </g>
        );
      })}

      {xLabel && (
        <DraggableLabel id="axis-x" x={x + w + 18} y={axisY + 14} text={xLabel} ctx={ctx} fontSize={13} fontStyle="italic" blankable={false} />
      )}
      {yLabel && (
        <DraggableLabel id="axis-y" x={axisX + 16} y={y - 14} text={yLabel} ctx={ctx} fontSize={13} fontStyle="italic" blankable={false} />
      )}
    </g>
  );
};

export type DinSymbolKind =
  | 'battery'
  | 'resistor'
  | 'bulb'
  | 'switch-open'
  | 'switch-closed'
  | 'ammeter'
  | 'voltmeter'
  | 'capacitor'
  | 'diode'
  | 'led'
  | 'motor'
  | 'fuse';

export const SvgDinCircuitSymbol: React.FC<{
  kind: DinSymbolKind;
  x: number;
  y: number;
  angleDeg?: number;
  color?: string;
  label?: string;
}> = ({ kind, x, y, angleDeg = 0, color = '#091D2E', label }) => {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${angleDeg})`}>
      {kind === 'battery' && (
        <g stroke={color} strokeWidth={2.2}>
          <rect x={-10} y={-18} width={20} height={36} fill="#FFFFFF" stroke="none" />
          <line x1={-26} y1={0} x2={-6} y2={0} />
          <line x1={-6} y1={-16} x2={-6} y2={16} strokeWidth={2.6} />
          <line x1={6} y1={-8} x2={6} y2={8} strokeWidth={4} />
          <line x1={6} y1={0} x2={26} y2={0} />
          <text x={-14} y={-14} fontSize={11} fontWeight={700} fill={color} stroke="none">+</text>
        </g>
      )}
      {kind === 'resistor' && (
        <g stroke={color} strokeWidth={2.2} fill="#FFFFFF">
          <line x1={-28} y1={0} x2={-18} y2={0} />
          <rect x={-18} y={-8} width={36} height={16} rx={1} />
          <line x1={18} y1={0} x2={28} y2={0} />
        </g>
      )}
      {kind === 'bulb' && (
        <g stroke={color} strokeWidth={2.2} fill="#FFFFFF">
          <line x1={-28} y1={0} x2={-14} y2={0} />
          <circle cx={0} cy={0} r={14} />
          <line x1={-10} y1={-10} x2={10} y2={10} />
          <line x1={-10} y1={10} x2={10} y2={-10} />
          <line x1={14} y1={0} x2={28} y2={0} />
        </g>
      )}
      {kind === 'switch-open' && (
        <g stroke={color} strokeWidth={2.2} fill="#FFFFFF">
          <rect x={-12} y={-16} width={24} height={24} fill="#FFFFFF" stroke="none" />
          <line x1={-26} y1={0} x2={-12} y2={0} />
          <circle cx={-12} cy={0} r={3} />
          <line x1={-10} y1={-2} x2={11} y2={-14} />
          <circle cx={12} cy={0} r={3} />
          <line x1={15} y1={0} x2={26} y2={0} />
        </g>
      )}
      {kind === 'switch-closed' && (
        <g stroke={color} strokeWidth={2.2} fill="#FFFFFF">
          <line x1={-26} y1={0} x2={-12} y2={0} />
          <circle cx={-12} cy={0} r={3} />
          <line x1={-9} y1={0} x2={9} y2={0} />
          <circle cx={12} cy={0} r={3} />
          <line x1={15} y1={0} x2={26} y2={0} />
        </g>
      )}
      {(kind === 'ammeter' || kind === 'voltmeter' || kind === 'motor') && (
        <g stroke={color} strokeWidth={2.2} fill="#FFFFFF">
          <line x1={-28} y1={0} x2={-14} y2={0} />
          <circle cx={0} cy={0} r={14} />
          <line x1={14} y1={0} x2={28} y2={0} />
          <text
            x={0}
            y={1}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={13}
            fontWeight={800}
            fill={color}
            stroke="none"
          >
            {kind === 'ammeter' ? 'A' : kind === 'voltmeter' ? 'V' : 'M'}
          </text>
        </g>
      )}
      {kind === 'capacitor' && (
        <g stroke={color} strokeWidth={2.2}>
          <line x1={-26} y1={0} x2={-4} y2={0} />
          <line x1={-4} y1={-14} x2={-4} y2={14} strokeWidth={2.6} />
          <line x1={4} y1={-14} x2={4} y2={14} strokeWidth={2.6} />
          <line x1={4} y1={0} x2={26} y2={0} />
        </g>
      )}
      {(kind === 'diode' || kind === 'led') && (
        <g stroke={color} strokeWidth={2.2} fill="#FFFFFF">
          <line x1={-26} y1={0} x2={-10} y2={0} />
          <polygon points="-10,-11 -10,11 10,0" fill={color} />
          <line x1={10} y1={-11} x2={10} y2={11} strokeWidth={2.6} />
          <line x1={10} y1={0} x2={26} y2={0} />
          {kind === 'led' && (
            <>
              <line x1={0} y1={-14} x2={7} y2={-22} strokeWidth={1.6} />
              <line x1={6} y1={-12} x2={13} y2={-20} strokeWidth={1.6} />
            </>
          )}
        </g>
      )}
      {kind === 'fuse' && (
        <g stroke={color} strokeWidth={2.2} fill="#FFFFFF">
          <line x1={-28} y1={0} x2={-18} y2={0} />
          <rect x={-18} y={-8} width={36} height={16} />
          <line x1={-18} y1={0} x2={18} y2={0} strokeWidth={1.6} />
          <line x1={18} y1={0} x2={28} y2={0} />
        </g>
      )}
      {label && (
        <text
          x={0}
          y={26}
          textAnchor="middle"
          fontSize={12}
          fontWeight={600}
          fill={color}
          stroke="none"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          {label}
        </text>
      )}
    </g>
  );
};
