import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Interest, enquiry and newsletter submissions.
 * Stage 2 stores them as newline-delimited JSON in ./data (git-ignored) so nothing
 * is lost during local review. Stage 4 replaces this with Supabase; until then a
 * host without a writable disk returns `stored: false` and the UI says so honestly.
 */
export type Submission = { kind: 'interest' | 'newsletter' | 'enquiry'; topic: string; email: string; name?: string; message?: string; consent: boolean; at: string };

export async function storeSubmission(s: Submission): Promise<{ stored: boolean }> {
  try {
    const dir = path.join(process.cwd(), 'data');
    await fs.mkdir(dir, { recursive: true });
    await fs.appendFile(path.join(dir, `${s.kind}.ndjson`), JSON.stringify(s) + '\n');
    return { stored: true };
  } catch {
    return { stored: false };
  }
}
