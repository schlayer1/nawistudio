import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Box,
  Grid2x2,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  FigureDefinition,
  LabelOffsetMap,
  NawiSessionPayload,
  SharedNawiItem,
  TeacherSessionUser,
  WorksheetItem,
} from './types/figure';
import { ALL_FIGURES, getFigureById, SUBJECT_META } from './registry/catalog';
import { NaWiShell, NavDestination } from './components/layout/NaWiShell';
import { FigureWorkbench } from './components/workbench/FigureWorkbench';
import { GeometricSolidsLab } from './components/labs/GeometricSolidsLab';
import { AlgebraTilesLab } from './components/labs/AlgebraTilesLab';
import { WorksheetStudio } from './components/worksheet/WorksheetStudio';
import { SessionManagerModal } from './components/cloud/SessionManagerModal';
import { TeacherLoginModal } from './components/cloud/TeacherLoginModal';
import { HelpGuideView } from './components/guide/HelpGuideView';
import { decodeShareState } from './utils/exportFigure';
import { fetchSharedByCode, loadStoredTeacher } from './services/nawiCloudService';
import { KitButton, StatusPill } from './components/ui/Primitives';

// Kompakte Mini-SVG-Vorschau für Katalogkarten (ohne eigene Interaktion)
const CardMiniPreview: React.FC<{ figure: FigureDefinition }> = ({ figure }) => {
  if (figure.id === 'geometric-solids-lab') {
    return (
      <svg viewBox="0 0 640 420" className="w-full h-full">
        <polygon points="220,160 360,160 360,310 220,310" fill="#8ECAE2" stroke="#091D2E" strokeWidth={4} />
        <polygon points="220,160 280,105 420,105 360,160" fill="#E6F4F8" stroke="#091D2E" strokeWidth={4} />
        <polygon points="360,160 420,105 420,255 360,310" fill="#BCE0EE" stroke="#091D2E" strokeWidth={4} />
      </svg>
    );
  }
  if (figure.id === 'algebra-tiles-lab') {
    return (
      <svg viewBox="0 0 640 420" className="w-full h-full">
        <rect x={140} y={110} width={110} height={110} rx={12} fill="#0B7BA7" stroke="#091D2E" strokeWidth={4} />
        <rect x={275} y={110} width={45} height={110} rx={10} fill="#00A896" stroke="#091D2E" strokeWidth={4} />
        <rect x={340} y={110} width={45} height={110} rx={10} fill="#00A896" stroke="#091D2E" strokeWidth={4} />
        <rect x={410} y={110} width={45} height={45} rx={8} fill="#F39200" stroke="#091D2E" strokeWidth={4} />
        <line x1={120} y1={285} x2={520} y2={285} stroke="#091D2E" strokeWidth={8} strokeLinecap="round" />
        <polygon points="320,285 280,345 360,345" fill="#091D2E" />
      </svg>
    );
  }
  if (figure.isEditor) {
    return (
      <svg viewBox="0 0 640 420" className="w-full h-full">
        <rect x={170} y={110} width={170} height={120} fill="#E6F4F8" stroke="#0B7BA7" strokeWidth={4} />
        <polygon points="340,230 470,230 340,110" fill="#E6FAF7" stroke="#00A896" strokeWidth={4} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 640 420" className="w-full h-full pointer-events-none">
      {figure.renderSvg({
        params: figure.defaultParams,
        labelOffsets: {},
        onLabelDrag: () => {},
        onToggleLabelBlank: () => {},
        blankMode: false,
        labelSize: 'medium',
        colorMode: 'hbs',
        fontScale: 1,
        palette: {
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
        },
      })}
    </svg>
  );
};

export function App() {
  const [nav, setNav] = useState<NavDestination>('all');
  const [activeFigureId, setActiveFigureId] = useState<string | null>(null);
  const [sharedInitialParams, setSharedInitialParams] = useState<Record<string, any> | undefined>();
  const [sharedInitialOffsets, setSharedInitialOffsets] = useState<LabelOffsetMap | undefined>();
  const [solidsState, setSolidsState] = useState<Record<string, any>>({});
  const [algebraState, setAlgebraState] = useState<Record<string, any>>({});
  const [activeFigParams, setActiveFigParams] = useState<Record<string, any>>({});
  const [activeFigOffsets, setActiveFigOffsets] = useState<LabelOffsetMap>({});

  const [searchQuery, setSearchQuery] = useState('');
  const [onlyExtensions, setOnlyExtensions] = useState(false);

  const [worksheetItems, setWorksheetItems] = useState<WorksheetItem[]>([]);
  const [worksheetTitle, setWorksheetTitle] = useState('NaWi-Arbeitsblatt');
  const [worksheetSubtitle, setWorksheetSubtitle] = useState(
    'Name: _______________________   Klasse: ______   Datum: ____________'
  );
  const [worksheetColumns, setWorksheetColumns] = useState<1 | 2 | 3>(2);

  const [teacher, setTeacher] = useState<TeacherSessionUser | null>(() => loadStoredTeacher());
  const [cloudModalOpen, setCloudModalOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const h = window.location.hash;
    if (h.startsWith('#code=') || h.startsWith('#fig=')) return false;
    try {
      if (sessionStorage.getItem('hbs_nawi_login_dismissed_v1') === '1') return false;
    } catch {
      // ignore
    }
    return !loadStoredTeacher();
  });
  const [pendingShare, setPendingShare] = useState<{
    title: string;
    kind: SharedNawiItem['kind'];
    summary: string;
    payload: Record<string, any>;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 3500);
  }, []);

  // Hash-Routing auswerten (#mathe, #physik, #chemie, #biologie, #koerper-labor, #algebra-kacheln, #fig=..., #code=...)
  useEffect(() => {
    const applyHash = async () => {
      const h = window.location.hash.replace(/^#/, '');
      if (!h) return;
      if (h === 'mathe') {
        setNav('math');
        setActiveFigureId(null);
      } else if (h === 'physik') {
        setNav('physics');
        setActiveFigureId(null);
      } else if (h === 'chemie') {
        setNav('chemistry');
        setActiveFigureId(null);
      } else if (h === 'biologie') {
        setNav('biology');
        setActiveFigureId(null);
      } else if (h === 'koerper-labor') {
        setNav('solids-lab');
        setActiveFigureId(null);
      } else if (h === 'algebra-kacheln') {
        setNav('algebra-lab');
        setActiveFigureId(null);
      } else if (h === 'anleitung') {
        setNav('guide');
        setActiveFigureId(null);
      } else if (h.startsWith('code=')) {
        const code = h.slice(5);
        const found = await fetchSharedByCode(code);
        if (found) loadSharedItem(found);
      } else if (h.startsWith('fig=')) {
        const parts = new URLSearchParams(h);
        const fid = parts.get('fig');
        const stateEnc = parts.get('s');
        const decoded = stateEnc ? decodeShareState<Record<string, any>>(stateEnc) : null;
        if (fid === 'algebra-tiles-lab') {
          if (decoded) setAlgebraState(decoded);
          setNav('algebra-lab');
          setActiveFigureId(null);
        } else if (fid === 'geometric-solids-lab') {
          if (decoded) setSolidsState(decoded);
          setNav('solids-lab');
          setActiveFigureId(null);
        } else if (fid && getFigureById(fid)) {
          setSharedInitialParams(decoded?.p || undefined);
          setSharedInitialOffsets(decoded?.o || undefined);
          setActiveFigureId(fid);
        }
      }
    };
    applyHash();
  }, []);

  const counts = useMemo(
    () => ({
      all: ALL_FIGURES.length,
      math: ALL_FIGURES.filter((f) => f.subject === 'math').length,
      physics: ALL_FIGURES.filter((f) => f.subject === 'physics').length,
      chemistry: ALL_FIGURES.filter((f) => f.subject === 'chemistry').length,
      biology: ALL_FIGURES.filter((f) => f.subject === 'biology').length,
    }),
    []
  );

  const filteredFigures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_FIGURES.filter((f) => {
      if (
        nav !== 'all' &&
        nav !== 'solids-lab' &&
        nav !== 'algebra-lab' &&
        nav !== 'worksheet' &&
        nav !== 'guide'
      ) {
        if (f.subject !== nav) return false;
      }
      if (onlyExtensions && !f.isExtension && !f.isInteractiveLab) return false;
      if (!q) return true;
      return (
        f.title.toLowerCase().includes(q) ||
        f.shortDescription.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [nav, searchQuery, onlyExtensions]);

  const openFigure = (fig: FigureDefinition) => {
    if (fig.id === 'geometric-solids-lab') {
      setNav('solids-lab');
      setActiveFigureId(null);
      return;
    }
    if (fig.id === 'algebra-tiles-lab') {
      setNav('algebra-lab');
      setActiveFigureId(null);
      return;
    }
    setSharedInitialParams(undefined);
    setSharedInitialOffsets(undefined);
    setActiveFigureId(fig.id);
  };

  const handleNavigate = (dest: NavDestination) => {
    setNav(dest);
    setActiveFigureId(null);
  };

  const buildCurrentSession = useCallback(
    (title: string, id = `sess-${Date.now()}`): Omit<NawiSessionPayload, 'r2Key'> => ({
      id,
      title,
      subjectFilter:
        nav === 'math' || nav === 'physics' || nav === 'chemistry' || nav === 'biology' ? nav : 'all',
      activeView: activeFigureId
        ? 'figure'
        : nav === 'solids-lab' || nav === 'algebra-lab' || nav === 'worksheet'
        ? nav
        : 'hub',
      activeFigureId: activeFigureId || undefined,
      figureParams: activeFigParams,
      labelOffsets: activeFigOffsets,
      solidsState,
      algebraState,
      worksheetItems,
      worksheetTitle,
      worksheetSubtitle,
      worksheetColumns,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      authorId: teacher?.id || 'guest',
      authorName: teacher?.name || 'Ohne Anmeldung',
    }),
    [
      nav,
      activeFigureId,
      activeFigParams,
      activeFigOffsets,
      solidsState,
      algebraState,
      worksheetItems,
      worksheetTitle,
      worksheetSubtitle,
      worksheetColumns,
      teacher,
    ]
  );

  const loadSession = (s: NawiSessionPayload) => {
    setWorksheetItems(s.worksheetItems || []);
    setWorksheetTitle(s.worksheetTitle || 'NaWi-Arbeitsblatt');
    setWorksheetSubtitle(s.worksheetSubtitle || '');
    setWorksheetColumns(s.worksheetColumns || 2);
    if (s.solidsState) setSolidsState(s.solidsState);
    if (s.algebraState) setAlgebraState(s.algebraState);
    if (s.activeView === 'figure' && s.activeFigureId) {
      setSharedInitialParams(s.figureParams);
      setSharedInitialOffsets(s.labelOffsets);
      setActiveFigureId(s.activeFigureId);
    } else if (s.activeView === 'solids-lab' || s.activeView === 'algebra-lab' || s.activeView === 'worksheet') {
      setNav(s.activeView);
      setActiveFigureId(null);
    } else {
      setNav(s.subjectFilter || 'all');
      setActiveFigureId(null);
    }
    notify(`Sitzung „${s.title}“ geladen.`);
  };

  const loadSharedItem = (item: SharedNawiItem) => {
    const p = item.payload || {};
    if (item.kind === 'solids-task' || p.lab === 'solids') {
      setSolidsState(p);
      setNav('solids-lab');
      setActiveFigureId(null);
    } else if (item.kind === 'algebra-task' || p.lab === 'algebra') {
      setAlgebraState(p);
      setNav('algebra-lab');
      setActiveFigureId(null);
    } else if (item.kind === 'worksheet' && Array.isArray(p.worksheetItems)) {
      setWorksheetItems(p.worksheetItems);
      setWorksheetTitle(p.worksheetTitle || item.title);
      setNav('worksheet');
      setActiveFigureId(null);
    } else if (p.figureId && getFigureById(p.figureId)) {
      setSharedInitialParams(p.params);
      setSharedInitialOffsets(p.labelOffsets);
      setActiveFigureId(p.figureId);
    } else if (p.id && Array.isArray(p.worksheetItems)) {
      loadSession(p as NawiSessionPayload);
    }
    notify(`Freigabe „${item.title}“ (${item.code}) geladen.`);
  };

  const activeFigure = activeFigureId ? getFigureById(activeFigureId) : undefined;

  return (
    <NaWiShell
      activeNav={activeFigure ? activeFigure.subject : nav}
      onNavigate={handleNavigate}
      searchQuery={searchQuery}
      onSearchChange={(q) => {
        setSearchQuery(q);
        if (activeFigureId) setActiveFigureId(null);
      }}
      worksheetCount={worksheetItems.length}
      teacher={teacher}
      onOpenSessions={() => {
        setPendingShare(null);
        setCloudModalOpen(true);
      }}
      onOpenLogin={() => setLoginModalOpen(true)}
      counts={counts}
    >
      {activeFigure ? (
        <FigureWorkbench
          figure={activeFigure}
          initialParams={sharedInitialParams}
          initialLabelOffsets={sharedInitialOffsets}
          onBack={() => setActiveFigureId(null)}
          onStateChange={(p, o) => {
            setActiveFigParams(p);
            setActiveFigOffsets(o);
          }}
          onAddToWorksheet={(item) => setWorksheetItems((prev) => [...prev, item])}
          onOpenCloudShare={(title, payload) => {
            setPendingShare({
              title,
              kind: 'figure',
              summary: activeFigure.shortDescription,
              payload,
            });
            setCloudModalOpen(true);
          }}
          onNotify={notify}
        />
      ) : nav === 'solids-lab' ? (
        <GeometricSolidsLab
          initialState={solidsState}
          onStateChange={setSolidsState}
          onAddToWorksheet={(item) => setWorksheetItems((prev) => [...prev, item])}
          onOpenCloudShare={(title, payload) => {
            setPendingShare({
              title,
              kind: 'solids-task',
              summary: 'Interaktive 3D-Körper-Aufgabe',
              payload,
            });
            setCloudModalOpen(true);
          }}
          onBack={() => setNav('all')}
          onNotify={notify}
        />
      ) : nav === 'algebra-lab' ? (
        <AlgebraTilesLab
          initialState={algebraState}
          onStateChange={setAlgebraState}
          onAddToWorksheet={(item) => setWorksheetItems((prev) => [...prev, item])}
          onOpenCloudShare={(title, payload) => {
            setPendingShare({
              title,
              kind: 'algebra-task',
              summary: `Algebra-Kacheln (${payload.problem || ''})`,
              payload,
            });
            setCloudModalOpen(true);
          }}
          onBack={() => setNav('all')}
          onNotify={notify}
        />
      ) : nav === 'worksheet' ? (
        <WorksheetStudio
          items={worksheetItems}
          title={worksheetTitle}
          subtitle={worksheetSubtitle}
          columns={worksheetColumns}
          onTitleChange={setWorksheetTitle}
          onSubtitleChange={setWorksheetSubtitle}
          onColumnsChange={setWorksheetColumns}
          onUpdateItem={(uid, patch) =>
            setWorksheetItems((prev) => prev.map((it) => (it.uid === uid ? { ...it, ...patch } : it)))
          }
          onMoveItem={(uid, dir) =>
            setWorksheetItems((prev) => {
              const idx = prev.findIndex((i) => i.uid === uid);
              const nextIdx = idx + dir;
              if (idx < 0 || nextIdx < 0 || nextIdx >= prev.length) return prev;
              const copy = [...prev];
              const [moved] = copy.splice(idx, 1);
              copy.splice(nextIdx, 0, moved);
              return copy;
            })
          }
          onRemoveItem={(uid) => setWorksheetItems((prev) => prev.filter((i) => i.uid !== uid))}
          onClear={() => setWorksheetItems([])}
          onBack={() => setNav('all')}
          onOpenCloudShare={() => {
            setPendingShare({
              title: worksheetTitle,
              kind: 'worksheet',
              summary: `Sammel-Arbeitsblatt (${worksheetItems.length} Figuren)`,
              payload: { worksheetItems, worksheetTitle, worksheetSubtitle, worksheetColumns },
            });
            setCloudModalOpen(true);
          }}
        />
      ) : nav === 'guide' ? (
        <HelpGuideView
          onBack={() => setNav('all')}
          onOpenLogin={() => setLoginModalOpen(true)}
          onOpenSessions={() => {
            setPendingShare(null);
            setCloudModalOpen(true);
          }}
          onNavigateTarget={(dest) => {
            setNav(dest);
            setActiveFigureId(null);
          }}
        />
      ) : (
        <motion.div
          key={nav}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Hero-Banner + 2 Labore hervorgehoben */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            <div className="xl:col-span-6 hbs-card p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <StatusPill tone="waiting" label="HBS MINT-Werkbank" />
                  <span className="font-mono-geist text-[11px] uppercase tracking-[0.14em] text-hbs-slate-muted">
                    Schüler-Zugang ohne Anmeldung · Speichern &amp; Teilen für Lehrkräfte
                  </span>
                </div>
                <h1 className="font-outfit text-2xl sm:text-3xl font-semibold text-hbs-slate-dark tracking-tight">
                  MINT-Figuren &amp; Interaktions-Labore für Tests &amp; Arbeitsblätter
                </h1>
                <p className="text-sm text-hbs-slate-muted mt-2">
                  Konfiguriere maßstäbliche Grafiken aus Mathematik, Physik, Chemie und Biologie,
                  verschiebe Beschriftungen frei, schalte den Lückenmodus für Klassenarbeiten ein und
                  kopiere alles mit einem Klick in dein Dokument.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <KitButton
                  variant={onlyExtensions ? 'action' : 'secondary'}
                  size="sm"
                  onClick={() => setOnlyExtensions((v) => !v)}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{onlyExtensions ? 'Alle 116 Module zeigen' : 'Nur HBS-Erweiterungen & Labore'}</span>
                </KitButton>
                <span className="text-xs font-mono-geist text-hbs-slate-muted">
                  Angezeigt: {filteredFigures.length} / {counts.all}
                </span>
              </div>
            </div>

            <div className="xl:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setNav('solids-lab')}
                className="hbs-card p-5 text-left hover:shadow-hbs-hover transition flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 rounded-2xl bg-hbs-blue-soft text-hbs-blue flex items-center justify-center">
                    <Box className="w-6 h-6" />
                  </span>
                  <StatusPill tone="running" label="3D-Körper-Labor" />
                </div>
                <div>
                  <h2 className="font-outfit text-lg font-semibold text-hbs-slate-dark">
                    3D-Körper-Labor
                  </h2>
                  <p className="text-xs text-hbs-slate-muted mt-1">
                    10 drehbare 3D-Körper mit Einheitswürfeln, Körpernetzen, Querschnitten &amp; Formeln.
                  </p>
                </div>
                <span className="text-xs font-bold text-hbs-blue inline-flex items-center gap-1">
                  Labor öffnen <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setNav('algebra-lab')}
                className="hbs-card p-5 text-left hover:shadow-hbs-hover transition flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 rounded-2xl bg-hbs-teal-light text-hbs-teal-deep flex items-center justify-center">
                    <Grid2x2 className="w-6 h-6" />
                  </span>
                  <StatusPill tone="connected" label="Algebra-Kacheln" />
                </div>
                <div>
                  <h2 className="font-outfit text-lg font-semibold text-hbs-slate-dark">
                    Algebra-Kachel-Labor
                  </h2>
                  <p className="text-xs text-hbs-slate-muted mt-1">
                    Gleichungen auf der Balkenwaage lösen, Binome multiplizieren &amp; per QR-Code teilen.
                  </p>
                </div>
                <span className="text-xs font-bold text-hbs-teal-deep inline-flex items-center gap-1">
                  Labor öffnen <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          </div>

          {/* Katalog-Grid (1 bis 5 Spalten je nach Geräteklasse) */}
          {filteredFigures.length === 0 ? (
            <div className="hbs-hatched p-12 text-center text-sm text-hbs-slate-muted">
              Keine passende Figur für „{searchQuery}“ gefunden.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5">
              {filteredFigures.map((fig) => {
                const meta = SUBJECT_META[fig.subject];
                return (
                  <button
                    key={fig.id}
                    type="button"
                    onClick={() => openFigure(fig)}
                    className="hbs-card p-4 text-left hover:shadow-hbs-hover hover:-translate-y-0.5 transition flex flex-col justify-between gap-3 cursor-pointer group"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${meta.pillBg} ${meta.pillText}`}
                        >
                          {meta.shortLabel}
                        </span>
                        {fig.isInteractiveLab ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-hbs-blue text-white">
                            Labor
                          </span>
                        ) : fig.isEditor ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-hbs-amber-light text-hbs-amber-dark inline-flex items-center gap-1">
                            <Wrench className="w-3 h-3" /> Editor
                          </span>
                        ) : fig.isExtension ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-hbs-teal-light text-hbs-teal-deep">
                            Neu +
                          </span>
                        ) : fig.gradeHint ? (
                          <span className="font-mono-geist text-[10px] text-hbs-slate-muted">
                            {fig.gradeHint}
                          </span>
                        ) : null}
                      </div>

                      <div className="h-28 w-full rounded-2xl bg-white border border-hbs-blue/10 p-2 overflow-hidden flex items-center justify-center">
                        <CardMiniPreview figure={fig} />
                      </div>

                      <div>
                        <h3 className="font-outfit text-sm sm:text-base font-semibold text-hbs-slate-dark group-hover:text-hbs-blue transition">
                          {fig.title}
                        </h3>
                        <p className="text-xs text-hbs-slate-muted mt-1 line-clamp-2">
                          {fig.shortDescription}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-hbs-blue/10 text-[11px] font-semibold text-hbs-blue">
                      <span>{fig.category}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </motion.div>
      )}

      <SessionManagerModal
        isOpen={cloudModalOpen}
        onClose={() => setCloudModalOpen(false)}
        teacher={teacher}
        onTeacherChange={setTeacher}
        onOpenLogin={() => setLoginModalOpen(true)}
        buildCurrentSession={buildCurrentSession}
        onLoadSession={loadSession}
        onLoadShared={loadSharedItem}
        pendingShare={pendingShare}
        onNotify={notify}
      />

      <TeacherLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onAuthenticated={(user) => {
          setTeacher(user);
          setLoginModalOpen(false);
          notify(`Willkommen, ${user.name}! Persönliche Speicherung aktiviert.`);
        }}
        onContinueWithoutLogin={() => {
          try {
            sessionStorage.setItem('hbs_nawi_login_dismissed_v1', '1');
          } catch {
            // ignore
          }
          setLoginModalOpen(false);
        }}
      />

      {/* Toast-Meldung */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 hbs-btn-dark px-4 py-3 rounded-2xl shadow-lg text-xs sm:text-sm font-semibold print:hidden"
        >
          {toast}
        </div>
      )}
    </NaWiShell>
  );
}

export default App;
