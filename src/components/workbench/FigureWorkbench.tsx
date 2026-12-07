import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  CloudUpload,
  Copy,
  Download,
  Eye,
  EyeOff,
  FilePlus2,
  Image as ImageIcon,
  Palette,
  Redo2,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  FigureColorMode,
  FigureDefinition,
  FigurePreset,
  FigureRenderContext,
  LabelOffsetMap,
  LabelSize,
  WorksheetItem,
} from '../../types/figure';
import {
  copySvgAsPngToClipboard,
  deleteLocalPreset,
  downloadPng,
  downloadSvg,
  encodeShareState,
  loadLocalPresets,
  saveLocalPreset,
  serializeSvgElement,
} from '../../utils/exportFigure';
import { KitButton, SegmentedControl, StatusPill } from '../ui/Primitives';
import { ControlPanel } from './ControlPanel';

interface HistoryEntry {
  params: Record<string, any>;
  labelOffsets: LabelOffsetMap;
}

interface FigureWorkbenchProps {
  figure: FigureDefinition;
  initialParams?: Record<string, any>;
  initialLabelOffsets?: LabelOffsetMap;
  onBack: () => void;
  onAddToWorksheet: (item: WorksheetItem) => void;
  onOpenCloudShare: (title: string, payload: Record<string, any>) => void;
  onStateChange?: (params: Record<string, any>, labelOffsets: LabelOffsetMap) => void;
  onNotify: (msg: string) => void;
}

