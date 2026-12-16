import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  Check,
  Clock,
  Copy,
  ExternalLink,
  HeartHandshake,
  Lightbulb,
  Linkedin,
  Mail,
  MessageSquareReply,
  RotateCcw,
  Send,
  UserCheck,
  X,
} from 'lucide-react';
import { CVData, CVLanguage } from '../types/cv';
import { copyTextSafe } from '../utils/safeJson';
import {
  extractCVSignals,
  generateHRMessage,
  HR_SCENARIOS,
  HR_TONES,
  HRPersonalizationContext,
  HRScenarioId,
  HRToneId,
} from '../data/hrMessageTemplates';

interface HRMessageTemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  cvData: CVData;
  cvLanguage: CVLanguage;
  onToast?: (message: string) => void;
}

const SCENARIO_ICONS: Record<HRScenarioId, React.ReactNode> = {
  thank_you: <HeartHandshake className="w-4 h-4" />,
  reschedule: <CalendarClock className="w-4 h-4" />,
  linkedin_connect: <Linkedin className="w-4 h-4" />,
  rejection_reply: <MessageSquareReply className="w-4 h-4" />,
  follow_up: <Clock className="w-4 h-4" />,
};

export const HRMessageTemplatesModal: React.FC<HRMessageTemplatesModalProps> = ({
  isOpen,
  onClose,
  cvData,
  cvLanguage,
  onToast,
}) => {
  const signals = useMemo(() => extractCVSignals(cvData), [cvData]);

  const [scenarioId, setScenarioId] = useState<HRScenarioId>('thank_you');
  const [tone, setTone] = useState<HRToneId>('formal');
  const [language, setLanguage] = useState<CVLanguage>(cvLanguage);

  const [context, setContext] = useState<HRPersonalizationContext>({
    recruiterName: '',
    recruiterEmail: '',
    companyName: '',
    positionTitle: signals.roleTitle,
    interviewDate: '',
    proposedSlots: '',
    rescheduleReason: '',
    discussedTopic: '',
    appliedDate: '',
    askFeedback: true,
    linkedinContext: '',
  });

  const [subjectDraft, setSubjectDraft] = useState('');
  const [bodyDraft, setBodyDraft] = useState('');
  const [isManuallyEdited, setIsManuallyEdited] = useState(false);
  const [copiedTarget, setCopiedTarget] = useState<
    'subject' | 'body' | 'all' | null
  >(null);

  useEffect(() => {
    if (isOpen) {
      setLanguage(cvLanguage);
      setContext((prev) => ({
        ...prev,
        positionTitle: prev.positionTitle || signals.roleTitle,
      }));
    }
  }, [isOpen, cvLanguage, signals.roleTitle]);

  const generated = useMemo(
    () =>
      generateHRMessage({
        scenarioId,
        tone,
        language,
        cvData,
        context,
      }),
    [scenarioId, tone, language, cvData, context]
  );

  // Sync generated draft automatically whenever scenario, tone, language, CV or context changes
  useEffect(() => {
    setSubjectDraft(generated.subject);
    setBodyDraft(generated.body);
    setIsManuallyEdited(false);
  }, [generated]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeScenario =
    HR_SCENARIOS.find((s) => s.id === scenarioId) || HR_SCENARIOS[0];

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async (target: 'subject' | 'body' | 'all') => {
    const textToCopy =
      target === 'subject'
        ? subjectDraft
        : target === 'body'
        ? bodyDraft
        : activeScenario.hasSubject && subjectDraft
        ? `Konu: ${subjectDraft}\n\n${bodyDraft}`
        : bodyDraft;
    const ok = await copyTextSafe(textToCopy);
    if (!ok) {
      if (onToast) {
        onToast('Metin panoya kopyalanamadı. Lütfen metni seçip elle kopyalayın.');
      }
      return;
    }
    setCopiedTarget(target);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedTarget(null);
      copyTimerRef.current = null;
    }, 1800);
    if (onToast) {
      onToast(
        target === 'subject'
          ? 'E-posta konusu panoya kopyalandı.'
          : 'Kişiselleştirilmiş İK mesajı panoya kopyalandı.'
      );
    }
  };

  const mailtoHref = activeScenario.hasSubject
    ? `mailto:${encodeURIComponent(
        context.recruiterEmail.trim()
      )}?subject=${encodeURIComponent(subjectDraft)}&body=${encodeURIComponent(
        bodyDraft
      )}`
    : '';

  const charCount = bodyDraft.length;
  const wordCount = bodyDraft.trim()
    ? bodyDraft.trim().split(/\s+/).length
    : 0;
  const exceedsLinkedInLimit =
    typeof activeScenario.maxChars === 'number' &&
    charCount > activeScenario.maxChars;

  const updateCtx = <K extends keyof HRPersonalizationContext>(
    key: K,
    value: HRPersonalizationContext[K]
  ) => {
    setContext((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hr-templates-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Send className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="hr-templates-title"
                className="text-base sm:text-lg font-bold text-slate-900 dark:text-zinc-50 truncate"
              >
                İK İletişim ve Mail Taslakları
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                5 kritik iş arama senaryosu · CV verilerinle otomatik kişiselleştirme
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Toggle */}
            <div className="flex items-center p-0.5 bg-slate-100 dark:bg-zinc-800 rounded-lg border border-slate-200 dark:border-zinc-700">
              <button
                type="button"
                onClick={() => setLanguage('tr')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  language === 'tr'
                    ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                }`}
              >
                Türkçe
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  language === 'en'
                    ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                }`}
              >
                English
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 5 Scenario Tabs Bar */}
        <div className="px-5 sm:px-6 py-3 bg-slate-50 dark:bg-zinc-950 border-b border-slate-200 dark:border-zinc-800 shrink-0 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {HR_SCENARIOS.map((sc) => {
              const isActive = sc.id === scenarioId;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setScenarioId(sc.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  {SCENARIO_ICONS[sc.id]}
                  {sc.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-zinc-800">
          {/* LEFT PANEL: Auto-Extracted CV Info & Context Fields */}
          <div className="lg:col-span-5 p-5 sm:p-6 space-y-5 bg-slate-50/60 dark:bg-zinc-950/40">
            {/* Active CV Auto-Sync Info */}
            <div className="pb-4 border-b border-slate-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <UserCheck className="w-3.5 h-3.5" />
                <span>CV Verilerinden Otomatik Aktarıldı</span>
              </div>
              <div className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                <span className="font-semibold text-slate-900 dark:text-zinc-100">
                  {signals.fullName}
                </span>
                {signals.roleTitle ? ` · ${signals.roleTitle}` : ''}
                {signals.schoolSummary ? ` · ${signals.schoolSummary}` : ''}
              </div>
              {signals.topSkills.length > 0 && (
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  Öne çıkan yetkinlikler: {signals.topSkills.join(' · ')}
                </p>
              )}
            </div>

            {/* Tone Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                İletişim Tonu
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/70 dark:bg-zinc-800 rounded-lg">
                {HR_TONES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTone(t.id)}
                    className={`px-2 py-1.5 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap truncate ${
                      tone === t.id
                        ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-50 shadow-xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Common Recipient & Role Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="hr-recruiter-name"
                  className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                >
                  İK / Yönetici Adı
                </label>
                <input
                  id="hr-recruiter-name"
                  type="text"
                  value={context.recruiterName}
                  onChange={(e) => updateCtx('recruiterName', e.target.value)}
                  placeholder="Örn: Selin Hanım"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="hr-company-name"
                  className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                >
                  Şirket Adı
                </label>
                <input
                  id="hr-company-name"
                  type="text"
                  value={context.companyName}
                  onChange={(e) => updateCtx('companyName', e.target.value)}
                  placeholder="Örn: Trendyol, Aselsan..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label
                  htmlFor="hr-position-title"
                  className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                >
                  Başvurulan Pozisyon
                </label>
                <input
                  id="hr-position-title"
                  type="text"
                  value={context.positionTitle}
                  onChange={(e) => updateCtx('positionTitle', e.target.value)}
                  placeholder="Örn: Yazılım Mühendisliği Stajyeri"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                />
              </div>

              {activeScenario.hasSubject && (
                <div className="space-y-1 sm:col-span-2">
                  <label
                    htmlFor="hr-recruiter-email"
                    className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                  >
                    Alıcı E-posta Adresi (Opsiyonel — mail uygulaması için)
                  </label>
                  <input
                    id="hr-recruiter-email"
                    type="email"
                    value={context.recruiterEmail}
                    onChange={(e) =>
                      updateCtx('recruiterEmail', e.target.value)
                    }
                    placeholder="ik@sirket.com"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                  />
                </div>
              )}
            </div>

            {/* Scenario-Specific Personalization Inputs */}
            <div className="space-y-3 pt-1">
              {scenarioId === 'thank_you' && (
                <div className="space-y-1">
                  <label
                    htmlFor="hr-discussed-topic"
                    className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                  >
                    Görüşmede Öne Çıkan Konu (Opsiyonel)
                  </label>
                  <input
                    id="hr-discussed-topic"
                    type="text"
                    value={context.discussedTopic}
                    onChange={(e) =>
                      updateCtx('discussedTopic', e.target.value)
                    }
                    placeholder="Örn: mobil uygulamanın yeni tasarım mimarisi"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                  />
                </div>
              )}

              {scenarioId === 'reschedule' && (
                <>
                  <div className="space-y-1">
                    <label
                      htmlFor="hr-interview-date"
                      className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                    >
                      Mevcut Planlanan Tarih / Saat
                    </label>
                    <input
                      id="hr-interview-date"
                      type="text"
                      value={context.interviewDate}
                      onChange={(e) =>
                        updateCtx('interviewDate', e.target.value)
                      }
                      placeholder="Örn: 24 Kasım Pazartesi 14.00"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="hr-proposed-slots"
                      className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                    >
                      Önerdiğin Alternatif Tarih / Saatler
                    </label>
                    <input
                      id="hr-proposed-slots"
                      type="text"
                      value={context.proposedSlots}
                      onChange={(e) =>
                        updateCtx('proposedSlots', e.target.value)
                      }
                      placeholder="Örn: Salı 10.00–13.00 veya Çarşamba 15.00 sonrası"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="hr-reschedule-reason"
                      className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                    >
                      Kısa Gerekçe
                    </label>
                    <input
                      id="hr-reschedule-reason"
                      type="text"
                      value={context.rescheduleReason}
                      onChange={(e) =>
                        updateCtx('rescheduleReason', e.target.value)
                      }
                      placeholder="Örn: üniversite final sınavı çakışması"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                    />
                  </div>
                </>
              )}

              {scenarioId === 'linkedin_connect' && (
                <div className="space-y-1">
                  <label
                    htmlFor="hr-linkedin-ctx"
                    className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                  >
                    Bağlantı Sebebi / Ortak Nokta (Opsiyonel)
                  </label>
                  <input
                    id="hr-linkedin-ctx"
                    type="text"
                    value={context.linkedinContext}
                    onChange={(e) =>
                      updateCtx('linkedinContext', e.target.value)
                    }
                    placeholder="Örn: Kariyer Günleri standınız / açık yaz stajı ilanı"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                  />
                </div>
              )}

              {scenarioId === 'rejection_reply' && (
                <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-zinc-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={context.askFeedback}
                    onChange={(e) => updateCtx('askFeedback', e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span>
                    Gelişimim için kısa ve yapıcı geri bildirim cümlesi ekle
                  </span>
                </label>
              )}

              {scenarioId === 'follow_up' && (
                <div className="space-y-1">
                  <label
                    htmlFor="hr-applied-date"
                    className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                  >
                    Başvuru veya Son Görüşme Tarihi
                  </label>
                  <input
                    id="hr-applied-date"
                    type="text"
                    value={context.appliedDate}
                    onChange={(e) => updateCtx('appliedDate', e.target.value)}
                    placeholder="Örn: 12 Kasım / geçen hafta Salı"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                  />
                </div>
              )}
            </div>

            {/* Scenario Timing & HR Tip */}
            <div className="pt-4 border-t border-slate-200 dark:border-zinc-800 space-y-2 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-zinc-200">
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                <span>İK İpucu &amp; Gönderim Zamanı</span>
              </div>
              <p className="text-slate-600 dark:text-zinc-400 leading-relaxed">
                <strong className="text-slate-800 dark:text-zinc-200">
                  Zamanlama:
                </strong>{' '}
                {activeScenario.timingTip}
              </p>
              <p className="text-slate-600 dark:text-zinc-400 leading-relaxed">
                {activeScenario.hrTip}
              </p>
            </div>
          </div>

          {/* RIGHT PANEL: Live Editable Draft & Copy/Mailto Actions */}
          <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-4 flex-1 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-50">
                    {activeScenario.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    {activeScenario.description}
                  </p>
                </div>
                {isManuallyEdited && (
                  <button
                    type="button"
                    onClick={() => {
                      setSubjectDraft(generated.subject);
                      setBodyDraft(generated.body);
                      setIsManuallyEdited(false);
                    }}
                    className="px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Taslağı Yenile
                  </button>
                )}
              </div>

              {/* Email Subject Line */}
              {activeScenario.hasSubject && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="hr-subject-draft"
                      className="text-xs font-semibold text-slate-700 dark:text-zinc-300"
                    >
                      E-posta Konu Satırı
                    </label>
                    <button
                      type="button"
                      onClick={() => handleCopy('subject')}
                      className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                      {copiedTarget === 'subject' ? (
                        <>
                          <Check className="w-3 h-3" />
                          Kopyalandı
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Konuyu Kopyala
                        </>
                      )}
                    </button>
                  </div>
                  <input
                    id="hr-subject-draft"
                    type="text"
                    value={subjectDraft}
                    onChange={(e) => {
                      setSubjectDraft(e.target.value);
                      setIsManuallyEdited(true);
                    }}
                    className="w-full px-3.5 py-2.5 text-xs font-medium rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                  />
                </div>
              )}

              {/* Message Body Textarea */}
              <div className="space-y-1.5 flex-1 flex flex-col">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="hr-body-draft"
                    className="font-semibold text-slate-700 dark:text-zinc-300"
                  >
                    {activeScenario.hasSubject
                      ? 'E-posta Metni (Doğrudan Düzenleyebilirsin)'
                      : 'LinkedIn Davet Notu (Maks. 300 Karakter)'}
                  </label>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      exceedsLinkedInLimit
                        ? 'text-red-600 dark:text-red-400 font-bold'
                        : 'text-slate-500 dark:text-zinc-400'
                    }`}
                  >
                    {typeof activeScenario.maxChars === 'number'
                      ? `${charCount} / ${activeScenario.maxChars} karakter`
                      : `${wordCount} kelime · ${charCount} karakter`}
                  </span>
                </div>

                <textarea
                  id="hr-body-draft"
                  value={bodyDraft}
                  onChange={(e) => {
                    setBodyDraft(e.target.value);
                    setIsManuallyEdited(true);
                  }}
                  rows={activeScenario.hasSubject ? 12 : 6}
                  className={`w-full flex-1 min-h-[220px] p-4 text-[13px] leading-relaxed rounded-xl border bg-white dark:bg-zinc-950 text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 transition-colors resize-y ${
                    exceedsLinkedInLimit
                      ? 'border-red-400 focus:ring-red-500/30 focus:border-red-500'
                      : 'border-slate-300 dark:border-zinc-700 focus:ring-blue-600/30 focus:border-blue-600'
                  }`}
                />

                {exceedsLinkedInLimit && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 font-medium">
                    LinkedIn bağlantı notu 300 karakteri aştı. Gönderim öncesi
                    metni biraz kısaltmanız gerekir.
                  </p>
                )}
              </div>
            </div>

            {/* Action Footer */}
            <div className="pt-4 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('body')}
                  className="px-4 py-2.5 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap flex items-center gap-1.5"
                >
                  {copiedTarget === 'body' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Mesaj Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Metni Kopyala
                    </>
                  )}
                </button>

                {activeScenario.hasSubject && (
                  <button
                    type="button"
                    onClick={() => handleCopy('all')}
                    className="px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-100 transition-colors whitespace-nowrap flex items-center gap-1.5"
                  >
                    {copiedTarget === 'all' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Tümü Kopyalandı
                      </>
                    ) : (
                      <>
                        <Mail className="w-3.5 h-3.5" />
                        Konu + Metin Kopyala
                      </>
                    )}
                  </button>
                )}
              </div>

              {activeScenario.hasSubject && (
                <a
                  href={mailtoHref}
                  className="px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 transition-colors whitespace-nowrap flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Mail Uygulamasında Aç
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
