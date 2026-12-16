import React, { useMemo, useState } from 'react';
import {
  Copy,
  FilePlus2,
  FolderOpen,
  LayoutTemplate,
  Palette,
  Plus,
  PlusCircle,
  Search,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { CVDocument, TemplateCategory, TemplatePreset } from '../types/cv';
import { CATEGORY_LABELS, TEMPLATE_PRESETS } from '../data/templates';
import { CVPreviewSheet } from './CVPreviewSheet';

interface TemplateGalleryViewProps {
  savedDocs: CVDocument[];
  activeDocId: string;
  customTemplates: TemplatePreset[];
  onSelectTemplateNewDoc: (preset: TemplatePreset) => void;
  onApplyTemplateStyleToCurrent: (preset: TemplatePreset) => void;
  onOpenCustomTemplateBuilder: () => void;
  onDeleteCustomTemplate: (templateId: string) => void;
  onOpenSavedDoc: (docId: string) => void;
  onDuplicateSavedDoc: (docId: string) => void;
  onDeleteSavedDoc: (docId: string) => void;
  onContinueEditing: () => void;
}

export const TemplateGalleryView: React.FC<TemplateGalleryViewProps> = ({
  savedDocs,
  activeDocId,
  customTemplates,
  onSelectTemplateNewDoc,
  onApplyTemplateStyleToCurrent,
  onOpenCustomTemplateBuilder,
  onDeleteCustomTemplate,
  onOpenSavedDoc,
  onDuplicateSavedDoc,
  onDeleteSavedDoc,
  onContinueEditing,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<
    TemplateCategory | 'all' | 'artistic' | 'custom'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');

  const allTemplates = useMemo(
    () => [...customTemplates, ...TEMPLATE_PRESETS],
    [customTemplates]
  );

  const artisticCount = useMemo(
    () => TEMPLATE_PRESETS.filter((p) => p.theme.layout.startsWith('art-')).length,
    []
  );

  const normalizeTr = (s: string) =>
    s
      .toLocaleLowerCase('tr-TR')
      .replace(/ı/g, 'i')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c');

  const filteredTemplates = useMemo(() => {
    const q = normalizeTr(searchQuery.trim());
    return allTemplates.filter((preset) => {
      const isCustom = preset.id.startsWith('custom-tpl-');
      const isArtistic = preset.theme.layout.startsWith('art-');
      const matchesCategory =
        selectedCategory === 'all'
          ? true
          : selectedCategory === 'artistic'
          ? isArtistic
          : selectedCategory === 'custom'
          ? isCustom
          : preset.category === selectedCategory;
      const matchesSearch =
        !q ||
        normalizeTr(preset.name).includes(q) ||
        normalizeTr(preset.subtitle).includes(q) ||
        normalizeTr(preset.recommendedFor).includes(q) ||
        normalizeTr(preset.categoryLabel).includes(q) ||
        normalizeTr(preset.badgeText).includes(q) ||
        normalizeTr(preset.sampleData.personal.title || '').includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [allTemplates, selectedCategory, searchQuery]);

  const QUICK_PROFESSIONS = [
    { label: 'Doktor', query: 'Hekim' },
    { label: 'Diş Hekimi', query: 'Diş Hekimi' },
    { label: 'Psikolog', query: 'Psikolog' },
    { label: 'Diyetisyen', query: 'Diyetisyen' },
    { label: 'Fizyoterapist', query: 'Fizyoterapist' },
    { label: 'Hemşire', query: 'Hemşire' },
    { label: 'Veteriner', query: 'Veteriner' },
    { label: 'Avukat', query: 'Avukat' },
    { label: 'Mimar', query: 'Mimar' },
    { label: 'İnşaat Müh.', query: 'İnşaat' },
    { label: 'Elektrik / PLC', query: 'Otomasyon' },
    { label: 'Gıda / Ziraat', query: 'Gıda' },
    { label: 'DevOps', query: 'DevOps' },
    { label: 'QA Test', query: 'QA' },
    { label: 'Siber Güvenlik', query: 'Siber' },
    { label: 'SMMM / Finans', query: 'SMMM' },
    { label: 'Sigorta', query: 'Sigorta' },
    { label: 'Gayrimenkul', query: 'Gayrimenkul' },
    { label: 'Mağaza Müdürü', query: 'Mağaza' },
    { label: 'Sosyal Medya', query: 'Sosyal Medya' },
    { label: 'Video Kurgu', query: 'Video' },
    { label: 'PR & İletişim', query: 'İletişim' },
    { label: 'Öğretmen', query: 'Öğretmen' },
    { label: 'Okul Öncesi', query: 'Okul Öncesi' },
    { label: 'Spor / PT', query: 'Antrenör' },
    { label: 'Pilot / Havacılık', query: 'Havacılık' },
    { label: 'Şef / Aşçı', query: 'Chef' },
    { label: 'Lojistik / İSG', query: 'Lojistik' },
    { label: 'CNC / Tekniker', query: 'CNC' },
    { label: 'Estetisyen', query: 'Estetisyen' },
    { label: 'İK', query: 'İnsan Kaynakları' },
  ];

  const categories: (TemplateCategory | 'all')[] = [
    'all',
    'saglik',
    'hukuk',
    'finans',
    'satis',
    'egitim',
    'uretim',
    'turizm',
    'insan_kaynaklari',
    'yazilim',
    'muhendislik',
    'tasarim',
    'isletme',
    'staj',
    'akademik',
  ];

  return (
    <div className="max-w-[1360px] mx-auto px-6 py-8 space-y-10">
      {/* Energetic Hero Banner */}
      <section className="rounded-2xl bg-slate-900 text-white p-8 md:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="space-y-3 max-w-2xl">
          <div className="text-xs font-medium text-blue-400">
            14 Farklı Sektör · {TEMPLATE_PRESETS.length} Hazır İş Modeli &amp; Şablon · {artisticCount} Sanatsal Tasarım · Özel Tasarım Atölyesi
          </div>
          <h1 className="text-2xl md:text-4xl font-bold tracking-tight text-balance origin-left transition-all duration-300 ease-out hover:scale-[1.02] hover:[text-shadow:0_0_24px_rgba(96,165,250,0.45),0_0_10px_rgba(255,255,255,0.28)] cursor-default">
            CV&apos;Nİ GELİŞTİR, KARİYERİNİ ŞEKİLLENDİR.
          </h1>
          <p className="text-sm md:text-base text-slate-300 leading-relaxed">
            Sağlık, hukuk, finans, satış, eğitim, lojistik, turizm, İK, yazılım ve mühendislik dahil{' '}
            <strong className="text-white">her sektör için hazır CV modelleriyle</strong> hemen başla ya da{' '}
            <strong className="text-white">Şablon Yapma Atölyesi</strong> ile kendi tasarımını oluştur.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={onOpenCustomTemplateBuilder}
            className="px-5 py-3 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <Wand2 className="w-4 h-4" />
            Kendi Şablonunu Yap
          </button>
          <button
            onClick={onContinueEditing}
            className="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Aktif CV&apos;mi Düzenlemeye Dön
          </button>
        </div>
      </section>

      {/* Saved Student CV Drafts Section */}
      {savedDocs.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                Kayıtlı CV Taslaklarım ({savedDocs.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Tüm değişiklikleriniz tarayıcınızda otomatik olarak saklanır.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedDocs.map((doc) => {
              const isCurrent = doc.id === activeDocId;
              return (
                <div
                  key={doc.id}
                  className={`p-5 rounded-xl bg-white dark:bg-zinc-900 border transition-colors flex flex-col justify-between gap-4 ${
                    isCurrent
                      ? 'border-blue-600 dark:border-blue-500 shadow-xs'
                      : 'border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-slate-900 dark:text-zinc-100 truncate">{doc.title}</h3>
                      <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 shrink-0">
                        {doc.cvLanguage.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                      <span>{doc.data.personal.fullName || 'İsimsiz Aday'}</span>
                      <span>·</span>
                      <span>
                        Son düzenleme:{' '}
                        {new Date(doc.updatedAt).toLocaleDateString('tr-TR', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-zinc-800">
                    <button
                      onClick={() => onOpenSavedDoc(doc.id)}
                      className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      {isCurrent ? 'Düzenlemeye Devam Et' : 'Bu Taslağı Aç'}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onDuplicateSavedDoc(doc.id)}
                        title="Kopyasını Oluştur"
                        className="p-2 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      {savedDocs.length > 1 && (
                        <button
                          onClick={() => onDeleteSavedDoc(doc.id)}
                          title="Taslağı Sil"
                          className="p-2 text-slate-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Ready-to-Use Cross-Sector Templates + Custom Templates Section */}
      <section id="sablon-galerisi" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-zinc-100">
              Her Sektör İçin {TEMPLATE_PRESETS.length} Hazır CV &amp; İş Modeli
              {customTemplates.length > 0
                ? ` + ${customTemplates.length} Özel Şablonunuz`
                : ''}
            </h2>
            <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
              14 farklı sektör ve meslek grubuna özel hazırlanmış şablonlardan seçerek anında düzenlemeye başlayın.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={onOpenCustomTemplateBuilder}
              className="px-4 py-2 bg-slate-900 dark:bg-zinc-800 hover:bg-slate-800 dark:hover:bg-zinc-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors border border-transparent dark:border-zinc-700"
            >
              <PlusCircle className="w-3.5 h-3.5 text-blue-400" />
              Yeni Şablon Tasarla
            </button>

            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Meslek veya sektör ara (diş hekimi, psikolog, mimar, CNC)..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 border border-slate-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Quick Profession Discovery Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 shrink-0 mr-1">
            Hızlı Meslek Seç:
          </span>
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 whitespace-nowrap shrink-0 hover:bg-rose-100 transition-colors"
            >
              Filtreyi Temizle
            </button>
          )}
          {QUICK_PROFESSIONS.map((prof) => {
            const isActive =
              normalizeTr(searchQuery.trim()) === normalizeTr(prof.query);
            return (
              <button
                key={prof.label}
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery(isActive ? '' : prof.query);
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400'
                }`}
              >
                {prof.label}
              </button>
            );
          })}
        </div>

        {/* Interactive Category Filter Bar */}
        <div className="flex items-center gap-1.5 p-1.5 bg-slate-200/70 dark:bg-zinc-900 border border-transparent dark:border-zinc-800 rounded-xl overflow-x-auto">
          <button
            onClick={() => setSelectedCategory('artistic')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              selectedCategory === 'artistic'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            Sanatsal Koleksiyon ({artisticCount})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-xs'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
              }`}
            >
              {cat === 'all' && customTemplates.length > 0
                ? `Tüm Şablonlar (${TEMPLATE_PRESETS.length + customTemplates.length})`
                : CATEGORY_LABELS[cat]}
            </button>
          ))}
          <button
            onClick={() => setSelectedCategory('custom')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              selectedCategory === 'custom'
                ? 'bg-orange-500 text-white shadow-xs'
                : 'text-orange-700 dark:text-orange-400 hover:text-orange-900 dark:hover:text-orange-300'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            Kendi Şablonlarım ({customTemplates.length})
          </button>
        </div>

        {/* Template Grid */}
        {filteredTemplates.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 space-y-3">
            <p className="text-sm font-semibold text-slate-800 dark:text-zinc-100">
              {selectedCategory === 'custom'
                ? 'Henüz kendi oluşturduğunuz bir özel şablon yok.'
                : 'Aramanızla eşleşen bir şablon bulunamadı.'}
            </p>
            <div className="flex items-center justify-center gap-2">
              {selectedCategory === 'custom' && (
                <button
                  onClick={onOpenCustomTemplateBuilder}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  İlk Özel Şablonumu Oluştur
                </button>
              )}
                <button
                  onClick={() => {
                    setSelectedCategory('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg"
                >
                  {TEMPLATE_PRESETS.length} Hazır Şablonu Göster
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Studio "+ Yeni şablon oluştur" Card */}
              <button
                type="button"
                onClick={onOpenCustomTemplateBuilder}
                className="group min-h-[420px] rounded-2xl border-2 border-dashed border-slate-700/70 bg-slate-900 hover:bg-slate-800 hover:border-orange-400 text-white flex flex-col items-center justify-center gap-4 p-8 transition-all cursor-pointer"
              >
                <div className="w-16 h-16 rounded-2xl bg-white/10 group-hover:bg-orange-500/20 border border-white/15 group-hover:border-orange-400/50 flex items-center justify-center transition-colors">
                  <Plus className="w-8 h-8 text-white group-hover:text-orange-300 transition-colors" />
                </div>
                <div className="space-y-1.5 text-center">
                  <div className="text-base font-bold tracking-tight">
                    Yeni şablon oluştur
                  </div>
                  <p className="text-xs text-slate-300 max-w-[230px] leading-relaxed">
                    Özel tasarım stüdyosunda şekiller, başlık, alt başlık ve gövde metinleri ekleyerek sıfırdan CV şablonu tasarla.
                  </p>
                </div>
                <span className="px-3.5 py-1.5 rounded-lg bg-orange-500 group-hover:bg-orange-400 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors">
                  <Wand2 className="w-3.5 h-3.5" />
                  Şablon Atölyesini Aç
                </span>
              </button>

              {filteredTemplates.map((preset) => {
              const isCustom = preset.id.startsWith('custom-tpl-');
              return (
                <div
                  key={preset.id}
                  className={`group bg-white dark:bg-zinc-900 border rounded-2xl overflow-hidden flex flex-col justify-between transition-colors ${
                    isCustom
                      ? 'border-orange-300 dark:border-orange-500/50 hover:border-orange-500'
                      : 'border-slate-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-500'
                  }`}
                >
                  {/* Full Unclipped A4-Proportioned Preview (210 × 297 mm) */}
                  <div className="relative py-4 bg-slate-100 dark:bg-zinc-950 flex justify-center items-center border-b border-slate-100 dark:border-zinc-800">
                    <div
                      className="relative overflow-hidden bg-white shadow-md ring-1 ring-slate-300/80 dark:ring-white/10 transition-transform duration-200 group-hover:scale-[1.03]"
                      style={{
                        width: '214px',
                        height: '303px',
                      }}
                    >
                      <div
                        className="origin-top-left"
                        style={{
                          width: '794px',
                          height: '1122px',
                          transform: 'scale(0.27)',
                        }}
                      >
                        <CVPreviewSheet
                          data={preset.sampleData}
                          theme={preset.theme}
                          cvLanguage="tr"
                          isThumbnail={true}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Template Info & Actions */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="text-xs text-slate-500 dark:text-zinc-400 flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-medium ${
                              isCustom
                                ? 'text-orange-600 dark:text-orange-400'
                                : 'text-blue-600 dark:text-blue-400'
                            }`}
                          >
                            {preset.categoryLabel}
                          </span>
                          <span>·</span>
                          <span>{preset.badgeText}</span>
                        </div>
                        {isCustom && (
                          <button
                            onClick={() => onDeleteCustomTemplate(preset.id)}
                            title="Bu özel şablonu sil"
                            className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">{preset.name}</h3>
                      <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">{preset.subtitle}</p>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 pt-1">
                        <strong className="text-slate-700 dark:text-zinc-200">Kimler İçin:</strong> {preset.recommendedFor}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center gap-2">
                      <button
                        onClick={() => onSelectTemplateNewDoc(preset)}
                        className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                      >
                        <FilePlus2 className="w-3.5 h-3.5" />
                        Bu Şablonla Başla
                      </button>
                      <button
                        onClick={() => onApplyTemplateStyleToCurrent(preset)}
                        title="Mevcut CV bilgilerimi koruyarak sadece bu şablonun görünümünü uygula"
                        className="px-3 py-2 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-semibold rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                      >
                        <LayoutTemplate className="w-3.5 h-3.5" />
                        Görünümü Uygula
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
