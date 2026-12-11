import type { Metadata } from 'next';
import Link from 'next/link';
import { requireViewer } from '@/lib/auth';
import { PasswordForm } from '@/components/account/PasswordForm';

export const metadata: Metadata = { title: 'Choose a new password', robots: { index: false } };

/** Reached from the reset email: the link has already signed the person in. */
export default async function NewPassword() {
  const v = await requireViewer('/reset-password/new');
  return (
    <section aria-labelledby="newpw-title" className="pt-[var(--header-h)]">
      <div className="wrap max-w-[40rem] py-[clamp(2rem,8svh,5rem)]">
        <p className="text-[0.9375rem] font-medium text-ochre-700">Your account</p>
        <h1 id="newpw-title" className="display mt-3 text-display-lg text-forest-900">Choose a new <em className="text-ochre-700">password</em></h1>
        <p className="mt-4 text-stone-600">For {v.email}. Your old password stops working once you save.</p>
        <div className="mt-8 rounded-[var(--radius-panel)] bg-sand-100 p-6 md:p-8"><PasswordForm /></div>
        <p className="mt-6 text-[0.9375rem]"><Link href="/account" className="link-underline font-medium text-forest-900">Go to your account</Link></p>
      </div>
    </section>
  );
}
