import React, { useEffect, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDownToLine,
  ArrowUpToLine,
  Bold,
  Check,
  Copy,
  Italic,
  Layers,
  LayoutTemplate,
  Palette,
  PlusCircle,
  Shapes,
  Sparkles,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import {
  CanvasElement,
  CanvasShapeElement,
  CanvasShapeKind,
  CanvasTextElement,
  CVData,
  CVTheme,
  FontPairingId,
  LayoutSkeleton,
  TemplateCategory,
  TemplatePreset,
} from '../types/cv';
import {
  COLOR_PALETTES,
  FONT_PAIRINGS,
  TEMPLATE_PRESETS,
} from '../data/templates';
import { CVPreviewSheet } from './CVPreviewSheet';
import { SHAPE_PALETTE_ITEMS, ShapeSVG } from './CanvasShapeRenderer';

interface CustomTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: CVTheme;
  currentData: CVData;
  onSaveCustomTemplate: (
    newTemplate: TemplatePreset,
    applyImmediately: boolean
  ) => void;
}

type StudioPanelTab = 'design' | 'shapes' | 'text' | 'layers';

const CATEGORY_META: Record<
  TemplateCategory,
  { label: string; defaultRecommended: string }
> = {
  staj: {
    label: 'Staj & İlk İş',
    defaultRecommended: '1. ve 2. sınıf öğrencileri, ilk staj ve yeni mezun başvuruları',
  },
  yazilim: {
    label: 'Yazılım & Teknoloji',
    defaultRecommended: 'Yazılım Mühendisliği, Veri Bilimi, Siber Güvenlik ve BT profesyonelleri',
  },
  tasarim: {
    label: 'Tasarım & Medya',
    defaultRecommended: 'Grafik Tasarım, UI/UX, Mimarlık, İç Mimarlık ve Medya uzmanları',
  },
  muhendislik: {
    label: 'Mühendislik & Ar-Ge',
    defaultRecommended: 'Makine, Elektrik-Elektronik, Endüstri, İnşaat ve Ar-Ge mühendisleri',
  },
  isletme: {
    label: 'İşletme & Yönetim',
    defaultRecommended: 'Yönetim, İş Geliştirme, Strateji, Proje Yönetimi ve Danışmanlık',
  },
  finans: {
    label: 'Finans & Muhasebe',
    defaultRecommended: 'SMMM, Denetim, Bankacılık, FP&A, Yatırım ve Mali İşler profesyonelleri',
  },
  satis: {
    label: 'Satış, Pazarlama & E-Ticaret',
    defaultRecommended: 'B2B/B2C Satış, Key Account, Dijital Pazarlama ve E-Ticaret yöneticileri',
  },
  saglik: {
    label: 'Sağlık & Tıp',
    defaultRecommended: 'Doktor, Diş Hekimi, Hemşire, Fizyoterapist, Diyetisyen ve Eczacılar',
  },
  hukuk: {
    label: 'Hukuk & Kamu',
    defaultRecommended: 'Avukat, Hukuk Müşaviri, Arabulucu, Uyum (Compliance) ve Kamu yönetimi',
  },
  egitim: {
    label: 'Eğitim & Öğretmenlik',
    defaultRecommended: 'Öğretmen, PDR, Akademik Danışman, Kurumsal Eğitmen ve L&D uzmanları',
  },
  uretim: {
    label: 'Üretim, Lojistik & Teknik',
    defaultRecommended: 'Tedarik Zinciri, Dış Ticaret, İSG, Kalite Kontrol ve Teknik Bakım',
  },
  turizm: {
    label: 'Turizm, Gastronomi & Havacılık',
    defaultRecommended: 'Executive Chef, Otelcilik, Ön Büro, Misafir İlişkileri ve Kabin Hizmetleri',
  },
  insan_kaynaklari: {
    label: 'İnsan Kaynakları',
    defaultRecommended: 'HRBP, İşe Alım, Bordro/SGK, Ücretlendirme ve İşveren Markası uzmanları',
  },
  akademik: {
    label: 'Akademik & Burs',
    defaultRecommended: 'Akademisyen, Yüksek Lisans, Doktora, Erasmus+ ve TÜBİTAK adayları',
  },
};

