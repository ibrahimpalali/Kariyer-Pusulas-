import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CVData, CVLanguage } from '../types/cv';
import {
  DEFAULT_INTERVIEWER_VOICE_SETTINGS,
  INTERVIEWER_ACCENTS,
  INTERVIEWER_PERSONAS,
  InterviewerVoiceSettings,
} from '../types/voiceSettings';
import { parseJsonResponseSafe } from '../utils/safeJson';
import { byokFetch } from '../utils/geminiByok';
import {
  extractStreamingJsonFieldAll,
  extractStreamingJsonNumber,
  extractStreamingJsonString,
  postInterviewStream,
} from '../utils/streamInterviewApi';
import {
  base64AudioToObjectUrl,
  blobToBase64,
  formatDurationSeconds,
  getSupportedRecordingMimeType,
  normalizeAudioMimeType,
} from '../utils/garmVoice';
import { normalizeTurkishText } from '../utils/careerMatch';
import {
  recordInterviewPrepActivity,
  recordInterviewScore,
} from '../utils/emotionalTone';

export interface MockInterviewQuestion {
  id: number;
  category: string;
  focusArea: string;
  question: string;
  starHint: string;
}

export interface MockInterviewEvaluation {
  overallScore: number;
  subScores: {
    relevance: number;
    starStructure: number;
    cvAlignment: number;
    clarity: number;
  };
  verdictLabel: string;
  instantSpokenFeedback: string;
  strengths: string[];
  improvements: string[];
  improvedSampleAnswer: string;
  followUpTip: string;
}

interface CompletedAnswerRecord {
  question: MockInterviewQuestion;
  answer: string;
  evaluation: MockInterviewEvaluation;
}

interface VoiceMockInterviewPanelProps {
  jobPostingText: string;
  cvData: CVData;
  cvLanguage: CVLanguage;
  voiceSettings?: InterviewerVoiceSettings;
  onOpenVoiceSettings?: () => void;
}

type VoiceCommandType =
  | 'start'
  | 'repeat'
  | 'hint'
  | 'next'
  | 'stop_audio'
  | 'finish'
  | null;

function detectVoiceCommand(transcript: string): VoiceCommandType {
  const norm = normalizeTurkishText(transcript).trim();
  const wordCount = norm.split(/\s+/).filter(Boolean).length;
  // Voice commands are short directives (<= 6 words) so normal spoken answers never trigger accidentally
  if (wordCount === 0 || wordCount > 6) return null;

  if (
    norm.includes('mulakati baslat') ||
    norm === 'baslat' ||
    norm === 'basla' ||
    norm.includes('yeniden baslat')
  ) {
    return 'start';
  }
  if (
    norm.includes('tekrar') ||
    norm.includes('bir daha oku') ||
    norm.includes('soruyu oku')
  ) {
    return 'repeat';
  }
  if (norm.includes('ipucu') || norm.includes('tuyo') || norm.includes('yardim')) {
    return 'hint';
  }
  if (
    norm.includes('sonraki') ||
    norm.includes('siradaki') ||
    norm === 'gec' ||
    norm === 'devam' ||
    norm.includes('devam et')
  ) {
    return 'next';
  }
  if (norm === 'durdur' || norm === 'sus' || norm.includes('sesi kapat')) {
    return 'stop_audio';
  }
  if (
    norm.includes('bitir') ||
    norm.includes('sonlandir') ||
    norm.includes('raporu goster')
  ) {
    return 'finish';
  }
  return null;
}

// Strip base64 photoUrl before sending CV to AI endpoints so payloads stay tiny and fast
function buildCompactCvPayload(cv: CVData): CVData {
  return {
    ...cv,
    personal: {
      ...cv.personal,
      photoUrl: '',
    },
  };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  timeoutMessage: string
): Promise<Response> {
  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await byokFetch(url, { ...init, signal: controller.signal });
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(timeoutMessage);
    }
    throw err;
  } finally {
    window.clearTimeout(timerId);
  }
}

export const VoiceMockInterviewPanel: React.FC<
  VoiceMockInterviewPanelProps
