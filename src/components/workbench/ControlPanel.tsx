import React, { useMemo } from 'react';
import { ControlSpec } from '../../types/figure';
import { KitCheckbox } from '../ui/Primitives';

interface ControlPanelProps {
  controls: ControlSpec[];
  params: Record<string, any>;
  onChange: (key: string, value: any) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ controls, params, onChange }) => {
  const visibleControls = useMemo(
    () => controls.filter((c) => !c.showIf || c.showIf(params)),
    [controls, params]
  );

  const grouped = useMemo(() => {
    const map = new Map<string, ControlSpec[]>();
    for (const c of visibleControls) {
      const grp = c.group || 'Einstellungen';
      if (!map.has(grp)) map.set(grp, []);
      map.get(grp)!.push(c);
    }
    return Array.from(map.entries());
  }, [visibleControls]);

  return (
    <div className="space-y-4">
      {grouped.map(([groupName, items]) => (
        <div key={groupName} className="hbs-subcard p-3.5 sm:p-4 space-y-3">
          <div className="font-mono-geist text-[11px] uppercase tracking-[0.14em] text-hbs-slate-muted font-semibold">
            {groupName}
          </div>
          <div className="space-y-3">
            {items.map((ctrl) => {
              const val = params[ctrl.key];
              if (ctrl.type === 'checkbox') {
                return (
                  <div key={ctrl.key} className="-mx-1">
                    <KitCheckbox
                      checked={Boolean(val)}
                      onChange={(next) => onChange(ctrl.key, next)}
                      title={ctrl.label}
                      description={ctrl.hint}
                    />
                  </div>
                );
              }

              if (ctrl.type === 'radio' && ctrl.options) {
                return (
                  <div key={ctrl.key} className="space-y-1.5">
                    <label className="block text-xs font-semibold text-hbs-slate-dark">
                      {ctrl.label}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {ctrl.options.map((opt) => {
                        const active = String(val) === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => onChange(ctrl.key, opt.value)}
                            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                              active
                                ? 'bg-hbs-blue text-white border-hbs-blue shadow-sm'
                                : 'bg-white text-hbs-slate-dark border-hbs-blue/15 hover:border-hbs-blue/40'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                    {ctrl.hint && <p className="text-[11px] text-hbs-slate-muted">{ctrl.hint}</p>}
                  </div>
                );
              }

              if (ctrl.type === 'select' && ctrl.options) {
                return (
                  <div key={ctrl.key} className="space-y-1">
                    <label
                      htmlFor={`ctrl-${ctrl.key}`}
                      className="block text-xs font-semibold text-hbs-slate-dark"
                    >
                      {ctrl.label}
                    </label>
                    <select
                      id={`ctrl-${ctrl.key}`}
                      value={String(val ?? '')}
                      onChange={(e) => onChange(ctrl.key, e.target.value)}
                      className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-hbs-blue/20 text-sm text-hbs-slate-dark focus:outline-none focus:ring-2 focus:ring-hbs-blue/40"
                    >
                      {ctrl.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    {ctrl.hint && <p className="text-[11px] text-hbs-slate-muted">{ctrl.hint}</p>}
                  </div>
                );
              }

              if (ctrl.type === 'slider') {
                const num = Number(val ?? ctrl.min ?? 0);
                return (
                  <div key={ctrl.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor={`ctrl-${ctrl.key}`} className="font-semibold text-hbs-slate-dark">
                        {ctrl.label}
                      </label>
                      <span className="font-mono-geist text-hbs-blue-deep font-semibold tabular-nums">
                        {String(num).replace('.', ',')}
                        {ctrl.unit ? ` ${ctrl.unit}` : ''}
                      </span>
                    </div>
                    <input
                      id={`ctrl-${ctrl.key}`}
                      type="range"
                      min={ctrl.min ?? 0}
                      max={ctrl.max ?? 100}
                      step={ctrl.step ?? 1}
                      value={num}
                      onChange={(e) => onChange(ctrl.key, Number(e.target.value))}
                      className="w-full accent-[#0B7BA7] h-2 cursor-pointer"
                    />
                    {ctrl.hint && <p className="text-[11px] text-hbs-slate-muted">{ctrl.hint}</p>}
                  </div>
                );
              }

              if (ctrl.type === 'number') {
                return (
                  <div key={ctrl.key} className="space-y-1">
                    <label
                      htmlFor={`ctrl-${ctrl.key}`}
                      className="block text-xs font-semibold text-hbs-slate-dark"
                    >
                      {ctrl.label} {ctrl.unit ? <span className="text-hbs-slate-muted">({ctrl.unit})</span> : null}
                    </label>
                    <input
                      id={`ctrl-${ctrl.key}`}
                      type="number"
                      min={ctrl.min}
                      max={ctrl.max}
                      step={ctrl.step ?? 'any'}
                      value={val ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value;
                        onChange(ctrl.key, raw === '' ? '' : Number(raw));
                      }}
                      className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-hbs-blue/20 text-sm text-hbs-slate-dark tabular-nums focus:outline-none focus:ring-2 focus:ring-hbs-blue/40"
                    />
                    {ctrl.hint && <p className="text-[11px] text-hbs-slate-muted">{ctrl.hint}</p>}
                  </div>
                );
              }

              if (ctrl.type === 'textarea') {
                return (
                  <div key={ctrl.key} className="space-y-1">
                    <label
                      htmlFor={`ctrl-${ctrl.key}`}
                      className="block text-xs font-semibold text-hbs-slate-dark"
                    >
                      {ctrl.label}
                    </label>
                    <textarea
                      id={`ctrl-${ctrl.key}`}
                      rows={3}
                      value={String(val ?? '')}
                      placeholder={ctrl.placeholder}
                      onChange={(e) => onChange(ctrl.key, e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-white border border-hbs-blue/20 text-xs sm:text-sm text-hbs-slate-dark font-mono-geist focus:outline-none focus:ring-2 focus:ring-hbs-blue/40"
                    />
                    {ctrl.hint && <p className="text-[11px] text-hbs-slate-muted">{ctrl.hint}</p>}
                  </div>
                );
              }

              return (
                <div key={ctrl.key} className="space-y-1">
                  <label
                    htmlFor={`ctrl-${ctrl.key}`}
                    className="block text-xs font-semibold text-hbs-slate-dark"
                  >
                    {ctrl.label}
                  </label>
                  <input
                    id={`ctrl-${ctrl.key}`}
                    type={ctrl.type === 'color' ? 'color' : 'text'}
                    value={String(val ?? '')}
                    placeholder={ctrl.placeholder}
                    onChange={(e) => onChange(ctrl.key, e.target.value)}
                    className={`w-full min-h-[42px] px-3 rounded-xl bg-white border border-hbs-blue/20 text-sm text-hbs-slate-dark focus:outline-none focus:ring-2 focus:ring-hbs-blue/40 ${
                      ctrl.type === 'color' ? 'p-1 cursor-pointer' : ''
                    }`}
                  />
                  {ctrl.hint && <p className="text-[11px] text-hbs-slate-muted">{ctrl.hint}</p>}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
