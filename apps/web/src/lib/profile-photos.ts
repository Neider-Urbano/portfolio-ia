import { GalleryItem, Profile } from "@portafolio/models";
import { connectDB } from "./db";

import { DEFAULT_AVATAR } from "./default-avatar";

export { DEFAULT_AVATAR };

export interface ProfilePhoto {
  url: string;
  caption?: string;
}

/** Nombre + fotos públicas del dueño (avatar primero, luego la galería). */
export async function getProfilePhotos(): Promise<{ fullName?: string; photos: ProfilePhoto[] }> {
  try {
    await connectDB();
    const [profile, gallery] = await Promise.all([
      Profile.findOne().select("fullName avatarUrl").lean<{ fullName?: string; avatarUrl?: string }>(),
      GalleryItem.find().sort({ order: 1, createdAt: -1 }).limit(12).lean(),
    ]);
    const photos: ProfilePhoto[] = [
      { url: profile?.avatarUrl || DEFAULT_AVATAR, caption: profile?.fullName },
      ...gallery
        .filter((g) => g.imageUrl)
        .map((g) => ({ url: g.imageUrl, caption: g.title ?? g.caption ?? undefined })),
    ];
    return { fullName: profile?.fullName, photos };
  } catch {
    return { photos: [{ url: DEFAULT_AVATAR }] }; // sin base: el header igual se pinta.
  }
}
