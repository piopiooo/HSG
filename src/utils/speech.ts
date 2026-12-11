import { ROOT_PHONETICS, type PhoneticInfo } from "../data/phonetics";

export type AccentCode = "en-US" | "en-GB";

const ACCENT_KEY = "hsg_accent";
const IPA_CACHE_KEY = "hsg_ipa_cache_v1";

let memoryCache: Record<string, PhoneticInfo | null> | null = null;
const inflightRequests = new Map<string, Promise<PhoneticInfo | null>>();
let activeAudioEl: HTMLAudioElement | null = null;
let activeDoneCb: (() => void) | null = null;
let activeTimer: ReturnType<typeof setTimeout> | null = null;

function clearActiveTimer(): void {
  if (activeTimer !== null) {
    clearTimeout(activeTimer);
    activeTimer = null;
  }
}

function finishActivePlayback(): void {
  clearActiveTimer();
  activeAudioEl = null;
  const cb = activeDoneCb;
  activeDoneCb = null;
  cb?.();
}

export function getSavedAccent(): AccentCode {
  try {
    const val = localStorage.getItem(ACCENT_KEY);
    if (val === "en-GB" || val === "en-US") return val;
  } catch {
    // ignore
  }
  return "en-US";
}

export function saveAccent(accent: AccentCode): void {
  try {
    localStorage.setItem(ACCENT_KEY, accent);
  } catch {
    // ignore
  }
}

function loadDiskCache(): Record<string, PhoneticInfo | null> {
  if (memoryCache) return memoryCache;
  try {
    const raw = localStorage.getItem(IPA_CACHE_KEY);
    memoryCache = raw ? JSON.parse(raw) : {};
  } catch {
    memoryCache = {};
  }
  return memoryCache!;
}

function saveToDiskCache(key: string, info: PhoneticInfo | null): void {
  const cache = loadDiskCache();
  cache[key] = info;
  const keys = Object.keys(cache);
  if (keys.length > 800) {
    // Keep cache compact
    for (let i = 0; i < 150; i += 1) {
      delete cache[keys[i]];
    }
  }
  try {
    localStorage.setItem(IPA_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore storage quota
  }
}

function normalizeWordLookup(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .replace(/\[[^\]]*\]/g, "")
    .replace(/[^a-z'-]/g, "");
}

export function getCachedPhonetic(rawWord: string): PhoneticInfo | null | undefined {
  const word = normalizeWordLookup(rawWord);
  if (!word) return null;
  if (ROOT_PHONETICS[word]) return ROOT_PHONETICS[word];
  const cache = loadDiskCache();
  if (word in cache) return cache[word];
  return undefined;
}

export async function fetchWordPhonetic(rawWord: string): Promise<PhoneticInfo | null> {
  const word = normalizeWordLookup(rawWord);
  if (!word || word.includes(" ")) return null;

  const cached = getCachedPhonetic(word);
  if (cached !== undefined) return cached;

  const existingPromise = inflightRequests.get(word);
  if (existingPromise) return existingPromise;

  const promise = (async () => {
    try {
      const res = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`
      );
      if (!res.ok) {
        if (res.status === 404) {
          saveToDiskCache(word, null);
        }
        return null;
      }
      const data = await res.json();
      const entry = Array.isArray(data) ? data[0] : null;
      if (!entry) {
        saveToDiskCache(word, null);
        return null;
      }
      const phonetics: Array<{ text?: string; audio?: string }> = Array.isArray(
        entry.phonetics
      )
        ? entry.phonetics
        : [];
      const ipa =
        entry.phonetic || phonetics.find((p) => Boolean(p.text))?.text || "";
      const us = phonetics.find((p) => p.audio && p.audio.includes("-us"))?.audio || "";
      const uk = phonetics.find((p) => p.audio && p.audio.includes("-uk"))?.audio || "";
      const au =
        us || uk ? "" : phonetics.find((p) => Boolean(p.audio))?.audio || "";

      const info: PhoneticInfo | null =
        ipa || us || uk || au
          ? {
              ...(ipa ? { ipa } : {}),
              ...(us ? { us } : {}),
              ...(uk ? { uk } : {}),
              ...(au ? { au } : {}),
            }
          : null;
      saveToDiskCache(word, info);
      return info;
    } catch {
      return null;
    } finally {
      inflightRequests.delete(word);
    }
  })();

  inflightRequests.set(word, promise);
  return promise;
}

export function stopSpeaking(): void {
  if (activeAudioEl) {
    try {
      activeAudioEl.onended = null;
      activeAudioEl.onerror = null;
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  finishActivePlayback();
}

function speakWithSynthesis(
  text: string,
  accent: AccentCode,
  onDone?: () => void
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    finishActivePlayback();
    return;
  }
  activeDoneCb = onDone ?? activeDoneCb;
  clearActiveTimer();
  const fallbackMs = Math.min(6500, Math.max(1100, text.length * 85));
  activeTimer = setTimeout(() => {
    finishActivePlayback();
  }, fallbackMs);

  try {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = accent;
    utter.rate = text.includes(" ") ? 0.94 : 0.88;
    const voices = window.speechSynthesis.getVoices();
    const match =
      voices.find((v) => v.lang === accent) ||
      voices.find((v) => v.lang.startsWith(accent.slice(0, 2))) ||
      voices.find((v) => v.lang.startsWith("en"));
    if (match) utter.voice = match;
    utter.onend = () => finishActivePlayback();
    utter.onerror = () => finishActivePlayback();
    window.speechSynthesis.speak(utter);
  } catch {
    finishActivePlayback();
  }
}

export async function speakEnglish(
  text: string,
  accent: AccentCode = "en-US",
  callbacks?: { onStart?: () => void; onEnd?: () => void }
): Promise<void> {
  const clean = text.trim();
  if (!clean) {
    callbacks?.onEnd?.();
    return;
  }

  stopSpeaking();
  activeDoneCb = callbacks?.onEnd ?? null;
  callbacks?.onStart?.();

  const isSingleWord = /^[a-zA-Z'-]+$/.test(clean);
  if (isSingleWord) {
    let info = getCachedPhonetic(clean);
    if (info === undefined) {
      info = await fetchWordPhonetic(clean);
    }
    const audioUrl =
      accent === "en-GB"
        ? info?.uk || info?.au || info?.us
        : info?.us || info?.au || info?.uk;

    if (audioUrl) {
      try {
        const audio = new Audio(audioUrl);
        activeAudioEl = audio;
        clearActiveTimer();
        activeTimer = setTimeout(() => {
          if (activeAudioEl === audio) {
            finishActivePlayback();
          }
        }, 8000);
        audio.onended = () => {
          if (activeAudioEl === audio) finishActivePlayback();
        };
        audio.onerror = () => {
          if (activeAudioEl === audio) {
            activeAudioEl = null;
            speakWithSynthesis(clean, accent, callbacks?.onEnd);
          }
        };
        await audio.play();
        return;
      } catch {
        activeAudioEl = null;
      }
    }
  }

  speakWithSynthesis(clean, accent, callbacks?.onEnd);
}
