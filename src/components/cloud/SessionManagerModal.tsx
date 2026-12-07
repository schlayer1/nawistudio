import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Cloud,
  Copy,
  FolderOpen,
  KeyRound,
  LogOut,
  RefreshCw,
  Save,
  Share2,
  Trash2,
  Users,
} from 'lucide-react';
import {
  NawiSessionPayload,
  SharedNawiItem,
  TeacherSessionUser,
} from '../../types/figure';
import {
  deleteNawiSession,
  fetchSharedByCode,
  listCommunitySharedItems,
  listTeacherCloudSessions,
  loadLocalSessions,
  publishSharedNawiItem,
  saveNawiSession,
  storeTeacher,
} from '../../services/nawiCloudService';
import { KitButton, KitModal, StatusPill, UnderlineTabs } from '../ui/Primitives';

interface SessionManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  teacher: TeacherSessionUser | null;
  onTeacherChange: (user: TeacherSessionUser | null) => void;
  onOpenLogin: () => void;
  buildCurrentSession: (title: string, id?: string) => Omit<NawiSessionPayload, 'r2Key'>;
  onLoadSession: (session: NawiSessionPayload) => void;
  onLoadShared: (item: SharedNawiItem) => void;
  pendingShare?: {
    title: string;
    kind: SharedNawiItem['kind'];
    summary: string;
    payload: Record<string, any>;
  } | null;
  onNotify: (msg: string) => void;
}

