import { Photo } from '@/components/ui/Photo';
import { Symbol } from '@/components/brand/Logo';
import { ButtonLink, btnBase } from '@/components/ui/Button';
import { TalkButton } from '@/components/layout/TalkButton';

/** Page 4: the closing panel. One photograph, one promise, two ways to start. */
export function Begin() {
  return (
    <section id="begin" aria-labelledby="begin-title" className="home-page relative flex h-[100svh] min-h-[40rem] flex-col">
      <div className="on-dark relative isolate flex flex-1 flex-col overflow-hidden bg-forest-900 text-ivory-50">
        <div className="absolute inset-0 -z-10"><Photo id="serengetiGold" sizes="100vw" position="50% 8%" /></div>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_32%,rgba(15,30,27,0.62),transparent_75%),linear-gradient(to_bottom,rgba(15,30,27,0.7)_0%,rgba(15,30,27,0.3)_50%,rgba(15,30,27,0.05)_72%,rgba(15,30,27,0.4)_100%)]" />
        <div className="mx-auto flex max-w-[64rem] flex-col items-center px-6 pt-[calc(var(--header-h)+clamp(2.5rem,9svh,6rem))] text-center">
          <span data-reveal className="block"><Symbol tone="dark" className="h-16 w-16 md:h-20 md:w-20" /></span>
          <p data-reveal style={{ ['--i' as string]: 1 }} className="mt-5 text-[0.9375rem] font-medium text-ivory-50/85">Kenya · Tanzania · Zanzibar · Uganda · Rwanda</p>
          <h2 id="begin-title" data-reveal style={{ ['--i' as string]: 2 }} className="display mt-3 text-[clamp(3.75rem,1rem+9vw,11rem)] leading-[0.88] tracking-[-0.03em]">Go further <em className="text-ochre-200">east.</em></h2>
          <p data-reveal style={{ ['--i' as string]: 3 }} className="mt-6 max-w-[40ch] text-lead text-ivory-50">Tell us where you’d like to be and when. We’ll come back with ideas for the route, the season and the stays — before you commit to anything.</p>
          <div data-reveal style={{ ['--i' as string]: 4 }} className="mt-8 flex flex-wrap justify-center gap-2.5">
            <ButtonLink href="/plan" variant="light">Plan your journey</ButtonLink>
            <TalkButton className={`${btnBase} border border-ivory-50/40 bg-transparent text-ivory-50 hover:bg-ivory-50/10`}>Talk to us</TalkButton>
          </div>
        </div>
        <div className="wrap mt-auto flex flex-wrap items-end justify-between gap-4 pb-6 text-[0.8125rem] text-ivory-50/85 md:pb-8">
          <p>Online booking is coming. For now, every journey starts as a conversation.</p>
          <a href="#discover" className="press inline-flex min-h-11 items-center gap-2 rounded-full glass px-4 font-medium text-ivory-50">Back to the top
            <svg viewBox="0 0 20 20" fill="none" aria-hidden className="h-4 w-4"><path d="M10 16V4m-5 5 5-5 5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </div>
      </div>
    </section>
  );
}
