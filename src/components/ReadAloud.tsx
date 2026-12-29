"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Language } from "@/lib/i18n";
import { Icon } from "./Icon";
import { LIVE_EXTRAS_TEXT } from "@/lib/test-papers-text";

const SPEECH_LANG: Record<Language, string> = {
  en: "en-IN",
  hi: "hi-IN",
  te: "te-IN",
};

const emptySubscribe = () => () => {};
const hasSpeech = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

/** Reads the verdict aloud using the phone/browser's own on-device speech engine. Zero network calls. */
export function ReadAloud({ language, spokenText }: { language: Language; spokenText: string }) {
  const supported = useSyncExternalStore(emptySubscribe, hasSpeech, () => false);
  const [speaking, setSpeaking] = useState(false);
  const extras = LIVE_EXTRAS_TEXT[language];

  useEffect(() => {
    return () => {
      if (hasSpeech()) window.speechSynthesis.cancel();
    };
  }, [language, spokenText]);

  if (!supported) return null;

  function toggle() {
    if (!hasSpeech()) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = SPEECH_LANG[language];
    utterance.rate = 0.96;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <button
      type="button"
      className="small read-aloud"
      aria-pressed={speaking}
      onClick={toggle}
    >
      <Icon name="speaker" />
      {speaking ? extras.stopReading : extras.readAloud}
    </button>
  );
}
