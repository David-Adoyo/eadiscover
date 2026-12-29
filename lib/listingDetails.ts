/**
 * Category-specific listing details (masterplan v2, section 7.7), stored as one object in listings.details.
 * Pure: shared by the partner form, the save action, trip pages and tests.
 */
export type DetailField = { key: string; label: string; kind: 'text' | 'long' | 'number' | 'choice'; hint?: string; options?: [string, string][]; max?: number };

export const COMMON_FIELDS: DetailField[] = [
  { key: 'languages', label: 'Languages offered', kind: 'text', hint: 'Separate with commas, e.g. English, Swahili, French', max: 160 },
  { key: 'group_style', label: 'Private or group', kind: 'choice', options: [['private', 'Private only'], ['group', 'Shared group'], ['both', 'Private or group']] },
  { key: 'min_age', label: 'Minimum age', kind: 'number', hint: 'Leave empty if all ages are welcome' },
  { key: 'schedule', label: 'When it runs', kind: 'text', hint: 'e.g. Daily departures at 6am; June–October only', max: 200 },
  { key: 'meeting_point', label: 'Meeting point and logistics', kind: 'long', hint: 'Where travellers meet you, pick-up areas, what to bring', max: 600 },
  { key: 'accessibility', label: 'Accessibility', kind: 'long', hint: 'Step-free access, vehicle access, walking distances, help available', max: 600 },
  { key: 'safety', label: 'Safety and certifications', kind: 'long', hint: 'Fitness needed, safety equipment, first-aid training, licences held', max: 600 },
];

export const TYPE_FIELDS: Record<string, DetailField[]> = {
  stay: [
    { key: 'stay_kind', label: 'Kind of stay', kind: 'choice', options: [['hotel', 'Hotel or resort'], ['lodge', 'Safari lodge'], ['camp', 'Tented camp'], ['boutique', 'Boutique stay'], ['villa', 'Villa or holiday home'], ['beach', 'Beach or island stay']] },
    { key: 'rooms', label: 'Rooms or tents', kind: 'long', hint: 'Room types and how many people each sleeps', max: 600 },
    { key: 'check_times', label: 'Check-in and check-out', kind: 'text', hint: 'e.g. From 2pm; by 10am', max: 120 },
  ],
  transport: [
    { key: 'service', label: 'Service', kind: 'choice', options: [['airport', 'Airport transfer'], ['driver', 'Private driver'], ['regional', 'Regional transfer'], ['hire', 'Vehicle hire'], ['specialist', 'Specialist transport']] },
    { key: 'vehicle', label: 'Vehicle', kind: 'text', hint: 'e.g. Toyota Land Cruiser, pop-up roof, 6 seats', max: 160 },
    { key: 'service_area', label: 'Where you operate', kind: 'text', hint: 'e.g. Nairobi, Arusha and the northern circuit', max: 200 },
  ],
  guide: [
    { key: 'specialities', label: 'Specialities', kind: 'text', hint: 'e.g. Birding, walking safaris, Swahili history', max: 200 },
    { key: 'qualifications', label: 'Qualifications', kind: 'text', hint: 'e.g. KPSGA Silver guide, wilderness first aid', max: 200 },
    { key: 'service_area', label: 'Where you guide', kind: 'text', max: 200 },
  ],
  day: [{ key: 'activity_level', label: 'Activity level', kind: 'choice', options: [['easy', 'Easy'], ['moderate', 'Moderate'], ['challenging', 'Challenging']] }],
};

export const fieldsFor = (type: string) => [...(TYPE_FIELDS[type] ?? []), ...COMMON_FIELDS];
export type Details = Record<string, string | number | string[]>;

/** Read the details for a product type from a form, keeping only known fields and valid values. */
export function parseDetails(get: (k: string) => string, type: string): Details {
  const out: Details = {};
  for (const f of fieldsFor(type)) {
    const raw = get(`d_${f.key}`).trim().slice(0, f.max ?? 600);
    if (!raw) continue;
    if (f.kind === 'number') { const n = Number(raw); if (Number.isInteger(n) && n >= 0 && n <= 99) out[f.key] = n; }
    else if (f.kind === 'choice') { if (f.options!.some(([k]) => k === raw)) out[f.key] = raw; }
    else if (f.key === 'languages') { const l = [...new Set(raw.split(',').map((x) => x.trim()).filter(Boolean))].slice(0, 12); if (l.length) out[f.key] = l; }
    else out[f.key] = raw;
  }
  return out;
}

/** Label and readable value for each filled field, in form order, for trip pages. */
export function describeDetails(d: Details | null | undefined, type: string): { label: string; value: string }[] {
  if (!d) return [];
  return fieldsFor(type).flatMap((f) => {
    const v = d[f.key];
    if (v == null || v === '') return [];
    const value = Array.isArray(v) ? v.join(', ') : f.kind === 'choice' ? (f.options!.find(([k]) => k === v)?.[1] ?? String(v)) : f.key === 'min_age' ? `${v}+` : String(v);
    return [{ label: f.label, value }];
  });
}