const TEXT_STYLING_PRESETS: {
  label: string;
  variant: CanvasTextElement['variant'];
  text: string;
  fontSize: number;
  fontWeight: CanvasTextElement['fontWeight'];
  bgColor?: string;
  usePrimaryColor?: boolean;
  width: number;
  height: number;
}[] = [
  {
    label: 'Üst İsim / Başlık Rozeti',
    variant: 'heading',
    text: 'PORTFOLYO & ÖZGEÇMİŞ',
    fontSize: 22,
    fontWeight: '800',
    usePrimaryColor: true,
    width: 340,
    height: 44,
  },
  {
    label: 'Hedef Pozisyon Alt Başlığı',
    variant: 'subheading',
    text: 'YAZILIM & ÜRÜN GELİŞTİRME ADAYI',
    fontSize: 13,
    fontWeight: '700',
    bgColor: '#EFF6FF',
    usePrimaryColor: true,
    width: 280,
    height: 34,
  },
  {
    label: 'Referanslar Metin Kutusu',
    variant: 'body',
    text: 'REFERANSLAR\nProf. Dr. Ahmet Yılmaz · İTÜ\nTalep halinde iletilecektir.',
    fontSize: 11,
    fontWeight: '400',
    width: 220,
    height: 58,
  },
  {
    label: 'Kişisel Motto / Kısa Not',
    variant: 'body',
    text: '“Ölçülebilir değer üreten, kullanıcı odaklı çözümler tasarlıyorum.”',
    fontSize: 11,
    fontWeight: '600',
    width: 300,
    height: 42,
  },
];

