import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CloudUpload,
  Eye,
  EyeOff,
  Printer,
  Trash2,
} from 'lucide-react';
import { WorksheetItem } from '../../types/figure';
import { KitButton, SegmentedControl, StatusPill } from '../ui/Primitives';

interface WorksheetStudioProps {
  items: WorksheetItem[];
  title: string;
  subtitle: string;
  columns: 1 | 2 | 3;
  onTitleChange: (next: string) => void;
  onSubtitleChange: (next: string) => void;
  onColumnsChange: (next: 1 | 2 | 3) => void;
  onUpdateItem: (uid: string, patch: Partial<WorksheetItem>) => void;
  onMoveItem: (uid: string, dir: -1 | 1) => void;
  onRemoveItem: (uid: string) => void;
  onClear: () => void;
  onBack: () => void;
  onOpenCloudShare: () => void;
}

export const WorksheetStudio: React.FC<WorksheetStudioProps> = ({
  items,
  title,
  subtitle,
  columns,
  onTitleChange,
  onSubtitleChange,
  onColumnsChange,
  onUpdateItem,
  onMoveItem,
  onRemoveItem,
  onClear,
  onBack,
  onOpenCloudShare,
}) => {
  const [solutionView, setSolutionView] = React.useState(false);

  const gridCls =
    columns === 1 ? 'grid-cols-1' : columns === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-3';

  return (
    <div className="space-y-4">
      {/* Steuerleiste (im Druck ausgeblendet) */}
      <div className="hbs-card p-4 sm:p-5 space-y-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <KitButton variant="secondary" size="sm" onClick={onBack}>
              <ArrowLeft className="w-4 h-4" />
              <span>Zurück</span>
            </KitButton>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-outfit text-lg sm:text-xl font-semibold text-hbs-slate-dark">
                  Sammel-Arbeitsblatt (DIN A4 Druckstudio)
                </h1>
                <StatusPill tone="running" label={`${items.length} Figuren`} />
              </div>
              <p className="text-xs text-hbs-slate-muted">
                Ordne Figuren im Raster an, ergänze Aufgabenstellungen und drucke direkt als A4-Arbeitsblatt.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <KitButton variant="secondary" size="sm" onClick={() => setSolutionView((s) => !s)}>
              {solutionView ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{solutionView ? 'Schüleransicht' : 'Lösungs-Kopf'}</span>
            </KitButton>
            <KitButton variant="secondary" size="sm" onClick={onOpenCloudShare}>
              <CloudUpload className="w-4 h-4 text-hbs-blue" />
              <span>Speichern / Teilen</span>
            </KitButton>
            <KitButton variant="primary" size="sm" onClick={() => window.print()} disabled={items.length === 0}>
              <Printer className="w-4 h-4" />
              <span>A4 drucken / PDF</span>
            </KitButton>
            {items.length > 0 && (
              <KitButton variant="ghost" size="sm" onClick={onClear} aria-label="Arbeitsblatt leeren">
                <Trash2 className="w-4 h-4 text-red-600" />
              </KitButton>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Titel des Arbeitsblatts"
            className="md:col-span-5 min-h-[42px] px-3 rounded-xl bg-white border border-hbs-blue/20 text-sm font-semibold"
          />
          <input
            type="text"
            value={subtitle}
            onChange={(e) => onSubtitleChange(e.target.value)}
            placeholder="Klasse / Datum / Name-Zeile"
            className="md:col-span-4 min-h-[42px] px-3 rounded-xl bg-white border border-hbs-blue/20 text-sm"
          />
          <div className="md:col-span-3 flex justify-end">
            <SegmentedControl
              compact
              layoutGroupId="ws-cols"
              ariaLabel="Spaltenanzahl"
              value={String(columns)}
              onChange={(v) => onColumnsChange(Number(v) as 1 | 2 | 3)}
              options={[
                { id: '1', label: '1 Spalte' },
                { id: '2', label: '2 Spalten' },
                { id: '3', label: '3 Spalten' },
              ]}
            />
          </div>
        </div>
      </div>

      {/* A4 Druck-Container */}
      <div
        id="printable-worksheet"
        className="hbs-card bg-white p-6 sm:p-8 max-w-[960px] mx-auto space-y-6"
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b-2 border-hbs-slate-dark/80">
          <div>
            <h2 className="font-outfit text-xl sm:text-2xl font-bold text-hbs-slate-dark">
              {title || 'NaWi-Arbeitsblatt'} {solutionView ? '— LÖSUNGSBLATT' : ''}
            </h2>
            <p className="text-xs sm:text-sm text-hbs-slate-muted mt-1">
              {subtitle || 'Name: _______________________   Klasse: ______   Datum: ____________'}
            </p>
          </div>
          <img
            src="/Siegel_bunt.png"
            alt="Heimbürgeschule Kahla Siegel"
            className="w-12 h-12 object-contain shrink-0"
          />
        </div>

        {items.length === 0 ? (
          <div className="hbs-hatched p-10 text-center text-sm text-hbs-slate-muted print:hidden">
            Noch keine Figuren auf dem Arbeitsblatt. Öffne eine Figur oder ein Labor und klicke auf{' '}
            <strong>„Auf Arbeitsblatt“</strong>.
          </div>
        ) : (
          <div className={`grid ${gridCls} gap-5`}>
            {items.map((item, idx) => (
              <div
                key={item.uid}
                className="worksheet-card-item rounded-2xl border border-slate-200 p-4 space-y-2.5 bg-white"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm font-bold text-hbs-slate-dark">
                    Aufgabe {idx + 1}: {item.title}
                  </div>
                  <div className="flex items-center gap-1 print:hidden">
                    <button
                      type="button"
                      onClick={() => onMoveItem(item.uid, -1)}
                      aria-label="Nach oben"
                      className="p-1.5 rounded-lg hover:bg-hbs-blue-soft text-hbs-slate-muted cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveItem(item.uid, 1)}
                      aria-label="Nach unten"
                      className="p-1.5 rounded-lg hover:bg-hbs-blue-soft text-hbs-slate-muted cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.uid)}
                      aria-label="Entfernen"
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={item.taskPrompt}
                  onChange={(e) => onUpdateItem(item.uid, { taskPrompt: e.target.value })}
                  className="w-full text-xs sm:text-sm text-hbs-slate bg-transparent border border-dashed border-slate-200 print:border-none rounded-lg p-1.5 resize-none focus:outline-none focus:border-hbs-blue"
                />

                <div
                  className="w-full flex items-center justify-center [&>svg]:max-w-full [&>svg]:h-auto [&>svg]:max-h-[260px]"
                  dangerouslySetInnerHTML={{ __html: item.svgMarkup }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
