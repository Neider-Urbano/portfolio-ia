"use client";

import { useEffect, useRef, useState } from "react";
import type { Conversation } from "./useChat";

interface ConversationMenuProps {
  conversations: Conversation[];
  activeId: string;
  disabled?: boolean;
  onNew: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

function relativeTime(ts: number) {
  const diff = Date.now() - ts;
  const min = Math.round(diff / 60_000);
  if (min < 1) return "ahora";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "ayer" : `hace ${d} días`;
}

/** Historial de conversaciones del chat: nueva, abrir una anterior o borrarla. */
export function ConversationMenu({ conversations, activeId, disabled, onNew, onSelect, onDelete }: ConversationMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="conv-menu" ref={rootRef}>
      <button type="button" className="chat-reset" onClick={onNew} disabled={disabled} title="Empezar una conversación nueva">
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M12 5v14M5 12h14" />
        </svg>
        <span className="conv-menu-label">Nueva</span>
      </button>
      {conversations.length > 0 && (
        <button
          type="button"
          className="chat-reset"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="true"
          disabled={disabled}
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M12 7v5l3 2M3.5 12a8.5 8.5 0 1 0 2.5-6M3 4v4h4" />
          </svg>
          <span className="conv-menu-label">Historial</span>
          <span className="conv-menu-count">{conversations.length}</span>
        </button>
      )}
      {open && (
        <div className="conv-menu-panel" role="menu" aria-label="Conversaciones anteriores">
          <p className="conv-menu-title">Tus conversaciones</p>
          <ul>
            {conversations.map((c) => (
              <li key={c.id} className={c.id === activeId ? "is-active" : ""}>
                <button
                  type="button"
                  role="menuitem"
                  className="conv-menu-item"
                  onClick={() => {
                    onSelect(c.id);
                    setOpen(false);
                  }}
                >
                  <span>{c.title}</span>
                  <small>
                    {relativeTime(c.updatedAt)} · {c.messages.length} mensajes
                  </small>
                </button>
                <button
                  type="button"
                  className="conv-menu-delete"
                  onClick={() => onDelete(c.id)}
                  aria-label={`Borrar conversación: ${c.title}`}
                  title="Borrar"
                >
                  <svg viewBox="0 0 24 24" aria-hidden>
                    <path d="M5 7h14M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
