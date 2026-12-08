import { Schema, model, models, type Document, type Model } from "mongoose";

/**
 * Respuestas aprobadas por el dueño (ej. preguntas de postulaciones en LinkedIn)
 * que el copiloto reutiliza. isPublic es la frontera: por defecto false, así
 * una respuesta nueva solo la ve el copiloto privado, nunca el chat público.
 */
export interface IKnowledgeItem extends Document {
  question: string;
  answer: string;
  tags: string[];
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const KnowledgeItemSchema = new Schema<IKnowledgeItem>(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },
    isPublic: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default (models.KnowledgeItem as Model<IKnowledgeItem>) ||
  model<IKnowledgeItem>("KnowledgeItem", KnowledgeItemSchema);
