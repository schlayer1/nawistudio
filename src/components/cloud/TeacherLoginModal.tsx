import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  KeyRound,
  Lock,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { TeacherSessionUser } from '../../types/figure';
import {
  formatTeacherName,
  getCachedTeacherDirectory,
  loadTeacherDirectory,
  TeacherDirectoryEntry,
  verifyTeacherLogin,
  verifyTeacherPin,
} from '../../services/firebase';
import { storeTeacher } from '../../services/nawiCloudService';
import { SPRING_SNAPPY } from '../../lib/motion';
import { KitButton } from '../ui/Primitives';

interface TeacherLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (user: TeacherSessionUser) => void;
  onContinueWithoutLogin: () => void;
}

const LAST_TEACHER_KEY = 'hbs_nawi_last_teacher_id_v1';

export const TeacherLoginModal: React.FC<TeacherLoginModalProps> = ({
  isOpen,
  onClose,
  onAuthenticated,
  onContinueWithoutLogin,
}) => {
  const [teachers, setTeachers] = useState<TeacherDirectoryEntry[]>(() =>
    getCachedTeacherDirectory()
  );
  const [loadingDirectory, setLoadingDirectory] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(() => {
    try {
      return localStorage.getItem(LAST_TEACHER_KEY) || '';
    } catch {
      return '';
    }
  });
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const pinInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setErrorMessage('');
    setLoadingDirectory(true);
    loadTeacherDirectory()
      .then((list) => {
        if (!active) return;
        setTeachers(list);
        if (selectedTeacherId && list.length > 0 && !list.some((t) => t.id === selectedTeacherId)) {
          setSelectedTeacherId('');
        }
      })
      .finally(() => {
        if (active) setLoadingDirectory(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  const filteredTeachers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return teachers;
    return teachers.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        formatTeacherName(t).toLowerCase().includes(q)
    );
  }, [teachers, searchQuery]);

  const attemptLogin = async (teacherId: string, enteredPin: string) => {
    if (submitting) return;
    const cleanedPin = enteredPin.trim();
    if (teachers.length > 0 && !teacherId) {
      setErrorMessage('Bitte wähle zuerst deinen Namen aus der Liste aus.');
      return;
    }
    if (cleanedPin.length < 4) {
      setErrorMessage('Bitte gib deine 4-stellige HBS-PIN ein.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');
    try {
      const user = teacherId
        ? await verifyTeacherLogin(teacherId, cleanedPin)
        : await verifyTeacherPin(cleanedPin);

      if (!user) {
        setErrorMessage('PIN stimmt nicht überein. Bitte Eingabe prüfen.');
        setPin('');
        return;
      }

      try {
        if (teacherId) localStorage.setItem(LAST_TEACHER_KEY, teacherId);
      } catch {
        // ignore
      }
      storeTeacher(user);
      setPin('');
      onAuthenticated(user);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void attemptLogin(selectedTeacherId, pin);
  };

  const handlePinChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    setPin(digits);
    setErrorMessage('');
    if (digits.length === 4 && (selectedTeacherId || teachers.length === 0)) {
      void attemptLogin(selectedTeacherId, digits);
    }
  };

  const selectedTeacher = teachers.find((t) => t.id === selectedTeacherId);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-hbs-slate-dark/55 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Kollegiums-Anmeldung"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={SPRING_SNAPPY}
            onClick={(e) => e.stopPropagation()}
            className="hbs-card max-w-lg w-full max-h-[92vh] flex flex-col overflow-hidden"
          >
            {/* Kopf */}
            <div className="p-5 sm:p-6 border-b border-hbs-blue/10 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="relative w-12 h-12 rounded-2xl bg-white p-1.5 border border-hbs-blue/20 shadow-sm shrink-0">
                  <img
                    src="/Siegel_bunt.png"
                    alt="Schulsiegel Heimbürgeschule Kahla"
                    className="w-full h-full object-contain"
                  />
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-hbs-blue text-white flex items-center justify-center shadow">
                    <Lock className="w-3 h-3" />
                  </span>
                </div>
                <div>
                  <h2 className="font-outfit text-lg sm:text-xl font-bold text-hbs-slate-dark tracking-tight">
                    Kollegiums-Anmeldung
                  </h2>
                  <p className="text-xs text-hbs-slate-muted mt-0.5">
                    Mit deiner App-Portal-PIN anmelden, um Sitzungen, Vorlagen &amp; Tafelcodes zu speichern.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Anmeldefenster schließen"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-hbs-slate-muted hover:text-hbs-slate-dark hover:bg-hbs-blue-soft transition cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Inhalt */}
            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {errorMessage}
                </div>
              )}

              {/* 1. Namensauswahl */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-hbs-slate-muted">
                    1. Name der Lehrkraft auswählen
                  </label>
                  {selectedTeacher && (
                    <span className="text-[11px] font-semibold text-hbs-blue-deep bg-hbs-blue-soft px-2 py-0.5 rounded-full">
                      {formatTeacherName(selectedTeacher)}
                    </span>
                  )}
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-hbs-slate-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Kollegin / Kollege suchen…"
                    className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-white border border-hbs-blue/20 text-xs sm:text-sm text-hbs-slate-dark focus:outline-none focus:ring-2 focus:ring-hbs-blue/30"
                  />
                </div>

                <div className="max-h-40 overflow-y-auto rounded-2xl border border-hbs-blue/15 divide-y divide-hbs-blue/10 bg-white">
                  {loadingDirectory && teachers.length === 0 ? (
                    <div className="p-4 text-center text-xs text-hbs-slate-muted">
                      Lade Kollegiumsliste…
                    </div>
                  ) : filteredTeachers.length === 0 ? (
                    <div className="p-4 text-center text-xs text-hbs-slate-muted">
                      {teachers.length === 0
                        ? 'Liste derzeit nicht erreichbar – bitte PIN direkt unten eingeben.'
                        : 'Keine passende Lehrkraft gefunden.'}
                    </div>
                  ) : (
                    filteredTeachers.map((t) => {
                      const active = selectedTeacherId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setSelectedTeacherId(t.id);
                            setErrorMessage('');
                            try {
                              localStorage.setItem(LAST_TEACHER_KEY, t.id);
                            } catch {
                              // ignore
                            }
                            requestAnimationFrame(() => pinInputRef.current?.focus());
                          }}
                          className={`w-full px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-left flex items-center justify-between transition cursor-pointer ${
                            active
                              ? 'bg-hbs-blue-soft text-hbs-blue-deep'
                              : 'hover:bg-hbs-bg text-hbs-slate-dark'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <User className="w-3.5 h-3.5 text-hbs-slate-muted" />
                            <span>{formatTeacherName(t)}</span>
                          </span>
                          {active && <Check className="w-4 h-4 text-hbs-blue shrink-0" />}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* 2. PIN */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-hbs-slate-muted flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-hbs-blue" />
                  <span>2. Persönliche 4-stellige PIN</span>
                </label>
                <input
                  ref={pinInputRef}
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => handlePinChange(e.target.value)}
                  placeholder="••••"
                  className="w-full min-h-[46px] px-4 rounded-xl bg-white border border-hbs-blue/25 text-center font-mono-geist text-lg tracking-[0.45em] text-hbs-slate-dark focus:outline-none focus:ring-2 focus:ring-hbs-blue/35"
                />
              </div>

              <div className="pt-1 flex flex-col gap-2.5">
                <KitButton
                  variant="primary"
                  size="md"
                  type="submit"
                  disabled={submitting}
                  className="w-full justify-center"
                >
                  <span>{submitting ? 'Prüfe Anmeldung…' : 'Anmelden & Speicher aktivieren'}</span>
                  <ArrowRight className="w-4 h-4" />
                </KitButton>

                <button
                  type="button"
                  onClick={onContinueWithoutLogin}
                  className="w-full min-h-[42px] px-4 rounded-2xl border border-hbs-blue/20 bg-white/80 hover:bg-hbs-bg text-xs font-semibold text-hbs-slate-muted hover:text-hbs-slate-dark transition inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-hbs-teal" />
                  <span>Ohne Anmeldung fortfahren (Schüler- &amp; Tafelansicht)</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
