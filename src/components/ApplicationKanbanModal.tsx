import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ApplicationStatus,
  CVDocument,
  JobApplicationItem,
} from '../types/cv';
import { sanitizeExternalUrl } from '../utils/safeJson';

interface ApplicationKanbanModalProps {
  isOpen: boolean;
  onClose: () => void;
  applications: JobApplicationItem[];
  savedDocs: CVDocument[];
  activeDocId: string;
  onSaveApplication: (item: JobApplicationItem) => void;
  onDeleteApplication: (appId: string) => void;
  onOpenLinkedCV: (docId: string) => void;
}

const COLUMNS: {
  id: ApplicationStatus;
  label: string;
  accent: string;
  badge: string;
}[] = [
  {
    id: 'applied',
    label: 'Başvuruldu',
    accent: 'border-t-blue-500',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  },
  {
    id: 'reviewing',
    label: 'İnceleniyor',
    accent: 'border-t-amber-500',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  },
  {
    id: 'interview',
    label: 'Mülakat',
    accent: 'border-t-violet-500',
    badge: 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
  },
  {
    id: 'offer',
    label: 'Teklif',
    accent: 'border-t-emerald-500',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  },
  {
    id: 'rejected',
    label: 'Ret',
    accent: 'border-t-rose-500',
    badge: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
  },
];

const COLUMN_ORDER: ApplicationStatus[] = [
  'applied',
  'reviewing',
  'interview',
  'offer',
  'rejected',
];

