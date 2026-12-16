import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  FilePlus2,
  FileUp,
  Loader2,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { CVData, CVLanguage } from '../types/cv';
import { parseJsonResponseSafe } from '../utils/safeJson';
import { byokFetch } from '../utils/geminiByok';

interface ImportCVModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyToCurrent: (data: CVData, detectedLang: CVLanguage) => void;
  onCreateNewDoc: (data: CVData, detectedLang: CVLanguage, title: string) => void;
}

interface ParsedCVPayload {
  detectedLanguage?: string;
  personal: {
    fullName?: string;
    title?: string;
    email?: string;
    phone?: string;
    location?: string;
    website?: string;
    linkedin?: string;
    github?: string;
  };
  summary?: string;
  education?: {
    school?: string;
    degree?: string;
    department?: string;
    startDate?: string;
    endDate?: string;
    gpa?: string;
    location?: string;
    coursework?: string;
    achievements?: string;
  }[];
  experience?: {
    company?: string;
    role?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
    location?: string;
    description?: string;
  }[];
  projects?: {
    name?: string;
    role?: string;
    technologies?: string;
    link?: string;
    date?: string;
    description?: string;
  }[];
  skills?: {
    category?: string;
    items?: string[];
  }[];
  languages?: {
    language?: string;
    proficiency?: string;
    levelScore?: number;
  }[];
  certificates?: {
    name?: string;
    issuer?: string;
    date?: string;
    credentialId?: string;
  }[];
  activities?: {
    organization?: string;
    role?: string;
    date?: string;
    description?: string;
  }[];
}

function buildCVDataFromParsed(raw: ParsedCVPayload): CVData {
  const ts = Date.now();
  const education = (raw.education || []).map((e, i) => ({
    id: `edu-imp-${ts}-${i}`,
    school: e.school || '',
    degree: e.degree || '',
    department: e.department || '',
    startDate: e.startDate || '',
    endDate: e.endDate || '',
    gpa: e.gpa || '',
    location: e.location || '',
    coursework: e.coursework || '',
    achievements: e.achievements || '',
  }));

  const experience = (raw.experience || []).map((e, i) => ({
    id: `exp-imp-${ts}-${i}`,
    company: e.company || '',
    role: e.role || '',
    type: e.type || '',
    startDate: e.startDate || '',
    endDate: e.endDate || '',
    location: e.location || '',
    description: e.description || '',
  }));

  const projects = (raw.projects || []).map((p, i) => ({
    id: `proj-imp-${ts}-${i}`,
    name: p.name || '',
    role: p.role || '',
    technologies: p.technologies || '',
    link: p.link || '',
    date: p.date || '',
    description: p.description || '',
  }));

  const skills = (raw.skills || [])
    .filter((s) => Array.isArray(s.items) && s.items.length > 0)
    .map((s, i) => ({
      id: `sk-imp-${ts}-${i}`,
      category: s.category || 'Beceriler',
      items: (s.items || []).filter(Boolean),
    }));

  const languages = (raw.languages || []).map((l, i) => ({
    id: `lang-imp-${ts}-${i}`,
    language: l.language || '',
    proficiency: l.proficiency || '',
    levelScore: Math.max(1, Math.min(5, Math.round(l.levelScore || 3))),
  }));

  const certificates = (raw.certificates || []).map((c, i) => ({
    id: `cert-imp-${ts}-${i}`,
    name: c.name || '',
    issuer: c.issuer || '',
    date: c.date || '',
    included: true,
    featured: i < 2,
  }));

  const activities = (raw.activities || []).map((a, i) => ({
    id: `act-imp-${ts}-${i}`,
    organization: a.organization || '',
    role: a.role || '',
    date: a.date || '',
    description: a.description || '',
  }));

  return {
    personal: {
      fullName: raw.personal?.fullName || '',
      title: raw.personal?.title || '',
      email: raw.personal?.email || '',
      phone: raw.personal?.phone || '',
      location: raw.personal?.location || '',
      website: raw.personal?.website || '',
      linkedin: raw.personal?.linkedin || '',
      github: raw.personal?.github || '',
      showPhoto: false,
      photoUrl: '',
    },
    summary: raw.summary || '',
    education,
    experience,
    projects,
    skills,
    languages,
    certificates,
    activities,
    awards: [],
    publications: [],
    references: [],
    customSections: [],
    sectionOrder: [
      'summary',
      'education',
      'experience',
      'projects',
      'skills',
      'languages',
      'certificates',
      'activities',
      'awards',
      'publications',
      'customSections',
      'references',
    ],
    visibleSections: {
      summary: Boolean(raw.summary?.trim()),
      education: education.length > 0,
      experience: experience.length > 0,
      projects: projects.length > 0,
      skills: skills.length > 0,
      languages: languages.length > 0,
      certificates: certificates.length > 0,
      activities: activities.length > 0,
      awards: false,
      publications: false,
      references: false,
      customSections: false,
    },
  };
}

