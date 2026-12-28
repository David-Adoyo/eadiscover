'use server';
import { revalidatePath } from 'next/cache';
import { requireViewer } from '@/lib/auth';
import { audit, rateLimit, str } from '@/lib/guard';
import { contactMessage, findContacts } from '@/lib/contactGuard';
import { addMessage, loadThread } from '@/lib/messages';

export type SendState = { status: 'idle' | 'ok' | 'error'; message?: string };

export async function sendMessage(_p: SendState, fd: FormData): Promise<SendState> {
  const kind = str(fd, 'kind', 10), id = str(fd, 'id', 40);
  const v = await requireViewer(`/messages/${kind}/${id}`);
  const t = await loadThread(kind, id, v);
  if (!t) return { status: 'error', message: 'This conversation isn’t available.' };
  const body = str(fd, 'body', 2000);
  if (!body) return { status: 'error', message: 'Write a message first.' };
  const hits = findContacts(body);
  if (hits.length) {
    await audit(v.id, 'contact_blocked', `${kind}_message`, id, { kinds: [...new Set(hits.map((h) => h.kind))] });
    return { status: 'error', message: contactMessage(hits) };
  }
  if (!(await rateLimit('message', 40, 3600, v.id))) return { status: 'error', message: 'You’ve sent a lot of messages in the last hour. Please wait a little and try again.' };
  const r = await addMessage(t, v.id, body);
  if ('error' in r) return { status: 'error', message: r.error };
  revalidatePath(`/messages/${kind}/${id}`);
  return { status: 'ok', message: 'Sent.' };
}
