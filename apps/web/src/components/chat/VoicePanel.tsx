"use client";

import { useEffect, useState } from "react";

const BARS = 32;
// Perfil fijo por barra: la onda se ve orgánica aunque el hook solo mida 5 bandas.
const SHAPE = Array.from({ length: BARS }, (_, i) => {
  const center = 1 - Math.abs(i - (BARS - 1) / 2) / (BARS / 2);
  return 0.35 + 0.65 * center * (0.6 + 0.4 * Math.sin(i * 1.9) ** 2);
});

interface VoicePanelProps {
  recording: boolean;
  starting: boolean;
  transcribing: boolean;
  levels: number[];
  maxSeconds?: number;
}

/**
 * Ocupa el lugar del textarea mientras hay voz en curso: un solo indicador
 * (onda + tiempo o "Transcribiendo…"), nunca texto duplicado en placeholder.
 */
export function VoicePanel({ recording, starting, transcribing, levels, maxSeconds = 20 }: VoicePanelProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!recording) return setElapsed(0);
    const startedAt = Date.now();
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 250);
    return () => clearInterval(id);
  }, [recording]);

  if (!recording && !starting && !transcribing) return null;

  const state = recording ? "recording" : transcribing ? "transcribing" : "starting";
  const fmt = (s: number) => `0:${String(Math.min(s, 59)).padStart(2, "0")}`;

  return (
    <div className="voice-panel" data-state={state} role="status" aria-live="polite">
      <span className="voice-panel-wave" aria-hidden>
        {SHAPE.map((shape, i) => {
          const level = levels[Math.floor((i / BARS) * levels.length)] ?? 0;
          const h = recording ? Math.max(0.12, Math.min(1, level * 1.6) * shape) : 0.12 + 0.25 * shape;
          return <i key={i} style={{ transform: `scaleY(${h})`, animationDelay: `${i * 40}ms` }} />;
        })}
      </span>
      <span className="voice-panel-label">
        {recording ? (
          <>
            <span className="voice-panel-time">{fmt(elapsed)}</span>
            <span className="voice-panel-max"> / {fmt(maxSeconds)}</span>
          </>
        ) : transcribing ? (
          "Transcribiendo…"
        ) : (
          "Activando micrófono…"
        )}
      </span>
      {recording && <span className="voice-panel-hint">Toca detener para pasarlo a texto</span>}
    </div>
  );
}
