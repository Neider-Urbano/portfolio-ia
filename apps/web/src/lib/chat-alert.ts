import { ChatLog } from "@portafolio/models";
import { sendTelegramNotification } from "./notify";

// Un visitante = el prefijo de su sessionId ("<visitante>:<conversación>", ver useChat).
// Solo se avisa si ese visitante no escribió en las últimas 6 h: un aviso por visita, no por mensaje.
const QUIET_MS = 6 * 60 * 60 * 1000;
// shortcut: freno en memoria (por instancia) contra ráfagas de sessionIds nuevos; si hay spam real, pasarlo a la base.
const MIN_GAP_MS = 30_000;
let lastSentAt = 0;

/** Avisa por Telegram cuando un visitante empieza a hablar con Neidev. No incluye IP ni datos del visitante. */
export async function notifyNewPublicChat(sessionId: string, question: string): Promise<void> {
  const visitorId = sessionId.split(":")[0];
  const escaped = visitorId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const seen = await ChatLog.exists({
    channel: "public",
    sessionId: { $regex: `^${escaped}(:|$)` },
    createdAt: { $gte: new Date(Date.now() - QUIET_MS) },
  });
  if (seen || Date.now() - lastSentAt < MIN_GAP_MS) return;
  lastSentAt = Date.now();

  const q = question.length > 300 ? `${question.slice(0, 300)}…` : question;
  await sendTelegramNotification(`💬 Alguien está hablando con Neidev en tu portafolio\n\nPrimera pregunta:\n“${q}”`);
}
