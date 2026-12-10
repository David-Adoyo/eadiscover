'use client';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { InterestForm } from '@/components/forms/InterestForm';
import { Thumb, type ThumbData } from '@/components/ui/Thumb';
import { TALK_EVENT } from '@/lib/talk';

const Sheet = dynamic(() => import('@/components/ui/Sheet').then((m) => m.Sheet), { ssr: false });

export const talkTopics = [
  { id: 'safari', label: 'Safari & the migration', note: 'Kenya and Tanzania', thumb: 'tanzania' },
  { id: 'gorillas', label: 'Gorilla trekking', note: 'Uganda and Rwanda', thumb: 'uganda' },
  { id: 'kilimanjaro', label: 'Kilimanjaro', note: 'Routes, seasons, training', thumb: 'mountains' },
  { id: 'coast', label: 'Zanzibar & the coast', note: 'Islands, reefs, Stone Town', thumb: 'zanzibar' },
  { id: 'celebrations', label: 'A celebration', note: 'Honeymoons and milestones', thumb: 'celebrations' },
  { id: 'other', label: 'Something else', note: 'Tell us in your own words', thumb: null },
] as const;

/** Global "Talk to us" drawer (Pebble-style side panel). Mounted once in the layout; code loads on first open. */
export function TalkPanel({ thumbs }: { thumbs: Record<string, ThumbData> }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [topic, setTopic] = useState<string>('safari');
  useEffect(() => {
    const on = (e: Event) => {
      const t = (e as CustomEvent<{ topic?: string }>).detail?.topic;
      if (t && talkTopics.some((x) => x.id === t)) setTopic(t);
      setMounted(true);
      setOpen(true);
    };
    window.addEventListener(TALK_EVENT, on);
    return () => window.removeEventListener(TALK_EVENT, on);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  if (!mounted) return null;
  return (
    <Sheet open={open} onClose={close} label="Talk to us" side="right">
      <div className="px-6 pb-8 pt-5 sm:px-8 sm:pt-7">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="eyebrow text-ochre-700">Talk to us</p>
            <h2 className="display mt-3 text-[2rem] leading-[1.02] text-forest-900">What do you have <em>in mind?</em></h2>
          </div>
          <button type="button" onClick={close} className="press grid h-11 w-11 shrink-0 place-items-center rounded-full bg-forest-900/[0.06] text-forest-900 hover:bg-forest-900/10" aria-label="Close" data-autofocus>
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>
        <p className="mt-3 text-[0.9375rem] text-stone-600">Pick a starting point and leave your email. A person will reply — there’s nothing to pay and nothing is booked.</p>
        <fieldset className="mt-6">
          <legend className="sr-only">Topic</legend>
          <div className="grid gap-2">
            {talkTopics.map((t) => (
              <label key={t.id} className={`press flex min-h-16 cursor-pointer items-center gap-4 rounded-[var(--radius-card)] p-2 pr-4 transition-colors ${topic === t.id ? 'bg-ivory-50 shadow-[0_0_0_1.5px_var(--color-forest-900)]' : 'bg-sand-200/70 hover:bg-sand-200'}`}>
                <input type="radio" name="talk-topic" value={t.id} checked={topic === t.id} onChange={() => setTopic(t.id)} className="sr-only" />
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[10px] bg-sand-300">{t.thumb && thumbs[t.thumb] ? <Thumb data={thumbs[t.thumb]!} sizes="48px" /> : <span aria-hidden className="grid h-full place-items-center text-xl text-forest-900">+</span>}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9375rem] font-semibold leading-tight text-forest-900">{t.label}</span>
                  <span className="block text-[0.8125rem] text-stone-600">{t.note}</span>
                </span>
                <span aria-hidden className={`grid h-5 w-5 place-items-center rounded-full border ${topic === t.id ? 'border-forest-900 bg-forest-900' : 'border-forest-900/30'}`}>{topic === t.id && <span className="h-1.5 w-1.5 rounded-full bg-ivory-50" />}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-7 border-t border-forest-900/10 pt-6">
          <InterestForm kind="enquiry" topic={`talk:${topic}`} cta="Send" withName withMessage consentLabel="Reply to me by email about this. I can ask you to delete my details at any time." />
        </div>
      </div>
    </Sheet>
  );
}