export const CustomTemplateModal: React.FC<CustomTemplateModalProps> = ({
  isOpen,
  onClose,
  currentTheme,
  currentData,
  onSaveCustomTemplate,
}) => {
  const [studioTab, setStudioTab] = useState<StudioPanelTab>('design');
  const [name, setName] = useState('Özel Tasarım CV Şablonum');
  const [subtitle, setSubtitle] = useState(
    'Özel şekiller, başlık blokları ve renk paletiyle tasarladığım CV şablonu'
  );
  const [category, setCategory] = useState<TemplateCategory>('tasarim');
  const [recommendedFor, setRecommendedFor] = useState(
    'Üniversite öğrencileri ve yeni mezun başvuruları'
  );
  const [badgeText, setBadgeText] = useState('Özel Tasarım Şablon');
  const [dataSourceMode, setDataSourceMode] = useState<'current' | 'sample'>(
    'current'
  );
  const [draftTheme, setDraftTheme] = useState<CVTheme>(() =>
    JSON.parse(JSON.stringify(currentTheme))
  );
  const [selectedElId, setSelectedElId] = useState<string | null>(null);
  const [shapeFilter, setShapeFilter] = useState<
    'Tümü' | 'Temel' | 'Dekoratif' | 'Çizgi & Çerçeve'
  >('Tümü');

  useEffect(() => {
    if (isOpen) {
      const cloned: CVTheme = JSON.parse(JSON.stringify(currentTheme));
      if (!cloned.canvasElements) cloned.canvasElements = [];
      setDraftTheme(cloned);
      setSelectedElId(cloned.canvasElements[0]?.id || null);
    }
  }, [isOpen, currentTheme]);

  if (!isOpen) return null;

  const canvasElements = draftTheme.canvasElements || [];
  const selectedEl =
    canvasElements.find((el) => el.id === selectedElId) || null;

  const previewData: CVData =
    dataSourceMode === 'current'
      ? currentData
      : TEMPLATE_PRESETS.find((t) => t.category === category)?.sampleData ||
        TEMPLATE_PRESETS[0].sampleData;

  const updateElements = (
    updater: (prev: CanvasElement[]) => CanvasElement[]
  ) => {
    setDraftTheme((prev) => ({
      ...prev,
      canvasElements: updater(prev.canvasElements || []),
    }));
  };

  const handleAddShape = (
    shape: CanvasShapeKind,
    defaultW: number,
    defaultH: number,
    label: string
  ) => {
    const offset = (canvasElements.length % 5) * 18;
    const isFullBanner = shape === 'wave-top' || shape === 'wave-bottom';
    const newEl: CanvasShapeElement = {
      id: `shape-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      kind: 'shape',
      shape,
      label,
      x: isFullBanner ? 0 : 420 + offset,
      y:
        shape === 'wave-bottom'
          ? 1012
          : isFullBanner
          ? 0
          : 40 + offset,
      width: defaultW,
      height: defaultH,
      fillColor:
        shape === 'rect' || shape === 'rounded-rect' || shape === 'arch-top'
          ? draftTheme.sidebarBgColor || '#EFF6FF'
          : draftTheme.accentColor || '#2563EB',
      opacity: isFullBanner || shape === 'arch-top' ? 0.22 : 0.35,
      rotation: 0,
      layer: 'back',
    };
    updateElements((prev) => [...prev, newEl]);
    setSelectedElId(newEl.id);
  };

  const handleAddText = (
    variant: 'heading' | 'subheading' | 'body',
    presetOverride?: Partial<CanvasTextElement>
  ) => {
    const offset = (canvasElements.length % 6) * 20;
    const defaults: Record<
      'heading' | 'subheading' | 'body',
      {
        text: string;
        fontSize: number;
        fontWeight: CanvasTextElement['fontWeight'];
        width: number;
        height: number;
      }
    > = {
      heading: {
        text: 'Başlık Metni',
        fontSize: 26,
        fontWeight: '800',
        width: 320,
        height: 46,
      },
      subheading: {
        text: 'Alt Başlık / Bölüm Vurgusu',
        fontSize: 16,
        fontWeight: '700',
        width: 280,
        height: 36,
      },
      body: {
        text: 'Kısa açıklama, referans veya portfolyo notunuzu buraya yazın.',
        fontSize: 11,
        fontWeight: '400',
        width: 260,
        height: 48,
      },
    };
    const d = defaults[variant];
    const newEl: CanvasTextElement = {
      id: `txt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      kind: 'text',
      variant,
      text: presetOverride?.text || d.text,
      x: 420 + offset,
      y: 780 + (offset % 80),
      width: presetOverride?.width || d.width,
      height: presetOverride?.height || d.height,
      fontSize: presetOverride?.fontSize || d.fontSize,
      fontWeight: presetOverride?.fontWeight || d.fontWeight,
      italic: false,
      align: 'left',
      color: presetOverride?.color || draftTheme.primaryColor || '#0F172A',
      bgColor: presetOverride?.bgColor,
      fontFamily:
        FONT_PAIRINGS.find((f) => f.id === draftTheme.fontPairing)
          ?.headingFont || "'Plus Jakarta Sans', sans-serif",
      opacity: 1,
      rotation: 0,
      layer: 'front',
    };
    updateElements((prev) => [...prev, newEl]);
    setSelectedElId(newEl.id);
  };

  const updateSelectedElement = (patch: Partial<CanvasElement>) => {
    if (!selectedElId) return;
    updateElements((prev) =>
      prev.map((el) =>
        el.id === selectedElId ? ({ ...el, ...patch } as CanvasElement) : el
      )
    );
  };

  const handleDeleteSelected = () => {
    if (!selectedElId) return;
    updateElements((prev) => prev.filter((el) => el.id !== selectedElId));
    setSelectedElId(null);
  };

  const handleDuplicateSelected = () => {
    if (!selectedEl) return;
    const copy: CanvasElement = {
      ...JSON.parse(JSON.stringify(selectedEl)),
      id: `${selectedEl.kind}-${Date.now()}`,
      x: selectedEl.x + 20,
      y: selectedEl.y + 20,
    };
    updateElements((prev) => [...prev, copy]);
    setSelectedElId(copy.id);
  };

  const handleSave = (applyImmediately: boolean) => {
    const cleanName = name.trim() || 'Özel CV Şablonum';
    const catInfo = CATEGORY_META[category];

    const customPreset: TemplatePreset = {
      id: `custom-tpl-${Date.now()}`,
      name: cleanName,
      subtitle:
        subtitle.trim() ||
        'Şablon yapma atölyesi ile şekil ve metinlerle özelleştirilmiş CV şablonu',
      category,
      categoryLabel: `${catInfo.label} (Özel)`,
      recommendedFor: recommendedFor.trim() || catInfo.defaultRecommended,
      badgeText: badgeText.trim() || 'Kendi Şablonum',
      theme: JSON.parse(JSON.stringify(draftTheme)),
      sampleData: JSON.parse(JSON.stringify(previewData)),
    };

    onSaveCustomTemplate(customPreset, applyImmediately);
    onClose();
  };

  const layoutChoices: { id: LayoutSkeleton; label: string }[] = [
    { id: 'art-arch-capsule', label: 'Sanatsal: Kemerli Kapsül' },
    { id: 'art-medallion-band', label: 'Sanatsal: Yüzen Madalyon' },
    { id: 'art-chevron-banner', label: 'Sanatsal: V-Şevron' },
    { id: 'art-bauhaus-ribbon', label: 'Sanatsal: Bauhaus Şerit' },
    { id: 'art-wave-dome', label: 'Sanatsal: Dalga Kubbesi' },
    { id: 'art-diagonal-slash', label: 'Sanatsal: Diyagonal Kesim' },
    { id: 'art-atelier-frame', label: 'Sanatsal: Müze Çerçevesi' },
    { id: 'art-split-duotone', label: 'Sanatsal: İsviçre Duotone' },
    { id: 'art-blush-curve', label: 'İmza: Kavisli Portre' },
    { id: 'art-diagonal-hex', label: 'İmza: Diyagonal Altıgen' },
    { id: 'art-ribbon-arrow', label: 'İmza: Kurdele Ok' },
    { id: 'art-pill-timeline', label: 'İmza: Sekmeli Zaman Çizgisi' },
    { id: 'art-crescent-ribbon', label: 'İmza: Hilal Şeritler' },
    { id: 'art-pill-outline', label: 'İmza: Kapsül Çerçeve' },
    { id: 'art-olive-wedge', label: 'İmza: Açılı Kama' },
    { id: 'art-teal-arches', label: 'İmza: Kemerli Kartlar' },
    { id: 'art-editorial-masthead', label: 'İmza: Serif Dergi Başlığı' },
    { id: 'art-organic-blobs', label: 'İmza: Organik Formlar' },
    { id: 'art-corner-wave', label: 'İmza: Köşe Dalgası' },
    { id: 'art-dual-timeline', label: 'İmza: Çift Zaman Çizgisi' },
    { id: 'art-executive-strip', label: 'İmza: Yönetici Şeridi' },
    { id: 'art-floating-banner', label: 'İmza: Yüzen Başlık Kartı' },
    { id: 'sidebar-left', label: 'Sol Yan Panel' },
    { id: 'sidebar-right', label: 'Sağ Yan Panel' },
    { id: 'classic-single', label: 'Tek Sütun ATS' },
    { id: 'editorial-banner', label: 'Üst Bantlı Modern' },
    { id: 'two-column-grid', label: 'İki Sütunlu Izgara' },
    { id: 'timeline-modern', label: 'Zaman Çizelgesi' },
  ];

  const filteredShapes =
    shapeFilter === 'Tümü'
      ? SHAPE_PALETTE_ITEMS
      : SHAPE_PALETTE_ITEMS.filter((s) => s.category === shapeFilter);

  const previewScale = 0.46;

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-6xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[94vh]">
        {/* Modal Header */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <LayoutTemplate className="w-5 h-5 text-orange-400" />
            <div>
              <h2 className="text-sm sm:text-base font-bold">
                Şablon Yapma Atölyesi — Görsel Şekil & Metin Editörü
              </h2>
              <p className="text-[11px] text-slate-300">
                İskelet seç, şekil ve başlık/alt başlık/metin ekle, A4 üzerinde sürükleyip konumlandır ve şablon galerisine kaydet
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3-Pane Studio Body: Left Icon Rail + Tool Drawer + Live Interactive A4 Canvas */}
        <div className="flex-1 overflow-hidden flex flex-col lg:flex-row min-h-0">
          {/* Far-Left Studio Tool Rail */}
          <div className="bg-slate-950 text-slate-300 flex lg:flex-col items-center gap-1 p-2 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 overflow-x-auto">
            {[
              { id: 'design', label: 'Tasarım', icon: Palette },
              { id: 'shapes', label: 'Şekiller', icon: Shapes },
              { id: 'text', label: 'Metin', icon: Type },
              {
                id: 'layers',
                label: `Katman (${canvasElements.length})`,
                icon: Layers,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = studioTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStudioTab(tab.id as StudioPanelTab)}
                  className={`flex flex-col items-center justify-center gap-1 px-3 py-2.5 rounded-xl text-[10px] font-bold transition-colors shrink-0 lg:w-16 cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Middle Tool Drawer */}
          <div className="w-full lg:w-[430px] xl:w-[460px] p-5 space-y-5 overflow-y-auto border-b lg:border-b-0 lg:border-r border-slate-200 bg-white">
            {/* TAB 1: TASARIM & İSKELET */}
            {studioTab === 'design' && (
              <div className="space-y-5">
                {/* 1. Template Identity */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    1. Şablon Adı ve Kategori
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Şablon Adı
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Kategori
                      </label>
                      <select
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as TemplateCategory)
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                      >
                        <option value="staj">Staj & İlk İş</option>
                        <option value="yazilim">Yazılım & Teknoloji</option>
                        <option value="tasarim">Tasarım & Medya</option>
                        <option value="muhendislik">Mühendislik & Ar-Ge</option>
                        <option value="isletme">İşletme, Finans & Pazarlama</option>
                        <option value="akademik">Akademik, Burs & ATS</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={badgeText}
                      onChange={(e) => setBadgeText(e.target.value)}
                      placeholder="Rozet (Örn: Özel Tasarım)"
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                    />
                    <input
                      type="text"
                      value={recommendedFor}
                      onChange={(e) => setRecommendedFor(e.target.value)}
                      placeholder="Kimler için uygun?"
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                {/* 2. Layout Skeleton */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    2. Sayfa İskeleti (6 Farklı Mimari)
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {layoutChoices.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setDraftTheme((prev) => ({ ...prev, layout: item.id }))
                        }
                        className={`px-2.5 py-2 rounded-xl border text-[11px] font-semibold text-left transition-colors ${
                          draftTheme.layout === item.id
                            ? 'border-blue-600 bg-blue-50 text-blue-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Color Palette */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    3. Renk Paleti & Özel Renkler
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {COLOR_PALETTES.map((pal) => {
                      const isSelected =
                        draftTheme.primaryColor.toLowerCase() ===
                        pal.primaryColor.toLowerCase();
                      return (
                        <button
                          key={pal.id}
                          type="button"
                          onClick={() =>
                            setDraftTheme((prev) => ({
                              ...prev,
                              primaryColor: pal.primaryColor,
                              accentColor: pal.accentColor,
                              sidebarBgColor: pal.sidebarBgColor,
                              textColor: pal.textColor,
                            }))
                          }
                          className={`p-1.5 rounded-lg border text-left flex items-center gap-1.5 transition-colors ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50/40'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center -space-x-1 shrink-0">
                            <span
                              className="w-3 h-3 rounded-full border border-white"
                              style={{ backgroundColor: pal.primaryColor }}
                            />
                            <span
                              className="w-3 h-3 rounded-full border border-white"
                              style={{ backgroundColor: pal.accentColor }}
                            />
                          </div>
                          <span className="text-[10px] font-medium text-slate-700 truncate">
                            {pal.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <label className="p-1.5 rounded-lg border border-slate-200 flex items-center justify-between text-[11px]">
                      <span>Ana</span>
                      <input
                        type="color"
                        value={draftTheme.primaryColor}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            primaryColor: e.target.value,
                          }))
                        }
                        className="w-5 h-5 rounded cursor-pointer border-0"
                      />
                    </label>
                    <label className="p-1.5 rounded-lg border border-slate-200 flex items-center justify-between text-[11px]">
                      <span>Vurgu</span>
                      <input
                        type="color"
                        value={draftTheme.accentColor}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            accentColor: e.target.value,
                          }))
                        }
                        className="w-5 h-5 rounded cursor-pointer border-0"
                      />
                    </label>
                    <label className="p-1.5 rounded-lg border border-slate-200 flex items-center justify-between text-[11px]">
                      <span>Panel</span>
                      <input
                        type="color"
                        value={draftTheme.sidebarBgColor}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            sidebarBgColor: e.target.value,
                          }))
                        }
                        className="w-5 h-5 rounded cursor-pointer border-0"
                      />
                    </label>
                    <label className="p-1.5 rounded-lg border border-slate-200 flex items-center justify-between text-[11px]">
                      <span>Kağıt</span>
                      <input
                        type="color"
                        value={draftTheme.paperBgColor}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            paperBgColor: e.target.value,
                          }))
                        }
                        className="w-5 h-5 rounded cursor-pointer border-0"
                      />
                    </label>
                  </div>
                </div>

                {/* 4. Typography & Options */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    4. Tipografi & Sertifika Yerleşimi
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <select
                      value={draftTheme.fontPairing}
                      onChange={(e) =>
                        setDraftTheme((prev) => ({
                          ...prev,
                          fontPairing: e.target.value as FontPairingId,
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    >
                      {FONT_PAIRINGS.map((fp) => (
                        <option key={fp.id} value={fp.id}>
                          {fp.name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={draftTheme.dividerStyle}
                      onChange={(e) =>
                        setDraftTheme((prev) => ({
                          ...prev,
                          dividerStyle: e.target
                            .value as CVTheme['dividerStyle'],
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    >
                      <option value="line">İnce Çizgi</option>
                      <option value="thick">Kalın Çizgi</option>
                      <option value="boxed">Renkli Kutu Başlık</option>
                      <option value="dotted">Noktalı Çizgi</option>
                      <option value="subtle">Çizgisiz Minimal</option>
                    </select>

                    <select
                      value={draftTheme.skillDisplayStyle}
                      onChange={(e) =>
                        setDraftTheme((prev) => ({
                          ...prev,
                          skillDisplayStyle: e.target
                            .value as CVTheme['skillDisplayStyle'],
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    >
                      <option value="structured-tags">Etiket Kutuları</option>
                      <option value="grid-bars">Seviye Çubukları</option>
                      <option value="inline-dots">Noktalı Satır İçi</option>
                      <option value="clean-list">Sade Liste</option>
                    </select>

                    <select
                      value={draftTheme.certificatePlacement || 'main-grid'}
                      onChange={(e) =>
                        setDraftTheme((prev) => ({
                          ...prev,
                          certificatePlacement: e.target
                            .value as CVTheme['certificatePlacement'],
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    >
                      <option value="main-grid">Sertifikalar: 2 Sütun Izgara</option>
                      <option value="compact-inline">Sertifikalar: Kompakt Liste</option>
                      <option value="sidebar">Sertifikalar: Yan Panel</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setDataSourceMode('current')}
                      className={`py-1.5 px-2.5 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 ${
                        dataSourceMode === 'current'
                          ? 'border-blue-600 bg-blue-50 text-blue-900'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                      Mevcut CV Verim
                    </button>
                    <button
                      type="button"
                      onClick={() => setDataSourceMode('sample')}
                      className={`py-1.5 px-2.5 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 ${
                        dataSourceMode === 'sample'
                          ? 'border-blue-600 bg-blue-50 text-blue-900'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      Örnek Veri Kullan
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: STUDIO SHAPES PALETTE (20+ SHAPES) */}
            {studioTab === 'shapes' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Şekiller & Dekoratif Bileşenler ({SHAPE_PALETTE_ITEMS.length} Şekil)
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Herhangi bir şekle tıklayarak A4 şablonunuza ekleyin; ardından sağdaki önizlemede sürükleyerek yerini değiştirin.
                  </p>
                </div>

                {/* Shape Category Filter */}
                <div className="flex flex-wrap gap-1.5">
                  {(['Tümü', 'Temel', 'Dekoratif', 'Çizgi & Çerçeve'] as const).map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setShapeFilter(cat)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                          shapeFilter === cat
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  )}
                </div>

                {/* Visual 3-Column Shape Grid */}
                <div className="grid grid-cols-3 gap-2.5">
                  {filteredShapes.map((item) => (
                    <button
                      key={item.shape}
                      type="button"
                      onClick={() =>
                        handleAddShape(
                          item.shape,
                          item.defaultW,
                          item.defaultH,
                          item.label
                        )
                      }
                      className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-400 transition-all flex flex-col items-center gap-2 group cursor-pointer"
                    >
                      <div className="w-11 h-11 flex items-center justify-center p-1">
                        <ShapeSVG
                          shape={item.shape}
                          fillColor={draftTheme.accentColor || '#2563EB'}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-slate-700 group-hover:text-indigo-900 text-center leading-tight">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: STUDIO TEXT ADDER (BAŞLIK, ALT BAŞLIK, METİN EKLE) */}
            {studioTab === 'text' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Metin Ekle (Stüdyo Arayüzü)
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Şablonunuza özel başlık, alt başlık veya serbest metin kutusu ekleyin ve A4 tuvali üzerinde sürükleyin.
                  </p>
                </div>

                {/* Big Studio 3 Text Hierarchy Buttons */}
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => handleAddText('heading')}
                    className="w-full p-4 rounded-xl border-2 border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-500 text-left transition-all cursor-pointer group"
                  >
                    <div className="text-xl font-black text-slate-900 group-hover:text-indigo-900 tracking-tight">
                      Bir başlık ekleyin
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Büyük puntolu ana başlık veya portfolyo başlığı (26px)
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAddText('subheading')}
                    className="w-full p-3.5 rounded-xl border-2 border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-500 text-left transition-all cursor-pointer group"
                  >
                    <div className="text-sm font-bold text-slate-800 group-hover:text-indigo-900">
                      Bir alt başlık ekleyin
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Bölüm vurgusu, ünvan rozeti veya kategori alt başlığı (16px)
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAddText('body')}
                    className="w-full p-3 rounded-xl border-2 border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-500 text-left transition-all cursor-pointer group"
                  >
                    <div className="text-xs font-medium text-slate-700 group-hover:text-indigo-900">
                      Biraz gövde metni ekleyin
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Referanslar, adres notu, motto veya ek açıklama metni (11px)
                    </div>
                  </button>
                </div>

                {/* Ready-Made Styled Studio Text Presets */}
                <div className="space-y-2 pt-3 border-t border-slate-200">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Hazır Stilize Metin Blokları
                  </h4>
                  <div className="grid grid-cols-1 gap-2">
                    {TEXT_STYLING_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          handleAddText(preset.variant, {
                            text: preset.text,
                            fontSize: preset.fontSize,
                            fontWeight: preset.fontWeight,
                            bgColor: preset.bgColor,
                            color: preset.usePrimaryColor
                              ? draftTheme.primaryColor
                              : '#1E293B',
                            width: preset.width,
                            height: preset.height,
                          })
                        }
                        className="p-2.5 rounded-xl border border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/40 text-left transition-all cursor-pointer"
                      >
                        <div className="text-[10px] font-bold text-indigo-600 mb-0.5">
                          + {preset.label}
                        </div>
                        <div className="text-xs font-semibold text-slate-800 whitespace-pre-line line-clamp-2">
                          {preset.text}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: LAYERS & SELECTED ELEMENT INSPECTOR */}
            {studioTab === 'layers' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                    Eklenen Şekil & Metin Katmanları ({canvasElements.length})
                  </h3>
                  {canvasElements.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        updateElements(() => []);
                        setSelectedElId(null);
                      }}
                      className="text-[11px] font-bold text-rose-600 hover:text-rose-800"
                    >
                      Tümünü Temizle
                    </button>
                  )}
                </div>

                {canvasElements.length === 0 ? (
                  <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
                    <p className="text-xs font-semibold text-slate-700">
                      Tuvale henüz şekil veya metin eklenmedi.
                    </p>
                    <div className="flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setStudioTab('shapes')}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                      >
                        Şekil Ekle
                      </button>
                      <button
                        type="button"
                        onClick={() => setStudioTab('text')}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-bold"
                      >
                        Metin Ekle
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {canvasElements.map((el) => {
                      const isSel = el.id === selectedElId;
                      return (
                        <button
                          key={el.id}
                          type="button"
                          onClick={() => setSelectedElId(el.id)}
                          className={`w-full px-3 py-2 rounded-lg border text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                            isSel
                              ? 'border-blue-600 bg-blue-50 text-blue-950 font-bold'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="truncate">
                            {el.kind === 'shape'
                              ? `Şekil: ${el.label || el.shape}`
                              : `Metin: ${el.text}`}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">
                            {el.layer === 'back' ? 'Arka' : 'Ön'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* SELECTED ELEMENT PROPERTY INSPECTOR (VISIBLE WHENEVER AN ELEMENT IS SELECTED) */}
            {selectedEl && (
              <div className="p-3.5 rounded-xl bg-slate-50 border-2 border-indigo-200 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-extrabold text-indigo-950">
                    Seçili Öğe Düzenleyici (
                    {selectedEl.kind === 'shape'
                      ? selectedEl.label || selectedEl.shape
                      : selectedEl.variant === 'heading'
                      ? 'Başlık'
                      : selectedEl.variant === 'subheading'
                      ? 'Alt Başlık'
                      : 'Metin'}
                    )
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handleDuplicateSelected}
                      title="Çoğalt"
                      className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-indigo-700"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteSelected}
                      title="Sil"
                      className="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {selectedEl.kind === 'text' && (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={selectedEl.text}
                      onChange={(e) =>
                        updateSelectedElement({ text: e.target.value })
                      }
                      className="w-full p-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <label className="flex items-center gap-1 px-2 py-1 rounded bg-white border border-slate-200 text-[11px]">
                        <span>Yazı:</span>
                        <input
                          type="color"
                          value={selectedEl.color}
                          onChange={(e) =>
                            updateSelectedElement({ color: e.target.value })
                          }
                          className="w-5 h-5 border-0 cursor-pointer"
                        />
                      </label>
                      <input
                        type="number"
                        min={8}
                        max={48}
                        value={selectedEl.fontSize}
                        onChange={(e) =>
                          updateSelectedElement({
                            fontSize: Number(e.target.value) || 12,
                          })
                        }
                        title="Punto"
                        className="w-14 px-2 py-1 text-xs bg-white border border-slate-200 rounded"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateSelectedElement({
                            fontWeight:
                              selectedEl.fontWeight === '800' ? '400' : '800',
                          })
                        }
                        className={`p-1.5 rounded border ${
                          selectedEl.fontWeight === '800' ||
                          selectedEl.fontWeight === '700'
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSelectedElement({
                            italic: !selectedEl.italic,
                          })
                        }
                        className={`p-1.5 rounded border ${
                          selectedEl.italic
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        <Italic className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSelectedElement({ align: 'left' })}
                        className={`p-1.5 rounded border ${
                          selectedEl.align === 'left'
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        <AlignLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSelectedElement({ align: 'center' })
                        }
                        className={`p-1.5 rounded border ${
                          selectedEl.align === 'center'
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        <AlignCenter className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSelectedElement({ align: 'right' })}
                        className={`p-1.5 rounded border ${
                          selectedEl.align === 'right'
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        <AlignRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {selectedEl.kind === 'shape' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold">
                      <span>Şekil Rengi:</span>
                      <input
                        type="color"
                        value={selectedEl.fillColor}
                        onChange={(e) =>
                          updateSelectedElement({ fillColor: e.target.value })
                        }
                        className="w-5 h-5 border-0 cursor-pointer"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateSelectedElement({
                          layer: selectedEl.layer === 'back' ? 'front' : 'back',
                        })
                      }
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold flex items-center gap-1"
                    >
                      {selectedEl.layer === 'back' ? (
                        <>
                          <ArrowUpToLine className="w-3 h-3" />
                          Ön Katmana Al
                        </>
                      ) : (
                        <>
                          <ArrowDownToLine className="w-3 h-3" />
                          Arka Katmana Gönder
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Common Dimensions, Opacity & Rotation */}
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <label className="space-y-0.5">
                    <span className="text-slate-600 font-semibold">
                      Genişlik: {selectedEl.width}px
                    </span>
                    <input
                      type="range"
                      min={10}
                      max={794}
                      value={selectedEl.width}
                      onChange={(e) =>
                        updateSelectedElement({ width: Number(e.target.value) })
                      }
                      className="w-full"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-slate-600 font-semibold">
                      Yükseklik: {selectedEl.height}px
                    </span>
                    <input
                      type="range"
                      min={8}
                      max={1122}
                      value={selectedEl.height}
                      onChange={(e) =>
                        updateSelectedElement({
                          height: Number(e.target.value),
                        })
                      }
                      className="w-full"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-slate-600 font-semibold">
                      Opaklık: %{Math.round(selectedEl.opacity * 100)}
                    </span>
                    <input
                      type="range"
                      min={0.08}
                      max={1}
                      step={0.04}
                      value={selectedEl.opacity}
                      onChange={(e) =>
                        updateSelectedElement({
                          opacity: Number(e.target.value),
                        })
                      }
                      className="w-full"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-slate-600 font-semibold">
                      Döndürme: {selectedEl.rotation}°
                    </span>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={5}
                      value={selectedEl.rotation}
                      onChange={(e) =>
                        updateSelectedElement({
                          rotation: Number(e.target.value),
                        })
                      }
                      className="w-full"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Interactive Draggable Live Scaled A4 Preview */}
          <div className="flex-1 bg-slate-200/80 p-4 flex flex-col items-center justify-center overflow-auto">
            <div className="text-xs font-semibold text-slate-700 mb-2 flex items-center justify-between w-full max-w-[366px]">
              <span>Canlı Sürükle-Bırak A4 Şablon Tuvali</span>
              <span className="text-[11px] text-indigo-700 font-bold">
                {canvasElements.length} Özel Öğe
              </span>
            </div>
            <div
              className="relative bg-white shadow-xl rounded-lg overflow-hidden border border-slate-300 shrink-0"
              style={{
                width: `${Math.round(794 * previewScale)}px`,
                height: `${Math.round(1122 * previewScale)}px`,
              }}
              onClick={() => setSelectedElId(null)}
            >
              <div
                className="origin-top-left"
                style={{
                  width: '794px',
                  height: '1122px',
                  transform: `scale(${previewScale})`,
                }}
              >
                <CVPreviewSheet
                  data={previewData}
                  theme={draftTheme}
                  cvLanguage="tr"
                  isThumbnail={true}
                  interactiveCanvas={true}
                  canvasScale={previewScale}
                  selectedCanvasElementId={selectedElId}
                  onSelectCanvasElement={(id) => setSelectedElId(id)}
                  onMoveCanvasElement={(id, x, y) => {
                    updateElements((prev) =>
                      prev.map((el) =>
                        el.id === id ? { ...el, x, y } : el
                      )
                    );
                  }}
                />
              </div>
            </div>
            <p className="text-[11px] text-slate-500 mt-2 text-center">
              Eklediğiniz şekil veya metinlerin üzerine tıklayıp tuvalde sürükleyerek yerini değiştirebilirsiniz.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            Vazgeç
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSave(false)}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Sadece Şablon Galerisine Kaydet
            </button>
            <button
              type="button"
              onClick={() => handleSave(true)}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Şablonu Kaydet ve CV&apos;me Hemen Uygula
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
