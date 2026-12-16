import React, { useState } from 'react';
import { parseJsonResponseSafe } from '../utils/safeJson';
import { byokFetch } from '../utils/geminiByok';
import {
  Award,
  Check,
  Eye,
  FileUp,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CertificateItem, CVLanguage } from '../types/cv';

interface CertificateScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  cvLanguage: CVLanguage;
  onAddCertificate: (cert: CertificateItem, extraSkills: string[]) => void;
  onAddMultipleCertificates?: (
    certs: CertificateItem[],
    extraSkills: string[]
  ) => void;
}

interface ScannedCertDraft {
  tempId: string;
  name: string;
  issuer: string;
  date: string;
  skillsVerified: string[];
  included: boolean;
  featured: boolean;
}

async function normalizeCertificateFile(
  file: File
): Promise<{ base64: string; mimeType: string }> {
  const isPdf =
    file.type === 'application/pdf' ||
    file.name.toLowerCase().endsWith('.pdf');

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Dosya okunamadı.'));
    };
    reader.onerror = () => reject(new Error('Dosya okuma hatası.'));
    reader.readAsDataURL(file);
  });

  if (isPdf) {
    return { base64: rawDataUrl, mimeType: 'application/pdf' };
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1600;
      let width = img.width;
      let height = img.height;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.88);
        resolve({ base64: compressed, mimeType: 'image/jpeg' });
      } else {
        resolve({ base64: rawDataUrl, mimeType: file.type || 'image/jpeg' });
      }
    };
    img.onerror = () => {
      resolve({ base64: rawDataUrl, mimeType: file.type || 'image/jpeg' });
    };
    img.src = rawDataUrl;
  });
}

