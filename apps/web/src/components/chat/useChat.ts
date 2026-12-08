"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatChannel } from "@portafolio/models";
import { getSessionId } from "@/lib/session";
import { resolveCommand, helpText } from "@/lib/chat-commands";

export interface ChatImage {
  url: string;
  caption?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  images?: ChatImage[];
  // true mientras el mensaje se está construyendo con deltas en streaming —
  // el `final` lo reemplaza por la versión completa (y un `delta_reset` lo
  // descarta si el backend cambió de proveedor a mitad de la respuesta).
  pending?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
}

interface StoredChats {
  activeId: string;
  items: Conversation[];
}

const MAX_CONVERSATIONS = 20;
const MAX_MESSAGES = 40;

/**
 * Extrae imágenes mostrables de un resultado de tool crudo. Cubre las dos
 * formas que hoy pueden traer imágenes: get_gallery ({ items: [...] }) y
 * get_projects en modo detalle ({ project: { images: [...] } }).
 * Deliberadamente no intenta cubrir cualquier forma futura de tool — solo
 * las que hoy pueden traer fotos reales.
 */
function extractImages(tool: string, data: unknown): ChatImage[] {
  if (!data || typeof data !== "object") return [];
  const record = data as Record<string, unknown>;

  if (tool === "get_gallery" && Array.isArray(record.items)) {
    return record.items
      .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
      .map((item) => ({
        url: String(item.imageUrl ?? ""),
        caption: (item.title as string) ?? (item.caption as string) ?? undefined,
      }))
      .filter((img) => img.url);
  }

  if (tool === "get_projects" && record.project && typeof record.project === "object") {
    const project = record.project as Record<string, unknown>;
    if (Array.isArray(project.images)) {
      return project.images
        .filter((url): url is string => typeof url === "string" && url.length > 0)
        .map((url) => ({ url, caption: project.title as string | undefined }));
    }
  }

  return [];
}

