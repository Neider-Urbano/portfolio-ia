import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import type { Metadata } from "next";
import { connectDB } from "@/lib/db";
import { Project } from "@portafolio/models";
import { ProjectViewTracker } from "@/components/analytics/ProjectViewTracker";
import { IconExternal } from "@/components/voice/icons";
import { Orb } from "@/components/voice/Orb";

// Lee Mongoose directo (igual que la home): debe reflejar ediciones del
// dashboard sin esperar a un rebuild.
export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, string> = {
  completed: "Completado",
  "in-progress": "En progreso",
  archived: "Archivado",
};

async function getProject(slug: string) {
  await connectDB();
  return Project.findOne({ slug }).lean();
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const project = await getProject(params.slug);
  if (!project) return { title: "Proyecto no encontrado" };
  return { title: project.title, description: project.summary };
}

export default async function ProjectDetailPage({ params }: { params: { slug: string } }) {
  const project = await getProject(params.slug);
  if (!project) notFound();

  return (
    <main className="project-detail-page studio-project-page mx-auto max-w-3xl px-6 py-16">
      <ProjectViewTracker slug={project.slug} />

      <SiteHeader page="project" />

      <article className="pd">
        <Link href="/#proyectos" className="pd-back">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M15 6l-6 6 6 6" />
          </svg>
          Todos los proyectos
        </Link>

        <header className="pd-head">
          <span className={`pd-status is-${project.status}`}>
            <i aria-hidden />
            {STATUS_LABELS[project.status] ?? project.status}
          </span>
          <h1>{project.title}</h1>
          {project.summary && <p className="pd-lead">{project.summary}</p>}
          {(project.liveUrl || project.repoUrl) && (
            <div className="pd-actions">
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noreferrer" className="pd-btn pd-btn-primary">
                  Ver en vivo
                  <IconExternal className="h-4 w-4" />
                </a>
              )}
              {project.repoUrl && (
                <a href={project.repoUrl} target="_blank" rel="noreferrer" className="pd-btn">
                  Repositorio
                  <IconExternal className="h-4 w-4" />
                </a>
              )}
            </div>
          )}
        </header>

        {project.images?.[0] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={project.images[0]} alt={project.title} className="pd-cover" />
        )}

        <div className="pd-body">
          <section className="pd-description">
            <h2>Sobre el proyecto</h2>
            <p>{project.description || project.summary}</p>
          </section>

          <aside className="pd-facts" aria-label="Ficha del proyecto">
            <dl>
              <div>
                <dt>Estado</dt>
                <dd>{STATUS_LABELS[project.status] ?? project.status}</dd>
              </div>
              {project.technologies?.length > 0 && (
                <div>
                  <dt>Tecnologías</dt>
                  <dd className="pd-tags">
                    {project.technologies.map((t: string) => (
                      <span key={t}>{t}</span>
                    ))}
                  </dd>
                </div>
              )}
              <div>
                <dt>Visitas</dt>
                <dd>{project.viewCount}</dd>
              </div>
            </dl>
          </aside>
        </div>

        {project.images?.length > 1 && (
          <div className="pd-gallery">
            {project.images.slice(1).map((src: string) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt={project.title} />
            ))}
          </div>
        )}

        <Link
          href={`/chat?q=${encodeURIComponent(`Cuéntame más sobre el proyecto ${project.title}`)}`}
          className="pd-ask"
        >
          <Orb size={44} />
          <span className="pd-ask-text">
            <strong>¿Quieres saber más de este proyecto?</strong>
            <span>Pregúntale a Neidev cómo se construyó, qué decisiones se tomaron o qué stack usa.</span>
          </span>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </article>
    </main>
  );
}
