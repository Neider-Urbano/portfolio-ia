"use client";

import { AdminCrudPage, type FieldConfig } from "@/components/admin/AdminCrudPage";

const fields: FieldConfig[] = [
  { name: "question", label: "Pregunta", type: "textarea", required: true },
  { name: "answer", label: "Respuesta", type: "textarea", required: true },
  { name: "tags", label: "Etiquetas", type: "tags" },
  { name: "isPublic", label: "Pública", type: "boolean" },
];

export default function AdminKnowledgePage() {
  return (
    <AdminCrudPage
      resource="knowledge"
      title="Conocimiento"
      fields={fields}
      columns={["question", "isPublic"]}
      detailFields={["answer", "tags"]}
    />
  );
}
