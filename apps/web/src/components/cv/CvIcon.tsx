/** Iconos de línea del CV: un solo trazo (1.8) para que la familia sea coherente en pantalla y en PDF. */
const PATHS: Record<string, string[]> = {
  mail: ["M4 6h16v12H4z", "m4 7 8 6 8-6"],
  phone: ["M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"],
  pin: ["M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z", "M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"],
  globe: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"],
  github: ["M9 19c-4 1.3-4-2-6-2.5m12 4.5v-3.5a3 3 0 0 0-.9-2.4c3-.3 6-1.4 6-6.6a5 5 0 0 0-1.4-3.6 4.7 4.7 0 0 0-.1-3.5s-1.1-.3-3.6 1.4a12.4 12.4 0 0 0-6.4 0C6.1 1.1 5 1.4 5 1.4a4.7 4.7 0 0 0-.1 3.5A5 5 0 0 0 3.5 8.5c0 5.2 3 6.3 6 6.6a3 3 0 0 0-.9 2.4V21"],
  linkedin: ["M4 9h4v11H4z", "M6 6.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z", "M11 9h3.8v1.6c.6-1 1.8-1.9 3.6-1.9 3 0 3.6 2 3.6 4.6V20h-4v-5.8c0-1.4-.3-2.5-1.7-2.5S15 12.8 15 14.2V20h-4z"],
  youtube: ["M21.5 7.2a2.6 2.6 0 0 0-1.8-1.8C18 5 12 5 12 5s-6 0-7.7.4A2.6 2.6 0 0 0 2.5 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .5 4.8 2.6 2.6 0 0 0 1.8 1.8C6 19 12 19 12 19s6 0 7.7-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.5-4.8z", "m10 15 5-3-5-3z"],
  instagram: ["M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z", "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17.5 6.5h.01"],
  x: ["M4 4l16 16M20 4 4 20"],
  user: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"],
  briefcase: ["M4 8h16v11H4z", "M9 8V5h6v3", "M4 13h16"],
  folder: ["M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"],
  graduation: ["m2 9 10-5 10 5-10 5z", "M6 11v5c3 2 9 2 12 0v-5", "M22 9v6"],
  spark: ["M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z", "M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"],
  language: ["M4 5h9M8.5 3v2M6 5c.5 3.5 3 6.5 6 8M11 5c-.6 3.8-3.4 7-7 8.5", "M13 21l4-9 4 9M14.5 18h5"],
  heart: ["M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"],
  building: ["M5 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16", "M15 9h3a1 1 0 0 1 1 1v11M3 21h18M9 8h2M9 12h2M9 16h2"],
  calendar: ["M4 6h16v14H4z", "M4 10h16M8 3v4M16 3v4"],
  external: ["M14 4h6v6", "M20 4l-9 9", "M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"],
  arrowLeft: ["M19 12H5", "m11 6-6 6 6 6"],
};

export type CvIconName = keyof typeof PATHS;

export function CvIcon({ name, className }: { name: string; className?: string }) {
  const paths = PATHS[name] ?? PATHS.globe;
  return (
    <svg viewBox="0 0 24 24" className={className ?? "cv-icon"} aria-hidden>
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** "LinkedIn", "github", "https://x.com/..." → nombre de icono. */
export function socialIcon(platform: string, url = ""): string {
  const key = `${platform} ${url}`.toLowerCase();
  if (key.includes("github")) return "github";
  if (key.includes("linkedin")) return "linkedin";
  if (key.includes("youtube")) return "youtube";
  if (key.includes("instagram")) return "instagram";
  if (key.includes("twitter") || /\bx\.com|\bx\b/.test(key)) return "x";
  return "globe";
}
