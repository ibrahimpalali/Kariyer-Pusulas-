import React, { useEffect, useRef, useState } from 'react';
import { copyTextSafe, parseJsonResponseSafe } from '../utils/safeJson';
import { byokFetch } from '../utils/geminiByok';
import { jsPDF } from 'jspdf';
import {
  Check,
  Copy,
  Download,
  FileText,
  Linkedin,
  Loader2,
  Mail,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CoverLetterResult,
  CVData,
  CVLanguage,
  CVTheme,
} from '../types/cv';
import { FONT_PAIRINGS } from '../data/templates';
import { sanitizeFilename, triggerBlobDownload } from '../utils/exportCV';

interface CoverLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
  cvData: CVData;
  theme: CVTheme;
  cvLanguage: CVLanguage;
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function exportCoverLetterToA4PDF(params: {
  result: CoverLetterResult;
  cvData: CVData;
  theme: CVTheme;
  companyName: string;
  roleTitle: string;
  language: CVLanguage;
}): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore
    }
  }

  const A4_W = 794;
  const A4_H = 1122;
  const SCALE = 3;
  const canvas = document.createElement('canvas');
  canvas.width = A4_W * SCALE;
  canvas.height = A4_H * SCALE;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = 'top';

  const fontPair =
    FONT_PAIRINGS.find((f) => f.id === params.theme.fontPairing) ||
    FONT_PAIRINGS[0];
  const primary = params.theme.primaryColor || '#1e3a8a';
  const accent = params.theme.accentColor || '#2563eb';
  const textCol = params.theme.textColor || '#1e293b';

  // Paper background
  ctx.fillStyle = params.theme.paperBgColor || '#FFFFFF';
  ctx.fillRect(0, 0, A4_W, A4_H);

  // Top themed header band
  const padX = 58;
  const headerH = 128;
  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, A4_W, headerH);

  // Accent bar underneath
  ctx.fillStyle = accent;
  ctx.fillRect(0, headerH, A4_W, 5);

  const personal = params.cvData.personal;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 24px ${fontPair.headingFont}`;
  ctx.fillText(personal.fullName || 'Ad Soyad', padX, 34);

  if (personal.title) {
    ctx.fillStyle = '#E2E8F0';
    ctx.font = `500 12.5px ${fontPair.bodyFont}`;
    ctx.fillText(personal.title, padX, 66);
  }

  const contactLine = [
    personal.email,
    personal.phone,
    personal.location,
    personal.linkedin,
  ]
    .filter(Boolean)
    .join('  ·  ');
  if (contactLine) {
    ctx.fillStyle = '#CBD5E1';
    ctx.font = `400 10.5px ${fontPair.bodyFont}`;
    ctx.fillText(contactLine, padX, 92, A4_W - padX * 2);
  }

  // Body content
  let curY = headerH + 46;
  const innerW = A4_W - padX * 2;

  // Date & Title row
  const todayStr = new Date().toLocaleDateString(
    params.language === 'en' ? 'en-US' : 'tr-TR',
    { year: 'numeric', month: 'long', day: 'numeric' }
  );

  ctx.fillStyle = '#64748B';
  ctx.font = `500 10.5px ${fontPair.bodyFont}`;
  ctx.textAlign = 'right';
  ctx.fillText(todayStr, A4_W - padX, curY);
  ctx.textAlign = 'left';

  if (params.companyName || params.roleTitle) {
    ctx.fillStyle = primary;
    ctx.font = `700 12px ${fontPair.headingFont}`;
    const targetHeading = [params.companyName, params.roleTitle]
      .filter(Boolean)
      .join(' — ');
    ctx.fillText(targetHeading, padX, curY);
    curY += 24;
  } else {
    curY += 20;
  }

  // Subject / Cover letter title
  if (params.result.coverLetterTitle) {
    ctx.fillStyle = accent;
    ctx.font = `700 13.5px ${fontPair.headingFont}`;
    const titleLines = wrapCanvasLines(
      ctx,
      params.result.coverLetterTitle,
      innerW
    );
    for (const line of titleLines) {
      ctx.fillText(line, padX, curY);
      curY += 20;
    }
    curY += 10;
  }

  // Divider line
  ctx.strokeStyle = `${primary}33`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(padX, curY);
  ctx.lineTo(A4_W - padX, curY);
  ctx.stroke();
  curY += 24;

  // Salutation
  ctx.fillStyle = textCol;
  ctx.font = `600 12px ${fontPair.bodyFont}`;
  ctx.fillText(params.result.salutation, padX, curY);
  curY += 28;

  // Paragraphs
  ctx.font = `400 11.6px ${fontPair.bodyFont}`;
  const lineH = 20.5;
  for (const para of params.result.paragraphs) {
    if (!para.trim()) continue;
    const lines = wrapCanvasLines(ctx, para, innerW);
    for (const line of lines) {
      if (curY > A4_H - 135) break;
      ctx.fillStyle = textCol;
      ctx.fillText(line, padX, curY);
      curY += lineH;
    }
    curY += 14;
  }

  // Closing & signature
  curY += 8;
  ctx.fillStyle = textCol;
  ctx.font = `400 11.6px ${fontPair.bodyFont}`;
  ctx.fillText(params.result.closing, padX, curY);
  curY += 26;

  ctx.fillStyle = primary;
  ctx.font = `700 13px ${fontPair.headingFont}`;
  ctx.fillText(
    params.result.signOff || personal.fullName || '',
    padX,
    curY
  );

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });
  const imgData = canvas.toDataURL('image/jpeg', 0.96);
  pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  const blob = pdf.output('blob');
  const safeBase = sanitizeFilename(
    `${personal.fullName || 'Aday'}_${params.companyName || 'OnYazi'}`,
    'On_Yazi'
  );
  triggerBlobDownload(blob, `${safeBase}_OnYazi.pdf`);
}

export const CoverLetterModal: React.FC<CoverLetterModalProps> = ({
  isOpen,
  onClose,
  cvData,
  theme,
  cvLanguage,
}) => {
  const [companyName, setCompanyName] = useState('');
  const [roleTitle, setRoleTitle] = useState(cvData.personal.title || '');
  const [jobPostingText, setJobPostingText] = useState('');
  const [language, setLanguage] = useState<CVLanguage>(cvLanguage);
  const [tone, setTone] = useState<'profesyonel' | 'enerjik_ogrenci' | 'kurumsal'>('profesyonel');
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CoverLetterResult | null>(null);
  const [activeTab, setActiveTab] = useState<'letter' | 'email' | 'linkedin'>('letter');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (isLoading) return;
    if (!jobPostingText.trim() && !roleTitle.trim()) {
      setError('Lütfen hedef iş ilanı metnini veya pozisyon adını girin.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const response = await byokFetch('/api/ai/cover-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cvData,
          jobPostingText,
          companyName,
          roleTitle,
          cvLanguage: language,
          tone,
        }),
      });
      const raw = await parseJsonResponseSafe<Partial<CoverLetterResult>>(
        response,
        'Ön yazı oluşturulamadı.'
      );
      if (!response.ok) {
        throw new Error(raw.error || 'Ön yazı oluşturulamadı.');
      }
      const normalizedParagraphs = Array.isArray(raw.paragraphs)
        ? raw.paragraphs.filter(
            (p): p is string => typeof p === 'string' && Boolean(p.trim())
          )
        : [];
      if (normalizedParagraphs.length === 0) {
        throw new Error(
          'Ön yazı içeriği oluşturulamadı. Lütfen tekrar deneyin.'
        );
      }
      const normalizedResult: CoverLetterResult = {
        coverLetterTitle:
          typeof raw.coverLetterTitle === 'string' ? raw.coverLetterTitle : '',
        salutation:
          typeof raw.salutation === 'string' && raw.salutation.trim()
            ? raw.salutation
            : language === 'en'
            ? 'Dear Hiring Manager,'
            : 'Sayın Yetkili,',
        paragraphs: normalizedParagraphs,
        closing:
          typeof raw.closing === 'string' && raw.closing.trim()
            ? raw.closing
            : language === 'en'
            ? 'Sincerely,'
            : 'Saygılarımla,',
        signOff:
          typeof raw.signOff === 'string' && raw.signOff.trim()
            ? raw.signOff
            : cvData.personal.fullName || '',
        emailSubject:
          typeof raw.emailSubject === 'string' ? raw.emailSubject : '',
        emailBody: typeof raw.emailBody === 'string' ? raw.emailBody : '',
        linkedinMessage:
          typeof raw.linkedinMessage === 'string' ? raw.linkedinMessage : '',
      };
      setResult(normalizedResult);
      setActiveTab('letter');
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Ön yazı üretilirken hata oluştu.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async (text: string, key: string) => {
    const ok = await copyTextSafe(text);
    if (!ok) {
      setError('Metin panoya kopyalanamadı. Lütfen metni seçip elle kopyalayın.');
      return;
    }
    setCopiedKey(key);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
      copyTimerRef.current = null;
    }, 2000);
  };

  const handleDownloadPDF = async () => {
    if (!result || isExporting) return;
    setIsExporting(true);
    setError(null);
    try {
      await exportCoverLetterToA4PDF({
        result,
        cvData,
        theme,
        companyName,
        roleTitle,
        language,
      });
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Ön yazı PDF dosyası oluşturulurken bir hata oluştu.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const fontPair =
    FONT_PAIRINGS.find((f) => f.id === theme.fontPairing) || FONT_PAIRINGS[0];

  const fullLetterPlainText = result
    ? [
        result.coverLetterTitle,
        '',
        result.salutation,
        '',
        ...result.paragraphs,
        '',
        result.closing,
        result.signOff,
      ].join('\n')
    : '';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                AI Ön Yazı (Cover Letter) &amp; Başvuru E-postası Oluşturucu
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                CV&apos;niz ve hedef ilanı birleştirerek aynı CV temasında A4 PDF Ön Yazı, İK e-postası ve LinkedIn mesajı üretin.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-zinc-800">
          {/* Left Form Column */}
          <div className="lg:col-span-5 p-6 space-y-4 bg-slate-50/60 dark:bg-zinc-950/40">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  Hedef Şirket
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Örn: Trendyol, Aselsan..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  Başvurulan Pozisyon
                </label>
                <input
                  type="text"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder="Örn: Frontend Stajyeri"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  Belge Dili
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLanguage('tr')}
                    className={`py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      language === 'tr'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
                    }`}
                  >
                    Türkçe
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      language === 'en'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  Anlatım Tonu
                </label>
                <select
                  value={tone}
                  onChange={(e) =>
                    setTone(
                      e.target.value as
                        | 'profesyonel'
                        | 'enerjik_ogrenci'
                        | 'kurumsal'
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600"
                >
                  <option value="profesyonel">Modern &amp; Profesyonel</option>
                  <option value="enerjik_ogrenci">Genç Yetenek / Stajyer</option>
                  <option value="kurumsal">Kurumsal &amp; Resmi</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                İş İlanı Metni / Aranan Nitelikler
              </label>
              <textarea
                rows={9}
                value={jobPostingText}
                onChange={(e) => setJobPostingText(e.target.value)}
                placeholder="Hedeflediğiniz iş veya staj ilanının açıklamasını buraya yapıştırın. AI, CV'nizdeki projeleri ve deneyimleri ilandaki beklentilerle eşleştirerek kişiselleştirilmiş bir başvuru paketi hazırlayacak..."
                className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 resize-none leading-relaxed"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Ön Yazı &amp; E-posta Paketi Üretiliyor...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Ön Yazı, İK E-postası ve LinkedIn Mesajı Üret
                </>
              )}
            </button>
          </div>

          {/* Right Output Preview Column */}
          <div className="lg:col-span-7 p-6 flex flex-col bg-white dark:bg-zinc-900 min-h-[460px]">
            {!result ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-400">
                  <FileText className="w-7 h-7" />
                </div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-zinc-200">
                  Tek Tıkla 3&apos;lü Başvuru Paketi Hazırlayın
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-md leading-relaxed">
                  Sol taraftan hedef şirketi veya ilanı girip üret butonuna basın. Mevcut CV şablonunuzun renk ve tipografisiyle uyumlu A4 Ön Yazı PDF&apos;i, İK başvuru e-postası ve LinkedIn DM metni anında hazır olacak.
                </p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col space-y-4">
                {/* Output Tabs + Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-zinc-800">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('letter')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                        activeTab === 'letter'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      A4 Ön Yazı
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('email')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                        activeTab === 'email'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700'
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5" />
                      İK E-postası
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('linkedin')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                        activeTab === 'linkedin'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700'
                      }`}
                    >
                      <Linkedin className="w-3.5 h-3.5" />
                      LinkedIn Mesajı
                    </button>
                  </div>

                  {activeTab === 'letter' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(fullLetterPlainText, 'letter')}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center gap-1.5"
                      >
                        {copiedKey === 'letter' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedKey === 'letter' ? 'Kopyalandı' : 'Metni Kopyala'}
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadPDF}
                        disabled={isExporting}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-blue-600 hover:opacity-90 text-white flex items-center gap-1.5"
                      >
                        {isExporting ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        A4 PDF İndir
                      </button>
                    </div>
                  )}
                </div>

                {/* Tab 1: Styled A4 Cover Letter Preview */}
                {activeTab === 'letter' && (
                  <div className="flex-1 overflow-y-auto rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-950 p-4">
                    <div
                      className="mx-auto max-w-[590px] rounded-lg shadow-lg overflow-hidden border border-slate-200"
                      style={{
                        backgroundColor: theme.paperBgColor || '#FFFFFF',
                        color: theme.textColor || '#1e293b',
                        fontFamily: fontPair.bodyFont,
                      }}
                    >
                      <div
                        className="px-7 py-5 text-white"
                        style={{
                          backgroundColor: theme.primaryColor,
                          borderBottom: `4px solid ${theme.accentColor}`,
                        }}
                      >
                        <h3
                          className="text-lg font-bold"
                          style={{ fontFamily: fontPair.headingFont }}
                        >
                          {cvData.personal.fullName || 'Ad Soyad'}
                        </h3>
                        {cvData.personal.title && (
                          <p className="text-xs opacity-90 mt-0.5">
                            {cvData.personal.title}
                          </p>
                        )}
                        <p className="text-[10px] opacity-80 mt-2">
                          {[
                            cvData.personal.email,
                            cvData.personal.phone,
                            cvData.personal.location,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      </div>

                      <div className="px-7 py-6 space-y-3.5 text-[12px] leading-relaxed">
                        <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-slate-200">
                          <span
                            className="font-bold text-xs"
                            style={{ color: theme.accentColor }}
                          >
                            {result.coverLetterTitle}
                          </span>
                          <span className="text-[10px] text-slate-500 shrink-0">
                            {new Date().toLocaleDateString(
                              language === 'en' ? 'en-US' : 'tr-TR'
                            )}
                          </span>
                        </div>

                        <p className="font-semibold">{result.salutation}</p>

                        {result.paragraphs.map((para, idx) => (
                          <p key={idx} className="whitespace-pre-line">
                            {para}
                          </p>
                        ))}

                        <div className="pt-2">
                          <p>{result.closing}</p>
                          <p
                            className="font-bold mt-1.5"
                            style={{ color: theme.primaryColor }}
                          >
                            {result.signOff}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 2: HR Application Email */}
                {activeTab === 'email' && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/60 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                          E-posta Konu Satırı
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(result.emailSubject, 'subject')}
                          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                        >
                          {copiedKey === 'subject' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          {copiedKey === 'subject' ? 'Kopyalandı' : 'Konuyu Kopyala'}
                        </button>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-900 dark:text-zinc-100">
                        {result.emailSubject}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                          E-posta Gövdesi
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(result.emailBody, 'emailBody')}
                          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                        >
                          {copiedKey === 'emailBody' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          {copiedKey === 'emailBody' ? 'Kopyalandı' : 'Gövdeyi Kopyala'}
                        </button>
                      </div>
                      <div className="p-3.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs text-slate-800 dark:text-zinc-200 whitespace-pre-line leading-relaxed">
                        {result.emailBody}
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 3: LinkedIn Direct Message */}
                {activeTab === 'linkedin' && (
                  <div className="p-5 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 font-bold text-xs">
                        <Linkedin className="w-4 h-4" />
                        LinkedIn Bağlantı Notu / İK Kısa Mesajı
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                        {result.linkedinMessage.length} karakter
                      </span>
                    </div>
                    <div className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs text-slate-800 dark:text-zinc-200 leading-relaxed whitespace-pre-line">
                      {result.linkedinMessage}
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleCopy(result.linkedinMessage, 'linkedin')}
                        className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5"
                      >
                        {copiedKey === 'linkedin' ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedKey === 'linkedin'
                          ? 'LinkedIn Mesajı Kopyalandı!'
                          : 'Mesajı Kopyala'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