export const SessionManagerModal: React.FC<SessionManagerModalProps> = ({
  isOpen,
  onClose,
  teacher,
  onTeacherChange,
  onOpenLogin,
  buildCurrentSession,
  onLoadSession,
  onLoadShared,
  pendingShare,
  onNotify,
}) => {
  const [tab, setTab] = useState<'sessions' | 'share' | 'community'>(
    pendingShare ? 'share' : 'sessions'
  );

  const [sessionTitle, setSessionTitle] = useState('');
  const [sessions, setSessions] = useState<NawiSessionPayload[]>([]);
  const [communityItems, setCommunityItems] = useState<SharedNawiItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const [shareTitle, setShareTitle] = useState(pendingShare?.title || '');
  const [createdShare, setCreatedShare] = useState<SharedNawiItem | null>(null);
  const [codeLookup, setCodeLookup] = useState('');

  useEffect(() => {
    if (pendingShare) {
      setTab('share');
      setShareTitle(pendingShare.title);
      setCreatedShare(null);
    }
  }, [pendingShare]);

  const refreshLists = async () => {
    setLoadingList(true);
    try {
      if (teacher) {
        const cloud = await listTeacherCloudSessions(teacher);
        setSessions(cloud);
      } else {
        const local = await loadLocalSessions('guest');
        setSessions(local);
      }
      const shared = await listCommunitySharedItems();
      setCommunityItems(shared);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      void refreshLists();
    }
  }, [isOpen, teacher]);

  const handleLogout = () => {
    storeTeacher(null);
    onTeacherChange(null);
    onNotify('Abgemeldet – es wird nur noch lokal im Browser gespeichert.');
  };

  const handleSaveSession = async () => {
    const title = sessionTitle.trim() || `Sitzung vom ${new Date().toLocaleDateString('de-DE')}`;
    const id = `sess-${Date.now()}`;
    const payload = buildCurrentSession(title, id);
    await saveNawiSession(payload, teacher);
    setSessionTitle('');
    await refreshLists();
    onNotify(
      teacher
        ? `Sitzung „${title}“ gespeichert.`
        : `Sitzung „${title}“ lokal im Browser gespeichert.`
    );
  };

  const handlePublishShare = async () => {
    const targetPayload = pendingShare
      ? pendingShare
      : {
          title: shareTitle.trim() || 'NaWi Studio Arbeitsstand',
          kind: 'figure' as const,
          summary: 'Geteilte NaWi Studio Vorlage',
          payload: buildCurrentSession(shareTitle.trim() || 'Freigabe'),
        };

    const { item } = await publishSharedNawiItem({
      title: shareTitle.trim() || targetPayload.title,
      kind: targetPayload.kind,
      authorId: teacher?.id || 'guest',
      authorName: teacher?.name || 'HBS Kollegium',
      summary: targetPayload.summary,
      payload: targetPayload.payload,
    });
    setCreatedShare(item);
    await refreshLists();
    onNotify(`Tafelcode ${item.code} erstellt.`);
  };

  const handleLookupCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = await fetchSharedByCode(codeLookup);
    if (!found) {
      onNotify(`Kein Eintrag für Code „${codeLookup.toUpperCase()}“ gefunden.`);
      return;
    }
    onLoadShared(found);
    onClose();
  };

  const shareUrl = createdShare
    ? `${window.location.origin}${window.location.pathname}#code=${createdShare.code}`
    : '';

  return (
    <KitModal
      isOpen={isOpen}
      onClose={onClose}
      title="Sitzungen & Kollegiums-Tauschbörse"
    >
      {/* Anmeldestatus */}
      <div className="hbs-subcard p-3.5 flex flex-wrap items-center justify-between gap-3">
        {teacher ? (
          <>
            <StatusPill tone="connected" label={`Angemeldet: ${teacher.name}`} />
            <KitButton variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
              <span>Abmelden</span>
            </KitButton>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 text-xs text-hbs-slate-dark font-semibold">
              <KeyRound className="w-4 h-4 text-hbs-blue shrink-0" />
              <span>Nicht angemeldet (nur lokale Speicherung im Browser)</span>
            </div>
            <KitButton
              variant="primary"
              size="sm"
              onClick={() => {
                onClose();
                onOpenLogin();
              }}
            >
              <span>Mit PIN anmelden</span>
            </KitButton>
          </>
        )}
      </div>

      {/* Direktcode laden */}
      <form onSubmit={handleLookupCode} className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={codeLookup}
          onChange={(e) => setCodeLookup(e.target.value.toUpperCase())}
          placeholder="6-stelligen Tafelcode eingeben (z. B. AB12CD)"
          className="flex-1 min-h-[42px] px-3 rounded-xl bg-white border border-hbs-blue/20 text-sm font-mono-geist uppercase"
        />
        <KitButton variant="teal" size="sm" type="submit">
          <FolderOpen className="w-4 h-4" />
          <span>Code öffnen</span>
        </KitButton>
      </form>

      <UnderlineTabs
        layoutGroupId="cloud-modal-tabs"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'sessions', label: 'Meine Sitzungen', count: sessions.length },
          { id: 'share', label: 'Teilen & Tafelcode' },
          { id: 'community', label: 'Kollegiums-Sammlung', count: communityItems.length },
        ]}
      />

      {tab === 'sessions' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={sessionTitle}
              onChange={(e) => setSessionTitle(e.target.value)}
              placeholder="Titel für aktuellen Arbeitsstand (z. B. ‚Kl. 8a Optik Linsen‘)"
              className="flex-1 min-h-[42px] px-3 rounded-xl bg-white border border-hbs-blue/20 text-sm"
            />
            <KitButton variant="primary" size="sm" onClick={handleSaveSession}>
              <Save className="w-4 h-4" />
              <span>Aktuellen Stand sichern</span>
            </KitButton>
            <KitButton variant="ghost" size="sm" onClick={refreshLists} aria-label="Aktualisieren">
              <RefreshCw className={`w-4 h-4 ${loadingList ? 'animate-spin' : ''}`} />
            </KitButton>
          </div>

          {sessions.length === 0 ? (
            <div className="hbs-hatched p-6 text-center text-xs text-hbs-slate-muted">
              Noch keine gespeicherten Sitzungen vorhanden.
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  className="hbs-subcard p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-hbs-slate-dark truncate">
                      {s.title}
                    </div>
                    <div className="text-[11px] text-hbs-slate-muted flex items-center gap-2">
                      <span>{new Date(s.updatedAt).toLocaleString('de-DE')}</span>
                      <span>·</span>
                      <span>{s.worksheetItems.length} Arbeitsblatt-Figuren</span>
                      {s.r2Key && (
                        <span className="inline-flex items-center gap-1 text-hbs-teal-deep font-semibold">
                          <Cloud className="w-3 h-3" /> Gesichert
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <KitButton
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        onLoadSession(s);
                        onClose();
                      }}
                    >
                      Laden
                    </KitButton>
                    <KitButton
                      variant="ghost"
                      size="sm"
                      aria-label="Sitzung löschen"
                      onClick={async () => {
                        await deleteNawiSession(s.id, teacher);
                        await refreshLists();
                      }}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </KitButton>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'share' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-hbs-slate-dark">
              Titel der Freigabe (für Schüler-Geräte oder Kollegium)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={shareTitle}
                onChange={(e) => setShareTitle(e.target.value)}
                placeholder="z. B. ‚Algebra-Kacheln: 2x + 3 = 7‘"
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-white border border-hbs-blue/20 text-sm"
              />
              <KitButton variant="action" size="sm" onClick={handlePublishShare}>
                <Share2 className="w-4 h-4" />
                <span>Tafelcode erzeugen</span>
              </KitButton>
            </div>
          </div>

          {createdShare && (
            <div className="hbs-subcard p-4 flex flex-col sm:flex-row items-center gap-4">
              <div className="bg-white p-2.5 rounded-2xl border border-hbs-blue/15 shrink-0">
                <QRCodeSVG value={shareUrl} size={132} />
              </div>
              <div className="space-y-2 flex-1 min-w-0">
                <div className="font-mono-geist text-2xl font-bold tracking-widest text-hbs-blue-deep">
                  {createdShare.code}
                </div>
                <p className="text-xs text-hbs-slate-muted break-all">{shareUrl}</p>
                <KitButton
                  variant="secondary"
                  size="sm"
                  onClick={async () => {
                    await navigator.clipboard.writeText(shareUrl);
                    onNotify('Freigabe-Link kopiert.');
                  }}
                >
                  <Copy className="w-4 h-4" />
                  <span>Link kopieren</span>
                </KitButton>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'community' && (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {communityItems.length === 0 ? (
            <div className="hbs-hatched p-6 text-center text-xs text-hbs-slate-muted">
              Noch keine geteilten Kollegiums-Vorlagen vorhanden.
            </div>
          ) : (
            communityItems.map((item) => (
              <div
                key={item.code}
                className="hbs-subcard p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-geist text-xs font-bold px-2 py-0.5 rounded bg-hbs-blue-soft text-hbs-blue-deep">
                      {item.code}
                    </span>
                    <span className="text-sm font-semibold text-hbs-slate-dark truncate">
                      {item.title}
                    </span>
                  </div>
                  <div className="text-[11px] text-hbs-slate-muted mt-0.5 flex items-center gap-1.5">
                    <Users className="w-3 h-3" />
                    <span>{item.authorName}</span>
                    <span>·</span>
                    <span>{item.summary}</span>
                  </div>
                </div>
                <KitButton
                  variant="secondary"
                  size="sm"
                  onClick={async () => {
                    const loaded = await fetchSharedByCode(item.code);
                    onLoadShared(loaded || item);
                    onClose();
                  }}
                >
                  Öffnen
                </KitButton>
              </div>
            ))
          )}
        </div>
      )}
    </KitModal>
  );
};
