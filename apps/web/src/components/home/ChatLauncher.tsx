"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Orb } from "@/components/voice/Orb";

const STORAGE_KEY = "welcomed";
const SUGGESTIONS = ["¿Qué experiencia tiene?", "¿Con qué tecnologías trabaja?"];

/**
 * Acceso al chat siempre visible (esquina inferior derecha). En la primera
 * visita, el asistente saluda con una burbuja sobre el botón — no es modal:
 * no bloquea la página y se descarta para siempre en ese navegador.
 */
export function ChatLauncher({ firstName }: { firstName?: string }) {
  const [greeting, setGreeting] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Arriba ya están el header y el hero con el acceso al chat: el botón
  // flotante solo aparece al bajar, para no repetir el mismo llamado 3 veces.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY)) return;
    } catch {
      return;
    }
    const id = setTimeout(() => setGreeting(true), 1400);
    return () => clearTimeout(id);
  }, []);

  const dismiss = () => {
    setGreeting(false);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // modo privado: igual se cierra.
    }
  };

  useEffect(() => {
    if (!greeting) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dismiss();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [greeting]);

  return (
    <div className="chat-launcher">
      {greeting && (
        <aside className="ai-greeting-bubble" aria-label="Saludo del asistente">
          <button type="button" className="ai-greeting-close" onClick={dismiss} aria-label="Cerrar saludo">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <p className="ai-greeting-title">
            Hola, soy Neidev, la IA de {firstName ?? "este portafolio"}.
          </p>
          <p className="ai-greeting-copy">
            Respondo con datos reales sobre su experiencia, proyectos y stack. Prueba con:
          </p>
          <div className="ai-greeting-chips">
            {SUGGESTIONS.map((q) => (
              <Link key={q} href={`/chat?q=${encodeURIComponent(q)}`} onClick={dismiss}>
                {q}
              </Link>
            ))}
          </div>
        </aside>
      )}
      {(scrolled || greeting) && (
      <Link href="/chat" onClick={dismiss} className="chat-launcher-button" aria-label="Pregúntale a Neidev">
        <Orb size={38} />
        <span className="chat-launcher-label">Pregúntale a Neidev</span>
      </Link>
      )}
    </div>
  );
}
