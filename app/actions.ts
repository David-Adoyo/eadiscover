'use server';
import { storeSubmission, type Submission } from '@/lib/store';

export type FormState = { status: 'idle' | 'ok' | 'error'; message?: string; fieldErrors?: Partial<Record<'email' | 'consent' | 'name', string>>; values?: { email?: string; name?: string } };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function submitForm(_prev: FormState, fd: FormData): Promise<FormState> {
  const kind = (fd.get('kind') as Submission['kind']) || 'interest';
  const topic = String(fd.get('topic') ?? '').slice(0, 120);
  const email = String(fd.get('email') ?? '').trim().slice(0, 200);
  const name = String(fd.get('name') ?? '').trim().slice(0, 80) || undefined;
  const message = String(fd.get('message') ?? '').trim().slice(0, 2000) || undefined;
  const consent = fd.get('consent') === 'on';
  const consentText = String(fd.get('consent_text') ?? '').slice(0, 300) || 'Email me about this.';
  if (fd.get('company')) return { status: 'ok', message: 'Thank you.' }; // honeypot

  const fieldErrors: FormState['fieldErrors'] = {};
  if (!EMAIL.test(email)) fieldErrors.email = 'Enter an email address like name@example.com';
  if (!consent) fieldErrors.consent = 'Please confirm we may email you about this';
  if (Object.keys(fieldErrors).length) return { status: 'error', fieldErrors, values: { email, name } };

  const { stored } = await storeSubmission({ kind, topic, email, name, message, consent, consentText, at: new Date().toISOString() });
  if (!stored) return { status: 'error', message: 'We couldn’t save that just now. Please try again in a moment.', values: { email, name } };
  return {
    status: 'ok',
    message: kind === 'newsletter' ? 'You’re on the list. The first letter arrives when we publish it — nothing before.' : 'Thank you — we’ll write to you when this opens. Nothing else.',
  };
}