export const ApplicationKanbanModal: React.FC<ApplicationKanbanModalProps> = ({
  isOpen,
  onClose,
  applications,
  savedDocs,
  activeDocId,
  onSaveApplication,
  onDeleteApplication,
  onOpenLinkedCV,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<ApplicationStatus | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState<ApplicationStatus>('applied');
  const [cvDocId, setCvDocId] = useState(activeDocId);
  const [appliedDate, setAppliedDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [interviewDate, setInterviewDate] = useState('');
  const [location, setLocation] = useState('');
  const [postingUrl, setPostingUrl] = useState('');
  const [notes, setNotes] = useState('');

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    if (!q) return applications;
    return applications.filter(
      (a) =>
        (a.company || '').toLocaleLowerCase('tr-TR').includes(q) ||
        (a.role || '').toLocaleLowerCase('tr-TR').includes(q) ||
        (a.location || '').toLocaleLowerCase('tr-TR').includes(q) ||
        (a.notes || '').toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [applications, searchQuery]);

  if (!isOpen) return null;

  const openNewForm = (defaultStatus: ApplicationStatus = 'applied') => {
    setEditingId(null);
    setCompany('');
    setRole('');
    setStatus(defaultStatus);
    setCvDocId(activeDocId);
    setAppliedDate(new Date().toISOString().slice(0, 10));
    setInterviewDate('');
    setLocation('');
    setPostingUrl('');
    setNotes('');
    setIsFormOpen(true);
  };

  const openEditForm = (item: JobApplicationItem) => {
    setEditingId(item.id);
    setCompany(item.company);
    setRole(item.role);
    setStatus(item.status);
    setCvDocId(item.cvDocId || activeDocId);
    setAppliedDate(item.appliedDate || '');
    setInterviewDate(item.interviewDate || '');
    setLocation(item.location || '');
    setPostingUrl(item.postingUrl || '');
    setNotes(item.notes || '');
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    const matchedDoc = savedDocs.find((d) => d.id === cvDocId);
    const payload: JobApplicationItem = {
      id: editingId || `app_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      company: company.trim(),
      role: role.trim(),
      status,
      cvDocId: matchedDoc ? matchedDoc.id : cvDocId,
      cvDocTitle: matchedDoc ? matchedDoc.title : 'CV Taslağı',
      appliedDate,
      interviewDate: interviewDate.trim(),
      location: location.trim(),
      postingUrl: postingUrl.trim(),
      notes: notes.trim(),
      updatedAt: new Date().toISOString(),
    };
    onSaveApplication(payload);
    setIsFormOpen(false);
  };

  const moveStatus = (item: JobApplicationItem, nextStatus: ApplicationStatus) => {
    if (item.status === nextStatus) return;
    onSaveApplication({
      ...item,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    });
  };

  const totalCount = applications.length;
  const interviewCount = applications.filter((a) => a.status === 'interview').length;
  const offerCount = applications.filter((a) => a.status === 'offer').length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl w-full max-w-[1380px] h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                Başvuru Takip Panosu (Kanban — İş / Staj Takipçisi)
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Başvurduğunuz şirketleri, kullandığınız CV versiyonunu ve mülakat tarihlerini sürükleyip bırakarak takip edin.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* KPI Summary */}
            <div className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 text-xs">
              <span className="text-slate-600 dark:text-zinc-300">
                Toplam: <strong className="text-slate-900 dark:text-white">{totalCount}</strong>
              </span>
              <span className="text-slate-300 dark:text-zinc-700">|</span>
              <span className="text-violet-700 dark:text-violet-300">
                Mülakat: <strong>{interviewCount}</strong>
              </span>
              <span className="text-slate-300 dark:text-zinc-700">|</span>
              <span className="text-emerald-700 dark:text-emerald-300">
                Teklif: <strong>{offerCount}</strong>
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Şirket veya rol ara..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 w-44"
              />
            </div>

            <button
              type="button"
              onClick={() => openNewForm('applied')}
              className="px-3.5 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Yeni Başvuru Ekle
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
              aria-label="Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Add / Edit Inline Drawer */}
        {isFormOpen && (
          <form
            onSubmit={handleSubmit}
            className="px-6 py-4 bg-blue-50/50 dark:bg-zinc-950 border-b border-slate-200 dark:border-zinc-800 grid grid-cols-1 md:grid-cols-12 gap-3"
          >
            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Şirket Adı *
              </label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Örn: Getir, Turkcell..."
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Pozisyon / Staj Rolü *
              </label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Örn: Yazılım Mühendisliği Stajyeri"
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Aşama
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100"
              >
                {COLUMNS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-4">
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Başvurulan CV Versiyonu
              </label>
              <select
                value={cvDocId}
                onChange={(e) => setCvDocId(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100"
              >
                {savedDocs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title} ({d.cvLanguage.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Başvuru Tarihi
              </label>
              <input
                type="date"
                value={appliedDate}
                onChange={(e) => setAppliedDate(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Mülakat Tarihi / Saati
              </label>
              <input
                type="text"
                value={interviewDate}
                onChange={(e) => setInterviewDate(e.target.value)}
                placeholder="Örn: 24 Mayıs 14:00"
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Konum / Çalışma Modeli
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="İstanbul · Hibrit"
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                İlan Bağlantısı (Opsiyonel)
              </label>
              <input
                type="url"
                value={postingUrl}
                onChange={(e) => setPostingUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100"
              />
            </div>
            <div className="md:col-span-3 flex items-end gap-2">
              <button
                type="submit"
                className="flex-1 py-1.5 px-3 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white"
              >
                {editingId ? 'Güncelle' : 'Panoya Ekle'}
              </button>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="py-1.5 px-3 rounded-lg text-xs font-semibold border border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                İptal
              </button>
            </div>
            <div className="md:col-span-12">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="İK iletişim kişisi, teknik case notları veya mülakat hazırlık hatırlatmaları..."
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100"
              />
            </div>
          </form>
        )}

        {/* 5-Column Kanban Board */}
        <div className="flex-1 overflow-x-auto p-4 bg-slate-100/80 dark:bg-zinc-950">
          <div className="grid grid-cols-5 gap-3.5 min-w-[1060px] h-full">
            {COLUMNS.map((col, colIdx) => {
              const colItems = filteredApps.filter((a) => a.status === col.id);
              const isOver = dragOverCol === col.id;

              return (
                <div
                  key={col.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverCol(col.id);
                  }}
                  onDragLeave={() => {
                    if (dragOverCol === col.id) setDragOverCol(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverCol(null);
                    const id = e.dataTransfer.getData('text/plain') || draggedId;
                    const found = applications.find((a) => a.id === id);
                    if (found) moveStatus(found, col.id);
                    setDraggedId(null);
                  }}
                  className={`flex flex-col rounded-xl border border-slate-200 dark:border-zinc-800 border-t-4 ${col.accent} bg-slate-50/90 dark:bg-zinc-900/80 overflow-hidden transition-colors ${
                    isOver ? 'ring-2 ring-blue-500 bg-blue-50/40 dark:bg-blue-950/20' : ''
                  }`}
                >
                  {/* Column Header */}
                  <div className="px-3 py-2.5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800 dark:text-zinc-100">
                        {col.label}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${col.badge}`}
                      >
                        {colItems.length}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openNewForm(col.id)}
                      title={`${col.label} sütununa ekle`}
                      className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-slate-200/70 dark:hover:bg-zinc-800 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Cards */}
                  <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
                    {colItems.length === 0 ? (
                      <div className="h-24 border border-dashed border-slate-300 dark:border-zinc-800 rounded-lg flex items-center justify-center text-[11px] text-slate-400 dark:text-zinc-500 text-center px-3">
                        Kartları buraya sürükleyin veya + ile ekleyin
                      </div>
                    ) : (
                      colItems.map((item) => {
                        const linkedExists = savedDocs.some(
                          (d) => d.id === item.cvDocId
                        );
                        return (
                          <div
                            key={item.id}
                            draggable
                            onDragStart={(e) => {
                              setDraggedId(item.id);
                              e.dataTransfer.setData('text/plain', item.id);
                            }}
                            onDragEnd={() => {
                              setDraggedId(null);
                              setDragOverCol(null);
                            }}
                            className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing space-y-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                                  {item.company}
                                </div>
                                <div className="text-[11px] font-medium text-blue-600 dark:text-blue-400 truncate">
                                  {item.role}
                                </div>
                              </div>
                              <div className="flex items-center gap-0.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => openEditForm(item)}
                                  className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
                                  title="Düzenle"
                                >
                                  <Pencil className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteApplication(item.id)}
                                  className="p-1 rounded text-slate-400 hover:text-rose-600"
                                  title="Sil"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            {/* Metadata */}
                            <div className="space-y-1 text-[10.5px] text-slate-500 dark:text-zinc-400">
                              {item.location && (
                                <div className="flex items-center gap-1 truncate">
                                  <MapPin className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{item.location}</span>
                                </div>
                              )}
                              {item.interviewDate && (
                                <div className="flex items-center gap-1 text-violet-700 dark:text-violet-300 font-semibold">
                                  <Calendar className="w-3 h-3 shrink-0" />
                                  <span className="truncate">Mülakat: {item.interviewDate}</span>
                                </div>
                              )}
                              {item.appliedDate && (
                                <div className="text-[10px] opacity-80">
                                  Başvuru: {item.appliedDate}
                                </div>
                              )}
                            </div>

                            {/* Linked CV Version Badge */}
                            {item.cvDocTitle && (
                              <button
                                type="button"
                                disabled={!linkedExists}
                                onClick={() => {
                                  if (linkedExists) {
                                    onOpenLinkedCV(item.cvDocId);
                                    onClose();
                                  }
                                }}
                                className={`w-full px-2 py-1 rounded-lg text-[10px] font-semibold flex items-center gap-1.5 text-left truncate ${
                                  linkedExists
                                    ? 'bg-slate-100 dark:bg-zinc-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-700 dark:text-zinc-200'
                                    : 'bg-slate-50 dark:bg-zinc-800/50 text-slate-400 cursor-default'
                                }`}
                                title={
                                  linkedExists
                                    ? 'Bu başvuruda kullanılan CV taslağını aç'
                                    : 'Bağlı CV taslağı'
                                }
                              >
                                <FileText className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0" />
                                <span className="truncate">{item.cvDocTitle}</span>
                              </button>
                            )}

                            {item.notes && (
                              <p className="text-[10.5px] text-slate-600 dark:text-zinc-400 line-clamp-2 bg-slate-50 dark:bg-zinc-950/50 rounded-md p-1.5">
                                {item.notes}
                              </p>
                            )}

                            {/* Quick Move Controls + Link */}
                            <div className="pt-1 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={colIdx === 0}
                                  onClick={() =>
                                    moveStatus(item, COLUMN_ORDER[colIdx - 1])
                                  }
                                  className="p-1 rounded border border-slate-200 dark:border-zinc-700 text-slate-500 hover:text-slate-900 dark:hover:text-white disabled:opacity-25"
                                  title="Önceki aşamaya taşı"
                                >
                                  <ChevronLeft className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={colIdx === COLUMN_ORDER.length - 1}
                                  onClick={() =>
                                    moveStatus(item, COLUMN_ORDER[colIdx + 1])
                                  }
                                  className="p-1 rounded border border-slate-200 dark:border-zinc-700 text-slate-500 hover:text-slate-900 dark:hover:text-white disabled:opacity-25"
                                  title="Sonraki aşamaya taşı"
                                >
                                  <ChevronRight className="w-3 h-3" />
                                </button>
                              </div>

                              {(() => {
                                const safePostingUrl = sanitizeExternalUrl(
                                  item.postingUrl
                                );
                                if (!safePostingUrl) return null;
                                return (
                                  <a
                                    href={safePostingUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5"
                                  >
                                    İlan
                                    <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                );
                              })()}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
