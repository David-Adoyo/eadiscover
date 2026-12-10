import 'server-only';
import fs from 'node:fs/promises';
import { site } from '@/config/site';

/** Units of each currency per 1 USD, plus when the provider last updated them. */
export type Rates = { rates: Record<string, number>; updated: string };

const SOURCE = 'https://open.er-api.com/v6/latest/USD';

/**
 * Mid-market reference rates, refreshed twice a day and cached by Next.js.
 * Returns null if the provider is unreachable: pages then show partner prices only.
 * EXCHANGE_RATES_FILE (tests only) points to a saved response instead.
 */
export async function getRates(): Promise<Rates | null> {
  try {
    const raw = process.env.EXCHANGE_RATES_FILE
      ? JSON.parse(await fs.readFile(process.env.EXCHANGE_RATES_FILE, 'utf8'))
      : await fetch(SOURCE, { next: { revalidate: 43_200 }, signal: AbortSignal.timeout(4000) }).then((r) => (r.ok ? r.json() : null));
    if (!raw || raw.result !== 'success' || typeof raw.rates !== 'object') return null;
    const rates: Record<string, number> = {};
    for (const c of site.currencies) { const v = Number(raw.rates[c]); if (Number.isFinite(v) && v > 0) rates[c] = v; }
    if (rates.USD !== 1 || Object.keys(rates).length < 2) return null;
    return { rates, updated: String(raw.time_last_update_utc ?? '') };
  } catch {
    return null;
  }
}
