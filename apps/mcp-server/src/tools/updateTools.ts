import { z } from "zod";
import { isValidObjectId, type Model } from "mongoose";
import { Project, Skill, Experience, Education, Reference, Service, Blog } from "@portafolio/models";
import { escapeRegex } from "../lib/escapeRegex";
import { slugify } from "../lib/slugify";
import type { ToolDefinition } from "./types";
import { inputSchema as projectShape } from "./createProject";
import { inputSchema as skillShape } from "./createSkill";
import { inputSchema as experienceShape } from "./createExperience";
import { inputSchema as educationShape } from "./createEducation";
import { inputSchema as referenceShape } from "./createReference";
import { inputSchema as serviceShape } from "./createService";
import { inputSchema as blogShape } from "./createBlog";

/**
 * Tools de ESCRITURA update_*: mismos campos que su create_* (reutiliza el
 * schema), todos opcionales — solo se cambia lo que se manda. Reservadas al
 * dueño (OWNER_ONLY_TOOLS) igual que las create_*.
 *
 * Las tools de lectura no exponen ids, así que el registro se identifica con
 * `id` o con `match`: texto que se compara exacto (sin mayúsculas) contra los
 * campos naturales del recurso (título, nombre, empresa...). Si hay varias
 * coincidencias no se toca nada y se devuelven las candidatas con su id.
 */

interface UpdateConfig {
  name: string;
  label: string; // "el proyecto", "la skill"...
  model: Model<any>;
  keyFields: string[];
  keyDescription: string;
  shape: z.ZodRawShape;
  dateFields?: string[];
  /** Ajustes propios del recurso sobre los cambios ya limpios (ej. slug). */
  normalize?: (set: Record<string, unknown>) => void;
}

function optionalize(shape: z.ZodRawShape): z.ZodRawShape {
  return Object.fromEntries(Object.entries(shape).map(([k, v]) => [k, (v as z.ZodTypeAny).optional()]));
}

function describe(doc: Record<string, any>, keyFields: string[]) {
  return { id: String(doc._id), ...Object.fromEntries(keyFields.map((k) => [k, doc[k]])) };
}

function makeUpdateTool(cfg: UpdateConfig): ToolDefinition<any> {
  const inputSchema = {
    id: z.string().optional().describe(`Id de ${cfg.label}, si lo conoces.`),
    match: z
      .string()
      .optional()
      .describe(`Identifica ${cfg.label} por ${cfg.keyDescription} (coincidencia exacta, sin distinguir mayúsculas). Usa esto o 'id'.`),
    ...optionalize(cfg.shape),
  };

  return {
    name: cfg.name,
    description: `Actualiza ${cfg.label} existente en el portafolio. Solo cambia los campos que envíes; el resto queda igual. Identifícalo con 'match' (${cfg.keyDescription}) o con 'id'. Uso personal del dueño — nunca el chat público.`,
    inputSchema,
    handler: async ({ id, match, ...fields }: Record<string, any>) => {
      let doc: Record<string, any> | null = null;
      if (id) {
        if (!isValidObjectId(id)) return { updated: false, message: `'${id}' no es un id válido.` };
        doc = await cfg.model.findById(id).lean();
      } else if (match?.trim()) {
        const re = new RegExp(`^${escapeRegex(match.trim())}$`, "i");
        const found = await cfg.model
          .find({ $or: cfg.keyFields.map((k) => ({ [k]: re })) })
          .limit(6)
          .lean<Record<string, any>[]>();
        if (found.length > 1) {
          return {
            updated: false,
            message: `Hay ${found.length} coincidencias para '${match}'. Vuelve a llamar con el 'id' correcto.`,
            candidates: found.map((d) => describe(d, cfg.keyFields)),
          };
        }
        doc = found[0] ?? null;
      } else {
        return { updated: false, message: "Falta 'id' o 'match' para saber qué registro actualizar." };
      }
      if (!doc) return { updated: false, message: `No encontré ${cfg.label} con ese ${id ? "id" : "texto"}.` };

      const set: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(fields)) {
        if (v === undefined) continue;
        if (cfg.dateFields?.includes(k)) {
          if (v === "") {
            set[k] = null;
            continue;
          }
          const d = new Date(v as string);
          if (Number.isNaN(d.getTime())) return { updated: false, message: `'${k}' no es una fecha válida (usa formato ISO, ej. 2024-01-15).` };
          set[k] = d;
        } else {
          set[k] = v;
        }
      }
      if (set.isCurrent === true && cfg.dateFields?.includes("endDate")) set.endDate = null;
      cfg.normalize?.(set);
      if (Object.keys(set).length === 0) return { updated: false, message: "No enviaste ningún campo para cambiar." };

      try {
        const item = await cfg.model
          .findByIdAndUpdate(doc._id, { $set: set }, { new: true, runValidators: true })
          .lean<Record<string, any>>();
        return { updated: true, ...describe(item ?? doc, cfg.keyFields), changed: Object.keys(set) };
      } catch (err: any) {
        if (err?.code === 11000) return { updated: false, message: "Ya existe otro registro con ese valor único (slug o URL)." };
        throw err;
      }
    },
  };
}

export const updateTools: ToolDefinition<any>[] = [
  makeUpdateTool({
    name: "update_project",
    label: "el proyecto",
    model: Project,
    keyFields: ["slug", "title"],
    keyDescription: "su slug o título",
    shape: projectShape,
    normalize: (set) => {
      if (typeof set.slug === "string") set.slug = slugify(set.slug) || undefined;
      if (set.slug === undefined) delete set.slug;
    },
  }),
  makeUpdateTool({
    name: "update_skill",
    label: "la skill",
    model: Skill,
    keyFields: ["name"],
    keyDescription: "su nombre",
    shape: skillShape,
  }),
  makeUpdateTool({
    name: "update_experience",
    label: "la experiencia laboral",
    model: Experience,
    keyFields: ["company", "role"],
    keyDescription: "el nombre de la empresa o el cargo",
    shape: experienceShape,
    dateFields: ["startDate", "endDate"],
  }),
  makeUpdateTool({
    name: "update_education",
    label: "el estudio",
    model: Education,
    keyFields: ["degree", "institution"],
    keyDescription: "el título/programa o la institución",
    shape: educationShape,
    dateFields: ["startDate", "endDate"],
  }),
  makeUpdateTool({
    name: "update_reference",
    label: "la referencia",
    model: Reference,
    keyFields: ["name"],
    keyDescription: "el nombre de la persona",
    shape: referenceShape,
  }),
  makeUpdateTool({
    name: "update_service",
    label: "el servicio",
    model: Service,
    keyFields: ["title"],
    keyDescription: "su título",
    shape: serviceShape,
  }),
  makeUpdateTool({
    name: "update_blog",
    label: "el blog",
    model: Blog,
    keyFields: ["url", "title"],
    keyDescription: "su URL o título",
    shape: blogShape,
    dateFields: ["publishedDate"],
  }),
];

export const UPDATE_TOOL_NAMES = updateTools.map((t) => t.name);
