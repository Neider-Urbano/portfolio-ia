"use client";

import { AdminCrudPage, type FieldConfig } from "@/components/admin/AdminCrudPage";

const resumeFields: FieldConfig[] = [
  { name: "label", label: "Nombre", type: "text", required: true },
  { name: "language", label: "Idioma", type: "select", options: ["es", "en"] },
  { name: "url", label: "URL (Drive u otro)", type: "text", required: true },
  { name: "isPrimary", label: "Primaria (botón principal \"Ver CV\" de la home)", type: "boolean" },
  { name: "isPublic", label: "Pública (visible en la home)", type: "boolean" },
];

const otherFields: FieldConfig[] = [
  { name: "label", label: "Nombre", type: "text", required: true },
  { name: "kind", label: "Tipo", type: "select", options: ["identidad", "otro"] },
  { name: "url", label: "URL (Drive u otro)", type: "text", required: true },
  { name: "isPublic", label: "Pública (visible en la home)", type: "boolean" },
];

export default function AdminDocumentsPage() {
  return (
    <div className="adm-page space-y-10">
      <section>
        <div className="adm-cv-card">
          <span className="adm-cv-icon" aria-hidden>
            <svg viewBox="0 0 24 24">
              <path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
              <path d="M14 3v5h5M9 13h6M9 17h4" />
            </svg>
          </span>
          <div>
            <h2>Tu CV generado</h2>
            <p>
              Se arma solo con los datos de tu perfil, experiencia, estudios y skills. La hoja de vida marcada como
              primaria abajo es la que descargan los visitantes desde la home.
            </p>
          </div>
          <a href="/cv" target="_blank" rel="noreferrer" className="adm-btn-primary">
            Abrir CV
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M14 4h6v6M20 4l-9 9" />
            </svg>
          </a>
        </div>
        <AdminCrudPage
          resource="documents"
          title="Hojas de vida"
          fields={resumeFields}
          columns={["label", "language", "isPrimary", "isPublic"]}
          linkField="url"
          fixedValues={{ kind: "hoja_vida" }}
          filter={(item) => item.kind === "hoja_vida"}
        />
      </section>

      <section>
        <AdminCrudPage
          resource="documents"
          title="Documentos"
          fields={otherFields}
          columns={["label", "kind", "isPublic"]}
          linkField="url"
          filter={(item) => item.kind !== "hoja_vida"}
        />
      </section>
    </div>
  );
}
