"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Lee en voz alta el nombre, titular y bio del perfil usando la Web Speech
 * API nativa del navegador (sin dependencias). Se oculta si el navegador no
 * soporta síntesis de voz (p. ej. Firefox en algunas plataformas).
 */
export function SpeakIntro({
  name,
  headline,
  bio,
}: {
  name?: string;
  headline?: string;
  bio?: string;
}) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    };
  }, []);

  const handleToggle = useCallback(() => {
    if (!supported) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const text = [name, headline, bio].filter(Boolean).join(". ");
    if (!text) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-ES";
    utterance.rate = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }, [speaking, supported, name, headline, bio]);

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={speaking}
      className={`nx-btn nx-btn-icon ${speaking ? "is-speaking" : ""}`}
      aria-label={speaking ? "Detener presentación en audio" : "Escuchar presentación en audio"}
      title={speaking ? "Detener audio" : "Escuchar presentación"}
    >
      <svg viewBox="0 0 24 24" aria-hidden>
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" />
        {speaking ? <path d="M16 9l5 6M21 9l-5 6" /> : <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" />}
      </svg>
    </button>
  );
}