> = ({
  jobPostingText,
  cvData,
  cvLanguage,
  voiceSettings = DEFAULT_INTERVIEWER_VOICE_SETTINGS,
  onOpenVoiceSettings,
}) => {
  const [difficulty, setDifficulty] = useState<
    'destekleyici' | 'normal' | 'zorlu'
  >('normal');
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);

  const [sessionState, setSessionState] = useState<
    'idle' | 'active' | 'completed'
  >('idle');
  const [roleTitle, setRoleTitle] = useState<string>('');
  const [openingGreeting, setOpeningGreeting] = useState<string>('');
  const [questions, setQuestions] = useState<MockInterviewQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [showHint, setShowHint] = useState<boolean>(false);

  const [completedRecords, setCompletedRecords] = useState<
    CompletedAnswerRecord[]
  >([]);
  const [typedAnswer, setTypedAnswer] = useState<string>('');
  const [lastVoiceCommandBanner, setLastVoiceCommandBanner] = useState<
    string | null
  >(null);

  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [startStreamStatus, setStartStreamStatus] = useState<string>('');
  const [startStreamRaw, setStartStreamRaw] = useState<string>('');
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evalStreamStatus, setEvalStreamStatus] = useState<string>('');
  const [evalStreamRaw, setEvalStreamRaw] = useState<string>('');
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [micLevel, setMicLevel] = useState<number>(0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isLoadingTts, setIsLoadingTts] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Refs for safe hardware & audio lifecycle
  const isMountedRef = useRef<boolean>(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ttsSeqRef = useRef<number>(0);
  const blobUrlsRef = useRef<string[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const cancelRecordRef = useRef<boolean>(false);
  const recordTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafIdRef = useRef<number | null>(null);

  // Keep fresh closures for recorder.onstop
  const handleTranscriptRef = useRef<(text: string) => Promise<void>>(
    async () => {}
  );

  const primeAudioElement = () => {
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const audio = audioRef.current;
      const silentWav =
        'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      if (!audio.src || audio.paused) {
        audio.muted = true;
        audio.src = silentWav;
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            audio.pause();
            audio.muted = false;
            audio.currentTime = 0;
          }).catch(() => {
            audio.muted = false;
          });
        } else {
          audio.muted = false;
        }
      }
    } catch {
      // Ignore unlock failures
    }
  };

  const stopAudio = () => {
    ttsSeqRef.current += 1;
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
      } catch {
        // Ignore
      }
    }
    setIsSpeaking(false);
    setIsLoadingTts(false);
  };

  const cleanupMicHardware = () => {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // Ignore
        }
      });
      mediaStreamRef.current = null;
    }
    setMicLevel(0);
    setRecordingSeconds(0);
    setIsRecording(false);
  };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cancelRecordRef.current = true;
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore
        }
      }
      cleanupMicHardware();
      stopAudio();
      blobUrlsRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // Ignore
        }
      });
      blobUrlsRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.playbackRate = voiceSettings.speakingRate;
    }
  }, [voiceSettings.speakingRate]);

  const speakText = async (
    textToSpeak: string,
    emotionalTone: 'soft' | 'balanced' | 'energetic' = 'balanced'
  ) => {
    const trimmed = textToSpeak.trim();
    if (!trimmed) return;
    stopAudio();
    const seq = ttsSeqRef.current;
    setIsLoadingTts(true);

    try {
      const res = await fetchWithTimeout(
        '/api/ai/tts',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: trimmed,
            voiceName: voiceSettings.voiceName,
            emotionalTone,
            tone: voiceSettings.tone,
            accent: voiceSettings.accent,
            persona: voiceSettings.persona,
            speakingRate: voiceSettings.speakingRate,
          }),
        },
        16000,
        'Sesli yanıt zaman aşımına uğradı; metin üzerinden devam edebilirsiniz.'
      );
      const json = await parseJsonResponseSafe<{
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      }>(res);
      if (!res.ok || !json.audioBase64) {
        throw new Error(json.error || 'Sesli yanıt oluşturulamadı.');
      }
      if (!isMountedRef.current || ttsSeqRef.current !== seq) return;

      const objectUrl = base64AudioToObjectUrl(
        json.audioBase64,
        json.mimeType || 'audio/wav'
      );
      blobUrlsRef.current.push(objectUrl);

      const audio = audioRef.current || new Audio();
      audioRef.current = audio;
      audio.pause();
      audio.muted = false;
      audio.src = objectUrl;
      audio.currentTime = 0;
      audio.playbackRate = voiceSettings.speakingRate;
      if ('preservesPitch' in audio) {
        (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch =
          true;
      }
      audio.onended = () => {
        if (isMountedRef.current && audioRef.current === audio) {
          setIsSpeaking(false);
        }
      };
      audio.onerror = () => {
        if (isMountedRef.current && audioRef.current === audio) {
          setIsSpeaking(false);
        }
      };
      setIsLoadingTts(false);
      setIsSpeaking(true);
      await audio.play().catch(() => {
        if (isMountedRef.current) {
          setIsSpeaking(false);
        }
      });
    } catch {
      // Keep TTS errors non-blocking so evaluation results are never disrupted
      if (isMountedRef.current && ttsSeqRef.current === seq) {
        setIsLoadingTts(false);
        setIsSpeaking(false);
      }
    }
  };

  const currentQuestion = questions[currentIdx] || null;
  const currentRecord = useMemo(
    () =>
      currentQuestion
        ? completedRecords.find((r) => r.question.id === currentQuestion.id) ||
          null
        : null,
    [completedRecords, currentQuestion]
  );

  const startMockInterview = async () => {
    if (!jobPostingText.trim() || isStarting) {
      if (!jobPostingText.trim()) {
        setErrorMsg('Lütfen önce yukarıdan bir iş ilanı seçin veya yapıştırın.');
      }
      return;
    }
    primeAudioElement();
    stopAudio();
    setErrorMsg(null);
    setLastVoiceCommandBanner(null);
    setIsStarting(true);
    setStartStreamStatus('Voka mülakat oturumunu ve sorularını hazırlıyor...');
    setStartStreamRaw('');

    try {
      const json = await postInterviewStream<{
        roleTitle?: string;
        openingGreeting?: string;
        questions?: MockInterviewQuestion[];
        error?: string;
      }>(
        '/api/ai/mock-interview',
        {
          action: 'start_session',
          jobPostingText,
          cvData: buildCompactCvPayload(cvData),
          cvLanguage,
          difficulty,
          persona: voiceSettings.persona,
          tone: voiceSettings.tone,
          accent: voiceSettings.accent,
        },
        {
          onStatus: (message) => {
            if (isMountedRef.current) setStartStreamStatus(message);
          },
          onChunk: (_delta, accumulated) => {
            if (isMountedRef.current) setStartStreamRaw(accumulated);
          },
        },
        35000
      );

      if (!Array.isArray(json.questions) || json.questions.length === 0) {
        throw new Error(json.error || 'Mock mülakat oturumu başlatılamadı.');
      }

      setRoleTitle(json.roleTitle || 'Hedef Pozisyon');
      setOpeningGreeting(json.openingGreeting || '');
      setQuestions(json.questions);
      setCurrentIdx(0);
      setCompletedRecords([]);
      setShowHint(false);
      setTypedAnswer('');
      setSessionState('active');
      recordInterviewPrepActivity();

      if (autoSpeak) {
        const firstQ = json.questions[0];
        const isEnglishAccent =
          voiceSettings.accent === 'en-us' ||
          voiceSettings.accent === 'en-uk' ||
          voiceSettings.accent === 'en-intl';
        const introSpeech = isEnglishAccent
          ? `${json.openingGreeting || ''} Here is our first question: ${firstQ.question}`
          : `${json.openingGreeting || ''} Birinci sorumuz: ${firstQ.question}`;
        void speakText(introSpeech, 'balanced');
      }
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Mock mülakat başlatılırken bir hata oluştu.'
      );
    } finally {
      if (isMountedRef.current) {
        setIsStarting(false);
        setStartStreamStatus('');
        setStartStreamRaw('');
      }
    }
  };

  const evaluateCandidateAnswer = async (answerText: string) => {
    const cleanAnswer = answerText.trim();
    if (!cleanAnswer || !currentQuestion || isEvaluating) return;

    primeAudioElement();
    stopAudio();
    setErrorMsg(null);
    setIsEvaluating(true);
    setEvalStreamStatus('Voka yanıtınızı analiz edip geri bildirimi yazıyor...');
    setEvalStreamRaw('');

    try {
      const json = await postInterviewStream<
        MockInterviewEvaluation & { error?: string }
      >(
        '/api/ai/mock-interview',
        {
          action: 'evaluate_answer',
          jobPostingText,
          cvData: buildCompactCvPayload(cvData),
          cvLanguage,
          difficulty,
          persona: voiceSettings.persona,
          tone: voiceSettings.tone,
          accent: voiceSettings.accent,
          question: currentQuestion.question,
          questionCategory: currentQuestion.category,
          candidateAnswer: cleanAnswer,
          questionIndex: currentIdx + 1,
          totalQuestions: questions.length,
        },
        {
          onStatus: (message) => {
            if (isMountedRef.current) setEvalStreamStatus(message);
          },
          onChunk: (_delta, accumulated) => {
            if (isMountedRef.current) setEvalStreamRaw(accumulated);
          },
        },
        35000
      );

      const newRecord: CompletedAnswerRecord = {
        question: currentQuestion,
        answer: cleanAnswer,
        evaluation: json,
      };
      setCompletedRecords((prev) => [
        ...prev.filter((r) => r.question.id !== currentQuestion.id),
        newRecord,
      ]);
      setTypedAnswer('');
      recordInterviewScore({
        score: json.overallScore,
        verdictLabel: json.verdictLabel,
        sector: roleTitle,
      });

      if (autoSpeak && json.instantSpokenFeedback) {
        const feedbackEmotion =
          json.overallScore >= 78
            ? 'energetic'
            : json.overallScore < 58
            ? 'soft'
            : 'balanced';
        const isEnglishAccent =
          voiceSettings.accent === 'en-us' ||
          voiceSettings.accent === 'en-uk' ||
          voiceSettings.accent === 'en-intl';
        const spokenSummary = isEnglishAccent
          ? `Your score is ${json.overallScore} out of 100. ${json.instantSpokenFeedback}`
          : `Puanınız yüz üzerinden ${json.overallScore}. ${json.instantSpokenFeedback}`;
        void speakText(spokenSummary, feedbackEmotion);
      }
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Yanıt değerlendirilirken bir hata oluştu.'
      );
    } finally {
      if (isMountedRef.current) {
        setIsEvaluating(false);
        setEvalStreamStatus('');
        setEvalStreamRaw('');
      }
    }
  };

  const goToNextQuestion = () => {
    stopAudio();
    setShowHint(false);
    setTypedAnswer('');
    if (currentIdx + 1 < questions.length) {
      const nextIndex = currentIdx + 1;
      setCurrentIdx(nextIndex);
      if (autoSpeak) {
        const nextQ = questions[nextIndex];
        const isEnglishAccent =
          voiceSettings.accent === 'en-us' ||
          voiceSettings.accent === 'en-uk' ||
          voiceSettings.accent === 'en-intl';
        const cue = isEnglishAccent
          ? `Question ${nextIndex + 1}: ${nextQ.question}`
          : `${nextIndex + 1}. soru: ${nextQ.question}`;
        void speakText(cue, 'balanced');
      }
    } else {
      setSessionState('completed');
    }
  };

  const finishInterviewNow = () => {
    stopAudio();
    setSessionState('completed');
  };

  const executeVoiceCommand = async (cmd: VoiceCommandType) => {
    if (!cmd) return;
    if (cmd === 'start') {
      setLastVoiceCommandBanner('Sesli komut algılandı: "Mülakatı başlat"');
      await startMockInterview();
      return;
    }
    if (cmd === 'stop_audio') {
      setLastVoiceCommandBanner('Sesli komut algılandı: "Durdur"');
      stopAudio();
      return;
    }
    if (sessionState !== 'active' || !currentQuestion) return;

    if (cmd === 'repeat') {
      setLastVoiceCommandBanner('Sesli komut algılandı: "Soruyu tekrarla"');
      void speakText(currentQuestion.question, 'balanced');
    } else if (cmd === 'hint') {
      setLastVoiceCommandBanner('Sesli komut algılandı: "İpucu ver"');
      setShowHint(true);
      if (autoSpeak && currentQuestion.starHint) {
        void speakText(`Stratejik ipucu: ${currentQuestion.starHint}`, 'soft');
      }
    } else if (cmd === 'next') {
      setLastVoiceCommandBanner('Sesli komut algılandı: "Sonraki soru"');
      goToNextQuestion();
    } else if (cmd === 'finish') {
      setLastVoiceCommandBanner('Sesli komut algılandı: "Mülakatı bitir"');
      finishInterviewNow();
    }
  };

  handleTranscriptRef.current = async (transcript: string) => {
    const cmd = detectVoiceCommand(transcript);
    if (cmd) {
      await executeVoiceCommand(cmd);
      return;
    }
    if (sessionState === 'idle') {
      // If user hasn't started yet and spoke a command-like phrase, start session
      setLastVoiceCommandBanner(
        `Ses algılandı ("${transcript.slice(0, 45)}") — Mülakat başlatılıyor...`
      );
      await startMockInterview();
      return;
    }
    if (sessionState === 'active') {
      setLastVoiceCommandBanner(null);
      // Preserve transcript in input box so retries never lose spoken text if a network error happens
      setTypedAnswer(transcript);
      await evaluateCandidateAnswer(transcript);
    }
  };

  const startVoiceCapture = async () => {
    if (isRecording || isTranscribing || isEvaluating || isStarting) return;
    primeAudioElement();
    stopAudio();
    setErrorMsg(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setErrorMsg(
        'Tarayıcınız mikrofon kaydını desteklemiyor. Aşağıdaki metin alanından yazılı olarak devam edebilirsiniz.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      if (!isMountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      cancelRecordRef.current = false;

      const supportedMime = getSupportedRecordingMimeType();
      let recorder: MediaRecorder;
      try {
        recorder = supportedMime
          ? new MediaRecorder(stream, { mimeType: supportedMime })
          : new MediaRecorder(stream);
      } catch {
        recorder = new MediaRecorder(stream);
      }
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev: BlobEvent) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const wasCancelled = cancelRecordRef.current;
        const recordedType = recorder.mimeType || supportedMime || 'audio/webm';
        const chunks = [...audioChunksRef.current];
        audioChunksRef.current = [];
        mediaRecorderRef.current = null;
        cleanupMicHardware();

        if (wasCancelled || !isMountedRef.current) return;

        const audioBlob = new Blob(chunks, { type: recordedType });
        if (audioBlob.size < 350) {
          setErrorMsg(
            'Ses kaydı çok kısa kaldı. Mikrofon butonuna basıp yanıtınızı veya sesli komutu net şekilde söyleyin.'
          );
          return;
        }

        setIsTranscribing(true);
        try {
          const audioBase64 = await blobToBase64(audioBlob);
          const safeMime = normalizeAudioMimeType(recordedType);
          const res = await fetchWithTimeout(
            '/api/ai/transcribe',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ audioBase64, mimeType: safeMime }),
            },
            22000,
            'Ses kaydı çözümlenirken zaman aşımı oluştu. Lütfen tekrar deneyin.'
          );
          const json = await parseJsonResponseSafe<{
            text?: string;
            error?: string;
          }>(res);
          if (!res.ok) {
            throw new Error(json.error || 'Ses kaydı çözümlenemedi.');
          }
          const transcript = (json.text || '').trim();
          if (!transcript) {
            setErrorMsg(
              'Konuşma algılanamadı. Mikrofonunuzu kontrol edip tekrar deneyin.'
            );
            return;
          }
          if (isMountedRef.current) {
            await handleTranscriptRef.current(transcript);
          }
        } catch (err: unknown) {
          if (isMountedRef.current) {
            setErrorMsg(
              err instanceof Error
                ? err.message
                : 'Ses metne çevrilirken bir hata oluştu.'
            );
          }
        } finally {
          if (isMountedRef.current) {
            setIsTranscribing(false);
          }
        }
      };

      // Live audio level meter
      try {
        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtxCtor) {
          const ctx = new AudioCtxCtor();
          audioCtxRef.current = ctx;
          const src = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          src.connect(analyser);
          const arr = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            if (!audioCtxRef.current || !isMountedRef.current) return;
            analyser.getByteTimeDomainData(arr);
            let sum = 0;
            for (let i = 0; i < arr.length; i++) {
              const v = (arr[i] - 128) / 128;
              sum += v * v;
            }
            setMicLevel(Math.min(100, Math.round(Math.sqrt(sum / arr.length) * 300)));
            rafIdRef.current = window.requestAnimationFrame(tick);
          };
          rafIdRef.current = window.requestAnimationFrame(tick);
        }
      } catch {
        // Optional meter
      }

      try {
        recorder.start(250);
      } catch {
        recorder.start();
      }
      setIsRecording(true);
      setRecordingSeconds(0);
      recordTimerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev >= 89) {
            if (
              mediaRecorderRef.current &&
              mediaRecorderRef.current.state === 'recording'
            ) {
              try {
                mediaRecorderRef.current.requestData();
              } catch {
                // Ignore
              }
              mediaRecorderRef.current.stop();
            }
            return 90;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err: unknown) {
      cleanupMicHardware();
      const errName = err instanceof DOMException ? err.name : '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setErrorMsg(
          'Mikrofon izni reddedildi. Tarayıcı adres çubuğundan mikrofon izni verip tekrar deneyin.'
        );
      } else if (errName === 'NotFoundError') {
        setErrorMsg('Aktif bir mikrofon bulunamadı.');
      } else {
        setErrorMsg('Mikrofon başlatılamadı. Lütfen tekrar deneyin.');
      }
    }
  };

  const stopAndSubmitVoice = () => {
    cancelRecordRef.current = false;
    primeAudioElement();
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === 'recording'
    ) {
      try {
        mediaRecorderRef.current.requestData();
      } catch {
        // Ignore
      }
      mediaRecorderRef.current.stop();
    } else {
      cleanupMicHardware();
    }
  };

  const cancelVoiceCapture = () => {
    cancelRecordRef.current = true;
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === 'recording'
    ) {
      mediaRecorderRef.current.stop();
    } else {
      cleanupMicHardware();
    }
  };

  const finalSummary = useMemo(() => {
    if (completedRecords.length === 0) {
      return { avg: 0, relevance: 0, star: 0, cv: 0, clarity: 0 };
    }
    const n = completedRecords.length;
    return {
      avg: Math.round(
        completedRecords.reduce((s, r) => s + r.evaluation.overallScore, 0) / n
      ),
      relevance: Math.round(
        completedRecords.reduce(
          (s, r) => s + r.evaluation.subScores.relevance,
          0
        ) / n
      ),
      star: Math.round(
        completedRecords.reduce(
          (s, r) => s + r.evaluation.subScores.starStructure,
          0
        ) / n
      ),
      cv: Math.round(
        completedRecords.reduce(
          (s, r) => s + r.evaluation.subScores.cvAlignment,
          0
        ) / n
      ),
      clarity: Math.round(
        completedRecords.reduce(
          (s, r) => s + r.evaluation.subScores.clarity,
          0
        ) / n
      ),
    };
  }, [completedRecords]);

  return (
    <div className="space-y-5">
      {/* Control Strip: Difficulty, Voice, Auto-Speak & Start */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              Sesli Mock Mülakat Stüdyosu
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Seçtiğiniz iş ilanı ve CV’niz üzerinden 5 soruluk canlı sesli mülakat yapın; yanıtlarınız anında puanlansın ve sesli geri bildirim alın.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Difficulty Selector */}
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-zinc-800">
              {(
                [
                  ['destekleyici', 'Destekleyici'],
                  ['normal', 'Standart'],
                  ['zorlu', 'Zorlu'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDifficulty(key)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    difficulty === key
                      ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 shadow-xs'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Active AI Interviewer Voice Profile Trigger */}
            {onOpenVoiceSettings && (
              <button
                type="button"
                onClick={onOpenVoiceSettings}
                title="AI mülakatçı ses tonu, aksan, persona ve hız ayarlarını aç"
                className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-blue-500 text-slate-800 dark:text-zinc-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>
                  {INTERVIEWER_PERSONAS.find(
                    (p) => p.id === voiceSettings.persona
                  )?.label || 'Mülakatçı'}
                </span>
                <span className="text-slate-400 dark:text-zinc-500" aria-hidden="true">
                  ·
                </span>
                <span className="text-[11px] text-slate-600 dark:text-zinc-400">
                  {INTERVIEWER_ACCENTS.find(
                    (a) => a.id === voiceSettings.accent
                  )?.shortLabel || 'TR'}
                </span>
                <span className="font-mono tabular-nums text-[11px] text-blue-700 dark:text-blue-400 font-semibold">
                  {voiceSettings.speakingRate.toFixed(2)}x
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (autoSpeak) stopAudio();
                setAutoSpeak((v) => !v);
              }}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                autoSpeak
                  ? 'border-blue-600/40 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                  : 'border-slate-200 dark:border-zinc-700 text-slate-500 dark:text-zinc-400'
              }`}
            >
              {autoSpeak ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              {autoSpeak ? 'Sesli Koç Açık' : 'Sessiz Mod'}
            </button>
          </div>
        </div>

        {/* Interactive Voice Command Bar */}
        <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 mr-1">
              Sesli Komutlar:
            </span>
            {(
              [
                ['start', '"Mülakatı başlat"'],
                ['repeat', '"Soruyu tekrarla"'],
                ['hint', '"İpucu ver"'],
                ['next', '"Sonraki soru"'],
                ['finish', '"Mülakatı bitir"'],
              ] as const
            ).map(([cmd, label]) => (
              <button
                key={cmd}
                type="button"
                disabled={
                  isStarting ||
                  isEvaluating ||
                  (cmd !== 'start' && sessionState !== 'active')
                }
                onClick={() => void executeVoiceCommand(cmd)}
                className="px-2.5 py-1 rounded-md text-[11px] font-medium border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/70 hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-300 disabled:opacity-40 text-slate-700 dark:text-zinc-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {label}
              </button>
            ))}
          </div>

          {sessionState !== 'idle' && (
            <button
              type="button"
              onClick={() => void startMockInterview()}
              disabled={isStarting}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Yeni Oturum
            </button>
          )}
        </div>

        {lastVoiceCommandBanner && (
          <div className="px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70 text-xs font-medium text-blue-800 dark:text-blue-200">
            {lastVoiceCommandBanner}
          </div>
        )}

        {errorMsg && (
          <div className="px-3 py-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 text-xs text-rose-700 dark:text-rose-300 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 min-w-0">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </span>
            <div className="flex items-center gap-2 shrink-0">
              {sessionState === 'active' &&
                typedAnswer.trim() &&
                !isEvaluating && (
                  <button
                    type="button"
                    onClick={() => void evaluateCandidateAnswer(typedAnswer)}
                    className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    Tekrar Gönder
                  </button>
                )}
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="font-semibold hover:underline cursor-pointer"
              >
                Kapat
              </button>
            </div>
          </div>
        )}
      </div>

      {/* STATE 1: IDLE / READY TO START */}
      {sessionState === 'idle' && (
        <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
            <Mic className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 max-w-xl mx-auto">
            <h4 className="text-base font-bold text-slate-900 dark:text-zinc-100">
              Sesli Mock Mülakata Hazırsınız
            </h4>
            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
              Yukarıdaki iş ilanı ve CV’niz analiz edilerek 5 soruluk canlı bir mülakat başlatılır. Soruları sesli dinleyebilir, mikrofonla yanıtlayabilir veya <strong>&ldquo;Soruyu tekrarla&rdquo;</strong>, <strong>&ldquo;İpucu ver&rdquo;</strong>, <strong>&ldquo;Sonraki soru&rdquo;</strong> gibi sesli komutlarla mülakatı yönetebilirsiniz.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => void startMockInterview()}
              disabled={isStarting || !jobPostingText.trim()}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
            >
              {isStarting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Mülakat Oturumu Hazırlanıyor...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Sesli Mock Mülakatı Başlat
                </>
              )}
            </button>

            <button
              type="button"
              onClick={isRecording ? stopAndSubmitVoice : startVoiceCapture}
              disabled={isStarting || isTranscribing}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border flex items-center gap-2 transition-colors cursor-pointer ${
                isRecording
                  ? 'bg-rose-600 border-rose-600 text-white'
                  : 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:border-blue-500'
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Komutu Gönder ({formatDurationSeconds(recordingSeconds)})
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Sesli Komutla Başlat (&ldquo;Başlat&rdquo;)
                </>
              )}
            </button>
          </div>
          {isStarting && (() => {
            const liveRole = extractStreamingJsonString(
              startStreamRaw,
              'roleTitle'
            );
            const liveGreeting = extractStreamingJsonString(
              startStreamRaw,
              'openingGreeting'
            );
            const liveQuestions = extractStreamingJsonFieldAll(
              startStreamRaw,
              'question'
            );
            return (
              <div className="mt-4 text-left max-w-2xl mx-auto p-4 rounded-xl bg-slate-50 dark:bg-zinc-950/70 border border-blue-200 dark:border-blue-900/70 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-blue-700 dark:text-blue-400 flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    {startStreamStatus || 'Voka mülakat oturumunu hazırlıyor...'}
                  </span>
                  {liveQuestions.length > 0 && (
                    <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-zinc-400">
                      {Math.min(liveQuestions.length, 5)}/5 soru
                    </span>
                  )}
                </div>
                {liveRole && (
                  <div className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                    Pozisyon: {liveRole}
                  </div>
                )}
                {liveGreeting && (
                  <p className="text-xs text-slate-600 dark:text-zinc-300 italic leading-relaxed">
                    &ldquo;{liveGreeting}&rdquo;
                    {liveQuestions.length === 0 && (
                      <span className="inline-block w-1.5 h-3.5 bg-blue-500 animate-pulse ml-1 align-middle rounded-xs" />
                    )}
                  </p>
                )}
                {liveQuestions.length > 0 && (
                  <ul className="space-y-1.5 pt-1 border-t border-slate-200/70 dark:border-zinc-800">
                    {liveQuestions.slice(0, 5).map((qText, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-800 dark:text-zinc-200 flex items-start gap-2 leading-snug"
                      >
                        <span className="font-mono font-bold text-blue-600 dark:text-blue-400 shrink-0">
                          {idx + 1}.
                        </span>
                        <span>
                          {qText}
                          {idx === liveQuestions.length - 1 && (
                            <span className="inline-block w-1.5 h-3 bg-blue-500 animate-pulse ml-1 align-middle rounded-xs" />
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* STATE 2: ACTIVE LIVE MOCK INTERVIEW */}
      {sessionState === 'active' && currentQuestion && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Question Stage & Voice Controls */}
          <div className="lg:col-span-6 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 space-y-5">
            {/* Progress Meta */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-zinc-800">
              <div className="text-xs text-slate-500 dark:text-zinc-400">
                <strong className="text-slate-900 dark:text-zinc-100 font-mono tabular-nums">
                  Soru {currentIdx + 1}/{questions.length}
                </strong>
                <span aria-hidden="true"> · </span>
                <span>{currentQuestion.category}</span>
                <span aria-hidden="true"> · </span>
                <span>{roleTitle}</span>
              </div>

              <div className="flex items-center gap-1.5">
                {isSpeaking ? (
                  <button
                    type="button"
                    onClick={stopAudio}
                    className="px-2.5 py-1 rounded-md bg-rose-600 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Square className="w-3 h-3 fill-current" />
                    Durdur
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      primeAudioElement();
                      void speakText(currentQuestion.question, 'balanced');
                    }}
                    disabled={isLoadingTts}
                    className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:border-blue-500 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    {isLoadingTts ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Volume2 className="w-3 h-3" />
                    )}
                    Soruyu Dinle
                  </button>
                )}
              </div>
            </div>

            {/* Active Question Text */}
            <div className="space-y-2.5">
              {currentIdx === 0 && openingGreeting && (
                <p className="text-xs text-slate-500 dark:text-zinc-400 italic">
                  {openingGreeting}
                </p>
              )}
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Odak: {currentQuestion.focusArea}
              </div>
              <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                {currentQuestion.question}
              </h4>
            </div>

            {/* Optional Hint Drawer */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  const next = !showHint;
                  setShowHint(next);
                  if (next && autoSpeak && currentQuestion.starHint) {
                    primeAudioElement();
                    void speakText(
                      `Stratejik ipucu: ${currentQuestion.starHint}`,
                      'soft'
                    );
                  }
                }}
                className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1.5 cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                {showHint ? 'STAR İpucunu Gizle' : 'STAR İpucu Göster ("İpucu ver")'}
              </button>

              {showHint && currentQuestion.starHint && (
                <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-slate-700 dark:text-zinc-200 leading-relaxed">
                  {currentQuestion.starHint}
                </div>
              )}
            </div>

            {/* Primary Voice Answer Recorder */}
            <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 space-y-3">
              {isRecording ? (
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-2">
                      <Mic className="w-4 h-4" />
                      Dinleniyor — Yanıtınızı veya sesli komutu söyleyin
                    </span>
                    <span className="font-mono text-xs font-bold text-rose-700 dark:text-rose-300 tabular-nums">
                      {formatDurationSeconds(recordingSeconds)}
                    </span>
                  </div>

                  {/* Real-time Audio Meter */}
                  <div className="h-2 rounded-full bg-rose-200/70 dark:bg-rose-900/60 overflow-hidden">
                    <div
                      className="h-full bg-rose-600 transition-all duration-75"
                      style={{ width: `${Math.max(8, micLevel)}%` }}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={stopAndSubmitVoice}
                      className="flex-1 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Kaydı Bitir ve Değerlendir
                    </button>
                    <button
                      type="button"
                      onClick={cancelVoiceCapture}
                      className="px-3 py-2 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <MicOff className="w-3.5 h-3.5" />
                      İptal
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startVoiceCapture}
                  disabled={isTranscribing || isEvaluating}
                  className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {isTranscribing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sesiniz yazıya dökülüyor...
                    </>
                  ) : isEvaluating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Yanıtınız analiz ediliyor...
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      Mikrofonla Yanıtla veya Sesli Komut Ver
                    </>
                  )}
                </button>
              )}

              {/* Written Answer Fallback */}
              <div className="flex items-end gap-2">
                <textarea
                  rows={2}
                  value={typedAnswer}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      if (typedAnswer.trim()) {
                        void evaluateCandidateAnswer(typedAnswer);
                      }
                    }
                  }}
                  placeholder="İsterseniz yanıtınızı buraya yazıp Enter ile de değerlendirebilirsiniz..."
                  className="flex-1 p-2.5 text-xs rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 resize-none"
                />
                <button
                  type="button"
                  disabled={!typedAnswer.trim() || isEvaluating || isTranscribing}
                  onClick={() => void evaluateCandidateAnswer(typedAnswer)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-900 dark:bg-zinc-700 hover:bg-blue-600 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Gönder
                </button>
              </div>
            </div>

            {/* Question Navigation Footer */}
            <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={finishInterviewNow}
                className="text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Mülakatı Bitir &amp; Raporu Gör
              </button>

              <button
                type="button"
                onClick={goToNextQuestion}
                className="px-3.5 py-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-blue-600 hover:text-white text-slate-800 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {currentIdx + 1 < questions.length
                  ? 'Sonraki Soruya Geç'
                  : 'Sonuç Raporunu Gör'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* RIGHT: Instant AI Evaluation & Feedback Panel */}
          <div className="lg:col-span-6 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-zinc-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                Anında AI Değerlendirme &amp; Geri Bildirim
              </h4>
              {currentRecord && (
                <button
                  type="button"
                  onClick={() => {
                    primeAudioElement();
                    void speakText(
                      `Puanınız ${currentRecord.evaluation.overallScore}. ${currentRecord.evaluation.instantSpokenFeedback}`,
                      currentRecord.evaluation.overallScore >= 75
                        ? 'energetic'
                        : 'balanced'
                    );
                  }}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Geri Bildirimi Dinle
                </button>
              )}
            </div>

            {isEvaluating ? (() => {
              const liveScore = extractStreamingJsonNumber(
                evalStreamRaw,
                'overallScore'
              );
              const liveVerdict = extractStreamingJsonString(
                evalStreamRaw,
                'verdictLabel'
              );
              const liveFeedback = extractStreamingJsonString(
                evalStreamRaw,
                'instantSpokenFeedback'
              );
              const liveSample = extractStreamingJsonString(
                evalStreamRaw,
                'improvedSampleAnswer'
              );
              return (
                <div className="space-y-3.5 py-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-blue-700 dark:text-blue-400 font-semibold">
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      {evalStreamStatus || 'Voka yanıtınızı canlı değerlendiriyor...'}
                    </span>
                    {liveScore !== null && (
                      <span className="font-mono tabular-nums text-sm font-extrabold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800">
                        {liveScore}/100
                      </span>
                    )}
                  </div>

                  {(liveVerdict || liveFeedback) ? (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950/70 border border-blue-200/80 dark:border-blue-900/60 space-y-1.5">
                      {liveVerdict && (
                        <div className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                          {liveVerdict}
                        </div>
                      )}
                      {liveFeedback && (
                        <p className="text-xs text-slate-700 dark:text-zinc-200 leading-relaxed">
                          {liveFeedback}
                          {!liveSample && (
                            <span className="inline-block w-1.5 h-3.5 bg-blue-500 animate-pulse ml-1 align-middle rounded-xs" />
                          )}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="py-6 text-center text-xs text-slate-500 dark:text-zinc-400">
                      Yanıtınız seçilen iş ilanı ve CV’nizle karşılaştırılıyor, ilk yorumlar birkaç saniye içinde akmaya başlayacak...
                    </div>
                  )}

                  {liveSample && (
                    <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 space-y-1">
                      <div className="text-[11px] font-bold text-blue-800 dark:text-blue-300">
                        CV’nize Özel Daha Güçlü Örnek Yanıt
                      </div>
                      <p className="text-xs text-slate-800 dark:text-zinc-200 leading-relaxed italic">
                        &ldquo;{liveSample}
                        <span className="inline-block w-1.5 h-3.5 bg-blue-500 animate-pulse ml-1 align-middle rounded-xs" />
                        &rdquo;
                      </p>
                    </div>
                  )}
                </div>
              );
            })() : !currentRecord ? (
              <div className="py-12 text-center space-y-2 text-xs text-slate-500 dark:text-zinc-400">
                <p className="font-semibold text-slate-700 dark:text-zinc-200">
                  Yanıtınız bekleniyor
                </p>
                <p className="max-w-sm mx-auto leading-relaxed">
                  Mikrofon butonuna basıp cevabınızı verdiğinizde yapay zeka 4 boyutta puanlama, güçlü yönler, geliştirme önerileri ve CV’nize özel örnek yanıtı anında burada gösterir ve sesli okur.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Candidate Transcript */}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-950/70 border border-slate-200/80 dark:border-zinc-800 text-xs text-slate-700 dark:text-zinc-300">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 mb-1">
                    Verdiğiniz Yanıt:
                  </div>
                  <p className="leading-relaxed">&ldquo;{currentRecord.answer}&rdquo;</p>
                </div>

                {/* Overall Score & 4-Dimension Subscores */}
                <div className="grid grid-cols-5 border border-slate-200 dark:border-zinc-800 rounded-xl divide-x divide-slate-200 dark:divide-zinc-800 text-center">
                  <div className="p-2.5 col-span-1 bg-slate-50 dark:bg-zinc-950/60">
                    <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                      Genel
                    </div>
                    <div
                      className={`text-lg font-extrabold font-mono tabular-nums ${
                        currentRecord.evaluation.overallScore >= 75
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : currentRecord.evaluation.overallScore >= 55
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {currentRecord.evaluation.overallScore}
                    </div>
                  </div>
                  {(
                    [
                      ['İlan Uyumu', currentRecord.evaluation.subScores.relevance],
                      ['STAR', currentRecord.evaluation.subScores.starStructure],
                      ['CV Uyumu', currentRecord.evaluation.subScores.cvAlignment],
                      ['Akıcılık', currentRecord.evaluation.subScores.clarity],
                    ] as const
                  ).map(([lbl, val]) => (
                    <div key={lbl} className="p-2.5">
                      <div className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                        {lbl}
                      </div>
                      <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-zinc-100 mt-0.5">
                        {val}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Spoken Coach Verdict */}
                <div className="space-y-1">
                  <div className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                    {currentRecord.evaluation.verdictLabel}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
                    {currentRecord.evaluation.instantSpokenFeedback}
                  </p>
                </div>

                {/* Strengths & Improvements */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-zinc-800 space-y-1.5">
                    <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                      Güçlü Yönler
                    </div>
                    <ul className="space-y-1.5">
                      {currentRecord.evaluation.strengths.map((s, idx) => (
                        <li
                          key={idx}
                          className="text-[11px] text-slate-700 dark:text-zinc-300 flex items-start gap-1.5 leading-snug"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-zinc-800 space-y-1.5">
                    <div className="text-[11px] font-bold text-amber-700 dark:text-amber-400">
                      Geliştirme Noktaları
                    </div>
                    <ul className="space-y-1.5">
                      {currentRecord.evaluation.improvements.map((imp, idx) => (
                        <li
                          key={idx}
                          className="text-[11px] text-slate-700 dark:text-zinc-300 flex items-start gap-1.5 leading-snug"
                        >
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                          <span>{imp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Improved Model Answer */}
                {currentRecord.evaluation.improvedSampleAnswer && (
                  <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 space-y-1">
                    <div className="text-[11px] font-bold text-blue-800 dark:text-blue-300">
                      CV’nize Özel Daha Güçlü Örnek Yanıt
                    </div>
                    <p className="text-xs text-slate-800 dark:text-zinc-200 leading-relaxed italic">
                      &ldquo;{currentRecord.evaluation.improvedSampleAnswer}&rdquo;
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STATE 3: COMPLETED SESSION SUMMARY SCORECARD */}
      {sessionState === 'completed' && (
        <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">
                  Mock Mülakat Sonuç Raporu · {roleTitle}
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                  {completedRecords.length} / {questions.length} Soru Değerlendirildi
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {completedRecords.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    primeAudioElement();
                    void speakText(
                      `Mock mülakatınız tamamlandı. ${completedRecords.length} soruda ortalama puanınız yüz üzerinden ${finalSummary.avg}. İlan uyumunuz ${finalSummary.relevance}, STAR yapınız ${finalSummary.star}, CV tutarlılığınız ${finalSummary.cv} puan. Harika bir pratikti.`,
                      finalSummary.avg >= 75 ? 'energetic' : 'balanced'
                    );
                  }}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:border-blue-500 flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Raporu Dinle
                </button>
              )}
              <button
                type="button"
                onClick={() => void startMockInterview()}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Yeni Mock Mülakat
              </button>
            </div>
          </div>

          {completedRecords.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-5 border border-slate-200 dark:border-zinc-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-zinc-800 text-center">
                <div className="p-3.5">
                  <div className="text-xs text-slate-500 dark:text-zinc-400">
                    Ortalama Skor
                  </div>
                  <div className="text-2xl font-extrabold font-mono tabular-nums text-blue-600 dark:text-blue-400 mt-0.5">
                    {finalSummary.avg}/100
                  </div>
                </div>
                {(
                  [
                    ['İlan Uyumu', finalSummary.relevance],
                    ['STAR Yapısı', finalSummary.star],
                    ['CV Tutarlılığı', finalSummary.cv],
                    ['Akıcılık', finalSummary.clarity],
                  ] as const
                ).map(([label, score]) => (
                  <div key={label} className="p-3.5">
                    <div className="text-xs text-slate-500 dark:text-zinc-400">
                      {label}
                    </div>
                    <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-zinc-100 mt-0.5">
                      {score}
                    </div>
                  </div>
                ))}
              </div>

              <div className="divide-y divide-slate-100 dark:divide-zinc-800 border border-slate-200 dark:border-zinc-800 rounded-xl">
                {completedRecords.map((rec) => (
                  <div key={rec.question.id} className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                        Soru {rec.question.id}: {rec.question.question}
                      </span>
                      <span className="text-xs font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400 shrink-0">
                        {rec.evaluation.overallScore}/100
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                      {rec.evaluation.instantSpokenFeedback}
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-500 dark:text-zinc-400 text-center py-6">
              Henüz değerlendirilmiş bir yanıt yok. Yeni bir oturum başlatıp soruları sesli yanıtlayabilirsiniz.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
