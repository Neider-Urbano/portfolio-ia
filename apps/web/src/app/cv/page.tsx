import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getResumeData } from "@/lib/resume";
import { DownloadButton } from "@/components/cv/DownloadButton";
import { CvIcon, socialIcon } from "@/components/cv/CvIcon";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getResumeData();
  return { title: data ? `CV — ${data.profile.fullName}` : "CV no disponible" };
}

const SKILL_GROUPS: Record<string, string> = {
  language: "Lenguajes",
  framework: "Frameworks y librerías",
  database: "Bases de datos",
  tool: "Herramientas",
  "soft-skill": "Habilidades blandas",
  other: "Otras",
};

const EDUCATION_GROUPS: Record<string, string> = {
  degree: "Formación",
  certification: "Certificaciones",
  course: "Cursos",
};

/**
 * Versión imprimible del perfil. En pantalla hereda la identidad del sitio
 * (acento lila, Urbanist/Nunito, claro u oscuro); al imprimir (`@media print`
 * en globals.css, bloque cv-*) queda en A4 blanco con texto negro y el acento
 * solo en iconos y títulos. "Descargar" es el print-to-PDF del navegador.
 */
export default async function CvPage() {
  const data = await getResumeData();
  if (!data) notFound();

  const { profile, education, skills, projects } = data;
  // El CV ignora el orden manual del admin: trabajos actuales primero, luego del más reciente al más antiguo.
  const time = (d: unknown) => (d ? new Date(d as string).getTime() : 0);
  const experience = [...data.experience].sort(
    (a, b) => Number(!!b.isCurrent) - Number(!!a.isCurrent) || time(b.startDate) - time(a.startDate),
  );
  const featured = (projects.some((p) => p.featured) ? projects.filter((p) => p.featured) : projects).slice(0, 4);
  const skillGroups = groupBy(skills, (s) => s.category ?? "other", Object.keys(SKILL_GROUPS));
  const educationGroups = groupBy(education, (e) => e.type ?? "degree", Object.keys(EDUCATION_GROUPS));

  const contacts = [
    profile.email && { icon: "mail", label: profile.email, href: `mailto:${profile.email}` },
    profile.phone && { icon: "phone", label: profile.phone, href: `tel:${profile.phone.replace(/[^\d+]/g, "")}` },
    profile.location && { icon: "pin", label: profile.location },
    ...(profile.socialLinks ?? []).map((l) => ({
      icon: socialIcon(l.platform, l.url),
      label: prettyUrl(l.url) || l.platform,
      href: l.url,
    })),
  ].filter(Boolean) as { icon: string; label: string; href?: string }[];

  return (
    <main className="cv-page">
      <nav className="cv-toolbar" aria-label="Acciones del CV">
        <Link href="/" className="cv-back">
          <CvIcon name="arrowLeft" />
          Volver al portafolio
        </Link>
        <DownloadButton />
      </nav>

      <article className="cv-sheet">
        <header className="cv-head">
          {profile.avatarUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatarUrl} alt={profile.fullName} className="cv-avatar" />
          )}
          <div className="cv-id">
            <h1>{profile.fullName}</h1>
            {profile.headline && <p className="cv-headline">{profile.headline}</p>}
            {contacts.length > 0 && (
              <ul className="cv-contact">
                {contacts.map((c) => (
                  <li key={c.label}>
                    {c.href ? (
                      <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                        <CvIcon name={c.icon} />
                        <span>{c.label}</span>
                      </a>
                    ) : (
                      <>
                        <CvIcon name={c.icon} />
                        <span>{c.label}</span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </header>

        <div className="cv-grid">
          <div className="cv-main">
            {profile.bio && (
              <CvSection icon="user" title="Perfil">
                <p className="cv-bio">{profile.bio}</p>
              </CvSection>
            )}

            {experience.length > 0 && (
              <CvSection icon="briefcase" title="Experiencia">
                <ol className="cv-timeline">
                  {experience.map((e, i) => {
                    const { intro, bullets } = splitDescription(e.description ?? "");
                    return (
                      <li key={i} className={`cv-job${e.isCurrent ? " is-current" : ""}`}>
                        <div className="cv-job-head">
                          <h3>{e.role}</h3>
                          <span className="cv-dates">
                            {formatDate(e.startDate)} – {e.isCurrent ? "Actualidad" : formatDate(e.endDate)}
                          </span>
                        </div>
                        <p className="cv-job-meta">
                          <span>
                            <CvIcon name="building" />
                            {e.company}
                          </span>
                          {e.location && (
                            <span>
                              <CvIcon name="pin" />
                              {e.location}
                            </span>
                          )}
                          <span className="cv-duration">{duration(e.startDate, e.isCurrent ? null : e.endDate)}</span>
                        </p>
                        {intro && <p className="cv-job-intro">{intro}</p>}
                        {bullets.length > 0 && (
                          <ul className="cv-bullets">
                            {bullets.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        )}
                        {e.technologies?.length > 0 && (
                          <ul className="cv-tags">
                            {e.technologies.map((t) => (
                              <li key={t}>{t}</li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </CvSection>
            )}

            {featured.length > 0 && (
              <CvSection icon="folder" title="Proyectos destacados">
                <div className="cv-projects">
                  {featured.map((p) => {
                    const url = p.liveUrl || p.repoUrl;
                    return (
                      <div key={p.slug} className="cv-project">
                        <h3>
                          {p.title}
                          {url && (
                            <a href={url} target="_blank" rel="noreferrer" aria-label={`Abrir ${p.title}`}>
                              <CvIcon name="external" />
                            </a>
                          )}
                        </h3>
                        {p.summary && <p>{p.summary}</p>}
                        {p.technologies?.length > 0 && <p className="cv-project-tech">{p.technologies.join(" · ")}</p>}
                      </div>
                    );
                  })}
                </div>
              </CvSection>
            )}
          </div>

          <aside className="cv-side">
            {skills.length > 0 && (
              <CvSection icon="spark" title="Habilidades">
                <div className="cv-groups">
                  {skillGroups.map(([key, items]) => (
                    <div key={key}>
                      {skillGroups.length > 1 && <h4>{SKILL_GROUPS[key] ?? key}</h4>}
                      <ul className="cv-chips">
                        {items.map((s) => (
                          <li key={s.name}>{s.name}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </CvSection>
            )}

            {education.length > 0 && (
              <CvSection icon="graduation" title="Educación">
                <div className="cv-groups">
                  {educationGroups.map(([key, items]) => (
                    <div key={key}>
                      {educationGroups.length > 1 && <h4>{EDUCATION_GROUPS[key] ?? key}</h4>}
                      <ul className="cv-edu">
                        {items.map((ed, i) => (
                          <li key={i}>
                            <strong>{ed.degree}</strong>
                            <span>{ed.institution}</span>
                            <small>{yearRange(ed.startDate, ed.endDate)}</small>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </CvSection>
            )}

            {profile.languages && profile.languages.length > 0 && (
              <CvSection icon="language" title="Idiomas">
                <ul className="cv-plain">
                  {profile.languages.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </CvSection>
            )}

            {profile.hobbies && profile.hobbies.length > 0 && (
              <CvSection icon="heart" title="Intereses">
                <ul className="cv-chips is-quiet">
                  {profile.hobbies.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </CvSection>
            )}
          </aside>
        </div>
      </article>
    </main>
  );
}

function CvSection({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <section className="cv-section">
      <h2>
        <span className="cv-section-icon">
          <CvIcon name={icon} />
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Agrupa respetando un orden fijo de claves; las desconocidas van al final. */
function groupBy<T>(items: T[], key: (t: T) => string, order: string[]): [string, T[]][] {
  const map = new Map<string, T[]>();
  for (const it of items) {
    const k = key(it);
    map.set(k, [...(map.get(k) ?? []), it]);
  }
  return [...map.entries()].sort(
    ([a], [b]) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99),
  );
}

/** Las descripciones se escriben como "intro\n- logro\n- logro": se separan en párrafo + viñetas. */
function splitDescription(text: string): { intro: string; bullets: string[] } {
  const lines = text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const isBullet = (l: string) => /^[-•*]\s+/.test(l);
  return {
    intro: lines.filter((l) => !isBullet(l)).join(" "),
    bullets: lines.filter(isBullet).map((l) => l.replace(/^[-•*]\s+/, "")),
  };
}

function prettyUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function formatDate(date: unknown): string {
  if (!date) return "";
  const s = new Date(date as string).toLocaleDateString("es", { year: "numeric", month: "short" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function yearRange(start: unknown, end: unknown): string {
  const a = start ? new Date(start as string).getFullYear() : null;
  const b = end ? new Date(end as string).getFullYear() : null;
  if (!a) return "";
  if (!end) return `${a} – En curso`;
  return a === b ? String(a) : `${a} – ${b}`;
}

/** "2 años 3 meses" entre dos fechas (end null = hoy). */
function duration(start: unknown, end: unknown): string {
  if (!start) return "";
  const a = new Date(start as string);
  const b = end ? new Date(end as string) : new Date();
  const months = Math.max(1, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1);
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && `${y} ${y === 1 ? "año" : "años"}`, m && `${m} ${m === 1 ? "mes" : "meses"}`].filter(Boolean).join(" ");
}
