"use client";

import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { AdminPageHead, ChipPreview, Field, FormCard, SaveBar, Switch, inputClass } from "@/components/admin/FormKit";

interface PreferenceFormState {
  favoriteFootballTeamsText: string;
  favoriteMusicGenresText: string;
  favoriteFoodsText: string;
  maritalStatus: string;
  socioeconomicStratum: string;
  desiredSalary: string;
  prefersRemoteWork: boolean;
  dailyToolsText: string;
}

const emptyState: PreferenceFormState = {
  favoriteFootballTeamsText: "",
  favoriteMusicGenresText: "",
  favoriteFoodsText: "",
  maritalStatus: "",
  socioeconomicStratum: "",
  desiredSalary: "",
  prefersRemoteWork: false,
  dailyToolsText: "",
};

const toList = (text: string) =>
  text
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

/**
 * Nada de lo que se carga acá sale al home, a /cv, a /api/resume ni al chat
 * público — Preference vive en su propia colección (ver
 * @portafolio/models/Preference.ts y /api/admin/preferences/route.ts).
 */
export default function AdminPreferenciasPage() {
  const [form, setForm] = useState<PreferenceFormState>(emptyState);
  const [initial, setInitial] = useState<PreferenceFormState>(emptyState);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/admin/preferences");
      const data = await res.json();
      const p = data.item;
      if (p) {
        const loaded: PreferenceFormState = {
          favoriteFootballTeamsText: (p.favoriteFootballTeams ?? []).join(", "),
          favoriteMusicGenresText: (p.favoriteMusicGenres ?? []).join(", "),
          favoriteFoodsText: (p.favoriteFoods ?? []).join(", "),
          maritalStatus: p.maritalStatus ?? "",
          socioeconomicStratum: p.socioeconomicStratum != null ? String(p.socioeconomicStratum) : "",
          desiredSalary: p.desiredSalary ?? "",
          prefersRemoteWork: !!p.prefersRemoteWork,
          dailyToolsText: (p.dailyTools ?? []).join(", "),
        };
        setForm(loaded);
        setInitial(loaded);
      }
      setLoading(false);
    })();
  }, []);

  const set = (field: keyof PreferenceFormState) => (e: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const res = await fetch("/api/admin/preferences", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        favoriteFootballTeams: toList(form.favoriteFootballTeamsText),
        favoriteMusicGenres: toList(form.favoriteMusicGenresText),
        favoriteFoods: toList(form.favoriteFoodsText),
        maritalStatus: form.maritalStatus,
        socioeconomicStratum: form.socioeconomicStratum ? Number(form.socioeconomicStratum) : undefined,
        desiredSalary: form.desiredSalary,
        prefersRemoteWork: form.prefersRemoteWork,
        dailyTools: toList(form.dailyToolsText),
      }),
    });

    setSaving(false);
    if (res.ok) {
      setInitial(form);
      toast.success("Preferencias actualizadas");
    } else {
      toast.error("Ocurrió un error al guardar");
    }
  };

  if (loading) return <p className="font-mono text-sm text-ink-faint">Cargando…</p>;

  return (
    <div className="adm-page">
      <AdminPageHead
        title="Preferencias"
        description="Contexto personal para que Neidev privado te ayude con postulaciones. Nunca se muestra en el portafolio ni en el chat público."
        badge="Privado"
      />

      <form onSubmit={handleSubmit} className="adm-form">
        <FormCard title="Trabajo" description="Lo que más preguntan en una vacante.">
          <Field label="Salario esperado">
            <input value={form.desiredSalary} onChange={set("desiredSalary")} placeholder="$4.000.000 - $6.000.000 COP" className={inputClass} />
          </Field>
          <Field label="Herramientas del día a día" hint="Separadas por coma.">
            <input value={form.dailyToolsText} onChange={set("dailyToolsText")} placeholder="VS Code, Slack, Jira, Postman" className={inputClass} />
            <ChipPreview text={form.dailyToolsText} />
          </Field>
          <Switch
            checked={form.prefersRemoteWork}
            onChange={(v) => setForm((prev) => ({ ...prev, prefersRemoteWork: v }))}
            label="Prefiero trabajo remoto"
            description="Neidev privado lo tendrá en cuenta al responder sobre modalidad."
          />
        </FormCard>

        <FormCard title="Datos personales" description="Algunos formularios de empleo los piden.">
          <Field label="Estado civil">
            <input value={form.maritalStatus} onChange={set("maritalStatus")} placeholder="Soltero, casado…" className={inputClass} />
          </Field>
          <Field label="Estrato socioeconómico">
            <select value={form.socioeconomicStratum} onChange={set("socioeconomicStratum")} className={inputClass}>
              <option value="">Sin especificar</option>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={String(n)}>
                  Estrato {n}
                </option>
              ))}
            </select>
          </Field>
        </FormCard>

        <FormCard title="Gustos" description="Para preguntas tipo “cuéntanos algo de ti”.">
          <Field label="Equipos de fútbol" hint="Separados por coma." wide>
            <input value={form.favoriteFootballTeamsText} onChange={set("favoriteFootballTeamsText")} placeholder="Millonarios, Real Madrid" className={inputClass} />
            <ChipPreview text={form.favoriteFootballTeamsText} />
          </Field>
          <Field label="Música" hint="Separados por coma." wide>
            <input value={form.favoriteMusicGenresText} onChange={set("favoriteMusicGenresText")} placeholder="Rock, Vallenato" className={inputClass} />
            <ChipPreview text={form.favoriteMusicGenresText} />
          </Field>
          <Field label="Comidas" hint="Separadas por coma." wide>
            <input value={form.favoriteFoodsText} onChange={set("favoriteFoodsText")} placeholder="Bandeja paisa, Sushi" className={inputClass} />
            <ChipPreview text={form.favoriteFoodsText} />
          </Field>
        </FormCard>

        <SaveBar saving={saving} dirty={JSON.stringify(form) !== JSON.stringify(initial)} />
      </form>
    </div>
  );
}