export const CertificateScannerModal: React.FC<CertificateScannerModalProps> = ({
  isOpen,
  onClose,
  cvLanguage,
  onAddCertificate,
  onAddMultipleCertificates,
}) => {
  const [rawText, setRawText] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [progressText, setProgressText] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [addSkillsToCV, setAddSkillsToCV] = useState<boolean>(true);
  const [scannedList, setScannedList] = useState<ScannedCertDraft[]>([]);

  if (!isOpen) return null;

  const analyzeSingleInput = async (params: {
    base64: string | null;
    mime: string;
    fName: string;
    text: string;
  }): Promise<ScannedCertDraft> => {
    const response = await byokFetch('/api/ai/certificate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileBase64: params.base64,
        mimeType: params.mime,
        fileName: params.fName,
        rawText: params.text,
        cvLanguage,
      }),
    });
    const data = await parseJsonResponseSafe<{
      name?: string;
      issuer?: string;
      date?: string;
      skillsVerified?: string[];
    }>(response, 'Sertifika analiz edilemedi.');
    if (!response.ok) {
      throw new Error(data.error || 'Sertifika analiz edilemedi.');
    }
    return {
      tempId: `scan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: data.name || params.fName || 'Sertifika',
      issuer: data.issuer || 'Sertifika Kurumu',
      date: data.date || '2025',
      skillsVerified: Array.isArray(data.skillsVerified)
        ? data.skillsVerified
        : [],
      included: true,
      featured: true,
    };
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (loading) {
      e.target.value = '';
      return;
    }
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files: File[] = Array.from(fileList);
    e.target.value = '';

    const oversized = files.find((f) => f.size > 15 * 1024 * 1024);
    if (oversized) {
      setError(
        `"${oversized.name}" dosyası 15 MB sınırını aşıyor. Lütfen daha küçük bir dosya seçin.`
      );
      return;
    }

    setError(null);
    setLoading(true);

    const results: ScannedCertDraft[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgressText(
          files.length > 1
            ? `${i + 1} / ${files.length} sertifika okunuyor (${file.name})...`
            : `${file.name} okunuyor...`
        );
        const normalized = await normalizeCertificateFile(file);
        const draft = await analyzeSingleInput({
          base64: normalized.base64,
          mime: normalized.mimeType,
          fName: file.name,
          text: '',
        });
        results.push(draft);
      }
      setScannedList((prev) => [...results, ...prev]);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Sertifika okunurken bir hata oluştu.'
      );
      if (results.length > 0) {
        setScannedList((prev) => [...results, ...prev]);
      }
    } finally {
      setLoading(false);
      setProgressText('');
    }
  };

  const handleTextAnalyze = async () => {
    if (loading) return;
    const lines = rawText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    setError(null);
    setLoading(true);
    const results: ScannedCertDraft[] = [];
    try {
      for (let i = 0; i < lines.length; i++) {
        setProgressText(
          lines.length > 1
            ? `${i + 1} / ${lines.length} sertifika satırı okunuyor...`
            : 'Sertifika bilgisi çıkarılıyor...'
        );
        const draft = await analyzeSingleInput({
          base64: null,
          mime: '',
          fName: '',
          text: lines[i],
        });
        results.push(draft);
      }
      setScannedList((prev) => [...results, ...prev]);
      setRawText('');
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Sertifika metni analiz edilirken hata oluştu.'
      );
      if (results.length > 0) {
        setScannedList((prev) => [...results, ...prev]);
      }
    } finally {
      setLoading(false);
      setProgressText('');
    }
  };

  const handleConfirmAddAll = () => {
    if (scannedList.length === 0) return;
    const allSkillsSet = new Set<string>();
    const certsToAdd: CertificateItem[] = scannedList.map((item, idx) => {
      item.skillsVerified.forEach((s) => allSkillsSet.add(s));
      return {
        id: `cert-${Date.now()}-${idx}`,
        name: item.name,
        issuer: item.issuer,
        date: item.date,
        skillsVerified: item.skillsVerified,
        included: item.included,
        featured: item.featured,
      };
    });

    const extraSkills = addSkillsToCV ? Array.from(allSkillsSet) : [];
    if (onAddMultipleCertificates) {
      onAddMultipleCertificates(certsToAdd, extraSkills);
    } else {
      certsToAdd.forEach((c, i) => {
        onAddCertificate(c, i === 0 ? extraSkills : []);
      });
    }

    setScannedList([]);
    setRawText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Tekli veya Toplu Sertifika Yükle (AI Otomatik Okuyucu)
              </h3>
              <p className="text-xs text-slate-500">
                İster 1 ister 20 sertifikayı aynı anda seçin; kurum ve sertifika adı otomatik okunsun, en önemlilerini CV&apos;de öne çıkarın
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Multi-File Upload or Multi-Line Text */}
        <div className="space-y-4">
          <label className="block p-5 rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/40 hover:bg-blue-50/80 transition-colors cursor-pointer text-center space-y-2">
            <FileUp className="w-7 h-7 text-blue-600 mx-auto" />
            <div className="text-xs font-bold text-slate-800">
              Sertifika Görsellerini (PNG, JPG) veya PDF Dosyalarını Seçin (Çoklu Seçim Desteklenir)
            </div>
            <p className="text-[11px] text-slate-500">
              Bilgisayarınızdan birden fazla sertifikayı aynı anda seçebilirsiniz; sistem her birinin adını ve kurumunu otomatik okur
            </p>
            <input
              type="file"
              multiple
              accept="image/*,application/pdf,.pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Veya Sertifika İsimlerini Alt Alta Yazarak Toplu Ekleyin (Her satıra 1 sertifika)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <textarea
                rows={2}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={
                  'Örn:\nGoogle Data Analytics - Coursera (2025)\nBTK Akademi İleri Seviye Python (2024)'
                }
                className="flex-1 px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-600"
              />
              <button
                onClick={handleTextAnalyze}
                disabled={loading || !rawText.trim()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Metinden Çıkar
              </button>
            </div>
          </div>
        </div>

        {loading && (
          <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-200 flex flex-col items-center justify-center gap-2 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <div className="text-xs font-bold text-slate-800">
              {progressText || 'Sertifika Adı ve Verildiği Kurum Okunuyor...'}
            </div>
            <p className="text-[11px] text-slate-600">
              Yapay zeka sertifika isimlerini, veren kurumları ve tarihleri otomatik çıkarıyor.
            </p>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        {/* Step 2: Extracted Certificates List with "CV'de Göster" and "Öne Çıkar" */}
        {scannedList.length > 0 && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
              <div>
                <span className="text-xs font-bold text-emerald-700">
                  Okunan Sertifikalar ({scannedList.length} Adet)
                </span>
                <p className="text-[11px] text-slate-500">
                  20 sertifikanızın tamamını havuza ekleyip sadece en önemlilerini CV&apos;de gösterebilirsiniz
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setScannedList((prev) => [
                    ...prev,
                    {
                      tempId: `manual-${Date.now()}`,
                      name: 'Yeni Sertifika',
                      issuer: 'Kurum Adı',
                      date: '2025',
                      skillsVerified: [],
                      included: true,
                      featured: false,
                    },
                  ])
                }
                className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-[11px] font-semibold rounded-lg flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                Satır Ekle
              </button>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {scannedList.map((item, idx) => (
                <div
                  key={item.tempId}
                  className="p-3 rounded-xl bg-white border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-600">
                      Sertifika #{idx + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1 text-[11px] font-semibold text-blue-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.featured}
                          onChange={(e) =>
                            setScannedList((prev) =>
                              prev.map((c) =>
                                c.tempId === item.tempId
                                  ? { ...c, featured: e.target.checked }
                                  : c
                              )
                            )
                          }
                        />
                        <span>Öne Çıkar (Öncelikli)</span>
                      </label>
                      <label className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.included}
                          onChange={(e) =>
                            setScannedList((prev) =>
                              prev.map((c) =>
                                c.tempId === item.tempId
                                  ? { ...c, included: e.target.checked }
                                  : c
                              )
                            )
                          }
                        />
                        <Eye className="w-3 h-3" />
                        <span>CV&apos;de Göster</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setScannedList((prev) =>
                            prev.filter((c) => c.tempId !== item.tempId)
                          )
                        }
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-6 gap-2">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        setScannedList((prev) =>
                          prev.map((c) =>
                            c.tempId === item.tempId
                              ? { ...c, name: e.target.value }
                              : c
                          )
                        )
                      }
                      placeholder="Sertifika Adı"
                      className="sm:col-span-3 px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold"
                    />
                    <input
                      type="text"
                      value={item.issuer}
                      onChange={(e) =>
                        setScannedList((prev) =>
                          prev.map((c) =>
                            c.tempId === item.tempId
                              ? { ...c, issuer: e.target.value }
                              : c
                          )
                        )
                      }
                      placeholder="Veren Kurum"
                      className="sm:col-span-2 px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-blue-700 font-medium"
                    />
                    <input
                      type="text"
                      value={item.date}
                      onChange={(e) =>
                        setScannedList((prev) =>
                          prev.map((c) =>
                            c.tempId === item.tempId
                              ? { ...c, date: e.target.value }
                              : c
                          )
                        )
                      }
                      placeholder="Yıl"
                      className="sm:col-span-1 px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={addSkillsToCV}
                onChange={(e) => setAddSkillsToCV(e.target.checked)}
              />
              <span>
                Sertifikaların doğruladığı becerileri Beceriler bölümüme de otomatik ekle
              </span>
            </label>

            <button
              onClick={handleConfirmAddAll}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              <Check className="w-4 h-4" />
              {scannedList.length} Sertifikayı CV Havuzuma Ekle
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
