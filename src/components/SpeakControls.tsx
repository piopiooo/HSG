import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import type { PhoneticInfo } from "../data/phonetics";
import {
  fetchWordPhonetic,
  getCachedPhonetic,
  speakEnglish,
  type AccentCode,
} from "../utils/speech";

interface SpeakButtonProps {
  text: string;
  accent: AccentCode;
  label?: string;
  compact?: boolean;
  className?: string;
  pulse?: boolean;
  onListenStart?: () => void;
  onListenEnd?: () => void;
}

export function SpeakButton({
  text,
  accent,
  label,
  compact = false,
  className = "",
  pulse = false,
  onListenStart,
  onListenEnd,
}: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  const handlePlay = () => {
    void speakEnglish(text, accent, {
      onStart: () => {
        setSpeaking(true);
        onListenStart?.();
      },
      onEnd: () => {
        setSpeaking(false);
        onListenEnd?.();
      },
    });
  };

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        handlePlay();
      }}
      aria-label={`Nghe phát âm: ${text}`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border transition-colors shrink-0 ${
        compact ? "min-h-[38px] min-w-[38px] px-2.5" : "min-h-[44px] px-3"
      } ${
        speaking
          ? "bg-emerald-600 border-emerald-600 text-white"
          : pulse
          ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 ring-2 ring-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60"
          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
      } ${className}`}
    >
      <Volume2 className="w-4 h-4 shrink-0" />
      {label && <span className="text-xs font-semibold">{label}</span>}
    </button>
  );
}

interface WordPhoneticInlineProps {
  word: string;
  accent: AccentCode;
  showButton?: boolean;
  buttonLabel?: string;
  pulseButton?: boolean;
  onListenStart?: () => void;
  onListenEnd?: () => void;
}

export function WordPhoneticInline({
  word,
  accent,
  showButton = true,
  buttonLabel = "Nghe",
  pulseButton = false,
  onListenStart,
  onListenEnd,
}: WordPhoneticInlineProps) {
  const [info, setInfo] = useState<PhoneticInfo | null>(() => {
    const cached = getCachedPhonetic(word);
    return cached ?? null;
  });

  useEffect(() => {
    let cancelled = false;
    const cached = getCachedPhonetic(word);
    if (cached !== undefined) {
      setInfo(cached);
      return;
    }
    setInfo(null);
    void fetchWordPhonetic(word).then((fetched) => {
      if (!cancelled) setInfo(fetched);
    });
    return () => {
      cancelled = true;
    };
  }, [word]);

  return (
    <span className="inline-flex items-center gap-2 flex-wrap">
      {info?.ipa && (
        <span className="font-mono text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 font-medium">
          {info.ipa}
        </span>
      )}
      {showButton && (
        <SpeakButton
          text={word}
          accent={accent}
          compact
          label={buttonLabel}
          pulse={pulseButton}
          onListenStart={onListenStart}
          onListenEnd={onListenEnd}
        />
      )}
    </span>
  );
}
