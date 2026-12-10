import { createElement, Fragment } from 'react';

/**
 * Headline that rises word by word from a mask (runs once, CSS only, reduced-motion safe).
 * Wrap emphasis in *asterisks* to set it in italic.
 */
export function WordReveal({ text, as = 'h1', className = '', start = 0, id }: { text: string; as?: 'h1' | 'h2' | 'p'; className?: string; start?: number; id?: string }) {
  const parts = text.split(/(\*[^*]+\*)/).filter(Boolean);
  let w = start;
  const nodes = parts.flatMap((part, pi) => {
    const italic = part.startsWith('*');
    const words = part.replace(/\*/g, '').split(/\s+/).filter(Boolean);
    return words.map((word, wi) => {
      const el = (
        <Fragment key={`${pi}-${wi}`}>
          <span className="mask-word">
            <span style={{ ['--w' as string]: w }}>{italic ? <em>{word}</em> : word}</span>
          </span>{' '}
        </Fragment>
      );
      w++;
      return el;
    });
  });
  return createElement(as, { id, className, 'aria-label': text.replace(/\*/g, '') }, <span aria-hidden>{nodes}</span>);
}

/** Static variant for section headings: italic emphasis without the animation. */
export function Emph({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).filter(Boolean).map((p, i) => (p.startsWith('*') ? <em key={i}>{p.slice(1, -1)}</em> : <Fragment key={i}>{p}</Fragment>))}
    </>
  );
}
