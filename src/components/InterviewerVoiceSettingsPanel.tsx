import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Gauge,
  Globe,
  Loader2,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Square,
  UserCheck,
  Volume2,
  X,
} from 'lucide-react';
import {
  DEFAULT_INTERVIEWER_VOICE_SETTINGS,
  INTERVIEWER_ACCENTS,
  INTERVIEWER_PERSONAS,
  INTERVIEWER_TONES,
  INTERVIEWER_VOICES,
  InterviewerVoiceSettings,
  PersonaPreset,
} from '../types/voiceSettings';
import { parseJsonResponseSafe } from '../utils/safeJson';
import { byokFetch } from '../utils/geminiByok';

interface InterviewerVoiceSettingsPanelProps {
  settings: InterviewerVoiceSettings;
  onChange: (next: InterviewerVoiceSettings) => void;
  onClose?: () => void;
}

const SPEED_PRESETS = [
  { value: 0.85, label: '0.85x Yavaş' },
  { value: 1.0, label: '1.0x Normal' },
  { value: 1.15, label: '1.15x Hızlı' },
  { value: 1.25, label: '1.25x Seri' },
];

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
}

export const InterviewerVoiceSettingsPanel: React.FC<
  InterviewerVoiceSettingsPanelProps
> = ({ settings, onChange, onClose }) => {
  const [isTesting, setIsTesting] = useState(false);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlsRef = useRef<string[]>([]);

  const stopPreview = () => {
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
    }
    setIsPlayingPreview(false);
  };

  useEffect(() => {
    // Live-apply playback rate if preview is currently playing
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.playbackRate = settings.speakingRate;
    }
  }, [settings.speakingRate]);

  useEffect(() => {
    return () => {
      stopPreview();
      blobUrlsRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      });
      blobUrlsRef.current = [];
    };
  }, []);

  const activePersona: PersonaPreset =
    INTERVIEWER_PERSONAS.find((p) => p.id === settings.persona) ||
    INTERVIEWER_PERSONAS[0];

  const activeAccent =
    INTERVIEWER_ACCENTS.find((a) => a.id === settings.accent) ||
    INTERVIEWER_ACCENTS[0];

  const handleSelectPersona = (preset: PersonaPreset) => {
    stopPreview();
    onChange({
      ...settings,
      persona: preset.id,
      voiceName: preset.defaultVoice,
      tone: preset.defaultTone,
      accent: preset.defaultAccent,
      speakingRate: preset.defaultRate,
    });
  };

  const handleTestVoice = async () => {
    if (isPlayingPreview) {
      stopPreview();
      return;
    }

    setPreviewError(null);
    setIsTesting(true);

    // Prime audio element synchronously on click gesture for browser autoplay safety
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      audioRef.current.muted = false;
    } catch {
      // ignore
    }

    const sampleLine = activeAccent.isEnglishPreview
      ? activePersona.previewTextEn
      : activePersona.previewTextTr;

    try {
      const res = await byokFetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: sampleLine,
          voiceName: settings.voiceName,
          tone: settings.tone,
          accent: settings.accent,
          persona: settings.persona,
          speakingRate: settings.speakingRate,
        }),
      });

      const json = await parseJsonResponseSafe<{
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      }>(res, 'Önizleme sesi oluşturulamadı.');

      if (!res.ok || !json.audioBase64) {
        throw new Error(json.error || 'Önizleme sesi oluşturulamadı.');
      }

      const objectUrl = base64ToBlobUrl(
        json.audioBase64,
        json.mimeType || 'audio/wav'
      );
      blobUrlsRef.current.push(objectUrl);

      const audio = audioRef.current || new Audio();
      audioRef.current = audio;
      audio.pause();
      audio.src = objectUrl;
      audio.currentTime = 0;
      audio.playbackRate = settings.speakingRate;
      if ('preservesPitch' in audio) {
        (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch =
          true;
      }
      audio.onended = () => setIsPlayingPreview(false);
      audio.onerror = () => {
        setIsPlayingPreview(false);
        setPreviewError('Ses dosyası tarayıcıda oynatılamadı.');
      };

      setIsTesting(false);
      setIsPlayingPreview(true);
      await audio.play();
    } catch (err: unknown) {
      setIsTesting(false);
      setIsPlayingPreview(false);
      setPreviewError(
        err instanceof Error
          ? err.message
          : 'Ses önizlemesi çalıştırılamadı.'
      );
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5 space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b border-slate-200 dark:border-zinc-800">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              AI Mülakatçı Ses, Aksan &amp; Persona Ayarları
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Sesli Mock Mülakat ve Soru Havuzu dinlemelerinde AI mülakatçının profesyonel personasını, tonunu, aksanını ve konuşma hızını özelleştirin.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleTestVoice()}
            disabled={isTesting}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isPlayingPreview
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white'
            }`}
          >
            {isTesting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Ses Hazırlanıyor...
              </>
            ) : isPlayingPreview ? (
              <>
                <Square className="w-3.5 h-3.5" />
                Önizlemeyi Durdur
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                Seçili Sesi Test Et
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              stopPreview();
              onChange(DEFAULT_INTERVIEWER_VOICE_SETTINGS);
            }}
            title="Varsayılan ses ayarlarına dön"
            className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Sıfırla
          </button>

          {onClose && (
            <button
              type="button"
              onClick={() => {
                stopPreview();
                onClose();
              }}
              aria-label="Ses ayarlarını kapat"
              className="p-2 rounded-lg border border-slate-200 dark:border-zinc-700 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {previewError && (
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{previewError}</span>
        </div>
      )}

      {/* 1. Professional Persona Selector */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            Profesyonel Mülakatçı Personası
          </label>
          <span className="text-[11px] text-slate-500 dark:text-zinc-400">
            Persona seçimi önerilen ses, ton ve hızı otomatik ayarlar; aşağıdan serbestçe değiştirebilirsiniz.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {INTERVIEWER_PERSONAS.map((preset) => {
            const isActive = settings.persona === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPersona(preset)}
                className={`text-left p-3 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                  isActive
                    ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-600 dark:border-blue-500'
                    : 'bg-slate-50/70 dark:bg-zinc-950/60 border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700'
                }`}
              >
                <div
                  className={`text-xs font-bold leading-snug ${
                    isActive
                      ? 'text-blue-800 dark:text-blue-300'
                      : 'text-slate-900 dark:text-zinc-100'
                  }`}
                >
                  {preset.label}
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                  {preset.roleSubtitle}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed line-clamp-2 pt-0.5">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Voice Timbre + Tone + Accent + Speed Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-4 border-t border-slate-200 dark:border-zinc-800">
        {/* Left Column: Voice Timbre & Speaking Tone */}
        <div className="space-y-4">
          {/* Voice Timbre */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              Ses Karakteri (Tını)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {INTERVIEWER_VOICES.map((voice) => {
                const isSelected = settings.voiceName === voice.id;
                return (
                  <button
                    key={voice.id}
                    type="button"
                    onClick={() =>
                      onChange({ ...settings, voiceName: voice.id })
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white font-semibold'
                        : 'bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-800 hover:border-blue-400 dark:hover:border-blue-600 font-medium'
                    }`}
                  >
                    {voice.label} · {voice.timbre}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tone */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 dark:text-zinc-200 block">
              Konuşma Tonu &amp; Duruş
            </label>
            <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 gap-0.5">
              {INTERVIEWER_TONES.map((toneOpt) => {
                const isSelected = settings.tone === toneOpt.id;
                return (
                  <button
                    key={toneOpt.id}
                    type="button"
                    onClick={() => onChange({ ...settings, tone: toneOpt.id })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {toneOpt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Accent & Speaking Speed */}
        <div className="space-y-4">
          {/* Accent / Diction */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              Aksan &amp; Diksiyon
            </label>
            <div className="flex flex-wrap gap-1.5">
              {INTERVIEWER_ACCENTS.map((acc) => {
                const isSelected = settings.accent === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => onChange({ ...settings, accent: acc.id })}
                    className={`px-3 py-1.5 rounded-lg text-xs border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 font-semibold'
                        : 'bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-800 hover:border-blue-400 dark:hover:border-blue-600 font-medium'
                    }`}
                  >
                    {acc.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Speaking Rate Slider + Presets */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="interviewer-speed-slider"
                className="text-xs font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5"
              >
                <Gauge className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                Konuşma Hızı
              </label>
              <span className="font-mono tabular-nums text-xs font-bold text-blue-700 dark:text-blue-400">
                {settings.speakingRate.toFixed(2)}x
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-zinc-400 shrink-0">
                0.75x
              </span>
              <input
                id="interviewer-speed-slider"
                type="range"
                min={0.75}
                max={1.35}
                step={0.05}
                value={settings.speakingRate}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    speakingRate: Number(e.target.value),
                  })
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
              <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-zinc-400 shrink-0">
                1.35x
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {SPEED_PRESETS.map((sp) => {
                const isExact = Math.abs(settings.speakingRate - sp.value) < 0.01;
                return (
                  <button
                    key={sp.value}
                    type="button"
                    onClick={() =>
                      onChange({ ...settings, speakingRate: sp.value })
                    }
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      isExact
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white font-semibold'
                        : 'bg-slate-50 dark:bg-zinc-950 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {sp.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Active Configuration Summary Line (Clean unboxed metadata) */}
      <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400">
        <div>
          Aktif Profil:{' '}
          <strong className="text-slate-800 dark:text-zinc-200">
            {activePersona.label}
          </strong>{' '}
          · {settings.voiceName} · {activeAccent.shortLabel} ·{' '}
          <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-zinc-200">
            {settings.speakingRate.toFixed(2)}x
          </span>
        </div>
        <span>Ayarlar otomatik kaydedilir ve tüm mülakat seslendirmelerine uygulanır.</span>
      </div>
    </div>
  );
};
