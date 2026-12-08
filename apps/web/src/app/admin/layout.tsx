"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getSession, signOut } from "next-auth/react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { AccountCard } from "@/components/admin/AccountCard";

const NAV_GROUPS = [
  {
    label: "General",
    items: [
      { href: "/admin", label: "Analíticas" },
      { href: "/admin/copiloto", label: "Neidev privado" },
      { href: "/admin/conocimiento", label: "Conocimiento" },
    ],
  },
  {
    label: "Portafolio",
    items: [
      { href: "/admin/perfil", label: "Perfil público" },
      { href: "/admin/experiencia", label: "Experiencia" },
      { href: "/admin/estudios", label: "Estudios" },
      { href: "/admin/proyectos", label: "Proyectos" },
      { href: "/admin/skills", label: "Skills" },
      { href: "/admin/servicios", label: "Servicios" },
      { href: "/admin/galeria", label: "Galería" },
      { href: "/admin/referencias", label: "Referencias" },
      { href: "/admin/blogs", label: "Blogs" },
      { href: "/admin/comentarios", label: "Comentarios" },
    ],
  },
  {
    label: "Privado",
    items: [
      { href: "/admin/documentos", label: "Documentos" },
      { href: "/admin/preferencias", label: "Preferencias" },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // Guardia de sesión en el cliente. El middleware protege los ingresos por
  // fetch, pero tras cerrar sesión el navegador puede restaurar una página
  // privada con el botón atrás desde el back-forward cache o desde la caché
  // del router de Next.js, sin que el middleware vuelva a ejecutarse. Si no
  // hay sesión activa, redirigimos al home público.
  const reroutedRef = useRef(false);
  const lastCheckRef = useRef(0);
  const redirectHomeIfLoggedOut = useCallback(
    async (force: boolean) => {
      if (reroutedRef.current || pathname === "/admin/login") return;
      if (!force && Date.now() - lastCheckRef.current < 2000) return;
      lastCheckRef.current = Date.now();
      try {
        const session = await getSession();
        if (!session) {
          reroutedRef.current = true;
          router.replace("/");
        }
      } catch {
        // Ante errores de red, mantener la página actual.
      }
    },
    [pathname, router],
  );

  useEffect(() => {
    redirectHomeIfLoggedOut(false);
  }, [pathname, redirectHomeIfLoggedOut]);

  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) void redirectHomeIfLoggedOut(true);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [redirectHomeIfLoggedOut]);

  // La página de login no lleva la barra lateral del dashboard.
  if (pathname === "/admin/login") {
    return (
      <>
        <ThemeToggle className="fixed right-4 top-4 z-50" />
        {children}
      </>
    );
  }

  return (
    <div className="admin-shell flex min-h-screen">
      <aside className="adm-aside w-56 shrink-0 border-r border-line bg-panel p-4">
        <AccountCard
          onSignOut={async () => {
            // signOut({ callbackUrl }) arma la URL con NEXTAUTH_URL (puerto fijo);
            // redirect:false + router.push navega siempre relativo al origen actual.
            await signOut({ redirect: false });
            router.push("/admin/login");
          }}
        />
        <nav className="adm-nav" aria-label="Secciones del panel">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="adm-nav-group">
              <p className="adm-nav-label">{group.label}</p>
              {group.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`block rounded-sm px-3 py-2 font-mono text-sm ${
                    pathname === item.href
                      ? "border border-signal bg-signal-soft text-signal"
                      : "border border-transparent text-ink-muted hover:border-line hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
