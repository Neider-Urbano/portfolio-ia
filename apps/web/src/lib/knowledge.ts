import { z } from "zod";
import { KnowledgeItem } from "@portafolio/models";

export const knowledgeSchema = z.object({
  question: z.string().trim().min(1).max(2000),
  answer: z.string().trim().min(1).max(8000),
  tags: z.array(z.string().trim().max(40)).max(12).default([]),
  isPublic: z.boolean().default(false),
});

// shortcut: se inyecta al system prompt (las más recientes hasta ~12k chars);
// si la base crece a cientos de entradas, pasar a búsqueda por relevancia.
const MAX_CHARS = 12_000;

/** Bloque de prompt con las respuestas guardadas. Público: solo las marcadas isPublic. */
export async function knowledgePrompt(channel: "public" | "private"): Promise<string> {
  const items = await KnowledgeItem.find(channel === "public" ? { isPublic: true } : {})
    .sort({ updatedAt: -1 })
    .limit(80)
    .lean();
  if (items.length === 0) return "";
  let used = 0;
  const blocks: string[] = [];
  for (const k of items) {
    const block = `P: ${k.question}\nR: ${k.answer}`;
    if (used + block.length > MAX_CHARS) break;
    blocks.push(block);
    used += block.length;
  }
  return [
    "Conocimiento guardado y aprobado por el dueño (puedes afirmarlo igual que los datos de las tools; si una pregunta coincide, reutiliza esa respuesta adaptándola al contexto):",
    ...blocks,
  ].join("\n\n");
}
