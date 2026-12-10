'use client';
import { useEffect } from 'react';
import { reportError } from '@/lib/reportError';

/** Last-resort error page when the root layout itself fails. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { reportError(error); }, [error]);
  return (
    <html lang="en-GB">
      <body style={{ margin: 0, minHeight: '100svh', display: 'grid', placeItems: 'center', background: '#FBF8F2', color: '#172D29', fontFamily: 'system-ui, sans-serif', padding: 24 }}>
        <div style={{ maxWidth: 480 }}>
          <h1 style={{ fontSize: 28, fontWeight: 500 }}>We lost the signal for a moment.</h1>
          <p>Something went wrong on our side. Please try again.</p>
          <button onClick={reset} style={{ minHeight: 48, padding: '0 24px', borderRadius: 999, border: 0, background: '#172D29', color: '#FBF8F2', fontSize: 16 }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
