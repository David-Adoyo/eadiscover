import type { Metadata } from 'next';
import Link from 'next/link';
import { ResetForm } from './ResetForm';

export const metadata: Metadata = { title: 'Reset your password', robots: { index: false } };

export default function ResetPassword() {
  return (
    <section aria-labelledby="reset-title" className="pt-[var(--header-h)]">
      <div className="wrap max-w-[34rem] py-[clamp(2rem,8svh,5rem)]">
        <p className="text-[0.9375rem] font-medium text-ochre-700">Your account</p>
        <h1 id="reset-title" className="display mt-3 text-display-lg text-forest-900">Forgot your <em className="text-ochre-700">password?</em></h1>
        <p className="mt-4 text-lead text-stone-600">Enter the email you sign in with and we’ll send a link to choose a new one.</p>
        <div className="mt-8"><ResetForm /></div>
        <p className="mt-6 text-[0.9375rem]"><Link href="/sign-in" className="link-underline font-medium text-forest-900">Back to sign in</Link></p>
      </div>
    </section>
  );
}
