"use client";

import { useChat } from "./useChat";
import { Markdown } from "./Markdown";
import { Orb } from "@/components/voice/Orb";
import { IconMic, IconStop } from "@/components/voice/icons";
import { useVoiceRecorder } from "./useVoiceRecorder";
import { VoicePanel } from "./VoicePanel";
import { ConversationMenu } from "./ConversationMenu";
import { SaveKnowledgeButton } from "./SaveKnowledgeButton";
import { useCallback, useEffect, useRef, useState } from "react";

const quickPrompts = [
  "¿Cómo responderías: cuéntame sobre ti?",
  "¿Por qué debería contratarte?",
  "Simula una entrevista técnica",
  "Quiero agregar una skill nueva a mi portafolio",
];

export function CareerCopilot() {
  // Canal "private": el servidor exige sesión de admin y reconstruye el
  // historial aparte del chat público (misma sessionId, otro channel).
  const {
    messages,
    status,
    isLoading,
    sendMessage,
    conversations,
    activeId,
    newConversation,
    selectConversation,
    deleteConversation,
  } = useChat("private");
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, status]);
  const handleTranscript = useCallback((text: string) => {
    setInput((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
    requestAnimationFrame(() => textareaRef.current?.focus());
  }, []);
  const {
    recording,
    starting,
    transcribing,
    levels,
    error,
    supported,
    start,
    stop,
  } = useVoiceRecorder(handleTranscript);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput("");
    sendMessage(text);
  };

  return (
    <div className="copilot-shell">
      <header className="copilot-header">
        <div className="copilot-heading">
          <Orb size={34} />
          <div>
            <h1>Neidev</h1>
            <p>Tu asistente privado: postulaciones y contenido del portafolio.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {(
            <ConversationMenu
            conversations={conversations}
            activeId={activeId}
            disabled={isLoading}
            onNew={newConversation}
            onSelect={selectConversation}
            onDelete={deleteConversation}
          />
          )}
          <span className="copilot-lock">Privado</span>
        </div>
      </header>
      <div ref={scrollRef} className="copilot-scroll">
        {messages.length === 0 && (
          <div className="copilot-welcome">
            <Orb size={44} />
            <h2>¿En qué te ayudo hoy?</h2>
            <p>
              Pega una pregunta de una vacante y te ayudo a responderla con tu
              perfil real. También puedo agregar proyectos, skills o estudios a
              tu portafolio: te muestro los datos y los guardo cuando confirmes.
            </p>
            <div className="copilot-prompts">
              {quickPrompts.map((prompt) => (
                <button
                  type="button"
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                >
                  {prompt}
                  <span>↗</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div
            key={`${activeId}-${i}`}
            className={`copilot-message ${m.role === "user" ? "user" : "assistant"}`}
          >
            {m.role === "assistant" && <Orb size={25} />}
            <div>
              <small>{m.role === "user" ? "Tú" : "Neidev"}</small>
              <div className="copilot-bubble">
                {m.role === "assistant" ? (
                  <Markdown text={m.content} />
                ) : (
                  m.content
                )}
              </div>
              {m.role === "assistant" && m.content.trim() && messages[i - 1]?.role === "user" && !(isLoading && i === messages.length - 1) && (
                <SaveKnowledgeButton question={messages[i - 1].content} answer={m.content} />
              )}
            </div>
          </div>
        ))}
        {status && (
          <div className="copilot-message assistant">
            <Orb size={25} />
            <div>
              <small>Neidev</small>
              <div className="copilot-bubble copilot-typing">
                <span />
                <span />
                <span />
                {status}
              </div>
            </div>
          </div>
        )}
      </div>
      {error && <p className="copilot-error">{error}</p>}
      <form className="copilot-composer" onSubmit={submit}>
        <VoicePanel recording={recording} starting={starting} transcribing={transcribing} levels={levels} />
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit(e);
            }
          }}
          placeholder="Pega aquí la pregunta de la vacante..."
          hidden={recording || starting || transcribing}
          disabled={isLoading || transcribing || starting}
          rows={2}
        />
        <div className="copilot-actions">
          {supported && (
            <button
              type="button"
              onClick={() => (recording ? stop() : start())}
              disabled={starting || transcribing}
              className={recording ? "recording voice-recording" : ""}
              aria-label={
                recording ? "Detener grabación" : "Grabar pregunta por voz"
              }
              title={
                recording ? "Detener y transcribir" : "Grabar pregunta por voz"
              }
            >
              {recording ? <IconStop className="h-3.5 w-3.5" /> : <IconMic className="h-4 w-4" />}
            </button>
          )}
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            aria-label="Enviar"
          >
            ↗
          </button>
        </div>
        <small>Usa Shift + Enter para escribir en varias líneas.</small>
      </form>
    </div>
  );
}