export function useChat(channel: ChatChannel = "public") {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const restoredRef = useRef(false);
  const activeIdRef = useRef("");
  const [activeId, setActiveIdState] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const storageKey = `portafolio_chats_${channel}`;

  const setActiveId = (id: string) => {
    activeIdRef.current = id;
    setActiveIdState(id);
  };

  // Restaura el historial de conversaciones (localStorage) y abre la última activa.
  useEffect(() => {
    let items: Conversation[] = [];
    let savedActive = "";
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const data = JSON.parse(raw) as StoredChats;
        items = Array.isArray(data.items) ? data.items : [];
        savedActive = data.activeId ?? "";
      }
    } catch {
      // JSON corrupto o storage bloqueado: se arranca vacío.
    }
    const active = items.find((c) => c.id === savedActive);
    setConversations(items);
    setActiveId(active ? active.id : crypto.randomUUID());
    if (active) setMessages(active.messages);
    restoredRef.current = true;
  }, [storageKey]);

  // Cada cambio de la conversación activa (ya terminado el streaming) se
  // guarda en el historial; las conversaciones vacías no se listan.
  useEffect(() => {
    if (!restoredRef.current || isLoading || messages.length === 0) return;
    const id = activeIdRef.current;
    const firstQuestion = messages.find((m) => m.role === "user")?.content ?? "Conversación";
    setConversations((prev) => {
      const existing = prev.find((c) => c.id === id);
      const entry: Conversation = {
        id,
        title: existing?.title ?? firstQuestion.slice(0, 60),
        updatedAt: Date.now(),
        messages: messages.filter((m) => !m.pending).slice(-MAX_MESSAGES),
      };
      return [entry, ...prev.filter((c) => c.id !== id)].slice(0, MAX_CONVERSATIONS);
    });
  }, [messages, isLoading]);

  useEffect(() => {
    if (!restoredRef.current || !activeId) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ activeId, items: conversations } satisfies StoredChats));
    } catch {
      // cuota llena / modo privado: el historial sigue en memoria.
    }
  }, [conversations, activeId, storageKey]);

  /** Abre una conversación vacía; la anterior queda en el historial. */
  const newConversation = useCallback(() => {
    if (isLoading) return;
    setActiveId(crypto.randomUUID());
    setMessages([]);
  }, [isLoading]);

  const selectConversation = useCallback(
    (id: string) => {
      if (isLoading) return;
      const conv = conversations.find((c) => c.id === id);
      if (!conv) return;
      setActiveId(conv.id);
      setMessages(conv.messages);
    },
    [conversations, isLoading]
  );

  const deleteConversation = useCallback(
    (id: string) => {
      if (isLoading) return;
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (id === activeIdRef.current) {
        setActiveId(crypto.randomUUID());
        setMessages([]);
      }
    },
    [isLoading]
  );

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      // Comandos "/": /help se resuelve localmente, el resto se traduce a
      // una pregunta natural y sigue el flujo normal de LLM + tools MCP.
      if (trimmed.startsWith("/")) {
        const command = resolveCommand(trimmed);
        if (!command) {
          setMessages((prev) => [
            ...prev,
            { role: "user", content: trimmed },
            { role: "assistant", content: `Comando no reconocido. ${helpText()}` },
          ]);
          return;
        }
        if (command.name === "/help") {
          setMessages((prev) => [
            ...prev,
            { role: "user", content: trimmed },
            { role: "assistant", content: helpText() },
          ]);
          return;
        }
        text = command.prompt;
      }

      // Cada conversación tiene su propia sesión en el servidor (su propio
      // contexto); el prefijo del visitante mantiene la correlación con analíticas.
      if (!activeIdRef.current) setActiveId(crypto.randomUUID());
      const sessionId = `${getSessionId()}:${activeIdRef.current}`;

      // No se manda `history`: el servidor reconstruye el historial desde
      // ChatLog (sessionId + channel). Mandarlo desde acá sería confiar en el
      // cliente — cualquier visitante podría fabricar turnos de asistente.
      setMessages((prev) => [...prev, { role: "user", content: text }]);
      setIsLoading(true);
      setStatus("Pensando...");

      const pendingImages: ChatImage[] = [];

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, message: text, channel }),
        });

        if (!res.ok) {
          // 403 (canal privado sin sesión), 429 (rate limit), etc.: en el SSE
          // nunca llega un error como tal, así que se muestra acá. Antes estas
          // respuestas se tragaban en silencio y el chat quedaba mudo.
          let message = "Ocurrió un error, intenta de nuevo.";
          try {
            const data = (await res.json()) as { error?: string };
            if (data?.error) message = data.error;
          } catch {
            // cuerpo no JSON (p. ej. página de error): dejamos el genérico
          }
          setMessages((prev) => [...prev, { role: "assistant", content: message }]);
          return;
        }

        if (!res.body) throw new Error("Sin respuesta del servidor");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const chunks = buffer.split("\n\n");
          buffer = chunks.pop() ?? "";

          for (const chunk of chunks) {
            const line = chunk.replace(/^data:\s*/, "");
            if (!line) continue;
            const event = JSON.parse(line);

            if (event.type === "status") {
              setStatus(event.message);
            } else if (event.type === "delta") {
              // Texto en streaming: el primer delta abre un mensaje pendiente
              // y los siguientes se van concatenando; el `final` lo cierra con
              // el texto completo. Pintar token a token en vez de esperar el
              // muro de texto es toda la gracia de este modo.
              setMessages((prev) => {
                const last = prev[prev.length - 1];
                if (last?.role === "assistant" && last.pending) {
                  return prev.map((m, i) =>
                    i === prev.length - 1 ? { ...m, content: m.content + event.text } : m
                  );
                }
                return [...prev, { role: "assistant", content: event.text, pending: true }];
              });
              setStatus(null);
            } else if (event.type === "delta_reset") {
              // El backend falló con un proveedor y reintentó con otro: lo
              // parcial emitido no corresponde al texto definitivo.
              setMessages((prev) =>
                prev.filter((m, i) => !(i === prev.length - 1 && m.role === "assistant" && m.pending))
              );
            } else if (event.type === "tool_result") {
              // dedup por url: si el backend cambió de Gemini a Groq a mitad
              // de turno, la misma tool puede haberse ejecutado dos veces.
              const seen = new Set(pendingImages.map((img) => img.url));
              for (const img of extractImages(event.tool, event.data)) {
                if (!seen.has(img.url)) {
                  pendingImages.push(img);
                  seen.add(img.url);
                }
              }
            } else if (event.type === "final") {
              // Cierra el mensaje pendiente del streaming con la versión
              // completa (y agrega las imágenes de las tools usadas).
              setMessages((prev) => {
                const base =
                  prev.length > 0 && prev[prev.length - 1].pending ? prev.slice(0, -1) : prev;
                return [
                  ...base,
                  { role: "assistant" as const, content: event.text, images: pendingImages.slice(0, 8) },
                ];
              });
              setStatus(null);
            } else if (event.type === "error") {
              // Muestra el motivo real (rate limit, proveedores caídos, etc.)
              // en vez de un genérico que no dice nada al usuario.
              setMessages((prev) => {
                const base =
                  prev.length > 0 && prev[prev.length - 1].pending ? prev.slice(0, -1) : prev;
                return [
                  ...base,
                  {
                    role: "assistant" as const,
                    content: event.message || "Ocurrió un error, intenta de nuevo.",
                  },
                ];
              });
              setStatus(null);
            }
          }
        }
      } finally {
        setIsLoading(false);
        setStatus(null);
      }
    },
    [messages, isLoading, channel]
  );

  return {
    messages,
    status,
    isLoading,
    sendMessage,
    conversations,
    activeId,
    newConversation,
    selectConversation,
    deleteConversation,
  };
}
