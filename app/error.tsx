'use client';
import Link from 'next/link';
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap flex min-h-[80svh] flex-col justify-center pt-[var(--header-h)]">
      <p className="eyebrow text-ochre-700">Something went wrong</p>
      <h1 className="display mt-4 text-display-md text-forest-900">We lost the signal <em>for a moment</em>.</h1>
      <div className="mt-8 flex gap-4"><button onClick={reset} className="press min-h-12 rounded-[10px] bg-forest-900 px-6 text-ivory-50">Try again</button><Link href="/" className="press inline-flex min-h-12 items-center rounded-[10px] border border-forest-900/25 px-6">Home</Link></div>
    </div>
  );
}