export const ImportCVModal: React.FC<ImportCVModalProps> = ({
  isOpen,
  onClose,
  onApplyToCurrent,
  onCreateNewDoc,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedResult, setParsedResult] = useState<{
    data: CVData;
    detectedLang: CVLanguage;
  } | null>(null);

  if (!isOpen) return null;

  const handleFileSelected = async (file: File) => {
    if (isParsing) return;
    if (file.size > 15 * 1024 * 1024) {
      setError('Dosya boyutu 15 MB sınırını aşıyor. Lütfen daha küçük bir dosya seçin.');
      return;
    }
    setSelectedFileName(file.name);
    setIsParsing(true);
    setError(null);
    setParsedResult(null);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Dosya okunamadı.'));
        reader.readAsDataURL(file);
      });

      const response = await byokFetch('/api/ai/parse-cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64: base64,
          mimeType: file.type || 'application/pdf',
          fileName: file.name,
        }),
      });

      const raw = await parseJsonResponseSafe(
        response,
        'CV dosyası ayrıştırılamadı.'
      );
      if (!response.ok) {
        throw new Error(raw.error || 'CV dosyası ayrıştırılamadı.');
      }

      const detectedLang: CVLanguage =
        raw.detectedLanguage === 'en' ? 'en' : 'tr';
      const structured = buildCVDataFromParsed(raw as unknown as ParsedCVPayload);
      setParsedResult({ data: structured, detectedLang });
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'CV okuma sırasında bir hata oluştu.'
      );
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <FileUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                Mevcut PDF / Word CV&apos;yi Otomatik İçe Aktar (AI Parser)
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Eski PDF, Word (.docx) veya görsel CV&apos;nizi yükleyin; AI tüm alanları okuyup 106 şablondan birine yerleştirsin.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Upload Dropzone */}
          <div
            onClick={() => !isParsing && inputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (isParsing) return;
              const f = e.dataTransfer.files?.[0];
              if (f) handleFileSelected(f);
            }}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors ${
              isParsing
                ? 'border-blue-400 bg-blue-50/40 dark:bg-blue-950/20 cursor-wait'
                : 'border-slate-300 dark:border-zinc-700 hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-zinc-800/60'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,.png,.jpg,.jpeg,.webp,.txt"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileSelected(f);
                e.target.value = '';
              }}
              className="hidden"
            />
            {isParsing ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-9 h-9 text-blue-600 animate-spin" />
                <div className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                  &quot;{selectedFileName}&quot; Yapay Zeka ile Okunuyor...
                </div>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Eğitim, iş/staj deneyimleri, projeler, beceriler ve sertifikalar ayrıştırılıyor.
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2.5">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                  CV Dosyanızı Buraya Sürükleyin veya Seçin
                </div>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Desteklenen formatlar: <strong>PDF</strong>, <strong>Word (.docx)</strong>, <strong>PNG/JPG</strong>, <strong>TXT</strong> (Maks. 15 MB)
                </p>
              </div>
            )}
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          {/* Parsed Summary Preview */}
          {parsedResult && (
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                      CV Başarıyla Ayrıştırıldı!
                    </div>
                    <div className="text-xs text-slate-600 dark:text-zinc-400">
                      {parsedResult.data.personal.fullName || 'İsimsiz Aday'}
                      {parsedResult.data.personal.title
                        ? ` · ${parsedResult.data.personal.title}`
                        : ''}{' '}
                      ({parsedResult.detectedLang === 'en' ? 'İngilizce' : 'Türkçe'})
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                  <div className="text-lg font-black text-blue-600 dark:text-blue-400 tabular-nums">
                    {parsedResult.data.experience.length}
                  </div>
                  <div className="text-[10.5px] font-semibold text-slate-500 dark:text-zinc-400">
                    İş / Staj Deneyimi
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                  <div className="text-lg font-black text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {parsedResult.data.education.length}
                  </div>
                  <div className="text-[10.5px] font-semibold text-slate-500 dark:text-zinc-400">
                    Eğitim Kaydı
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                  <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {parsedResult.data.projects.length}
                  </div>
                  <div className="text-[10.5px] font-semibold text-slate-500 dark:text-zinc-400">
                    Proje
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                  <div className="text-lg font-black text-amber-600 dark:text-amber-400 tabular-nums">
                    {parsedResult.data.certificates.length}
                  </div>
                  <div className="text-[10.5px] font-semibold text-slate-500 dark:text-zinc-400">
                    Sertifika
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onApplyToCurrent(
                      parsedResult.data,
                      parsedResult.detectedLang
                    );
                    onClose();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  Mevcut Şablonun Üzerine Aktar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const docTitle = parsedResult.data.personal.fullName
                      ? `${parsedResult.data.personal.fullName} (İçe Aktarılan)`
                      : 'İçe Aktarılan CV';
                    onCreateNewDoc(
                      parsedResult.data,
                      parsedResult.detectedLang,
                      docTitle
                    );
                    onClose();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90 text-xs font-bold flex items-center justify-center gap-1.5 transition-opacity"
                >
                  <FilePlus2 className="w-4 h-4" />
                  Yeni CV Taslağı Oluştur
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
