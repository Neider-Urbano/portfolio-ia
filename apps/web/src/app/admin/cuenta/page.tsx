"use client";

import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { AdminPageHead, Field, FormCard, SaveBar, inputClass } from "@/components/admin/FormKit";
import { SecuritySettings } from "@/components/admin/SecuritySettings";

const SEX_OPTIONS = ["", "Hombre", "Mujer", "Otro"];
const DOCUMENT_TYPE_OPTIONS = ["", "Cédula de ciudadanía", "Cédula de extranjería", "Tarjeta de identidad", "Pasaporte", "Otro"];

interface AccountForm {
  birthDate: string;
  sex: string;
  documentType: string;
  documentNumber: string;
}

const empty: AccountForm = { birthDate: "", sex: "", documentType: "", documentNumber: "" };

/** Datos personales privados + seguridad del panel. Nada de esto sale al portafolio público. */
export default function AdminAccountPage() {
  const [form, setForm] = useState<AccountForm>(empty);
  const [initial, setInitial] = useState<AccountForm>(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/admin/profile");
      const p = (await res.json()).item;
      if (p) {
        const loaded = {
          birthDate: p.birthDate ? String(p.birthDate).slice(0, 10) : "",
          sex: p.sex ?? "",
          documentType: p.documentType ?? "",
          documentNumber: p.documentNumber ?? "",
        };
        setForm(loaded);
        setInitial(loaded);
      }
      setLoading(false);
    })();
  }, []);

  const set = (field: keyof AccountForm) => (e: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      setInitial(form);
      toast.success("Datos guardados");
    } else {
      toast.error("Ocurrió un error al guardar");
    }
  };

  if (loading) return <p className="font-mono text-sm text-ink-faint">Cargando…</p>;

  return (
    <div className="adm-page">
      <AdminPageHead title="Mi cuenta" description="Tus datos personales y la seguridad del panel." badge="Privado" />

      <form onSubmit={handleSubmit} className="adm-form">
        <FormCard
          title="Datos personales"
          description="Nunca se muestran en el portafolio público ni los cuenta el chat de los visitantes."
        >
          <Field label="Fecha de nacimiento" hint="En la home solo aparece tu edad calculada, nunca la fecha.">
            <input type="date" value={form.birthDate} onChange={set("birthDate")} className={inputClass} />
          </Field>
          <Field label="Sexo">
            <select value={form.sex} onChange={set("sex")} className={inputClass}>
              {SEX_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt || "Sin especificar"}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Tipo de documento">
            <select value={form.documentType} onChange={set("documentType")} className={inputClass}>
              {DOCUMENT_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt || "Sin especificar"}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Número de documento">
            <input value={form.documentNumber} onChange={set("documentNumber")} className={inputClass} autoComplete="off" />
          </Field>
        </FormCard>
        <SaveBar saving={saving} dirty={JSON.stringify(form) !== JSON.stringify(initial)} />
      </form>

      <FormCard
        title="Seguridad"
        description="Verificación en dos pasos (2FA) para entrar al panel. Usa Google Authenticator, Authy o 1Password."
      >
        <SecuritySettings />
      </FormCard>
    </div>
  );
}
