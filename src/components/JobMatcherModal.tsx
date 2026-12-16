import React, { useEffect, useRef, useState } from 'react';
import { parseJsonResponseSafe } from '../utils/safeJson';
import { byokFetch } from '../utils/geminiByok';
import {
  Briefcase,
  CheckCircle2,
  ClipboardPaste,
  FileCheck2,
  Loader2,
  Plus,
  Sparkles,
  Target,
  Wand2,
  X,
} from 'lucide-react';
import {
  CVData,
  CVLanguage,
  JobMatchExperienceRewrite,
  JobPostingMatchAnalysis,
} from '../types/cv';

interface JobMatcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  cvData: CVData;
  cvLanguage: CVLanguage;
  onApplyTitle: (newTitle: string) => void;
  onApplySummary: (newSummary: string) => void;
  onAddKeywordsToSkills: (keywords: string[]) => void;
  onApplyExperienceRewrite: (rewrite: JobMatchExperienceRewrite) => void;
  onApplyAllOptimizations: (params: {
    newTitle: string;
    newSummary: string;
    keywords: string[];
  }) => void;
}

const SAMPLE_JOB_POSTINGS: {
  id: string;
  label: string;
  text: string;
}[] = [
  {
    id: 'fullstack',
    label: 'Örnek 1: Yazılım / Full-Stack Mühendisi İlanı',
    text: `Pozisyon: Junior Full-Stack Yazılım Mühendisi / Uzun Dönem Stajyer
Şirket: Teknoloji & FinTech Ar-Ge Merkezi
Aranan Nitelikler ve İş Tanımı:
- Bilgisayar Mühendisliği, Yazılım Mühendisliği veya ilgili bölümlerden mezun ya da son sınıf öğrencisi,
- Modern web teknolojileri olan React, TypeScript, Node.js ve RESTful API mimarilerinde proje geliştirmiş,
- İlişkisel veritabanları (PostgreSQL, SQL) ve veri modelleme konusunda temel bilgi sahibi,
- Git versiyon kontrol sistemi, Docker konteynerizasyon ve CI/CD süreçlerine aşina,
- Agile / Scrum metodolojisiyle çalışan çevik takımlarda yer almaya istekli, birim testi (Unit Test) ve temiz kod (Clean Code) prensiplerine önem veren,
- Teknik dokümantasyonu takip edebilecek düzeyde İngilizce bilen takım arkadaşı arıyoruz.`,
  },
  {
    id: 'defense',
    label: 'Örnek 2: Savunma Sanayi & Gömülü Sistem / Ar-Ge İlanı',
    text: `Pozisyon: Aday Mühendis / Ar-Ge Sistem ve Yazılım Mühendisi
Şirket: Savunma ve Havacılık Teknolojileri A.Ş.
Aranan Nitelikler:
- Elektrik-Elektronik, Bilgisayar, Makine veya Havacılık Mühendisliği bölümlerinde öğrenim gören veya yeni mezun,
- C/C++, Python ve MATLAB/Simulink ortamlarında algoritma geliştirme ve simülasyon tecrübesi olan,
- Gömülü sistemler, gerçek zamanlı işletim sistemleri (RTOS), sensör füzyonu veya sinyal işleme konularında proje/bitirme tezi yapmış,
- Sistem mühendisliği süreçleri, teknik dokümantasyon, test ve doğrulama (V&V) standartlarına hakim,
- TEKNOFEST, TÜBİTAK veya üniversite Ar-Ge takımlarında aktif görev almış adaylar tercih sebebidir.`,
  },
  {
    id: 'data_business',
    label: 'Örnek 3: Veri Analisti & İş Geliştirme (MT) İlanı',
    text: `Pozisyon: İş Analisti & Veri Analitiği Genç Yetenek (Management Trainee)
Şirket: Global E-Ticaret & Finans Grubu
Aranan Nitelikler:
- Endüstri Mühendisliği, İşletme, Ekonomi, İstatistik veya Yönetim Bilişim Sistemleri (YBS) bölümlerinden mezun/öğrenci,
- İleri düzey Excel, SQL sorgulama ve Power BI veya Tableau ile veri görselleştirme / KPI raporlama yapabilen,
- Pazar araştırması, süreç optimizasyonu, A/B testi analizi ve müşteri segmentasyonu konularına ilgili,
- Analitik düşünme, problem çözme ve paydaş iletişimi güçlü, iyi derecede İngilizce bilen adaylar aranmaktadır.`,
  },
];