export const FigureWorkbench: React.FC<FigureWorkbenchProps> = ({
  figure,
  initialParams,
  initialLabelOffsets,
  onBack,
  onAddToWorksheet,
  onOpenCloudShare,
  onStateChange,
  onNotify,
}) => {
  const [params, setParams] = useState<Record<string, any>>(
    () => initialParams || { ...figure.defaultParams }
  );
  const [labelOffsets, setLabelOffsets] = useState<LabelOffsetMap>(
    () => initialLabelOffsets || {}
  );
  const [history, setHistory] = useState<HistoryEntry[]>([
    { params: initialParams || { ...figure.defaultParams }, labelOffsets: initialLabelOffsets || {} },
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [labelSize, setLabelSize] = useState<LabelSize>('medium');
  const [colorMode, setColorMode] = useState<FigureColorMode>('hbs');
  const [blankMode, setBlankMode] = useState(false);
  const [copiedState, setCopiedState] = useState(false);
  const [localPresets, setLocalPresets] = useState<FigurePreset[]>(() => loadLocalPresets(figure.id));
  const [presetName, setPresetName] = useState('');
  const [taskPrompt, setTaskPrompt] = useState('');

  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const startParams = initialParams || { ...figure.defaultParams };
    const startOffsets = initialLabelOffsets || {};
    setParams(startParams);
    setLabelOffsets(startOffsets);
    setHistory([{ params: startParams, labelOffsets: startOffsets }]);
    setHistoryIndex(0);
    setLocalPresets(loadLocalPresets(figure.id));
    setTaskPrompt('');
  }, [figure.id]);

  useEffect(() => {
    onStateChange?.(params, labelOffsets);
  }, [params, labelOffsets, onStateChange]);

  const commitChange = useCallback(
    (nextParams: Record<string, any>, nextOffsets: LabelOffsetMap) => {
      setParams(nextParams);
      setLabelOffsets(nextOffsets);
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        const updated = [...sliced, { params: nextParams, labelOffsets: nextOffsets }].slice(-40);
        setHistoryIndex(updated.length - 1);
        return updated;
      });
    },
    [historyIndex]
  );

  const handleParamChange = (key: string, value: any) => {
    const next = { ...params, [key]: value };
    commitChange(next, labelOffsets);
  };

  const handleLabelDrag = useCallback((labelId: string, dx: number, dy: number) => {
    setLabelOffsets((prev) => ({
      ...prev,
      [labelId]: { ...(prev[labelId] || {}), dx, dy },
    }));
  }, []);

  const handleToggleLabelBlank = useCallback((labelId: string) => {
    setLabelOffsets((prev) => {
      const cur = prev[labelId] || { dx: 0, dy: 0, hidden: false };
      return {
        ...prev,
        [labelId]: { ...cur, hidden: !cur.hidden },
      };
    });
  }, []);

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const prev = history[historyIndex - 1];
    setHistoryIndex(historyIndex - 1);
    setParams(prev.params);
    setLabelOffsets(prev.labelOffsets);
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const next = history[historyIndex + 1];
    setHistoryIndex(historyIndex + 1);
    setParams(next.params);
    setLabelOffsets(next.labelOffsets);
  };

  const renderContext = useMemo<FigureRenderContext>(() => {
    const fontScale = labelSize === 'small' ? 0.85 : labelSize === 'large' ? 1.2 : 1;
    const palette =
      colorMode === 'bw'
        ? {
            ink: '#111827',
            muted: '#4B5563',
            primary: '#111827',
            teal: '#374151',
            amber: '#1F2937',
            danger: '#111827',
            bg: '#FFFFFF',
            grid: '#E5E7EB',
            fillSoft: '#F3F4F6',
            fillAccent: '#E5E7EB',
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

    return {
      params,
      labelOffsets,
      onLabelDrag: handleLabelDrag,
      onToggleLabelBlank: handleToggleLabelBlank,
      blankMode,
      labelSize,
      colorMode,
      fontScale,
      palette,
    };
  }, [params, labelOffsets, handleLabelDrag, handleToggleLabelBlank, blankMode, labelSize, colorMode]);

  const handleCopyPng = async () => {
    if (!svgRef.current) return;
    try {
      await copySvgAsPngToClipboard(svgRef.current);
      setCopiedState(true);
      onNotify('Grafik als hochauflösendes PNG in die Zwischenablage kopiert.');
      setTimeout(() => setCopiedState(false), 1800);
    } catch (err: any) {
      onNotify(err?.message || 'Kopieren nicht möglich – bitte PNG herunterladen.');
    }
  };

  const handleDownloadPng = async () => {
    if (!svgRef.current) return;
    await downloadPng(svgRef.current, `nawistudio-${figure.id}`);
    onNotify('PNG-Datei heruntergeladen.');
  };

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    downloadSvg(svgRef.current, `nawistudio-${figure.id}`);
    onNotify('Vektorgrafik (SVG) heruntergeladen.');
  };

  const handleCopyShareLink = async () => {
    const encoded = encodeShareState({ f: figure.id, p: params, o: labelOffsets });
    const url = `${window.location.origin}${window.location.pathname}#fig=${figure.id}&s=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      onNotify('Direktlink zur Figur kopiert.');
    } catch {
      window.location.hash = `fig=${figure.id}&s=${encoded}`;
      onNotify('Link in der Adresszeile aktualisiert.');
    }
  };

  const handleAddWorksheet = () => {
    if (!svgRef.current) return;
    const svgMarkup = serializeSvgElement(svgRef.current);
    onAddToWorksheet({
      uid: `ws-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      figureId: figure.id,
      title: figure.title,
      subject: figure.subject,
      params: { ...params },
      labelOffsets: { ...labelOffsets },
      blankMode,
      labelSize,
      colorMode,
      svgMarkup,
      taskPrompt: taskPrompt.trim() || `${figure.title}: Beschrifte bzw. berechne anhand der Abbildung.`,
    });
    onNotify(`„${figure.title}“ zum Sammel-Arbeitsblatt hinzugefügt.`);
  };

  const handleSaveLocalPreset = () => {
    const name = presetName.trim() || `Vorlage ${localPresets.length + 1}`;
    const updated = saveLocalPreset(figure.id, {
      id: `local-${Date.now()}`,
      label: name,
      params: { ...params },
    });
    setLocalPresets(updated);
    setPresetName('');
    onNotify(`Vorlage „${name}“ im Browser gespeichert.`);
  };

  const CustomEditor = figure.customEditorComponent;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Kopfzeile */}
      <div className="hbs-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <KitButton variant="secondary" size="sm" onClick={onBack} aria-label="Zurück zur Übersicht">
            <ArrowLeft className="w-4 h-4" />
            <span>Übersicht</span>
          </KitButton>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-outfit text-lg sm:text-xl font-semibold text-hbs-slate-dark">
                {figure.title}
              </h1>
              {figure.gradeHint && <StatusPill tone="running" label={figure.gradeHint} />}
              {figure.isExtension && <StatusPill tone="waiting" label="HBS-Erweiterung" />}
            </div>
            <p className="text-xs sm:text-sm text-hbs-slate-muted mt-0.5">{figure.shortDescription}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <KitButton
            variant="secondary"
            size="sm"
            onClick={() => onOpenCloudShare(figure.title, { figureId: figure.id, params, labelOffsets })}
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

      {/* Werkbank Split: Links Leinwand + Toolbar, Rechts Kontrollen */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Linke/Hauptspalte: Toolbar + Live-SVG-Leinwand */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          <div className="hbs-card p-3.5 sm:p-4 space-y-3">
            {/* Export- & Aktionsleiste */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-hbs-blue/10">
              <div className="flex flex-wrap items-center gap-2">
                <KitButton variant="primary" size="sm" onClick={handleCopyPng}>
                  {copiedState ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedState ? 'Kopiert!' : 'Bild kopieren'}</span>
                </KitButton>
                <KitButton variant="secondary" size="sm" onClick={handleDownloadPng}>
                  <ImageIcon className="w-4 h-4" />
                  <span>PNG</span>
                </KitButton>
                <KitButton variant="secondary" size="sm" onClick={handleDownloadSvg}>
                  <Download className="w-4 h-4" />
                  <span>SVG</span>
                </KitButton>
                <KitButton variant="secondary" size="sm" onClick={handleCopyShareLink}>
                  <Share2 className="w-4 h-4" />
                  <span>Link</span>
                </KitButton>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <KitButton
                  variant="ghost"
                  size="sm"
                  disabled={historyIndex <= 0}
                  onClick={handleUndo}
                  aria-label="Rückgängig"
                >
                  <Undo2 className="w-4 h-4" />
                </KitButton>
                <KitButton
                  variant="ghost"
                  size="sm"
                  disabled={historyIndex >= history.length - 1}
                  onClick={handleRedo}
                  aria-label="Wiederholen"
                >
                  <Redo2 className="w-4 h-4" />
                </KitButton>
                <KitButton
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    commitChange({ ...figure.defaultParams }, {});
                    setBlankMode(false);
                  }}
                  aria-label="Zurücksetzen"
                >
                  <RotateCcw className="w-4 h-4" />
                </KitButton>
              </div>
            </div>

            {/* Darstellungs-Optionen */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <SegmentedControl
                  compact
                  layoutGroupId={`size-${figure.id}`}
                  ariaLabel="Schriftgröße der Beschriftungen"
                  value={labelSize}
                  onChange={setLabelSize}
                  options={[
                    { id: 'small', label: 'Klein' },
                    { id: 'medium', label: 'Mittel' },
                    { id: 'large', label: 'Groß' },
                  ]}
                />
                <KitButton
                  variant={colorMode === 'bw' ? 'dark' : 'secondary'}
                  size="sm"
                  onClick={() => setColorMode((m) => (m === 'hbs' ? 'bw' : 'hbs'))}
                >
                  <Palette className="w-4 h-4" />
                  <span>{colorMode === 'bw' ? 'Druck-S/W' : 'HBS-Farbe'}</span>
                </KitButton>
                <KitButton
                  variant={blankMode ? 'action' : 'secondary'}
                  size="sm"
                  onClick={() => setBlankMode((b) => !b)}
                >
                  {blankMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span>{blankMode ? 'Lücken aktiv (Test)' : 'Lücken-Modus'}</span>
                </KitButton>
              </div>

              <span className="text-[11px] text-hbs-slate-muted">
                Tipp: Beschriftungen direkt mit Maus/Finger verschieben · Alt+Klick = einzelne Lücke
              </span>
            </div>

            {/* Zeichenfläche */}
            {CustomEditor ? (
              <CustomEditor
                params={params}
                onChange={(next) => commitChange(next, labelOffsets)}
                colorMode={colorMode}
                blankMode={blankMode}
                labelSize={labelSize}
                svgRef={svgRef}
              />
            ) : (
              <div className="rounded-2xl border border-hbs-blue/15 bg-white p-2 sm:p-4 flex items-center justify-center overflow-hidden shadow-inner">
                <svg
                  ref={svgRef}
                  viewBox={figure.viewBox || '0 0 640 420'}
                  className="w-full h-auto max-h-[560px] select-none"
                  role="img"
                  aria-label={figure.title}
                >
                  <rect x={0} y={0} width={640} height={420} fill="#FFFFFF" />
                  {figure.renderSvg(renderContext)}
                </svg>
              </div>
            )}

            {/* Optionale Aufgabenzeile fürs Sammel-Arbeitsblatt */}
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <input
                type="text"
                value={taskPrompt}
                onChange={(e) => setTaskPrompt(e.target.value)}
                placeholder="Optionale Aufgabenstellung für das Sammel-Arbeitsblatt (z. B. ‚Berechne den Flächeninhalt.‘)"
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-hbs-bg border border-hbs-blue/15 text-xs sm:text-sm text-hbs-slate-dark focus:outline-none focus:ring-2 focus:ring-hbs-blue/35"
              />
            </div>
          </div>
        </div>

        {/* Rechte Spalte: Beispiele, Parameter, Lokale Vorlagen */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          {/* Mit Beispiel starten */}
          {figure.presets.length > 0 && (
            <div className="hbs-card p-3.5 sm:p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-hbs-slate-dark">
                <Sparkles className="w-4 h-4 text-hbs-amber" />
                <span>Mit Beispiel starten</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {figure.presets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => commitChange({ ...figure.defaultParams, ...p.params }, {})}
                    className="min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold bg-hbs-blue-soft text-hbs-blue-deep border border-hbs-blue/15 hover:bg-hbs-blue hover:text-white transition cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Parameter-Steuerung */}
          {figure.controls.length > 0 && (
            <div className="hbs-card p-3.5 sm:p-4">
              <ControlPanel
                controls={figure.controls}
                params={params}
                onChange={handleParamChange}
              />
            </div>
          )}

          {/* Lokale Vorlagen */}
          <div className="hbs-card p-3.5 sm:p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-hbs-slate-dark">
              <BookmarkPlus className="w-4 h-4 text-hbs-teal" />
              <span>Eigene Vorlagen (Browser)</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Name der Vorlage..."
                className="flex-1 min-h-[40px] px-3 rounded-xl bg-white border border-hbs-blue/20 text-xs text-hbs-slate-dark"
              />
              <KitButton variant="secondary" size="sm" onClick={handleSaveLocalPreset}>
                Merken
              </KitButton>
            </div>
            {localPresets.length > 0 && (
              <div className="space-y-1.5">
                {localPresets.map((lp) => (
                  <div
                    key={lp.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-hbs-bg border border-hbs-blue/10"
                  >
                    <button
                      type="button"
                      onClick={() => commitChange({ ...figure.defaultParams, ...lp.params }, {})}
                      className="text-xs font-semibold text-hbs-slate-dark hover:text-hbs-blue truncate text-left flex-1 cursor-pointer"
                    >
                      {lp.label}
                    </button>
                    <button
                      type="button"
                      aria-label="Vorlage löschen"
                      onClick={() => setLocalPresets(deleteLocalPreset(figure.id, lp.id))}
                      className="text-hbs-slate-muted hover:text-red-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
