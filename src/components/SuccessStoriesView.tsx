import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronRight,
  Compass,
  FileEdit,
  Layers,
  LayoutGrid,
  List,
  Search,
  X,
} from 'lucide-react';
import {
  BusinessLeaderStory,
  STORY_SECTORS,
  StorySector,
  SUCCESS_STORIES,
} from '../data/successStories';

interface SuccessStoriesViewProps {
  onOpenEditor: () => void;
  onOpenGallery: () => void;
}

const BOOKMARKS_STORAGE_KEY = 'cv_studyosu_story_bookmarks_v1';

const PLATE_STYLES: Record<
  BusinessLeaderStory['plateTheme'],
  {
    bg: string;
    border: string;
    monogram: string;
    subtext: string;
    gridStroke: string;
    accentDot: string;
  }
> = {
  charcoal: {
    bg: 'bg-zinc-900 dark:bg-zinc-950',
    border: 'border-zinc-800',
    monogram: 'text-stone-100',
    subtext: 'text-zinc-400',
    gridStroke: 'rgba(255,255,255,0.07)',
    accentDot: '#E4E4E7',
  },
  lapis: {
    bg: 'bg-[#13244C] dark:bg-[#0D1A38]',
    border: 'border-[#1E3A8A]/40',
    monogram: 'text-blue-50',
    subtext: 'text-blue-200/75',
    gridStroke: 'rgba(191,219,254,0.1)',
    accentDot: '#93C5FD',
  },
  forest: {
    bg: 'bg-[#123124] dark:bg-[#0B2118]',
    border: 'border-[#14532D]/40',
    monogram: 'text-emerald-50',
    subtext: 'text-emerald-200/75',
    gridStroke: 'rgba(167,243,208,0.09)',
    accentDot: '#6EE7B7',
  },
  bronze: {
    bg: 'bg-[#3A2413] dark:bg-[#27180C]',
    border: 'border-[#78350F]/40',
    monogram: 'text-amber-50',
    subtext: 'text-amber-200/75',
    gridStroke: 'rgba(253,230,138,0.09)',
    accentDot: '#FCD34D',
  },
  burgundy: {
    bg: 'bg-[#45141A] dark:bg-[#2E0D11]',
    border: 'border-[#7F1D1D]/40',
    monogram: 'text-rose-50',
    subtext: 'text-rose-200/75',
    gridStroke: 'rgba(254,205,211,0.09)',
    accentDot: '#FDA4AF',
  },
  teal: {
    bg: 'bg-[#103638] dark:bg-[#0A2426]',
    border: 'border-[#115E59]/40',
    monogram: 'text-teal-50',
    subtext: 'text-teal-200/75',
    gridStroke: 'rgba(153,246,228,0.09)',
    accentDot: '#5EEAD4',
  },
};

const FEATURED_SPOTLIGHT_IDS = [
  'steve-jobs',
  'jensen-huang',
  'ugur-sahin-ozlem-tureci',
  'hamdi-ulukaya',
  'demet-mutlu',
];

const PHOTO_POSITION_MAP: Record<string, string> = {
  'demet-mutlu': '37% 18%',
  'estee-lauder': '30% 15%',
  'eren-bali': '50% 15%',
  'nevzat-aydin': '50% 20%',
  'ugur-sahin-ozlem-tureci': '50% 18%',
};

