'use server';
import { revalidatePath } from 'next/cache';
import { alertTeam, link } from '@/lib/email';
import { requireViewer } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';

export type FormResult = { status: 'idle' | 'ok' | 'error'; message?: string };
const CURRENCIES = ['USD', 'EUR', 'GBP', 'KES', 'TZS', 'UGX', 'RWF'];

export async function updateProfile(_p: FormResult, fd: FormData): Promise<FormResult> {
  const v = await requireViewer();
  const display_name = String(fd.get('display_name') ?? '').trim().slice(0, 80) || null;
  const home_country = String(fd.get('home_country') ?? '').trim().slice(0, 80) || null;
  const currency = String(fd.get('currency') ?? 'USD');
  const marketing = fd.get('marketing') === 'on';
  if (!CURRENCIES.includes(currency)) return { status: 'error', message: 'Choose a currency from the list' };
  const sb = await supabaseServer();
  const { error } = await sb.from('profiles').update({
    display_name, home_country, currency, marketing_consent: marketing,
    marketing_consent_at: marketing && !v.marketingConsent ? new Date().toISOString() : marketing ? undefined : null,
  }).eq('id', v.id);
  if (error) return { status: 'error', message: 'We couldn’t save your details. Please try again.' };
  revalidatePath('/account');
  return { status: 'ok', message: 'Saved.' };
}

export async function openSupportCase(_p: FormResult, fd: FormData): Promise<FormResult> {
  const v = await requireViewer();
  const subject = String(fd.get('subject') ?? '').trim().slice(0, 160);
  const body = String(fd.get('body') ?? '').trim().slice(0, 6000);
  if (subject.length < 3 || body.length < 10) return { status: 'error', message: 'Add a short subject and a few words about what you need.' };
  const sb = await supabaseServer();
  const { error } = await sb.from('support_cases').insert({ user_id: v.id, email: v.email, subject, body });
  if (error) return { status: 'error', message: 'We couldn’t send that. Please try again.' };
  alertTeam(`Support: ${subject}`, `From: ${v.email}\n\n${body}\n\n${link('/admin/inbox')}`, v.email ?? undefined);
  revalidatePath('/account');
  return { status: 'ok', message: 'Thanks. A person will reply by email.' };
}
