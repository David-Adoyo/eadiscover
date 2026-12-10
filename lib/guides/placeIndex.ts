import { guides } from './index';
import { placeDetails } from './places';

/** Every destination with its own page, keyed "market/place". */
export const placeIndex = guides.flatMap((g) =>
  g.places.filter((p) => placeDetails[`${g.slug}/${p.slug}`]).map((p) => ({ key: `${g.slug}/${p.slug}`, name: p.name, market: g.slug, country: g.name, image: p.image })),
);
export const placeKeys = new Set(placeIndex.map((p) => p.key));
export const placeByKey = (k: string | null | undefined) => (k ? placeIndex.find((p) => p.key === k) : undefined);
