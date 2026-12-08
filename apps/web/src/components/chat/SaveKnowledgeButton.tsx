"use client";

import { useState } from "react";
import toast from "react-hot-toast";

/** Guarda la pareja pregunta → respuesta del copiloto en la base de conocimiento (privada por defecto). */
export function SaveKnowledgeButton({ question, answer }: { question: string; answer: string }) {
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");

  const save = async () => {
    setState("saving");
    const res = await fetch("/api/admin/knowledge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: question.slice(0, 2000), answer: answer.slice(0, 8000) }),
    }).catch(() => null);
    if (res?.ok) {
      setState("saved");
      toast.success("Guardado en conocimiento");
    } else {
      setState("idle");
      toast.error("No se pudo guardar");
    }
  };

  return (
    <button type="button" className="kb-save" onClick={save} disabled={state !== "idle"}>
      <svg viewBox="0 0 24 24" aria-hidden>
        {state === "saved" ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M6 4h12v16l-6-4-6 4z" />}
      </svg>
      {state === "saved" ? "Guardado" : state === "saving" ? "Guardando…" : "Guardar en conocimiento"}
    </button>
  );
}
