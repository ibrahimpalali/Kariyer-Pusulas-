import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Plus, Search, X } from 'lucide-react';
import { CVLanguage } from '../types/cv';
import {
  CAREER_PHRASES,
  ROLE_CATEGORY_LABELS,
  RoleTemplateCategory,
  TargetFieldSection,
} from '../data/careerPhrases';

interface PhraseHelperModalProps {
  isOpen: boolean;
  onClose: () => void;
  section: TargetFieldSection;
  sectionTitle: string;
  cvLanguage: CVLanguage;
  onSelectPhrase: (text: string, mode: 'replace' | 'append') => void;
}

const normalizeTr = (str: string) =>
  str
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');

export const PhraseHelperModal: React.FC<PhraseHelperModalProps> = ({
  isOpen,
  onClose,
  section,
  sectionTitle,
  cvLanguage,
  onSelectPhrase,
}) => {
  const [selectedRole, setSelectedRole] = useState<RoleTemplateCategory>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedId, setAppliedId] = useState<string | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const filteredPhrases = useMemo(() => {
    const q = normalizeTr(searchTerm.trim());
    return CAREER_PHRASES.filter((p) => {
      const matchSection = p.section === section;
      const matchRole = selectedRole === 'all' || p.roleCategory === selectedRole;
      const matchSearch =
        !q ||
        normalizeTr(p.roleLabel).includes(q) ||
        normalizeTr(p.title).includes(q) ||
        normalizeTr(p.strongTr).includes(q) ||
        normalizeTr(ROLE_CATEGORY_LABELS[p.roleCategory]).includes(q);
      return matchSection && matchRole && matchSearch;
    });
  }, [section, selectedRole, searchTerm]);

  if (!isOpen) return null;

  const handleApplyPhrase = (
    itemId: string,
    text: string,
    mode: 'replace' | 'append'
  ) => {
    onSelectPhrase(text, mode);
    setAppliedId(itemId);
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setAppliedId(null);
      onClose();
    }, 450);
  };

  const roles: RoleTemplateCategory[] = [
    'all',
    'saglik',
    'hukuk',
    'finans',
    'satis',
    'egitim',
    'lojistik_teknik',
    'turizm_gastronomi',
    'insan_kaynaklari',
    'yazilim',
    'muhendis',
    'tasarim',
    'isletme',
    'stajyer',
    'gonulluluk',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                &ldquo;Ne Yazmalıyım?&rdquo; — Mesleğe Özel Hazır Cümle Şablonları
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Hedef Alan: <strong>{sectionTitle}</strong> · Mesleğinize göre filtreleyip tek tıkla aktarın
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Profession Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Meslek ara (ör. doktor, psikolog, avukat, mimar, öğretmen, satış, şef, CNC)..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:border-blue-600 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500"
          />
        </div>

        {/* Role Filter Buttons */}
        <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-100 dark:bg-zinc-950 rounded-xl border border-transparent dark:border-zinc-800">
          {roles.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setSelectedRole(r)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedRole === r
                  ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
              }`}
            >
              {ROLE_CATEGORY_LABELS[r]}
            </button>
          ))}
        </div>

        {/* Phrase Cards */}
        <div className="space-y-3">
          {filteredPhrases.length === 0 ? (
            <div className="p-8 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-center space-y-2.5">
              <p className="text-xs font-medium text-slate-600 dark:text-zinc-400">
                Bu bölüm ve arama filtresi için eşleşen hazır şablon bulunamadı.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('all');
                  setSearchTerm('');
                }}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
              >
                Tüm Meslek Şablonlarını Göster
              </button>
            </div>
          ) : (
            filteredPhrases.map((item) => {
              const targetText =
                cvLanguage === 'en' ? item.strongEn : item.strongTr;
              const isApplied = appliedId === item.id;
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 hover:border-blue-300 dark:hover:border-blue-700 space-y-2.5 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                      {item.title}{' '}
                      <span className="font-normal text-blue-600 dark:text-blue-400">
                        · {item.roleLabel}
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 line-through">
                    Yaygın Zayıf İfade: &ldquo;{item.weakExample}&rdquo;
                  </div>

                  <div className="p-3 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-800 dark:text-zinc-200 whitespace-pre-line leading-relaxed">
                    {targetText}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    {section !== 'summary' && (
                      <button
                        type="button"
                        onClick={() =>
                          handleApplyPhrase(item.id, targetText, 'append')
                        }
                        className="px-3 py-1.5 bg-slate-200 dark:bg-zinc-800 hover:bg-slate-300 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-200 text-xs font-semibold rounded-lg flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Mevcut Metnin Altına Ekle
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        handleApplyPhrase(item.id, targetText, 'replace')
                      }
                      className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                    >
                      {isApplied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          CV&apos;ye Aktarıldı
                        </>
                      ) : (
                        'Tek Tıkla CV’me Aktar'
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
