"use client";

import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { AdminPageHead, ChipPreview, Field, FormCard, SaveBar, inputClass } from "@/components/admin/FormKit";
import { DEFAULT_AVATAR } from "@/lib/default-avatar";

/** Lo que se ve en el portafolio público. Los datos personales privados viven en /admin/cuenta. */
interface ProfileFormState {
  fullName: string;
  headline: string;
  bio: string;
  avatarUrl: string;
  location: string;
  email: string;
  phone: string;
  yearsOfExperience: string;
  aiPersona: string;
  socialLinksText: string; // "github:https://... , linkedin:https://..."
  hobbiesText: string;
  languagesText: string;
}

const emptyState: ProfileFormState = {
  fullName: "",
  headline: "",
  bio: "",
  avatarUrl: "",
  location: "",
  email: "",
  phone: "",
  yearsOfExperience: "0",
  aiPersona: "",
  socialLinksText: "",
  hobbiesText: "",
  languagesText: "",
};

const toList = (text: string) =>
  text
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

export default function AdminProfilePage() {
  const [form, setForm] = useState<ProfileFormState>(emptyState);
  const [initial, setInitial] = useState<ProfileFormState>(emptyState);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/admin/profile");
      const data = await res.json();
      const p = data.item;
      if (p) {
        const loaded: ProfileFormState = {
          fullName: p.fullName ?? "",
          headline: p.headline ?? "",
          bio: p.bio ?? "",
          avatarUrl: p.avatarUrl ?? "",
          location: p.location ?? "",
          email: p.email ?? "",
          phone: p.phone ?? "",
          yearsOfExperience: String(p.yearsOfExperience ?? 0),
          aiPersona: p.aiPersona ?? "",
          socialLinksText: (p.socialLinks ?? [])
            .map((s: { platform: string; url: string }) => `${s.platform}:${s.url}`)
            .join(", "),
          hobbiesText: (p.hobbies ?? []).join(", "),
          languagesText: (p.languages ?? []).join(", "),
        };
        setForm(loaded);
        setInitial(loaded);
      }
      setLoading(false);
    })();
  }, []);

  const set = (field: keyof ProfileFormState) => (e: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const socialLinks = toList(form.socialLinksText).map((pair) => {
      const [platform, ...rest] = pair.split(":");
      return { platform: platform.trim(), url: rest.join(":").trim() };
    });

    const res = await fetch("/api/admin/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: form.fullName,
        headline: form.headline,
        bio: form.bio,
        avatarUrl: form.avatarUrl,
        location: form.location,
        email: form.email,
        phone: form.phone,
        yearsOfExperience: Number(form.yearsOfExperience) || 0,
        aiPersona: form.aiPersona,
        socialLinks,
        hobbies: toList(form.hobbiesText),
        languages: toList(form.languagesText),
      }),
    });

    setSaving(false);
    if (res.ok) {
      setInitial(form);
      toast.success("Perfil actualizado");
    } else {
      toast.error("Ocurrió un error al guardar");
    }
  };

  if (loading) return <p className="font-mono text-sm text-ink-faint">Cargando…</p>;

  const dirty = JSON.stringify(form) !== JSON.stringify(initial);

  return (
    <div className="adm-page">
      <AdminPageHead
        title="Perfil público"
        description="Lo que ven los visitantes en la home, en /cv y lo que puede contar Neidev."
      />

      <form onSubmit={handleSubmit} className="adm-form">
        <FormCard title="Identidad" description="Tu nombre, tu titular y la foto que aparece en el portafolio.">
          <div className="adm-avatar-row is-wide">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={form.avatarUrl || DEFAULT_AVATAR} alt="" className="adm-avatar-preview" />
            <Field label="URL de la foto" hint="Si la dejas vacía se usa tu avatar de GitHub." wide>
              <input value={form.avatarUrl} onChange={set("avatarUrl")} className={inputClass} placeholder="https://…" />
            </Field>
          </div>
          <Field label="Nombre completo">
            <input value={form.fullName} onChange={set("fullName")} required className={inputClass} />
          </Field>
          <Field label="Titular">
            <input value={form.headline} onChange={set("headline")} required className={inputClass} />
          </Field>
          <Field label="Biografía" wide>
            <textarea value={form.bio} onChange={set("bio")} required rows={4} className={inputClass} />
          </Field>
        </FormCard>

        <FormCard title="Contacto" description="Canales que se muestran en la sección de contacto.">
          <Field label="Email">
            <input type="email" value={form.email} onChange={set("email")} required className={inputClass} />
          </Field>
          <Field label="Teléfono / WhatsApp">
            <input value={form.phone} onChange={set("phone")} className={inputClass} />
          </Field>
          <Field label="Ubicación">
            <input value={form.location} onChange={set("location")} className={inputClass} />
          </Field>
          <Field label="Años de experiencia">
            <input type="number" min={0} value={form.yearsOfExperience} onChange={set("yearsOfExperience")} className={inputClass} />
          </Field>
          <Field label="Redes sociales" hint="Formato plataforma:url, separadas por coma." wide>
            <input
              value={form.socialLinksText}
              onChange={set("socialLinksText")}
              placeholder="github:https://github.com/tu-usuario, linkedin:https://linkedin.com/in/tu-usuario"
              className={inputClass}
            />
          </Field>
        </FormCard>

        <FormCard title="Sobre ti" description="Aparece en la sección Sobre mí.">
          <Field label="Idiomas" hint="Separados por coma." wide>
            <input value={form.languagesText} onChange={set("languagesText")} placeholder="Español (nativo), Inglés (intermedio)" className={inputClass} />
            <ChipPreview text={form.languagesText} />
          </Field>
          <Field label="Hobbies" hint="Separados por coma." wide>
            <input value={form.hobbiesText} onChange={set("hobbiesText")} placeholder="fotografía, ajedrez, senderismo" className={inputClass} />
            <ChipPreview text={form.hobbiesText} />
          </Field>
        </FormCard>

        <FormCard title="Tono de Neidev" description="Cómo habla tu asistente de IA en el chat público y en el privado.">
          <Field label="Instrucciones de tono" wide>
            <textarea
              value={form.aiPersona}
              onChange={set("aiPersona")}
              rows={3}
              placeholder="Ej: Responde en primera persona, tono cercano y profesional, en español."
              className={inputClass}
            />
          </Field>
        </FormCard>

        <SaveBar saving={saving} dirty={dirty} />
      </form>
    </div>
  );
}
