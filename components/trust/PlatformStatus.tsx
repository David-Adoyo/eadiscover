import { platformStatus, STATE_LABEL, type FeatureState } from '@/lib/status';

const DOT: Record<FeatureState, string> = { live: 'bg-[#6FAF7A]', test: 'bg-ochre-500', planned: 'bg-stone-400' };

/** What works today, what is in test mode and what is coming. Same list on every page that uses it. */
export function PlatformStatus({ heading = 'What works today', only }: { heading?: string; only?: FeatureState[] }) {
  const items = platformStatus().filter((f) => !only || only.includes(f.state));
  const groups = (['live', 'test', 'planned'] as FeatureState[]).filter((g) => items.some((f) => f.state === g));
  return (
    <section aria-labelledby="platform-status" className="rounded-[var(--radius-panel)] bg-sand-100 p-6 md:p-8">
      <h2 id="platform-status" className="text-[1.375rem] font-semibold tracking-[-0.02em] text-forest-900">{heading}</h2>
      <div className={`mt-6 grid gap-8 ${groups.length > 2 ? 'lg:grid-cols-3' : groups.length === 2 ? 'md:grid-cols-2' : ''}`}>
        {groups.map((g) => (
          <div key={g}>
            <h3 className="flex items-center gap-2 text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-forest-900"><span aria-hidden className={`h-2 w-2 rounded-full ${DOT[g]}`} />{STATE_LABEL[g]}</h3>
            <ul className="mt-3 grid gap-3">
              {items.filter((f) => f.state === g).map((f) => (
                <li key={f.name}><p className="font-medium text-forest-900">{f.name}</p><p className="text-[0.9375rem] text-stone-600">{f.note}</p></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
