"use client";

import { useEffect, useRef, useState } from "react";

interface Photo {
  url: string;
  caption?: string;
}

interface AvatarGalleryProps {
  name: string;
  avatarUrl?: string;
  photos: Photo[];
}

/**
 * Foto del dueño en el centro de la esfera. Al hacer clic abre un visor con
 * sus fotos (avatar + galería). <dialog> nativo: foco atrapado, Esc y
 * backdrop sin librerías.
 */
export function AvatarGallery({ name, avatarUrl, photos }: AvatarGalleryProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const all: Photo[] = [...(avatarUrl ? [{ url: avatarUrl, caption: name }] : []), ...photos];
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const open = () => {
    if (all.length === 0) return;
    setIndex(0);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = (delta: number) => setIndex((i) => (i + delta + all.length) % all.length);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    dialog.addEventListener("keydown", onKey);
    return () => dialog.removeEventListener("keydown", onKey);
  });

  const current = all[index];

  return (
    <>
      <button
        type="button"
        className="avatar-core"
        onClick={open}
        disabled={all.length === 0}
        aria-label={all.length > 0 ? `Ver fotos de ${name}` : name}
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt={name} />
        ) : (
          <span aria-hidden>{initials}</span>
        )}
        {all.length > 0 && <span className="avatar-core-hint">Ver fotos</span>}
      </button>

      <dialog
        ref={dialogRef}
        className="photo-viewer"
        aria-label={`Fotos de ${name}`}
        onClick={(e) => e.target === dialogRef.current && close()}
      >
        {current && (
          <div className="photo-viewer-body">
            <button type="button" className="photo-viewer-close" onClick={close} aria-label="Cerrar">
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={current.url} src={current.url} alt={current.caption ?? name} />
              <figcaption>
                <span>{current.caption ?? name}</span>
                {all.length > 1 && (
                  <span className="photo-viewer-count">
                    {index + 1} / {all.length}
                  </span>
                )}
              </figcaption>
            </figure>
            {all.length > 1 && (
              <>
                <button type="button" className="photo-viewer-nav is-prev" onClick={() => step(-1)} aria-label="Foto anterior">
                  <svg viewBox="0 0 24 24" aria-hidden>
                    <path d="M15 6l-6 6 6 6" />
                  </svg>
                </button>
                <button type="button" className="photo-viewer-nav is-next" onClick={() => step(1)} aria-label="Foto siguiente">
                  <svg viewBox="0 0 24 24" aria-hidden>
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </button>
                <div className="photo-viewer-thumbs">
                  {all.map((p, i) => (
                    <button
                      key={p.url + i}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Ver foto ${i + 1}`}
                      aria-current={i === index}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.url} alt="" />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
