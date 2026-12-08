import Link from "next/link";
import { getProfilePhotos } from "@/lib/profile-photos";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ChatLauncher } from "@/components/home/ChatLauncher";

type Page = "home" | "project" | "chat";

const LINKS = [
  { href: "/#proyectos", label: "Trabajo" },
  { href: "/#trayectoria", label: "Trayectoria" },
  { href: "/#sobre-mi", label: "Sobre mí" },
  { href: "/#contacto", label: "Contacto" },
];

/** "Nedier Julian Urbano Bastilla" → nombre + primer apellido ("Nedier Urbano"). */
function shortName(full?: string) {
  const parts = full?.trim().split(/\s+/) ?? [];
  if (parts.length === 0) return undefined;
  return [parts[0], parts[parts.length >= 4 ? 2 : 1]].filter(Boolean).join(" ");
}

/** Header común de las páginas públicas + acceso flotante al chat (salvo en /chat). */
export async function SiteHeader({ page }: { page: Page }) {
  const { fullName, photos } = await getProfilePhotos();
  // Foto al azar en cada carga: el logo es una cara, no solo iniciales.
  const photo = photos[Math.floor(Math.random() * photos.length)];
  const name = shortName(fullName) ?? "Portafolio";
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className="site-header">
        <Link href="/" className="site-brand" aria-label={`${name} — inicio`}>
          <span className="site-mark" aria-hidden>
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo.url} alt="" />
            ) : (
              initials
            )}
          </span>
          <span className="site-brand-text">
            <span className="site-brand-name">{name}</span>
            <span className="site-brand-status">
              <i aria-hidden /> Disponible para colaborar
            </span>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Navegación principal">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="site-actions">
          <ThemeToggle />
          {page === "chat" ? (
            <Link href="/" className="site-cta site-cta-quiet">
              Ver portafolio
            </Link>
          ) : (
            <Link href="/chat" className="site-cta">
              <span className="site-cta-dot" aria-hidden />
              Pregúntale a Neidev
            </Link>
          )}
        </div>
      </header>
      {page !== "chat" && <ChatLauncher firstName={fullName?.trim().split(/\s+/)[0]} />}
    </>
  );
}
