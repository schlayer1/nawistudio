import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  Box,
  Copy,
  EyeOff,
  FileSpreadsheet,
  Grid2x2,
  KeyRound,
  Keyboard,
  MousePointerClick,
  Printer,
  QrCode,
  Search,
  Sliders,
} from 'lucide-react';
import { KitButton, StatusPill } from '../ui/Primitives';

interface HelpGuideViewProps {
  onBack: () => void;
  onOpenLogin: () => void;
  onOpenSessions: () => void;
  onNavigateTarget: (dest: 'all' | 'solids-lab' | 'algebra-lab' | 'worksheet') => void;
}

export const HelpGuideView: React.FC<HelpGuideViewProps> = ({
  onBack,
  onOpenLogin,
  onOpenSessions,
  onNavigateTarget,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
    >
      {/* Kopfzeile */}
      <div className="hbs-card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <KitButton variant="secondary" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
            <span>Übersicht</span>
          </KitButton>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-outfit text-xl sm:text-2xl font-semibold text-hbs-slate-dark tracking-tight">
                Anleitung für NaWi Studio
              </h1>
              <StatusPill tone="healthy" label="Schritt-für-Schritt-Hilfe" />
            </div>
            <p className="text-xs sm:text-sm text-hbs-slate-muted mt-0.5">
              So nutzt du alle 116 MINT-Figuren, die zwei interaktiven Labore, das Arbeitsblatt-Studio und die Lehrkraft-Ablage.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <KitButton variant="secondary" size="sm" onClick={onOpenLogin}>
            <KeyRound className="w-4 h-4 text-hbs-blue" />
            <span>Anmeldung öffnen</span>
          </KitButton>
          <KitButton variant="primary" size="sm" onClick={onOpenSessions}>
            <BookOpen className="w-4 h-4" />
            <span>Sitzungen &amp; Codes</span>
          </KitButton>
        </div>
      </div>

      {/* 1. Schnelleinstieg & Anmeldung */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="hbs-card p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-hbs-blue-soft text-hbs-blue flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </span>
            <h2 className="font-outfit text-lg font-semibold text-hbs-slate-dark">
              1. Lehrkraft-Anmeldung &amp; Schülermodus
            </h2>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-hbs-slate-dark leading-relaxed">
            <li>
              <strong>Kollegium:</strong> Wähle beim Start (oder jederzeit über <em>Anmelden</em> in der Kopfzeile) deinen Namen aus der Schulliste und gib deine bekannte <strong>4-stellige HBS-PIN</strong> ein. Danach stehen dir deine gespeicherten Sitzungen und die Kollegiums-Tauschbörse geräteübergreifend zur Verfügung.
            </li>
            <li>
              <strong>Ohne Anmeldung (Unterricht &amp; Tafel):</strong> Über <em>„Ohne Anmeldung fortfahren“</em> startest du sofort ohne PIN – ideal am Whiteboard oder wenn Schülerinnen und Schüler einen geteilten <strong>6-stelligen Tafelcode</strong> bzw. QR-Code scannen.
            </li>
            <li>
              <strong>Tafelcodes teilen:</strong> In jedem Modul kannst du über <em>Tafelcode &amp; Teilen</em> einen Code + QR-Code erzeugen. Lernende öffnen den Link direkt am iPad und landen ohne Anmeldung genau bei deiner vorbereiteten Aufgabe.
            </li>
          </ul>
        </section>

        <section className="hbs-card p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-hbs-teal-light text-hbs-teal-deep flex items-center justify-center">
              <Search className="w-5 h-5" />
            </span>
            <h2 className="font-outfit text-lg font-semibold text-hbs-slate-dark">
              2. Module finden &amp; Seitenmenü bedienen
            </h2>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-hbs-slate-dark leading-relaxed">
            <li>
              <strong>Automatisches Seitenmenü:</strong> Links siehst du eine schmale Symbolleiste. Fährst du mit der Maus darüber, klappt sie sich automatisch auf und zeigt alle Fächer- und Menübezeichnungen; verlässt du sie wieder, fährt sie platzsparend ein (alternativ auch per Anheft-Symbol dauerhaft fixierbar).
            </li>
            <li>
              <strong>Blitzsuche (<span className="font-mono-geist">⌘K</span> / <span className="font-mono-geist">Strg+K</span>):</strong> Suche nach jedem beliebigen Thema wie <em>„Bohr“</em>, <em>„Schiefe Ebene“</em>, <em>„Punnett“</em>, <em>„Schaltplan“</em> oder <em>„Dreieck“</em>.
            </li>
            <li>
              <strong>Klassenarbeit &amp; Erweiterungen:</strong> Auf der Startseite filtert <em>„Nur HBS-Erweiterungen &amp; Labore“</em> gezielt die schulischen Neuentwicklungen heraus.
            </li>
          </ul>
        </section>
      </div>

      {/* 2. Werkbank & Arbeitsblatt */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <section className="hbs-card p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-hbs-amber-light text-hbs-amber-dark flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </span>
            <h2 className="font-outfit text-base sm:text-lg font-semibold text-hbs-slate-dark">
              3. Figuren-Werkbank anpassen
            </h2>
          </div>
          <div className="space-y-2 text-xs sm:text-sm text-hbs-slate-dark leading-relaxed">
            <p className="flex items-start gap-2">
              <MousePointerClick className="w-4 h-4 text-hbs-blue shrink-0 mt-0.5" />
              <span>
                <strong>Beschriftungen verschieben:</strong> Zieh Maße, Winkel oder Achsenwerte in der Grafik direkt mit Maus oder Finger an die gewünschte Stelle.
              </span>
            </p>
            <p className="flex items-start gap-2">
              <EyeOff className="w-4 h-4 text-hbs-amber shrink-0 mt-0.5" />
              <span>
                <strong>Lücken-Modus für Tests:</strong> Schalte alle Antworten auf Lücken um oder klicke mit gedrückter <strong>Alt-Taste</strong> auf genau eine einzelne Beschriftung, um nur diese auszublenden.
              </span>
            </p>
            <p className="flex items-start gap-2">
              <Copy className="w-4 h-4 text-hbs-teal shrink-0 mt-0.5" />
              <span>
                <strong>1-Klick-Export:</strong> Über <em>Bild kopieren</em> landet die fertige Grafik als hochauflösendes PNG direkt in der Zwischenablage (einfügbar in Word, Pages, GoodNotes oder die Digitale Tafel). Für Kopien empfehlen wir den Schalter <em>Druck-S/W</em>.
              </span>
            </p>
          </div>
        </section>

        <section className="hbs-card p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-hbs-blue-soft text-hbs-blue flex items-center justify-center">
              <Box className="w-5 h-5" />
            </span>
            <h2 className="font-outfit text-base sm:text-lg font-semibold text-hbs-slate-dark">
              4. Die zwei Mathe-Labore
            </h2>
          </div>
          <div className="space-y-2 text-xs sm:text-sm text-hbs-slate-dark leading-relaxed">
            <p>
              <strong>3D-Körper-Labor:</strong> Drehe 10 Körper (Quader, Würfel, Prismen, Pyramiden, Zylinder, Kegel, Kugel, Tetraeder, Kegelstumpf) frei im Raum, blende <em>Einheitswürfel</em> ein, falte das <em>Körpernetz</em> aus oder verschiebe die Ebene im <em>Querschnitt</em>. Mit <em>Verbergen</em> blendest du Ergebnisse an der Tafel aus.
            </p>
            <p>
              <strong>Algebra-Kachel-Labor:</strong> Löse Gleichungen auf der neigenden Balkenwaage mit Nullpaaren, stelle binomische Produkte als Flächenmodell dar oder faktorisiere Polynome.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <KitButton size="sm" variant="secondary" onClick={() => onNavigateTarget('solids-lab')}>
              <Box className="w-3.5 h-3.5" /> 3D-Körper
            </KitButton>
            <KitButton size="sm" variant="secondary" onClick={() => onNavigateTarget('algebra-lab')}>
              <Grid2x2 className="w-3.5 h-3.5" /> Algebra-Kacheln
            </KitButton>
          </div>
        </section>

        <section className="hbs-card p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-hbs-teal-light text-hbs-teal-deep flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </span>
            <h2 className="font-outfit text-base sm:text-lg font-semibold text-hbs-slate-dark">
              5. Sammel-Arbeitsblatt (DIN A4)
            </h2>
          </div>
          <div className="space-y-2 text-xs sm:text-sm text-hbs-slate-dark leading-relaxed">
            <p>
              Füge in beliebigen Modulen Grafiken per <em>„Auf Arbeitsblatt“</em> hinzu – gerne auch mit individueller Aufgabenzeile unter dem Bild.
            </p>
            <p className="flex items-start gap-2">
              <Printer className="w-4 h-4 text-hbs-blue shrink-0 mt-0.5" />
              <span>
                Im Menüpunkt <strong>Arbeitsblatt</strong> wählst du 1 bis 3 Spalten, sortierst Aufgaben um und druckst alles als sauberen DIN-A4-Bogen mit Schulsiegel.
              </span>
            </p>
          </div>
          <KitButton size="sm" variant="teal" onClick={() => onNavigateTarget('worksheet')}>
            <FileSpreadsheet className="w-3.5 h-3.5" /> Zum Arbeitsblatt-Studio
          </KitButton>
        </section>
      </div>

      {/* 3. Tastenkürzel & Tipps */}
      <section className="hbs-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Keyboard className="w-5 h-5 text-hbs-blue shrink-0" />
          <div className="text-xs sm:text-sm text-hbs-slate-dark flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              <span className="hbs-keycap mr-1">⌘K</span> / <span className="hbs-keycap">Strg+K</span> Figur suchen
            </span>
            <span>
              <span className="hbs-keycap mr-1">Alt + Klick</span> Einzelne Beschriftung als Lücke
            </span>
            <span className="inline-flex items-center gap-1">
              <QrCode className="w-3.5 h-3.5 text-hbs-teal" /> Direktaufruf per <span className="font-mono-geist">#code=…</span>
            </span>
          </div>
        </div>
        <KitButton size="sm" variant="primary" onClick={() => onNavigateTarget('all')}>
          Alle 116 Module entdecken
        </KitButton>
      </section>
    </motion.div>
  );
};
