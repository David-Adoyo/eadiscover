import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Interest, enquiry and newsletter submissions.
 * With Supabase configured they go to the `submissions` table through the
 * server-only secret key (the table has no anonymous insert policy). Without it
 * (local review) they append to ./data/*.ndjson, which is git-ignored.
 */
export type Submission = { kind: 'interest' | 'newsletter' | 'enquiry'; topic: string; email: string; name?: string; message?: string; consent: boolean; consentText: string; at: string };

export async function storeSubmission(s: Submission): Promise<{ stored: boolean }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (url && key) {
    try {
      const res = await fetch(`${url}/rest/v1/submissions`, {
        method: 'POST',
        headers: { apikey: key, 'content-type': 'application/json', prefer: 'return=minimal' },
        body: JSON.stringify({ kind: s.kind, topic: s.topic, email: s.email, name: s.name ?? null, message: s.message ?? null, consent: s.consent, consent_text: s.consentText }),
        cache: 'no-store',
      });
      if (!res.ok) console.error('submission insert failed', res.status, (await res.text()).slice(0, 200));
      return { stored: res.ok };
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
