"use client";

/** Piezas comunes de los formularios del admin (Perfil, Mi cuenta, Preferencias). */

export function AdminPageHead({ title, description, badge }: { title: string; description?: string; badge?: string }) {
  return (
    <header className="adm-head">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {badge && <span className="adm-badge">{badge}</span>}
    </header>
  );
}

export function FormCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="adm-card">
      <div className="adm-card-head">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      <div className="adm-card-body">{children}</div>
    </section>
  );
}

export function Field({
  label,
  hint,
  wide,
  children,
}: {
  label: string;
  hint?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={`adm-field${wide ? " is-wide" : ""}`}>
      <span className="adm-label">{label}</span>
      {children}
      {hint && <span className="adm-hint">{hint}</span>}
    </label>
  );
}

/** Vista previa de una lista "a, b, c" como chips, para ver cómo quedará. */
export function ChipPreview({ text }: { text: string }) {
  const items = text
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
  if (items.length === 0) return null;
  return (
    <span className="adm-chips" aria-hidden>
      {items.map((v, i) => (
        <span key={v + i}>{v}</span>
      ))}
    </span>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="adm-switch-row is-wide">
      <span>
        <span className="adm-switch-label">{label}</span>
        {description && <span className="adm-hint">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className="adm-switch"
        onClick={() => onChange(!checked)}
      >
        <i />
      </button>
    </label>
  );
}

export function SaveBar({ saving, dirty }: { saving: boolean; dirty?: boolean }) {
  return (
    <div className="adm-savebar">
      <span>{dirty ? "Tienes cambios sin guardar" : "Todo guardado"}</span>
      <button type="submit" disabled={saving} className="adm-btn-primary">
        {saving ? "Guardando…" : "Guardar cambios"}
      </button>
    </div>
  );
}

export const inputClass = "adm-input";