export const JobMatcherModal: React.FC<JobMatcherModalProps> = ({
  isOpen,
  onClose,
  cvData,
  cvLanguage,
  onApplyTitle,
  onApplySummary,
  onAddKeywordsToSkills,
  onApplyExperienceRewrite,
  onApplyAllOptimizations,
}) => {
  const [jobPostingText, setJobPostingText] = useState<string>(
    SAMPLE_JOB_POSTINGS[0].text
  );
  const [analysis, setAnalysis] = useState<JobPostingMatchAnalysis | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const showNotice = (msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimerRef.current = null;
    }, 3200);
  };

  const handleAnalyzeJobPosting = async () => {
    if (!jobPostingText.trim() || loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await byokFetch('/api/ai/job-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobPostingText,
          cvData,
          cvLanguage,
        }),
      });
      const json = await parseJsonResponseSafe<Partial<JobPostingMatchAnalysis>>(
        res,
        'İş ilanı eşleştirme analizi tamamlanamadı.'
      );
      if (!res.ok) {
        throw new Error(
          json.error || 'İş ilanı eşleştirme analizi tamamlanamadı.'
        );
      }
      const rawScore = Number(json.atsMatchScore);
      const safeAnalysis: JobPostingMatchAnalysis = {
        detectedJobTitle:
          typeof json.detectedJobTitle === 'string'
            ? json.detectedJobTitle
            : 'Hedef Pozisyon',
        detectedCompanyOrSector:
          typeof json.detectedCompanyOrSector === 'string'
            ? json.detectedCompanyOrSector
            : '',
        atsMatchScore: Number.isFinite(rawScore)
          ? Math.max(0, Math.min(100, Math.round(rawScore)))
          : 0,
        matchVerdict:
          typeof json.matchVerdict === 'string' ? json.matchVerdict : '',
        matchedKeywords: Array.isArray(json.matchedKeywords)
          ? json.matchedKeywords.filter((k): k is string => typeof k === 'string')
          : [],
        missingKeywords: Array.isArray(json.missingKeywords)
          ? json.missingKeywords.filter(
              (item) => Boolean(item) && typeof item === 'object'
            )
          : [],
        recommendedTitle:
          typeof json.recommendedTitle === 'string' ? json.recommendedTitle : '',
        optimizedSummary:
          typeof json.optimizedSummary === 'string' ? json.optimizedSummary : '',
        recommendedSkillsToAdd: Array.isArray(json.recommendedSkillsToAdd)
          ? json.recommendedSkillsToAdd.filter(
              (s): s is string => typeof s === 'string'
            )
          : [],
        experienceRewrites: Array.isArray(json.experienceRewrites)
          ? json.experienceRewrites.filter(
              (r) => Boolean(r) && typeof r === 'object'
            )
          : [],
        actionableTips: Array.isArray(json.actionableTips)
          ? json.actionableTips.filter((t): t is string => typeof t === 'string')
          : [],
      };
      setAnalysis(safeAnalysis);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Analiz sırasında beklenmeyen bir hata oluştu.'
      );
    } finally {
      setLoading(false);
    }
  };

  // SVG Circular Gauge math
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const score = analysis?.atsMatchScore ?? 0;
  const strokeDashoffset =
    circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white w-full max-w-6xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 text-white flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center shrink-0">
              <FileCheck2 className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  AI İş İlanı Eşleştirme & ATS Anahtar Kelime Optimizasyonu
                </h2>
                <span className="px-2.5 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-300/40 text-emerald-300 text-[11px] font-bold">
                  Tek Tıkla CV Optimizasyonu
                </span>
              </div>
              <p className="text-xs text-blue-200">
                Hedeflediğiniz iş ilanının metnini yapıştırın; yapay zeka ilandaki anahtar kelimeleri çıkarıp mevcut CV’nizi ilana tam uyumlu hale getirsin
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {notice && (
          <div className="px-6 py-2.5 bg-emerald-600 text-white text-xs font-bold flex items-center justify-between shrink-0">
            <span>✓ {notice}</span>
          </div>
        )}

        {error && (
          <div className="px-6 py-2.5 bg-rose-50 border-b border-rose-200 text-rose-700 text-xs font-semibold shrink-0">
            {error}
          </div>
        )}

        {/* Main Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 bg-slate-50/70">
          {/* STEP 1: PASTE JOB POSTING TEXT AREA */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ClipboardPaste className="w-4 h-4 text-blue-600" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    1. Hedeflediğiniz İş İlanının Metnini Yapıştırın
                  </h3>
                  <p className="text-xs text-slate-500">
                    LinkedIn, Kariyer.net, Youthall, Coderspace veya şirket kariyer sayfasındaki iş tanımı ve aranan nitelikleri buraya yapıştırın
                  </p>
                </div>
              </div>

              {/* Quick Sample Job Postings */}
              <div className="flex flex-wrap items-center gap-1.5">
                {SAMPLE_JOB_POSTINGS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      setJobPostingText(sample.text);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={6}
              value={jobPostingText}
              onChange={(e) => setJobPostingText(e.target.value)}
              placeholder="Başvurmak istediğiniz iş ilanının metnini (İş Tanımı, Aranan Nitelikler, Teknik Beceriler vb.) buraya yapıştırın..."
              className="w-full p-3.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-blue-600 focus:bg-white leading-relaxed font-medium text-slate-800"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="text-[11px] text-slate-500 flex items-center gap-2">
                <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  Karşılaştırılan Mevcut CV: <strong>{cvData.personal.fullName}</strong> ({cvData.personal.title || 'Ünvan Belirtilmedi'}) • {cvData.skills.flatMap((g) => g.items).length} Beceri • {cvData.experience.length} Deneyim
                </span>
              </div>

              <div className="flex items-center gap-2">
                {jobPostingText && (
                  <button
                    type="button"
                    onClick={() => {
                      setJobPostingText('');
                      setAnalysis(null);
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Metni Temizle
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleAnalyzeJobPosting}
                  disabled={loading || !jobPostingText.trim()}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-extrabold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-amber-300" />
                  )}
                  {loading
                    ? 'İlan & CV Anahtar Kelimeleri Eşleştiriliyor...'
                    : 'AI ile İlanı Eşleştir & CV Optimizasyonu Öner'}
                </button>
              </div>
            </div>
          </div>

          {/* STEP 2: AI ANALYSIS & KEYWORD OPTIMIZATION RESULTS */}
          {analysis && (
            <div className="space-y-6">
              {/* Top Score + Master One-Click Optimize Banner */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* ATS Match Score Card */}
                <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex items-center gap-4">
                  <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                    <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="9"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="none"
                        stroke={
                          analysis.atsMatchScore >= 75
                            ? '#10b981'
                            : analysis.atsMatchScore >= 50
                            ? '#2563eb'
                            : '#f59e0b'
                        }
                        strokeWidth="9"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xl font-black text-slate-900">
                        %{analysis.atsMatchScore}
                      </span>
                      <span className="text-[9px] font-bold uppercase text-slate-500">
                        ATS Eşleşme
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600">
                      Tespit Edilen İlan & Sektör
                    </div>
                    <h3 className="text-sm font-black text-slate-900">
                      {analysis.detectedJobTitle}
                    </h3>
                    <div className="text-xs font-semibold text-slate-500">
                      {analysis.detectedCompanyOrSector}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed pt-1">
                      {analysis.matchVerdict}
                    </p>
                  </div>
                </div>

                {/* Master One-Click CV Optimization Action Card */}
                <div className="lg:col-span-7 p-5 rounded-2xl bg-gradient-to-r from-indigo-950 via-blue-950 to-slate-900 text-white flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/40 text-amber-300 text-[11px] font-bold">
                      <Wand2 className="w-3.5 h-3.5" />
                      Otomatik ATS Anahtar Kelime Optimizasyonu Hazır
                    </div>
                    <h3 className="text-sm font-extrabold text-white">
                      Mevcut CV’nizi Bu İş İlanına Göre Tek Tıkla Optimize Edin
                    </h3>
                    <p className="text-xs text-blue-200 leading-relaxed">
                      İlanda tespit edilen <strong>{analysis.missingKeywords.length} eksik anahtar kelime</strong>, ilana uyumlu yeni hedef ünvan ve anahtar kelime odaklı profil özeti aşağıda hazırlandı. İster tek tek, ister aşağıdaki butonla topluca CV’nize uygulayabilirsiniz.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                    <div className="text-[11px] text-indigo-200">
                      Eşleşen: <strong>{analysis.matchedKeywords.length} kelime</strong> • Eksik: <strong>{analysis.missingKeywords.length} kritik kelime</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onApplyAllOptimizations({
                          newTitle: analysis.recommendedTitle,
                          newSummary: analysis.optimizedSummary,
                          keywords:
                            analysis.recommendedSkillsToAdd.length > 0
                              ? analysis.recommendedSkillsToAdd
                              : analysis.missingKeywords.map((k) => k.keyword),
                        });
                        showNotice(
                          'Ünvanınız, Profil Özetiniz ve İlandaki Eksik Anahtar Kelimeler CV’nize otomatik uygulandı!'
                        );
                      }}
                      className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      Tüm İlan Optimizasyonlarını CV’me Uygula
                    </button>
                  </div>
                </div>
              </div>

              {/* KEYWORD BREAKDOWN: MATCHED vs MISSING KEYWORDS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Matched Keywords in Current CV */}
                <div className="lg:col-span-4 p-5 rounded-2xl bg-emerald-950 text-white space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <h4 className="text-sm font-extrabold">
                      CV’nizde Bulunan İlan Anahtar Kelimeleri ({analysis.matchedKeywords.length})
                    </h4>
                  </div>
                  <p className="text-xs text-emerald-200 leading-relaxed">
                    İş ilanında aranan bu anahtar kelimeler mevcut CV’nizde halihazırda yer alıyor:
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {analysis.matchedKeywords.length > 0 ? (
                      analysis.matchedKeywords.map((kw, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-xl bg-emerald-900/90 border border-emerald-700 text-emerald-100 text-xs font-semibold flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                          {kw}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-emerald-300">
                        Doğrudan eşleşen anahtar kelime sayısı düşük; sağdaki eksik kelimeleri ekleyin.
                      </span>
                    )}
                  </div>
                </div>

                {/* Missing Keywords from Job Posting */}
                <div className="lg:col-span-8 p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                        <Target className="w-4 h-4 text-rose-600" />
                        İlanda Geçen Ancak CV’nizde Eksik Kalan Anahtar Kelimeler ({analysis.missingKeywords.length})
                      </h4>
                      <p className="text-xs text-slate-500">
                        ATS filtrelerinde elenmemek için sahip olduğunuz bu becerileri CV’nize ekleyin
                      </p>
                    </div>

                    {analysis.missingKeywords.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const allMissing = analysis.missingKeywords.map(
                            (m) => m.keyword
                          );
                          onAddKeywordsToSkills(allMissing);
                          showNotice(
                            `${allMissing.length} ilan anahtar kelimesi CV Beceriler bölümünüze eklendi!`
                          );
                        }}
                        className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Tüm Eksik Kelimeleri Becerilerime Ekle
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {analysis.missingKeywords.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white transition-all flex flex-col justify-between gap-2.5"
                      >
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                                {item.category}
                              </span>
                              <div className="text-xs font-extrabold text-slate-900">
                                {item.keyword}
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold shrink-0 ${
                                item.importance === 'Kritik'
                                  ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                  : item.importance === 'Yüksek'
                                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                  : 'bg-blue-100 text-blue-800 border border-blue-200'
                              }`}
                            >
                              {item.importance}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-relaxed">
                            {item.suggestion}
                          </p>
                        </div>

                        <div className="flex justify-end pt-1 border-t border-slate-200/70">
                          <button
                            type="button"
                            onClick={() => {
                              onAddKeywordsToSkills([item.keyword]);
                              showNotice(
                                `"${item.keyword}" anahtar kelimesi CV Beceriler bölümünüze eklendi!`
                              );
                            }}
                            className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            CV Becerilerine Ekle
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* SECTION 3: OPTIMIZED TITLE & PROFILE SUMMARY FOR THIS JOB POSTING */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Optimized Title */}
                <div className="lg:col-span-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600">
                      1. İlanla Eşleşen Hedef Ünvan Önerisi
                    </span>
                    <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 text-xs">
                      <div className="text-[10px] text-slate-500 font-semibold">
                        Mevcut Ünvanınız:
                      </div>
                      <div className="font-bold text-slate-700">
                        {cvData.personal.title || 'Belirtilmedi'}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs">
                      <div className="text-[10px] text-blue-600 font-bold">
                        İlana Göre Optimize Edilmiş Ünvan:
                      </div>
                      <div className="font-extrabold text-blue-950 text-sm">
                        {analysis.recommendedTitle}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onApplyTitle(analysis.recommendedTitle);
                      showNotice(
                        `CV ünvanınız "${analysis.recommendedTitle}" olarak güncellendi!`
                      );
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    Bu Ünvanı CV’me Uygula
                  </button>
                </div>

                {/* Optimized Summary */}
                <div className="lg:col-span-8 p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600">
                        2. İlandaki Anahtar Kelimelere Göre Optimize Edilmiş Profil Özeti (Hakkımda)
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        ATS Uyumlu Özet
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-slate-800 leading-relaxed font-medium">
                      {analysis.optimizedSummary}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span className="text-[11px] text-slate-500">
                      İlandaki anahtar kelimeleri doğal cümle akışı içinde içerir
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onApplySummary(analysis.optimizedSummary);
                        showNotice(
                          'İlana özel optimize edilmiş Profil Özeti CV’nize uygulandı!'
                        );
                      }}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      Profil Özetimi Bu Metinle Güncelle
                    </button>
                  </div>
                </div>
              </div>

              {/* SECTION 4: EXPERIENCE & PROJECT BULLET REWRITES + ATS TIPS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Experience & Project Bullet Optimizations */}
                <div className="lg:col-span-8 p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3.5">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">
                      3. Mevcut İş/Staj ve Proje Maddeleriniz İçin İlan Odaklı Yeniden Yazım Önerileri
                    </h4>
                    <p className="text-xs text-slate-500">
                      CV’nizdeki gerçek deneyimlerinizi ilandaki terminoloji ve anahtar kelimelerle güçlendiren hazır maddeler
                    </p>
                  </div>

                  <div className="space-y-3">
                    {analysis.experienceRewrites.map((rew, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[10px] font-extrabold uppercase">
                              {rew.targetType === 'experience'
                                ? 'İş / Staj Deneyimi'
                                : 'Proje'}
                            </span>
                            <span className="text-xs font-extrabold text-slate-900">
                              {rew.targetName}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              onApplyExperienceRewrite(rew);
                              showNotice(
                                `"${rew.targetName}" kaydınıza ilan odaklı yeni madde eklendi!`
                              );
                            }}
                            className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            Bu Maddeyi Deneyime / Projeye Ekle
                          </button>
                        </div>

                        <div className="p-3 rounded-lg bg-white border border-indigo-200 text-xs text-slate-800 leading-relaxed font-medium">
                          {rew.optimizedBullet}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actionable Recruiter & ATS Tips */}
                <div className="lg:col-span-4 p-5 rounded-2xl bg-slate-900 text-white space-y-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                    Bu İlana Özel Başvuru Tavsiyeleri
                  </div>
                  <h4 className="text-sm font-bold text-white">
                    İK & ATS Filtresini Geçmek İçin Öneriler
                  </h4>
                  <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                    {analysis.actionableTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
