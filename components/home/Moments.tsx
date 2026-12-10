import { isPlaceholder, site } from '@/config/site';

/**
 * "Moments from our travellers" (masterplan 4.6 / 8 › 9b).
 * Hidden until {{MOMENTS_MIN_TO_DISPLAY}} approved, real moments exist. There are none yet,
 * and the gallery is never filled with sample or stock images dressed up as traveller photos.
 * Stage 4 connects `approvedMoments` to the moderation queue.
 */
export type Moment = { id: string; name: string; excerpt: string; place: string; src: string; alt: string };
const approvedMoments: Moment[] = [];

export function MomentsSection() {
  const min = isPlaceholder(site.moments.minToDisplay) ? 6 : Number(site.moments.minToDisplay);
  if (approvedMoments.length < min) return null;
  return null; // Gallery markup is built in Stage 4 together with the viewer and moderation queue.
}