function EditorialPlate({
  story,
  size = 'card',
}: {
  story: BusinessLeaderStory;
  size?: 'card' | 'hero' | 'dossier';
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const style = PLATE_STYLES[story.plateTheme];

  useEffect(() => {
    setImgFailed(false);
  }, [story.id, story.photoUrl]);

  const heightClass =
    size === 'hero'
      ? 'min-h-[380px] lg:h-full'
      : size === 'dossier'
      ? 'min-h-[320px]'
      : 'min-h-[214px]';

  const hasPhoto = Boolean(story.photoUrl && !imgFailed);
  const isDuoPortrait = story.id === 'ugur-sahin-ozlem-tureci';
  const objectPosition = PHOTO_POSITION_MAP[story.id] ?? '50% 15%';

  const gridBackdrop = (
    <svg
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id={`grid-${story.id}-${size}`}
          width="36"
          height="36"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 36 0 L 0 0 0 36"
            fill="none"
            stroke={style.gridStroke}
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill={`url(#grid-${story.id}-${size})`}
      />
      <circle
        cx="88%"
        cy="20%"
        r={size === 'hero' ? '115' : '64'}
        fill="none"
        stroke={style.gridStroke}
        strokeWidth="1"
      />
      <circle
        cx="88%"
        cy="20%"
        r={size === 'hero' ? '72' : '38'}
        fill="none"
        stroke={style.gridStroke}
        strokeWidth="1"
      />
    </svg>
  );

  if (hasPhoto) {
    if (size === 'card') {
      return (
        <div
          className={`relative overflow-hidden ${style.bg} p-4 sm:p-5 flex flex-col justify-between gap-3.5 select-none`}
        >
          {gridBackdrop}

          {/* Top archival bar — cleanly above portrait */}
          <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums tracking-wider">
            <span className={style.subtext}>ARŞİV NO. {story.accessionNo}</span>
            <span className={style.subtext}>{story.era}</span>
          </div>

          {/* Framed vertical portrait on left + editorial dossier metadata on right */}
          <div className="relative z-10 flex items-center gap-4">
            <div
              className={`${
                isDuoPortrait ? 'w-[126px] h-[142px]' : 'w-[114px] h-[148px]'
              } shrink-0 rounded-xl overflow-hidden bg-black/35 ring-1 ring-white/15 shadow-lg`}
            >
              <img
                src={story.photoUrl}
                alt={`${story.name} — ${story.company}`}
                loading="lazy"
                decoding="async"
                onError={() => setImgFailed(true)}
                style={{ objectPosition }}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <div className="min-w-0 flex-1 flex flex-col justify-between self-stretch py-0.5">
              <div
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className={`text-2xl font-bold tracking-tight leading-none opacity-35 ${style.monogram}`}
              >
                {story.monogram}
              </div>

              <div className="space-y-1.5">
                <div className="text-sm font-semibold leading-snug text-white line-clamp-2">
                  {story.company}
                </div>
                <div className={`text-xs truncate ${style.subtext}`}>
                  {story.country}
                </div>
                <div className="w-8 h-px bg-white/20" />
                <div className="text-[11px] leading-snug text-white/75 line-clamp-2">
                  {story.role}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (size === 'hero') {
      return (
        <div
          className={`relative overflow-hidden ${heightClass} ${style.bg} p-6 sm:p-7 flex flex-col justify-between gap-5 select-none`}
        >
          {gridBackdrop}

          {/* Top archival bar */}
          <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums tracking-wider">
            <span className={style.subtext}>ARŞİV NO. {story.accessionNo}</span>
            <span className={style.subtext}>{story.era}</span>
          </div>

          {/* Center framed vertical portrait + quote cleanly below */}
          <div className="relative z-10 my-auto flex flex-col items-center gap-4">
            <div
              className={`${
                isDuoPortrait
                  ? 'w-[228px] sm:w-[252px] aspect-[50/52]'
                  : 'w-[196px] sm:w-[220px] aspect-[3/4]'
              } rounded-2xl overflow-hidden bg-black/35 ring-1 ring-white/20 shadow-2xl`}
            >
              <img
                src={story.photoUrl}
                alt={`${story.name} — ${story.company}`}
                loading="eager"
                decoding="async"
                onError={() => setImgFailed(true)}
                style={{ objectPosition }}
                className="w-full h-full object-cover"
              />
            </div>

            <p
              style={{ fontFamily: "'Lora', Georgia, serif" }}
              className="text-sm italic leading-relaxed text-white/90 text-center max-w-xs"
            >
              “{story.signatureQuote}”
            </p>
          </div>

          {/* Bottom strip */}
          <div className="relative z-10 flex items-center justify-between gap-3 pt-3 border-t border-white/15 text-xs">
            <span className="font-semibold truncate text-white">
              {story.company}
            </span>
            <span className={`shrink-0 ${style.subtext}`}>{story.country}</span>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`relative overflow-hidden ${style.bg} p-5 flex flex-col justify-between gap-4 select-none`}
      >
        {gridBackdrop}

        {/* Top archival bar */}
        <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums tracking-wider">
          <span className={style.subtext}>ARŞİV NO. {story.accessionNo}</span>
          <span className={style.subtext}>{story.era}</span>
        </div>

        {/* Center framed vertical portrait — zero text overlap */}
        <div className="relative z-10 mx-auto">
          <div
            className={`${
              isDuoPortrait
                ? 'w-[216px] sm:w-[232px] aspect-[50/52]'
                : 'w-[188px] sm:w-[206px] aspect-[3/4]'
            } rounded-xl overflow-hidden bg-black/35 ring-1 ring-white/15 shadow-xl`}
          >
            <img
              src={story.photoUrl}
              alt={`${story.name} — ${story.company}`}
              loading="eager"
              decoding="async"
              onError={() => setImgFailed(true)}
              style={{ objectPosition }}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Bottom strip */}
        <div className="relative z-10 flex items-center justify-between gap-3 pt-3 border-t border-white/15 text-xs">
          <span className="font-semibold truncate text-white">
            {story.company}
          </span>
          <span className={`shrink-0 ${style.subtext}`}>{story.country}</span>
        </div>
      </div>
    );
  }


  return (
    <div
      className={`relative overflow-hidden ${heightClass} ${style.bg} flex flex-col justify-between p-5 select-none`}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`grid-${story.id}-${size}`}
            width="36"
            height="36"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 36 0 L 0 0 0 36"
              fill="none"
              stroke={style.gridStroke}
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill={`url(#grid-${story.id}-${size})`}
        />
        <circle
          cx="86%"
          cy="22%"
          r={size === 'hero' ? '115' : '64'}
          fill="none"
          stroke={style.gridStroke}
          strokeWidth="1"
        />
        <circle
          cx="86%"
          cy="22%"
          r={size === 'hero' ? '72' : '38'}
          fill="none"
          stroke={style.gridStroke}
          strokeWidth="1"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums tracking-wider">
        <span className={style.subtext}>ARŞİV NO. {story.accessionNo}</span>
        <span className={style.subtext}>{story.era}</span>
      </div>

      <div className="relative z-10 my-auto py-2">
        <div
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          className={`${
            size === 'hero'
              ? 'text-7xl sm:text-8xl'
              : size === 'dossier'
              ? 'text-6xl'
              : 'text-5xl'
          } font-bold tracking-tight leading-none ${style.monogram}`}
        >
          {story.monogram}
        </div>
        {size === 'hero' && (
          <p
            style={{ fontFamily: "'Lora', Georgia, serif" }}
            className={`mt-4 text-sm italic leading-relaxed max-w-xs ${style.subtext}`}
          >
            “{story.signatureQuote}”
          </p>
        )}
      </div>

      <div className="relative z-10 flex items-center justify-between gap-3 pt-2.5 border-t border-white/10 text-xs">
        <span className={`font-medium truncate ${style.monogram}`}>
          {story.company}
        </span>
        <span className={`shrink-0 ${style.subtext}`}>{story.country}</span>
      </div>
    </div>
  );
}

export const SuccessStoriesView: React.FC<SuccessStoriesViewProps> = ({
  onOpenEditor,
  onOpenGallery,
}) => {
  const [activeSector, setActiveSector] = useState<StorySector>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [browseMode, setBrowseMode] = useState<'grouped' | 'flat'>('grouped');
  const [spotlightId, setSpotlightId] = useState<string>(
    FEATURED_SPOTLIGHT_IDS[0]
  );
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((item): item is string => typeof item === 'string');
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        BOOKMARKS_STORAGE_KEY,
        JSON.stringify(bookmarkedIds)
      );
    } catch {
      // ignore storage errors
    }
  }, [bookmarkedIds]);

  const toggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const spotlightStory = useMemo(
    () =>
      SUCCESS_STORIES.find((s) => s.id === spotlightId) || SUCCESS_STORIES[0],
    [spotlightId]
  );

  const sectorCountMap = useMemo(() => {
    const counts: Record<string, number> = { all: SUCCESS_STORIES.length };
    for (const s of SUCCESS_STORIES) {
      counts[s.sector] = (counts[s.sector] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SUCCESS_STORIES.filter((story) => {
      if (onlyBookmarked && !bookmarkedIds.includes(story.id)) {
        return false;
      }
      if (activeSector !== 'all' && story.sector !== activeSector) {
        return false;
      }
      if (!q) return true;
      const searchable = [
        story.name,
        story.company,
        story.role,
        story.country,
        story.sectorLabel,
        story.birthInfo,
        story.education,
        story.headline,
        story.shortSummary,
        story.turningPoint,
        story.setbackOvercome,
        ...story.biographyChapters.map((c) => `${c.heading} ${c.content}`),
        ...story.keyTraits,
        ...story.cvAndCareerLessons.map((l) => `${l.title} ${l.detail}`),
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(q);
    });
  }, [activeSector, searchQuery, onlyBookmarked, bookmarkedIds]);

  const groupedBySector = useMemo(() => {
    const concreteSectors = STORY_SECTORS.filter((sec) => sec.id !== 'all');
    return concreteSectors
      .map((sec) => ({
        sector: sec,
        stories: filteredStories.filter((s) => s.sector === sec.id),
      }))
      .filter((group) => group.stories.length > 0);
  }, [filteredStories]);

  const showGroupedView =
    browseMode === 'grouped' &&
    activeSector === 'all' &&
    !onlyBookmarked &&
    searchQuery.trim().length === 0;

  const activeSectorMeta = useMemo(
    () => STORY_SECTORS.find((s) => s.id === activeSector) || STORY_SECTORS[0],
    [activeSector]
  );

  const selectedStoryIndex = useMemo(() => {
    if (!selectedStoryId) return -1;
    return SUCCESS_STORIES.findIndex((s) => s.id === selectedStoryId);
  }, [selectedStoryId]);

  const selectedStory =
    selectedStoryIndex >= 0 ? SUCCESS_STORIES[selectedStoryIndex] : null;

  useEffect(() => {
    if (!selectedStory) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedStoryId(null);
      } else if (e.key === 'ArrowRight') {
        const nextIdx = (selectedStoryIndex + 1) % SUCCESS_STORIES.length;
        setSelectedStoryId(SUCCESS_STORIES[nextIdx].id);
      } else if (e.key === 'ArrowLeft') {
        const prevIdx =
          (selectedStoryIndex - 1 + SUCCESS_STORIES.length) %
          SUCCESS_STORIES.length;
        setSelectedStoryId(SUCCESS_STORIES[prevIdx].id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedStory, selectedStoryIndex]);

  const goToAdjacentStory = (direction: 'prev' | 'next') => {
    if (selectedStoryIndex < 0) return;
    const nextIdx =
      direction === 'next'
        ? (selectedStoryIndex + 1) % SUCCESS_STORIES.length
        : (selectedStoryIndex - 1 + SUCCESS_STORIES.length) %
          SUCCESS_STORIES.length;
    setSelectedStoryId(SUCCESS_STORIES[nextIdx].id);
  };

  const renderStoryCard = (story: BusinessLeaderStory) => {
    const isSaved = bookmarkedIds.includes(story.id);
    return (
      <article
        key={story.id}
        onClick={() => setSelectedStoryId(story.id)}
        className="group cursor-pointer flex flex-col bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-2xl overflow-hidden hover:border-stone-400 dark:hover:border-zinc-600 transition-colors"
      >
        <EditorialPlate story={story} size="card" />

        <div className="p-6 flex-1 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-400">
              <span className="truncate">
                {story.sectorLabel} · {story.readTimeMinutes} dk
              </span>
              <button
                type="button"
                onClick={(e) => toggleBookmark(story.id, e)}
                aria-label={
                  isSaved
                    ? `${story.name} hikayesini kayıtlardan çıkar`
                    : `${story.name} hikayesini kaydet`
                }
                title={isSaved ? 'Kayıtlardan çıkar' : 'İlham listeme kaydet'}
                className={`p-1.5 rounded-lg transition-colors shrink-0 ${
                  isSaved
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60'
                    : 'text-stone-400 dark:text-zinc-500 hover:text-stone-800 dark:hover:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800'
                }`}
              >
                {isSaved ? (
                  <BookmarkCheck className="w-4 h-4" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
              </button>
            </div>

            <div>
              <h3
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                }}
                className="text-xl font-bold text-stone-900 dark:text-zinc-50 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors"
              >
                {story.name}
              </h3>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                {story.role} · {story.company}
              </p>
            </div>

            <p className="text-[13px] font-medium text-stone-800 dark:text-zinc-200 leading-snug">
              {story.headline}
            </p>

            <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
              {story.shortSummary}
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t border-stone-100 dark:border-zinc-800">
            <div className="text-xs text-stone-500 dark:text-zinc-400 leading-relaxed">
              <span className="font-semibold text-stone-800 dark:text-zinc-200">
                Kırılma anı:{' '}
              </span>
              <span className="line-clamp-2">{story.turningPoint}</span>
            </div>

            <div className="flex items-center justify-between text-xs font-semibold text-blue-700 dark:text-blue-400">
              <span>
                Tam Biyografi ({story.biographyChapters.length} Bölüm) & 3 Ders
              </span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] dark:bg-zinc-950 text-stone-900 dark:text-zinc-100 transition-colors">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-12">
        {/* EDITORIAL MASTHEAD */}
        <section className="border-b border-stone-200 dark:border-zinc-800 pb-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
                <span>Küresel İş Dünyası Tam Biyografi Arşivi</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-medium text-stone-700 dark:text-zinc-300">
                  {SUCCESS_STORIES.length} Dünya Lideri
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {STORY_SECTORS.length - 1} Sektör
                </span>
                <span aria-hidden="true">·</span>
                <span>Kariyer ve CV Dersleri</span>
              </div>
              <h1
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  textWrap: 'balance',
                }}
                className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-stone-900 dark:text-zinc-50 leading-[1.12]"
              >
                Dünyaya Yön Veren 50 İş İnsanının Tam Başarı Hikayeleri
              </h1>
              <p className="text-sm sm:text-base text-stone-600 dark:text-zinc-400 leading-relaxed max-w-xl">
                Teknolojiden sanayiye, finanstan bilime ve Türkiye’den dünyaya
                açılan 50 liderin çocukluğundan zirveye eksiksiz biyografilerini
                sektörlerine göre incele; kendi CV’n için somut dersler çıkar.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenGallery}
                className="px-4 py-2.5 text-xs font-semibold rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-stone-100 dark:hover:bg-zinc-800 text-stone-800 dark:text-zinc-100 transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Şablon Galerisi
              </button>
              <button
                type="button"
                onClick={onOpenEditor}
                className="px-4 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
              >
                <FileEdit className="w-3.5 h-3.5" />
                CV Editörüne Dön
              </button>
            </div>
          </div>
        </section>

        {/* TIER 1: FEATURED LEAD MONOGRAPH */}
        <section aria-label="Öne Çıkan Başarı Hikayesi" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-xs font-semibold tracking-wider text-stone-500 dark:text-zinc-400">
              Editörün Seçimi — Kırılma Hikayesi
            </h2>
            <div className="flex items-center gap-1 p-1 bg-stone-200/70 dark:bg-zinc-900 rounded-lg overflow-x-auto">
              {FEATURED_SPOTLIGHT_IDS.map((id) => {
                const item = SUCCESS_STORIES.find((s) => s.id === id);
                if (!item) return null;
                const isActive = spotlightStory.id === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSpotlightId(id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-50 shadow-sm'
                        : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>
          </div>

          <article className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
            <div className="lg:col-span-5">
              <EditorialPlate story={spotlightStory} size="hero" />
            </div>

            <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
                  <span>{spotlightStory.sectorLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{spotlightStory.company}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {spotlightStory.biographyChapters.length} Bölüm ·{' '}
                    {spotlightStory.readTimeMinutes} dk okuma
                  </span>
                </div>

                <div>
                  <h3
                    style={{
                      fontFamily: "'Playfair Display', Georgia, serif",
                      textWrap: 'balance',
                    }}
                    className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-zinc-50 leading-tight"
                  >
                    {spotlightStory.name}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-stone-600 dark:text-zinc-300">
                    {spotlightStory.headline}
                  </p>
                </div>

                <p className="text-sm sm:text-[15px] text-stone-600 dark:text-zinc-300 leading-relaxed">
                  {spotlightStory.shortSummary}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-stone-200 dark:border-zinc-800">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-stone-900 dark:text-zinc-100">
                      Aştığı Büyük Engel
                    </div>
                    <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
                      {spotlightStory.setbackOvercome}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-stone-900 dark:text-zinc-100">
                      Kırılma Anı
                    </div>
                    <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
                      {spotlightStory.turningPoint}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-stone-200 dark:border-zinc-800">
                <p className="text-xs text-stone-500 dark:text-zinc-400 max-w-md">
                  {spotlightStory.netImpactStat}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedStoryId(spotlightStory.id)}
                  className="px-5 py-2.5 text-xs font-semibold rounded-lg bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-stone-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Tam Biyografiyi Oku
                </button>
              </div>
            </div>
          </article>
        </section>

        {/* SECTOR FILTER, VIEW TOGGLE & SEARCH BAR */}
        <section
          aria-label="Sektör Filtreleri ve Arama"
          className="space-y-4 pt-4 border-t border-stone-200 dark:border-zinc-800"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-zinc-50"
              >
                {onlyBookmarked
                  ? 'Kaydettiğin Başarı Hikayeleri'
                  : activeSectorMeta.label}
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                {onlyBookmarked
                  ? `İlham listenizde ${filteredStories.length} biyografi kayıtlı.`
                  : `${activeSectorMeta.shortDesc} · ${filteredStories.length} biyografi listeleniyor.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {activeSector === 'all' &&
                !onlyBookmarked &&
                searchQuery.trim().length === 0 && (
                  <div className="flex items-center p-1 bg-stone-200/70 dark:bg-zinc-900 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setBrowseMode('grouped')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                        browseMode === 'grouped'
                          ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-50 shadow-sm'
                          : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      Sektörlere Göre Grupla
                    </button>
                    <button
                      type="button"
                      onClick={() => setBrowseMode('flat')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                        browseMode === 'flat'
                          ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-50 shadow-sm'
                          : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" />
                      Tek Liste (50)
                    </button>
                  </div>
                )}

              <div className="relative w-full sm:w-72 shrink-0">
                <Search className="w-4 h-4 text-stone-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Lider, şirket, sektör veya okul ara..."
                  aria-label="50 başarı hikayesinde ara"
                  className="w-full pl-10 pr-8 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Aramayı temizle"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 dark:hover:text-zinc-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 7 Sector Tabs + Bookmarks */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-stone-200/70 dark:bg-zinc-900 rounded-xl">
            {STORY_SECTORS.map((sector) => {
              const count = sectorCountMap[sector.id] || 0;
              const isSelected = activeSector === sector.id && !onlyBookmarked;
              return (
                <button
                  key={sector.id}
                  type="button"
                  onClick={() => {
                    setOnlyBookmarked(false);
                    setActiveSector(sector.id);
                  }}
                  className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-white dark:bg-zinc-800 text-stone-900 dark:text-zinc-50 shadow-sm'
                      : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {sector.label}{' '}
                  <span className="tabular-nums opacity-70">({count})</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setOnlyBookmarked((prev) => !prev)}
              className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                onlyBookmarked
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              Kaydedilenler{' '}
              <span className="tabular-nums">({bookmarkedIds.length})</span>
            </button>
          </div>
        </section>

        {/* TIER 2: EDITORIAL MONOGRAPH CATALOG (SECTOR-GROUPED OR FLAT) */}
        <section aria-label="Tüm İş İnsanları Hikayeleri">
          {filteredStories.length === 0 ? (
            <div className="py-16 px-6 text-center bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-2xl space-y-3">
              <Compass className="w-8 h-8 text-stone-400 dark:text-zinc-500 mx-auto" />
              <h3
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className="text-xl font-bold text-stone-900 dark:text-zinc-100"
              >
                Aradığın kriterlere uygun hikaye bulunamadı
              </h3>
              <p className="text-xs text-stone-500 dark:text-zinc-400 max-w-md mx-auto">
                {onlyBookmarked && bookmarkedIds.length === 0
                  ? 'Henüz kaydettiğin bir başarı hikayesi yok. Beğendiğin hikayelerin köşesindeki kaydet düğmesiyle kendi ilham listeni oluşturabilirsin.'
                  : 'Farklı bir sektör filtresi seçebilir veya arama kelimeni temizleyebilirsin.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveSector('all');
                  setOnlyBookmarked(false);
                  setSearchQuery('');
                }}
                className="mt-2 px-4 py-2 text-xs font-semibold rounded-lg bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-stone-800 dark:hover:bg-white transition-colors"
              >
                Tüm 50 Hikayeyi Göster
              </button>
            </div>
          ) : showGroupedView ? (
            <div className="space-y-14">
              {groupedBySector.map((group, groupIdx) => (
                <div key={group.sector.id} className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-stone-200 dark:border-zinc-800">
                    <div className="space-y-1">
                      <div className="text-[11px] font-mono tabular-nums tracking-wider text-stone-500 dark:text-zinc-400">
                        SEKTÖR 0{groupIdx + 1} · {group.stories.length} LİDER
                      </div>
                      <h3
                        style={{
                          fontFamily: "'Playfair Display', Georgia, serif",
                        }}
                        className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-zinc-50"
                      >
                        {group.sector.label}
                      </h3>
                      <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-400 max-w-2xl">
                        {group.sector.shortDesc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSector(group.sector.id)}
                      className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline flex items-center gap-1 self-start sm:self-auto shrink-0"
                    >
                      Sadece bu sektörü aç
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                    {group.stories.map((story) => renderStoryCard(story))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredStories.map((story) => renderStoryCard(story))}
            </div>
          )}
        </section>

        {/* CLOSING CALLOUT TO CV STUDIO */}
        <section className="border-t border-stone-200 dark:border-zinc-800 pt-10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h2
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              className="text-2xl font-bold text-stone-900 dark:text-zinc-50"
            >
              Kendi Başarı Hikayeni İlk Sayfadan İnşa Et
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
              Her küresel yolculuk net bir hedef, ölçülebilir projeler ve güçlü
              bir ilk izlenimle başlar. Öğrendiklerini hemen CV’ne yansıt.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenEditor}
            className="px-5 py-3 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 self-start sm:self-auto"
          >
            <FileEdit className="w-4 h-4" />
            CV’mi Düzenlemeye Başla
          </button>
        </section>
      </div>

      {/* INTERACTIVE FULL MONOGRAPH READER MODAL */}
      {selectedStory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-modal-title"
          onClick={() => setSelectedStoryId(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[92vh] bg-[#FBF9F5] dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Modal Sticky Editorial Bar */}
            <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-3.5 bg-white dark:bg-zinc-900 border-b border-stone-200 dark:border-zinc-800 shrink-0">
              <div className="flex items-center gap-3 text-xs text-stone-500 dark:text-zinc-400 min-w-0">
                <span className="font-mono tabular-nums font-semibold text-stone-800 dark:text-zinc-200 shrink-0">
                  {selectedStory.accessionNo} /{' '}
                  {String(SUCCESS_STORIES.length).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{selectedStory.sectorLabel}</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleBookmark(selectedStory.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                    bookmarkedIds.includes(selectedStory.id)
                      ? 'border-blue-600/30 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                      : 'border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-700'
                  }`}
                >
                  {bookmarkedIds.includes(selectedStory.id) ? (
                    <>
                      <BookmarkCheck className="w-3.5 h-3.5" />
                      Kaydedildi
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-3.5 h-3.5" />
                      Kaydet
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => goToAdjacentStory('prev')}
                  aria-label="Önceki hikaye"
                  title="Önceki hikaye (Sol Ok)"
                  className="p-2 rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-stone-100 dark:hover:bg-zinc-700 text-stone-700 dark:text-zinc-200 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => goToAdjacentStory('next')}
                  aria-label="Sonraki hikaye"
                  title="Sonraki hikaye (Sağ Ok)"
                  className="p-2 rounded-lg border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-stone-100 dark:hover:bg-zinc-700 text-stone-700 dark:text-zinc-200 transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedStoryId(null)}
                  aria-label="Kapat"
                  className="p-2 rounded-lg bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-stone-800 dark:hover:bg-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Asymmetric 2-Column Reading Canvas */}
            <div className="overflow-y-auto flex-1 px-5 sm:px-9 py-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Main Narrative Reading Column (8 cols) */}
                <div className="lg:col-span-8 space-y-8">
                  <header className="space-y-3 border-b border-stone-200 dark:border-zinc-800 pb-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
                      <span>{selectedStory.company}</span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedStory.country}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{selectedStory.era}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {selectedStory.readTimeMinutes} dk okuma
                      </span>
                    </div>

                    <h2
                      id="story-modal-title"
                      style={{
                        fontFamily: "'Playfair Display', Georgia, serif",
                        textWrap: 'balance',
                      }}
                      className="text-3xl sm:text-4xl font-bold text-stone-900 dark:text-zinc-50 leading-tight"
                    >
                      {selectedStory.name}
                    </h2>

                    <p className="text-base sm:text-lg text-stone-700 dark:text-zinc-300 font-medium leading-snug">
                      {selectedStory.headline}
                    </p>
                  </header>

                  {/* Structured Multi-Chapter Full Biography */}
                  <div className="space-y-7 max-w-prose">
                    {selectedStory.biographyChapters.map((chapter, idx) => (
                      <section key={idx} className="space-y-2.5">
                        <h3
                          style={{
                            fontFamily: "'Playfair Display', Georgia, serif",
                          }}
                          className="text-lg sm:text-xl font-bold text-stone-900 dark:text-zinc-50 leading-snug"
                        >
                          {chapter.heading}
                        </h3>
                        <p
                          className={`text-[15px] text-stone-700 dark:text-zinc-300 leading-[1.82] ${
                            idx === 0
                              ? 'first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-stone-900 dark:first-letter:text-zinc-50'
                              : ''
                          }`}
                          style={
                            idx === 0
                              ? { fontFamily: "'Plus Jakarta Sans', sans-serif" }
                              : undefined
                          }
                        >
                          {chapter.content}
                        </p>
                      </section>
                    ))}
                  </div>

                  {/* Pull Quote — Hairline Top & Bottom Dividers */}
                  <blockquote className="py-6 my-6 border-y border-stone-300 dark:border-zinc-700 text-center max-w-prose">
                    <p
                      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                      className="text-xl sm:text-2xl italic text-stone-900 dark:text-zinc-100 leading-relaxed"
                    >
                      “{selectedStory.signatureQuote}”
                    </p>
                    <footer className="mt-3 text-xs text-stone-500 dark:text-zinc-400">
                      — {selectedStory.name}, {selectedStory.company}
                    </footer>
                  </blockquote>

                  {/* Chronological Career Timeline */}
                  <section className="space-y-5 pt-2">
                    <h3
                      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                      className="text-xl font-bold text-stone-900 dark:text-zinc-50"
                    >
                      Kariyer Zaman Çizelgesi
                    </h3>
                    <ol className="divide-y divide-stone-200 dark:divide-zinc-800 border-t border-b border-stone-200 dark:border-zinc-800">
                      {selectedStory.careerTimeline.map((step, i) => (
                        <li
                          key={i}
                          className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4"
                        >
                          <div className="sm:col-span-3 font-mono text-xs font-semibold tabular-nums text-blue-700 dark:text-blue-400 pt-0.5">
                            {step.year}
                          </div>
                          <div className="sm:col-span-9 space-y-1">
                            <div className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                              {step.title}
                            </div>
                            <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
                              {step.detail}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </section>

                  {/* 3 Concrete CV & Career Lessons */}
                  <section className="space-y-5 pt-2">
                    <div className="space-y-1">
                      <h3
                        style={{
                          fontFamily: "'Playfair Display', Georgia, serif",
                        }}
                        className="text-xl font-bold text-stone-900 dark:text-zinc-50"
                      >
                        Senin CV’n ve Kariyerin İçin 3 Somut Ders
                      </h3>
                      <p className="text-xs text-stone-500 dark:text-zinc-400">
                        {selectedStory.name} örneğinden başvuru ve mülakat
                        sürecine doğrudan aktarabileceğin stratejiler:
                      </p>
                    </div>

                    <div className="space-y-5">
                      {selectedStory.cvAndCareerLessons.map((lesson, idx) => (
                        <div
                          key={idx}
                          className="flex gap-4 pb-5 border-b border-stone-200 dark:border-zinc-800 last:border-b-0 last:pb-0"
                        >
                          <span className="font-mono tabular-nums text-sm font-semibold text-blue-600 dark:text-blue-400 shrink-0 pt-0.5">
                            0{idx + 1}.
                          </span>
                          <div className="space-y-1">
                            <h4 className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                              {lesson.title}
                            </h4>
                            <p className="text-xs sm:text-[13px] text-stone-600 dark:text-zinc-400 leading-relaxed">
                              {lesson.detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStoryId(null);
                          onOpenEditor();
                        }}
                        className="px-5 py-3 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap flex items-center gap-2"
                      >
                        <FileEdit className="w-4 h-4" />
                        Bu İlhamla CV’mi Düzenle
                      </button>
                    </div>
                  </section>
                </div>

                {/* Archival Dossier Margin Rail (4 cols) */}
                <aside className="lg:col-span-4 space-y-6">
                  <div className="rounded-xl overflow-hidden border border-stone-200 dark:border-zinc-800">
                    <EditorialPlate story={selectedStory} size="dossier" />
                  </div>

                  {/* Structured Accession Metadata dl */}
                  <dl className="divide-y divide-stone-200 dark:divide-zinc-800 border-y border-stone-200 dark:border-zinc-800 text-xs">
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-stone-500 dark:text-zinc-400 shrink-0">
                        Unvan
                      </dt>
                      <dd className="text-right font-medium text-stone-900 dark:text-zinc-100">
                        {selectedStory.role}
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-stone-500 dark:text-zinc-400 shrink-0">
                        Kuruluş
                      </dt>
                      <dd className="text-right font-medium text-stone-900 dark:text-zinc-100">
                        {selectedStory.company}
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-stone-500 dark:text-zinc-400 shrink-0">
                        Doğum
                      </dt>
                      <dd className="text-right font-medium text-stone-900 dark:text-zinc-100">
                        {selectedStory.birthInfo}
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-stone-500 dark:text-zinc-400 shrink-0">
                        Eğitim
                      </dt>
                      <dd className="text-right font-medium text-stone-900 dark:text-zinc-100">
                        {selectedStory.education}
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-stone-500 dark:text-zinc-400 shrink-0">
                        Köken / Merkez
                      </dt>
                      <dd className="text-right font-medium text-stone-900 dark:text-zinc-100">
                        {selectedStory.country}
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-stone-500 dark:text-zinc-400 shrink-0">
                        Öne Çıkan Özellikler
                      </dt>
                      <dd className="text-right font-medium text-stone-900 dark:text-zinc-100">
                        {selectedStory.keyTraits.join(' · ')}
                      </dd>
                    </div>
                  </dl>

                  {/* Margin Notes: Impact, Setback, Turning Point */}
                  <div className="space-y-5 text-xs">
                    <div className="space-y-1.5">
                      <h4 className="font-semibold text-stone-900 dark:text-zinc-100">
                        Küresel Etki Ölçeği
                      </h4>
                      <p className="text-stone-600 dark:text-zinc-400 leading-relaxed">
                        {selectedStory.netImpactStat}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-stone-200 dark:border-zinc-800 space-y-1.5">
                      <h4 className="font-semibold text-stone-900 dark:text-zinc-100">
                        Aştığı Büyük Engel
                      </h4>
                      <p className="text-stone-600 dark:text-zinc-400 leading-relaxed">
                        {selectedStory.setbackOvercome}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-stone-200 dark:border-zinc-800 space-y-1.5">
                      <h4 className="font-semibold text-stone-900 dark:text-zinc-100">
                        Kırılma Anı
                      </h4>
                      <p className="text-stone-600 dark:text-zinc-400 leading-relaxed">
                        {selectedStory.turningPoint}
                      </p>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
