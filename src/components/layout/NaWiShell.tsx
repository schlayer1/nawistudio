import React, { useEffect, useRef, useState } from 'react';
import {
  Atom,
  BookOpen,
  Box,
  Calculator,
  Cloud,
  Dna,
  FileSpreadsheet,
  FlaskConical,
  Grid2x2,
  KeyRound,
  LayoutGrid,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  X,
} from 'lucide-react';
import { SubjectId, TeacherSessionUser } from '../../types/figure';
import { formatTeacherName } from '../../services/firebase';
import { KitButton, StatusPill } from '../ui/Primitives';

export type NavDestination =
  | 'all'
  | SubjectId
  | 'solids-lab'
  | 'algebra-lab'
  | 'worksheet'
  | 'guide';

interface NaWiShellProps {
  activeNav: NavDestination;
  onNavigate: (dest: NavDestination) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  worksheetCount: number;
  teacher: TeacherSessionUser | null;
  onOpenSessions: () => void;
  onOpenLogin: () => void;
  counts: { all: number; math: number; physics: number; chemistry: number; biology: number };
  children: React.ReactNode;
}

export const NaWiShell: React.FC<NaWiShellProps> = ({
  activeNav,
  onNavigate,
  searchQuery,
  onSearchChange,
  worksheetCount,
  teacher,
  onOpenSessions,
  onOpenLogin,
  counts,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoverExpanded, setHoverExpanded] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const sidebarExpanded = hoverExpanded || pinnedOpen;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const railItems: { id: NavDestination; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'all', label: 'Alle Module', icon: <LayoutGrid className="w-5 h-5 shrink-0" />, badge: counts.all },
    { id: 'math', label: 'Mathematik', icon: <Calculator className="w-5 h-5 shrink-0" />, badge: counts.math },
    { id: 'physics', label: 'Physik', icon: <Atom className="w-5 h-5 shrink-0" />, badge: counts.physics },
    { id: 'chemistry', label: 'Chemie', icon: <FlaskConical className="w-5 h-5 shrink-0" />, badge: counts.chemistry },
    { id: 'biology', label: 'Biologie', icon: <Dna className="w-5 h-5 shrink-0" />, badge: counts.biology },
    { id: 'solids-lab', label: '3D-Körper-Labor', icon: <Box className="w-5 h-5 shrink-0" /> },
    { id: 'algebra-lab', label: 'Algebra-Kacheln', icon: <Grid2x2 className="w-5 h-5 shrink-0" /> },
    { id: 'worksheet', label: 'Arbeitsblatt', icon: <FileSpreadsheet className="w-5 h-5 shrink-0" />, badge: worksheetCount },
    { id: 'guide', label: 'Anleitung', icon: <BookOpen className="w-5 h-5 shrink-0" /> },
  ];

  const teacherLabel = teacher ? formatTeacherName(teacher) : 'Anmelden';

  return (
    <div className="hbs-ground min-h-screen">
      <div className="w-full max-w-[2100px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-3 sm:py-5 flex gap-4 sm:gap-5 items-start">
        {/* Platzhalter-Spalte links (verhindert Springen des Inhalts beim Ausklappen) */}
        <aside
          className={`hidden lg:block sticky top-5 shrink-0 print:hidden z-40 transition-[width] duration-200 ease-out ${
            pinnedOpen ? 'w-[238px]' : 'w-[74px]'
          }`}
          onMouseEnter={() => setHoverExpanded(true)}
          onMouseLeave={() => setHoverExpanded(false)}
          onFocusCapture={() => setHoverExpanded(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
              setHoverExpanded(false);
            }
          }}
        >
          <div
            className={`flex flex-col gap-3 transition-[width] duration-200 ease-out ${
              sidebarExpanded ? 'w-[238px]' : 'w-[74px]'
            }`}
          >
            {/* Obere dunkle Navigations-Leiste */}
            <div
              className={`hbs-rail-upper p-2.5 flex flex-col gap-1.5 overflow-hidden transition-shadow duration-200 ${
                sidebarExpanded ? 'shadow-2xl' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <button
                  type="button"
                  onClick={() => onNavigate('all')}
                  aria-label="NaWi Studio Startseite"
                  className="flex items-center gap-2.5 text-left cursor-pointer group min-w-0"
                >
                  <span className="w-12 h-12 rounded-2xl bg-white p-1.5 flex items-center justify-center border border-white/25 shadow-sm shrink-0">
                    <img
                      src="/Siegel_bunt.png"
                      alt="Heimbürgeschule Kahla Siegel"
                      className="w-full h-full object-contain"
                    />
                  </span>
                  {sidebarExpanded && (
                    <span className="font-outfit font-semibold text-sm text-white truncate">
                      NaWi Studio
                    </span>
                  )}
                </button>

                {sidebarExpanded && (
                  <button
                    type="button"
                    onClick={() => setPinnedOpen((p) => !p)}
                    title={pinnedOpen ? 'Menü automatisch einklappen' : 'Menü angeheftet lassen'}
                    aria-label={pinnedOpen ? 'Menü automatisch einklappen' : 'Menü angeheftet lassen'}
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition shrink-0 cursor-pointer"
                  >
                    {pinnedOpen ? (
                      <PanelLeftClose className="w-4 h-4" />
                    ) : (
                      <PanelLeftOpen className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>

              {railItems.map((item) => {
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    title={item.label}
                    aria-label={item.label}
                    className={`relative h-11 rounded-2xl flex items-center transition cursor-pointer ${
                      sidebarExpanded ? 'px-3 justify-between gap-2' : 'w-12 mx-auto justify-center'
                    } ${
                      active
                        ? 'hbs-rail-btn-active text-white'
                        : 'text-slate-300 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {active && (
                      <span className="hbs-rail-indicator absolute -left-2.5" aria-hidden="true" />
                    )}
                    <span className="flex items-center gap-3 min-w-0">
                      {item.icon}
                      {sidebarExpanded && (
                        <span className="text-xs font-semibold truncate">{item.label}</span>
                      )}
                    </span>

                    {sidebarExpanded && item.badge !== undefined && (
                      <span
                        className={`font-mono-geist text-[10px] px-1.5 py-0.5 rounded-full shrink-0 ${
                          active ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-200'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}

                    {!sidebarExpanded && item.badge !== undefined && item.badge > 0 && item.id === 'worksheet' && (
                      <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-hbs-amber text-[10px] font-bold text-white flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Untere Funktions-Leiste: Sitzungen & Kollegiums-Anmeldung */}
            <div
              className={`hbs-rail-lower p-2.5 flex flex-col gap-1.5 overflow-hidden transition-shadow duration-200 ${
                sidebarExpanded ? 'shadow-xl' : ''
              }`}
            >
              <button
                type="button"
                onClick={onOpenSessions}
                aria-label="Sitzungen & Tauschbörse öffnen"
                title="Sitzungen & Kollegiums-Tauschbörse"
                className={`h-11 rounded-2xl flex items-center transition cursor-pointer text-hbs-slate-dark hover:bg-hbs-blue-soft ${
                  sidebarExpanded ? 'px-3 gap-3' : 'w-12 mx-auto justify-center'
                }`}
              >
                <Cloud className="w-5 h-5 shrink-0 text-hbs-blue" />
                {sidebarExpanded && (
                  <span className="text-xs font-semibold truncate">Sitzungen &amp; Codes</span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenLogin}
                aria-label="Kollegiums-Anmeldung mit PIN"
                title={teacher ? `Angemeldet: ${teacherLabel}` : 'Mit HBS-PIN anmelden'}
                className={`h-11 rounded-2xl flex items-center transition cursor-pointer ${
                  sidebarExpanded ? 'px-3 gap-3' : 'w-12 mx-auto justify-center'
                } ${
                  teacher
                    ? 'bg-hbs-teal text-white shadow-sm'
                    : 'text-hbs-slate-dark hover:bg-hbs-blue-soft'
                }`}
              >
                <KeyRound className="w-5 h-5 shrink-0" />
                {sidebarExpanded && (
                  <span className="text-xs font-semibold truncate">{teacherLabel}</span>
                )}
              </button>
            </div>
          </div>
        </aside>

        {/* Haupt-Stage */}
        <div className="flex-1 min-w-0 hbs-stage p-3.5 sm:p-5 lg:p-6 space-y-5">
          {/* Top-Header */}
          <header className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Menü öffnen"
                className="lg:hidden min-w-[44px] min-h-[44px] rounded-2xl bg-white border border-hbs-blue/20 flex items-center justify-center text-hbs-slate-dark cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="lg:hidden w-10 h-10 rounded-2xl bg-white p-1 flex items-center justify-center border border-hbs-blue/20 shrink-0">
                <img
                  src="/Siegel_bunt.png"
                  alt="Heimbürgeschule Kahla Siegel"
                  className="w-full h-full object-contain"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('all')}
                    className="font-outfit text-xl sm:text-2xl font-semibold tracking-tight text-hbs-slate-dark hover:text-hbs-blue transition cursor-pointer"
                  >
                    NaWi Studio
                  </button>
                  <StatusPill tone="healthy" label={`${counts.all} MINT-Module`} />
                </div>
                <p className="text-xs text-hbs-slate-muted hidden sm:block">
                  Mathematik · Physik · Chemie · Biologie · 3D-Körper · Algebra-Kacheln | Heimbürgeschule Kahla
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 flex-1 sm:flex-initial justify-end">
              <div className="hbs-recessed rounded-2xl px-3 flex items-center gap-2 min-h-[44px] flex-1 sm:w-64 lg:w-72">
                <Search className="w-4 h-4 text-hbs-slate-muted shrink-0" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Figur suchen… (z. B. Dreieck, Bohr, Optik)"
                  className="w-full bg-transparent text-xs sm:text-sm text-hbs-slate-dark placeholder:text-hbs-slate-muted focus:outline-none"
                />
                <span className="hbs-keycap hidden sm:inline">⌘K</span>
              </div>

              <KitButton
                variant={teacher ? 'teal' : 'primary'}
                size="sm"
                onClick={onOpenLogin}
              >
                <KeyRound className="w-4 h-4" />
                <span className="hidden sm:inline">{teacherLabel}</span>
              </KitButton>

              <KitButton variant="secondary" size="sm" onClick={onOpenSessions}>
                <Cloud className="w-4 h-4" />
                <span className="hidden sm:inline">Sitzungen</span>
              </KitButton>

              <KitButton
                variant={activeNav === 'worksheet' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => onNavigate('worksheet')}
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Arbeitsblatt ({worksheetCount})</span>
              </KitButton>

              <KitButton
                variant={activeNav === 'guide' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => onNavigate('guide')}
                aria-label="Anleitung öffnen"
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden xl:inline">Anleitung</span>
              </KitButton>
            </div>
          </header>

          {/* Horizontale Fach-Schnellleiste für Tablet/Mobile */}
          <nav
            aria-label="Fachbereiche"
            className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1 scrollbar-none touch-pan-x print:hidden"
          >
            {railItems.map((item) => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`min-h-[42px] px-3.5 py-1.5 rounded-2xl text-xs font-semibold inline-flex items-center gap-2 shrink-0 border transition cursor-pointer ${
                    active
                      ? 'bg-hbs-slate-dark text-white border-hbs-slate-dark shadow-sm'
                      : 'bg-white/85 text-hbs-slate-dark border-hbs-blue/15 hover:border-hbs-blue/40'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`font-mono-geist text-[10px] px-1.5 py-0.5 rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-hbs-blue-soft text-hbs-blue-deep'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Hauptinhalt */}
          <main>{children}</main>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-hbs-slate-dark/50 backdrop-blur-sm flex lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 bg-white h-full p-4 space-y-2.5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-hbs-blue/15">
              <div className="flex items-center gap-2.5">
                <img src="/Siegel_bunt.png" alt="Siegel" className="w-8 h-8 object-contain" />
                <span className="font-outfit font-bold text-hbs-slate-dark">NaWi Studio</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Menü schließen"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {railItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full min-h-[44px] px-3 rounded-xl flex items-center justify-between text-sm font-semibold ${
                  activeNav === item.id
                    ? 'bg-hbs-blue text-white'
                    : 'text-hbs-slate-dark hover:bg-hbs-blue-soft'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && <span className="text-xs">{item.badge}</span>}
              </button>
            ))}
            <div className="pt-2 border-t border-hbs-blue/15 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogin();
                }}
                className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-sm font-semibold bg-hbs-blue-soft text-hbs-blue-deep"
              >
                <KeyRound className="w-4 h-4" />
                <span>{teacherLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenSessions();
                }}
                className="w-full min-h-[44px] px-3 rounded-xl flex items-center gap-2.5 text-sm font-semibold text-hbs-slate-dark hover:bg-hbs-bg"
              >
                <Cloud className="w-4 h-4" />
                <span>Sitzungen &amp; Tafelcodes</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
