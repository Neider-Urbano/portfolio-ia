import Link from "next/link";
import { connectDB } from "@/lib/db";
import {
  Profile,
  Project,
  Skill,
  Experience,
  Education,
  GalleryItem,
  Reference,
  Service,
  Comment,
  DocumentItem,
  computePortfolioStats,
  calculateAge,
} from "@portafolio/models";
import { SocialLinks } from "@/components/home/SocialLinks";
import { LocationMap } from "@/components/home/LocationMap";
import { ContactActions } from "@/components/home/ContactActions";
import { Reveal } from "@/components/home/Reveal";
import { CountUp } from "@/components/home/CountUp";
import { SpeakIntro } from "@/components/home/SpeakIntro";
import { SiteHeader } from "@/components/SiteHeader";
import { AvatarGallery } from "@/components/home/AvatarGallery";
import { DEFAULT_AVATAR } from "@/lib/profile-photos";
import { CommentForm } from "@/components/home/CommentForm";
import { ResumeLink } from "@/components/home/ResumeLink";
import { KnowledgeSphere } from "@/components/home/KnowledgeSphere";
import { IconLocation, IconExternal, IconLanguage, IconHobby, IconGraduation } from "@/components/voice/icons";

// Los datos vienen de MongoDB y cambian cada vez que el admin edita algo en
// el dashboard: no se puede dejar que Next la sirva como HTML estático
// generado en build-time.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  await connectDB();
  const [
    profile,
    projects,
    skills,
    experiences,
    education,
    gallery,
    references,
    services,
    comments,
    stats,
    resumeDocs,
  ] = await Promise.all([
    Profile.findOne().lean(),
    Project.find().sort({ featured: -1, createdAt: -1 }).limit(6).lean(),
    Skill.find().sort({ proficiency: -1 }).limit(12).lean(),
    Experience.find().sort({ startDate: -1 }).lean(),
    Education.find().sort({ startDate: -1 }).lean(),
    GalleryItem.find().sort({ order: 1, createdAt: -1 }).limit(8).lean(),
    Reference.find({ isPublished: true }).lean(),
    Service.find().sort({ order: 1 }).lean(),
    Comment.find({ isApproved: true }).sort({ createdAt: -1 }).lean(),
    computePortfolioStats(),
    // Reemplaza al viejo Profile.resumeUrl: la(s) hoja(s) de vida ahora son
    // DocumentItem con kind:"hoja_vida" e isPublic:true (ver /admin/documentos).
    // isPrimary primero: esa es la que se muestra como "Ver CV" sin sufijo.
    DocumentItem.find({ kind: "hoja_vida", isPublic: true }).sort({ isPrimary: -1, language: 1 }).lean(),
  ]);

  const age = profile?.birthDate ? calculateAge(profile.birthDate) : null;

  return (
    <main id="top" className="portfolio-home studio-home mx-auto max-w-4xl px-6 py-16">

      <SiteHeader page="home" />

      <section className="nx-hero">
        <div className="nx-hero-copy">
          <h1>{profile?.fullName ?? "Tu Nombre"}</h1>
          {profile?.headline && <p className="nx-hero-role">{profile.headline}</p>}
          {profile?.bio && <p className="nx-hero-bio">{profile.bio}</p>}
          <div className="nx-hero-actions">
            <Link href="/chat" className="nx-btn nx-btn-primary">
              <span className="nx-orb-dot" aria-hidden />
              Pregúntale a Neidev
            </Link>
            <a href="#proyectos" className="nx-btn nx-btn-ghost">
              Ver proyectos
            </a>
            {resumeDocs.map((doc) => (
              <ResumeLink
                key={String(doc._id)}
                href={doc.url}
                label={
                  doc.isPrimary || resumeDocs.length === 1
                    ? "Ver CV"
                    : `Ver CV${doc.language ? ` (${doc.language.toUpperCase()})` : ""}`
                }
              />
            ))}
            <SpeakIntro name={profile?.fullName} headline={profile?.headline} bio={profile?.bio} />
          </div>
          <dl className="nx-hero-stats">
            <div>
              <dt>años de experiencia</dt>
              <dd><CountUp value={stats.yearsOfExperience} /></dd>
            </div>
            {age != null && (
              <div>
                <dt>años</dt>
                <dd><CountUp value={age} /></dd>
              </div>
            )}
            <div>
              <dt>{stats.totalProjects === 1 ? "proyecto" : "proyectos"}</dt>
              <dd><CountUp value={stats.totalProjects} /></dd>
            </div>
            <div>
              <dt>tecnologías</dt>
              <dd><CountUp value={stats.totalTechnologies} /></dd>
            </div>
          </dl>
          {profile?.socialLinks && profile.socialLinks.length > 0 && <SocialLinks links={profile.socialLinks} />}
        </div>
        <div className="nx-hero-visual">
          <KnowledgeSphere />
            <AvatarGallery
              name={profile?.fullName ?? "Portafolio"}
              avatarUrl={profile?.avatarUrl || DEFAULT_AVATAR}
              photos={gallery
                .filter((g) => g.imageUrl)
                .map((g) => ({ url: g.imageUrl, caption: g.title ?? g.caption ?? undefined }))}
            />
        </div>
      </section>

      <Section id="sobre-mi" title="Sobre mí">
        <div className="ab-bento">
          <div className="ab-card ab-statement-card">
            <p className="ab-statement">
              Construyo productos digitales que convierten ideas complejas en experiencias <em>claras y útiles.</em>
            </p>
          </div>
          {profile?.location && (
            <div className="ab-card">
              <span className="ab-icon"><IconLocation className="h-5 w-5" /></span>
              <p className="ab-label">Desde</p>
              <p className="ab-value">{profile.location}</p>
            </div>
          )}
          {profile?.languages && profile.languages.length > 0 && (
            <div className="ab-card">
              <span className="ab-icon"><IconLanguage className="h-5 w-5" /></span>
              <p className="ab-label">Idiomas</p>
              <p className="ab-value">{profile.languages.join(" · ")}</p>
            </div>
          )}
          {profile?.hobbies && profile.hobbies.length > 0 && (
            <div className="ab-card ab-wide">
              <span className="ab-icon"><IconHobby className="h-5 w-5" /></span>
              <p className="ab-label">Fuera del código</p>
              <ul className="chip-row">
                {profile.hobbies.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Section>

      <Section id="proyectos" title="Proyectos" count={projects.length}>
        {projects.length === 0 && <EmptyCard />}
        <div className="pj-grid">
          {projects.map((p) => {
            const extUrl = p.liveUrl || p.repoUrl;
            const extra = p.technologies.length - 4;
            return (
              <article key={p.slug} className="pj-card">
                <div className="pj-cover" aria-hidden>
                  {p.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.images[0]} alt="" loading="lazy" />
                  ) : (
                    <span className="pj-frame">
                      <span className="pj-frame-bar">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="pj-frame-title">{p.title}</span>
                      <span className="pj-frame-lines">
                        <i />
                        <i />
                        <i />
                      </span>
                    </span>
                  )}
                </div>
                <div className="pj-body">
                  {p.featured && <span className="pj-badge">Destacado</span>}
                  <h3>
                    <Link href={`/proyectos/${p.slug}`} className="pj-link">
                      {p.title}
                    </Link>
                  </h3>
                  {p.summary && <p className="pj-summary">{p.summary}</p>}
                  {p.technologies.length > 0 && (
                    <ul className="chip-row is-small">
                      {p.technologies.slice(0, 4).map((t: string) => (
                        <li key={t}>{t}</li>
                      ))}
                      {extra > 0 && <li>+{extra}</li>}
                    </ul>
                  )}
                  <div className="pj-foot">
                    <span className="pj-more">
                      Ver proyecto <IconArrow />
                    </span>
                    {extUrl && (
                      <a href={extUrl} target="_blank" rel="noreferrer" className="pj-ext">
                        {p.liveUrl ? "En vivo" : "Código"}
                        <IconExternal className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Section>

      <Section id="trayectoria" title="Experiencia" count={experiences.length}>
        {experiences.length === 0 && <EmptyCard />}
        <ol className="tl">
          {experiences.map((e) => (
            <li key={String(e._id)} className={`tl-item${e.isCurrent ? " is-current" : ""}`}>
              <div className="tl-when">
                <span>
                  {formatDate(e.startDate)} — {e.isCurrent ? "hoy" : formatDate(e.endDate)}
                </span>
                <small>{duration(e.startDate, e.isCurrent ? null : e.endDate)}</small>
              </div>
              <div className="tl-what">
                <h3>{e.role}</h3>
                <p className="tl-org">
                  {e.company}
                  {e.isCurrent && <span className="tl-now">Actual</span>}
                </p>
                {e.description && <p className="tl-desc">{e.description}</p>}
                {e.location && (
                  <a
                    href={`https://www.google.com/maps?q=${encodeURIComponent(e.location)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="tl-loc"
                  >
                    <IconLocation className="h-3.5 w-3.5" />
                    {e.location}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="estudios" title="Estudios" count={education.length}>
        {education.length === 0 && <EmptyCard />}
        <div className="ed-grid">
          {education.map((ed) => (
            <div key={String(ed._id)} className="ed-card">
              <span className="ab-icon"><IconGraduation className="h-5 w-5" /></span>
              <div>
                <h3>{ed.degree}</h3>
                <p className="tl-org">{ed.institution}</p>
                <p className="ed-year">
                  {year(ed.startDate)}
                  {ed.endDate && year(ed.endDate) !== year(ed.startDate) ? ` — ${year(ed.endDate)}` : ""}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {services.length > 0 && (
        <Section id="servicios" title="Servicios" count={services.length}>
          <ol className="sv-list">
            {services.map((s, i) => (
              <li key={String(s._id)}>
                <span className="sv-num">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
              </li>
            ))}
          </ol>
        </Section>
      )}

      <Section id="skills" title="Skills" count={skills.length}>
        {skills.length === 0 && <EmptyCard />}
        <SkillGroups skills={skills} />
      </Section>

      {gallery.length > 0 && (
        <Section id="galeria" title="Galería" count={gallery.length}>
          <div className="gl-grid">
            {gallery.map((g) => (
              <figure key={String(g._id)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.imageUrl} alt={g.title ?? g.caption ?? "Foto de la galería"} loading="lazy" />
                {(g.title || g.caption) && <figcaption>{g.title ?? g.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </Section>
      )}

      {references.length > 0 && (
        <Section id="referencias" title="Referencias" count={references.length}>
          <div className="rf-grid">
            {references.map((r) => (
              <figure key={String(r._id)} className="rf-card">
                <blockquote>{r.testimonial}</blockquote>
                <figcaption>
                  <span className="rf-avatar" aria-hidden>
                    {r.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={r.avatarUrl} alt="" />
                    ) : (
                      initialsOf(r.name)
                    )}
                  </span>
                  <span>
                    <strong>{r.name}</strong>
                    <small>
                      {r.role}
                      {r.company ? ` · ${r.company}` : ""}
                    </small>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      <Section id="comentarios" title="Comentarios" count={comments.length}>
        <div className="cm-layout">
          {comments.length === 0 ? (
            <p className="cm-empty">Aún no hay comentarios. Sé la primera persona en dejar uno.</p>
          ) : (
            <ul className="cm-list">
              {comments.map((c) => (
                <li key={String(c._id)}>
                  <span className="rf-avatar" aria-hidden>
                    {c.name.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <p className="cm-head">
                      <strong>{c.name}</strong>
                      {c.createdAt && <small>{formatDate(c.createdAt)}</small>}
                    </p>
                    <p className="cm-msg">{c.message}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <CommentForm />
        </div>
      </Section>

      {(profile?.email || profile?.phone || profile?.location) && (
        <Section id="contacto" title="Contacto">
          <div className="ct-layout ct-panel">
            <div className="ct-main">
              <p className="ct-lead">¿Tienes un proyecto o una vacante en mente? Escríbeme directo o pregúntale primero a Neidev.</p>
              <ContactActions email={profile?.email} phone={profile?.phone} />
              <Link href="/chat" className="nx-btn nx-btn-ghost ct-chat">
                <span className="nx-orb-dot" aria-hidden />
                Pregúntale a Neidev
              </Link>
            </div>
            {profile?.location && <LocationMap location={profile.location} />}
          </div>
        </Section>
      )}

      <footer className="sx-footer">
        <span>
          © {new Date().getFullYear()} {profile?.fullName ?? "Portafolio"}
        </span>
        <a href="#top">Volver arriba ↑</a>
      </footer>
    </main>
  );
}

function Section({
  id,
  title,
  count,
  children,
}: {
  id: string;
  title: string;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="studio-section sx">
      <Reveal>
        <header className="sx-head">
          <h2>{title}</h2>
          {count != null && count > 0 && <span className="sx-count">{count}</span>}
        </header>
        <div className="sx-body">{children}</div>
      </Reveal>
    </section>
  );
}

function EmptyCard() {
  return <p className="cm-empty">Sin registros aún — esta sección está esperando datos.</p>;
}

type SkillLite = { name: string; proficiency: number; iconUrl?: string };

/** Agrupa por nivel real (proficiency) en vez de barras: más fácil de leer. */
function SkillGroups({ skills }: { skills: SkillLite[] }) {
  const strong = skills.filter((s) => s.proficiency >= 75);
  const rest = skills.filter((s) => s.proficiency < 75);
  const groups = [
    { label: "Dominio alto", items: strong },
    { label: "También trabajo con", items: rest },
  ].filter((g) => g.items.length > 0);
  return (
    <div className="sk-groups">
      {groups.map((g) => (
        <div key={g.label}>
          {groups.length > 1 && <h3 className="sk-label">{g.label}</h3>}
          <ul className="sk-list">
            {g.items.map((s) => (
              <li key={s.name} className={s.proficiency >= 75 ? "is-strong" : ""} >
                {s.iconUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.iconUrl} alt="" />
                ) : (
                  <span className="sk-mono" aria-hidden>
                    {s.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="sk-name">{s.name}</span>
                <span className="sk-meter" aria-label={`Nivel ${s.proficiency} de 100`}>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <i key={i} className={i < Math.round(s.proficiency / 20) ? "on" : ""} />
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function IconArrow() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function initialsOf(text: string) {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function formatDate(date: unknown): string {
  if (!date) return "";
  return new Date(date as string).toLocaleDateString("es", { year: "numeric", month: "short" });
}

function year(date: unknown): string {
  return date ? String(new Date(date as string).getFullYear()) : "";
}

/** "1 año 4 meses" entre dos fechas (end null = hoy). */
function duration(start: unknown, end: unknown): string {
  if (!start) return "";
  const a = new Date(start as string);
  const b = end ? new Date(end as string) : new Date();
  const months = Math.max(1, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1);
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts = [y && `${y} ${y === 1 ? "año" : "años"}`, m && `${m} ${m === 1 ? "mes" : "meses"}`].filter(Boolean);
  return parts.join(" ");
}
