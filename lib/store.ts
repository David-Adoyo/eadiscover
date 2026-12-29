import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Interest, enquiry and newsletter submissions.
 * With Supabase configured they go to the `submissions` table through the
 * server-only secret key (the table has no anonymous insert policy). Without it
 * (local review) they append to ./data/*.ndjson, which is git-ignored.
 */
export type Submission = { kind: 'interest' | 'newsletter' | 'enquiry'; topic: string; email: string; name?: string; message?: string; consent: boolean; consentText: string; at: string; userId?: string | null };

/** Human reference for a stored submission, e.g. EAD-00042. */
export const submissionRef = (id: number) => `EAD-${String(id).padStart(5, '0')}`;

export async function storeSubmission(s: Submission): Promise<{ stored: boolean; ref?: string; duplicate?: boolean }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (url && key) {
    try {
      // A second identical enquiry from the same address within ten minutes is a double submit: reuse the first.
      if (s.kind === 'enquiry') {
        const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
        const q = new URLSearchParams({ select: 'id,message', email: `eq.${s.email}`, topic: `eq.${s.topic}`, created_at: `gte.${since}`, order: 'id.desc', limit: '1' });
        const dup = await fetch(`${url}/rest/v1/submissions?${q}`, { headers: { apikey: key }, cache: 'no-store' });
        const rows = dup.ok ? ((await dup.json()) as { id: number; message: string | null }[]) : [];
        if (rows[0] && rows[0].message === (s.message ?? null)) return { stored: true, ref: submissionRef(rows[0].id), duplicate: true };
      }
      const res = await fetch(`${url}/rest/v1/submissions?select=id`, {
        method: 'POST',
        headers: { apikey: key, 'content-type': 'application/json', prefer: 'return=representation' },
        body: JSON.stringify({ kind: s.kind, topic: s.topic, email: s.email, name: s.name ?? null, message: s.message ?? null, consent: s.consent, consent_text: s.consentText, user_id: s.userId ?? null }),
        cache: 'no-store',
      });
      if (!res.ok) { console.error('submission insert failed', res.status, (await res.text()).slice(0, 200)); return { stored: false }; }
      const [row] = (await res.json()) as { id: number }[];
      return { stored: true, ref: row ? submissionRef(row.id) : undefined };
    } catch (e) {
      console.error('submission insert error', e);
      return { stored: false };
    }
  }
  try {
    const dir = path.join(process.cwd(), 'data');
    await fs.mkdir(dir, { recursive: true });
    await fs.appendFile(path.join(dir, `${s.kind}.ndjson`), JSON.stringify(s) + '\n');
    return { stored: true };
  } catch {
    return { stored: false };
  }
}
