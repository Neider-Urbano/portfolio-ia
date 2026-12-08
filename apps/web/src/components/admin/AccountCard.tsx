"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { DEFAULT_AVATAR } from "@/lib/default-avatar";

/** Cabecera de la barra lateral: tu avatar + accesos de cuenta (mi cuenta, tema, cerrar sesión). */
export function AccountCard({ onSignOut }: { onSignOut: () => void }) {
  const pathname = usePathname();
  const [me, setMe] = useState<{ fullName?: string; avatarUrl?: string; email?: string }>({});

  useEffect(() => {
    fetch("/api/admin/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.item && setMe(d.item))
      .catch(() => {});
  }, []);

  // Nombre + primer apellido, igual que el header público.
  const parts = me.fullName?.trim().split(/\s+/) ?? [];
  const name = parts.length ? [parts[0], parts[parts.length >= 4 ? 2 : 1]].filter(Boolean).join(" ") : "Mi cuenta";

  return (
    <div className="adm-account">
      <Link href="/admin/cuenta" className="adm-account-id" aria-current={pathname === "/admin/cuenta" ? "page" : undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={me.avatarUrl || DEFAULT_AVATAR} alt="" />
        <span>
          <strong>{name}</strong>
          <small>Mi cuenta</small>
        </span>
      </Link>
      <div className="adm-account-actions">
        <a href="/" target="_blank" rel="noreferrer" className="adm-icon-btn" title="Ver portafolio público" aria-label="Ver portafolio público">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
          </svg>
        </a>
        <ThemeToggle className="adm-icon-btn" />
        <button type="button" onClick={onSignOut} className="adm-icon-btn" title="Cerrar sesión" aria-label="Cerrar sesión">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10" />
          </svg>
        </button>
      </div>
    </div>
  );
}
