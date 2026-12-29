
/** Finance report rows and totals (masterplan v2, section 14.3). Amounts stay in each booking's own currency. */
export type FinanceFilter = { from?: string; to?: string; type?: string; currency?: string; includeTest?: boolean };
export type FinanceRow = {
  reference: string; created: string; status: string; type: string; partner: string; listing: string; currency: string;
  gross: number; passThrough: number; commission: number; rateBps: number; processingFee: number; partnerNet: number; refunded: number; test: boolean;
};
export type Totals = { currency: string; bookings: number; gross: number; passThrough: number; commission: number; processingFee: number; partnerNet: number; refunded: number };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
export function cleanFilter(sp: Record<string, string | undefined>): FinanceFilter {
  return {
    from: sp.from && DATE.test(sp.from) ? sp.from : undefined, to: sp.to && DATE.test(sp.to) ? sp.to : undefined,
    type: sp.type && /^[a-z]{2,20}$/.test(sp.type) ? sp.type : undefined, currency: sp.currency && /^[A-Z]{3}$/.test(sp.currency) ? sp.currency : undefined,
    includeTest: sp.test === '1',
  };
}

/** Only bookings that took or will take money count towards totals. */
const COUNTED = new Set(['confirmed', 'completed', 'refunded', 'partially_refunded']);
export function totalsByCurrency(rows: FinanceRow[]): Totals[] {
  const m = new Map<string, Totals>();
  for (const r of rows) {
    if (!COUNTED.has(r.status)) continue;
    const t = m.get(r.currency) ?? { currency: r.currency, bookings: 0, gross: 0, passThrough: 0, commission: 0, processingFee: 0, partnerNet: 0, refunded: 0 };
    t.bookings++; t.gross += r.gross; t.passThrough += r.passThrough; t.commission += r.commission; t.processingFee += r.processingFee; t.partnerNet += r.partnerNet; t.refunded += r.refunded;
    m.set(r.currency, t);
  }
  return [...m.values()].sort((a, b) => b.gross - a.gross);
}

/** RFC 4180 CSV with major-unit amounts. Cells starting with = + - @ are prefixed so spreadsheets don't run them. */
export function toCsv(rows: FinanceRow[]) {
  const cell = (v: string | number) => { let s = String(v); if (/^[=+\-@]/.test(s)) s = `'${s}`; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const amt = (m: number) => (m / 100).toFixed(2);
  const head = ['Reference', 'Created (UTC)', 'Status', 'Type', 'Partner', 'Listing', 'Currency', 'Gross', 'Park fees and permits', 'Commission', 'Commission rate %', 'Processing fee', 'Partner payable', 'Refunded', 'Test'];
  const lines = rows.map((r) => [r.reference, r.created.slice(0, 19).replace('T', ' '), r.status, r.type, r.partner, r.listing, r.currency, amt(r.gross), amt(r.passThrough), amt(r.commission), (r.rateBps / 100).toFixed(2), amt(r.processingFee), amt(r.partnerNet), amt(r.refunded), r.test ? 'yes' : 'no'].map(cell).join(','));
  return [head.join(','), ...lines].join('\r\n') + '\r\n';
}
