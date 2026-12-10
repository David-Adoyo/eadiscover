import { supabaseUrl } from '@/lib/supabase/env';

export type ListingPhoto = { path: string; w: number; h: number; alt: string };
export const MAX_LISTING_PHOTOS = 12;
export const photoUrl = (path: string) => `${supabaseUrl}/storage/v1/object/public/public-media/${path}`;
export const asPhotos = (v: unknown): ListingPhoto[] => (Array.isArray(v) ? (v as ListingPhoto[]).filter((p) => p && typeof p.path === 'string') : []);
