/**
 * Keeps conversations between travellers and partners on East Africa Discover.
 *
 * Finds phone numbers (including spaced, dotted, spelled-out and "double seven" forms),
 * email addresses (including "name at gmail dot com"), links and domains, social handles,
 * messaging apps and phrases that move a conversation or payment off the platform.
 *
 * Used before a message, enquiry, booking note, listing or partner profile is saved,
 * live in the message box while someone types, and again when text is shown, so nothing
 * that slipped through older code reaches the other side.
 */

export type ContactKind = 'phone' | 'email' | 'link' | 'handle' | 'app' | 'offplatform';
export type ContactHit = { kind: ContactKind; start: number; end: number; match: string };

const OWN_DOMAINS = /(^|\.)(eastafricadiscover\.com|eadiscover\.vercel\.app|eadiscover-phi\.vercel\.app)$/i;

const NUMBER_WORDS: Record<string, string> = {
  zero: '0', oh: '0', o: '0', nought: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9',
  // Swahili
  sifuri: '0', moja: '1', mbili: '2', tatu: '3', nne: '4', tano: '5', sita: '6', saba: '7', nane: '8', tisa: '9',
};
const MULTIPLIERS: Record<string, number> = { double: 2, triple: 3 };

// Things that look like long digit runs but aren't contact details: dates and comma-grouped money.
const DATE_RE = /\b(?:\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4})\b/g;
const MONEY_RE = /\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b/g;

const TLDS = 'com|net|org|info|biz|io|me|co|app|travel|africa|safari|tours|online|site|ke|tz|ug|rw|uk|us|de|fr|nl|it|es|in|ae|za|ca|au|ly|gl|link|page|xyz';
const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}/gi;
const EMAIL_SPOKEN_RE = new RegExp(String.raw`\b[a-z0-9._%+-]{2,}\s*[([{]?\s*(?:@|at)\s*[)\]}]?\s*[a-z0-9-]{2,}\s*[([{]?\s*(?:\.|dot)\s*[)\]}]?\s*(?:${TLDS})\b`, 'gi');
const EMAIL_PROVIDER_RE = /\b(?:gmail|g-mail|googlemail|yahoo|hotmail|outlook|live\.com|icloud|protonmail|proton\.me|ymail|aol)\b/gi;
const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>"')]+/gi;
const DOMAIN_RE = new RegExp(String.raw`\b[a-z0-9][a-z0-9-]{1,62}(?:\.[a-z0-9-]{2,63})*\s?(?:\.|\(dot\)|\[dot\]|\sdot\s)\s?(?:${TLDS})(?:\.(?:ke|tz|ug|rw|uk|za))?\b(?:\/[^\s]*)?`, 'gi');
const HANDLE_RE = /(?:^|[\s(])@[a-z0-9_.]{2,30}\b/gi;
const APP_RE = /\b(?:whats\s?app|wa\.me|watsapp|whatsap|telegram|t\.me|viber|we\s?chat|skype|signal\s+(?:app|me|number)|on\s+signal|insta(?:gram)?|ig\s+(?:handle|account)|face\s?book|fb\.com|messenger|snap\s?chat|tik\s?tok|linked\s?in|twitter|x\.com|m-?pesa|paybill|pay\s+bill|till\s+(?:number|no)|airtel\s+money|mtn\s+(?:momo|mobile\s+money)|mobile\s+money|momo\s+(?:number|pay))\b/gi;
const OFF_RE = new RegExp([
  String.raw`\b(?:call|text|ring|phone|sms|message|msg|whatsapp|dm|email|e-mail|mail|contact|reach|find|add|follow)\s+(?:me|us)\s+(?:on|at|via|through|directly|privately|outside|personally)\b`,
  String.raw`\b(?:my|our)\s+(?:personal\s+|direct\s+|private\s+)?(?:phone|mobile|cell|cellphone|telephone|tel|whatsapp|number|numbers|email|e-mail|contacts?|socials?|handle|insta(?:gram)?|facebook|telegram|line)\b(?!\s+of\b)`,
  String.raw`\b(?:your)\s+(?:personal\s+|direct\s+|private\s+)?(?:phone|mobile|cell|whatsapp|number|email|e-mail|contacts?|socials?|handle)\b(?!\s+of\b)`,
  String.raw`\b(?:book|pay|deal|arrange|transfer|send\s+money|payment)\s+(?:with\s+)?(?:me\s+|us\s+)?(?:directly|direct|privately|offline|off[- ]platform|outside|in\s+cash\s+directly)\b`,
  String.raw`\b(?:off|outside)\s+(?:of\s+)?(?:the\s+)?(?:platform|site|website|app|east\s+africa\s+discover)\b`,
  String.raw`\b(?:nipigie|nitumie\s+(?:sms|ujumbe)|namba\s+yangu|nambari\s+yangu|simu\s+yangu)\b`,
].join('|'), 'gi');

function collect(re: RegExp, text: string, kind: ContactKind, out: ContactHit[], keep?: (m: string) => boolean) {
  re.lastIndex = 0;
  for (let m: RegExpExecArray | null; (m = re.exec(text)); ) {
    let s = m.index, v = m[0];
    const lead = v.length - v.trimStart().length; s += lead; v = v.trimStart();
    if (v.startsWith('(')) { s += 1; v = v.slice(1); }
    if (!keep || keep(v)) out.push({ kind, start: s, end: s + v.length, match: v });
    if (m[0].length === 0) re.lastIndex++;
  }
}

/** Phone numbers: runs of 9+ digits, allowing separators, spelled-out digits and "double"/"triple". */
function findPhones(text: string, out: ContactHit[]) {
  // Blank out dates and money so they can't join a run, keeping offsets.
  const masked = text.replace(DATE_RE, (m) => ' '.repeat(m.length)).replace(MONEY_RE, (m) => ' '.repeat(m.length));
  const tokenRe = /\d+|[a-z]+|[^\sa-z\d]|\s+/gi;
  type Tok = { s: number; e: number; digits: string | null; mult?: number; sep: boolean };
  const toks: Tok[] = [];
  for (let m: RegExpExecArray | null; (m = tokenRe.exec(masked)); ) {
    const v = m[0], lo = v.toLowerCase();
    if (/^\d+$/.test(v)) toks.push({ s: m.index, e: m.index + v.length, digits: v, sep: false });
    else if (lo in NUMBER_WORDS) toks.push({ s: m.index, e: m.index + v.length, digits: NUMBER_WORDS[lo] ?? null, sep: false });
    else if (lo in MULTIPLIERS) toks.push({ s: m.index, e: m.index + v.length, digits: '', mult: MULTIPLIERS[lo], sep: false });
    else if (/^(\s+|[-.()/+_*#,:]|and)$/i.test(v)) toks.push({ s: m.index, e: m.index + v.length, digits: null, sep: true });
    else toks.push({ s: m.index, e: m.index + v.length, digits: null, sep: false });
  }
  let run: Tok[] = [], count = 0, pending = 1;
  const flush = () => {
    const words = run.filter((t) => t.digits !== null && !/^\d+$/.test(text.slice(t.s, t.e))).length;
    // A run of spelled-out words alone needs to be clearly a number (7+ words), so prose like "one or two" never trips it.
    const numeric = run.some((t) => t.digits && /^\d+$/.test(text.slice(t.s, t.e)));
    if (count >= 9 && (numeric || words >= 7)) {
      const first = run.find((t) => t.digits !== null)!, last = [...run].reverse().find((t) => t.digits !== null)!;
      let s = first.s; if (s > 0 && text[s - 1] === '+') s -= 1;
      out.push({ kind: 'phone', start: s, end: last.e, match: text.slice(s, last.e) });
    }
    run = []; count = 0; pending = 1;
  };
  for (const t of toks) {
    if (t.digits !== null) {
      if (t.mult) { pending = t.mult; run.push(t); continue; }
      count += t.digits.length * (t.digits.length === 1 ? pending : 1);
      pending = 1; run.push(t);
    } else if (t.sep && run.length) {
      // Two separators in a row (other than whitespace around a dash) still keep the run; a word ends it.
      run.push(t);
    } else flush();
  }
  flush();
}

/** Every piece of contact detail or off-platform steer in the text, in order, without overlaps. */
export function findContacts(text: string): ContactHit[] {
  if (!text) return [];
  const hits: ContactHit[] = [];
  collect(EMAIL_RE, text, 'email', hits);
  collect(EMAIL_SPOKEN_RE, text, 'email', hits);
  collect(EMAIL_PROVIDER_RE, text, 'email', hits);
  collect(URL_RE, text, 'link', hits, (m) => { try { return !OWN_DOMAINS.test(new URL(m.startsWith('http') ? m : `https://${m}`).hostname); } catch { return true; } });
  collect(DOMAIN_RE, text, 'link', hits, (m) => !OWN_DOMAINS.test(m.replace(/\s|\(dot\)|\[dot\]/gi, '.').replace(/\.+/g, '.').split('/')[0] ?? '') && !/^\d+(\.\d+)+$/.test(m));
  collect(HANDLE_RE, text, 'handle', hits);
  collect(APP_RE, text, 'app', hits);
  collect(OFF_RE, text, 'offplatform', hits);
  findPhones(text, hits);
  hits.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: ContactHit[] = [];
  for (const h of hits) {
    const last = merged[merged.length - 1];
    if (last && h.start < last.end) { if (h.end > last.end) { last.end = h.end; last.match = text.slice(last.start, last.end); } continue; }
    merged.push({ ...h });
  }
  return merged;
}

export const hasContacts = (text: string) => findContacts(text).length > 0;

export const REDACTED = '[contact details removed]';

/** Text with every hit replaced, for showing anything that reached the database before the filter existed. */
export function redactContacts(text: string | null | undefined): string {
  if (!text) return '';
  const hits = findContacts(text);
  if (!hits.length) return text;
  let out = '', at = 0;
  for (const h of hits) { out += text.slice(at, h.start) + REDACTED; at = h.end; }
  return out + text.slice(at);
}

const LABEL: Record<ContactKind, string> = {
  phone: 'a phone number', email: 'an email address', link: 'a link or web address', handle: 'a social media handle',
  app: 'a messaging app, social network or mobile-money account', offplatform: 'a request to talk or pay outside East Africa Discover',
};

/** One plain sentence explaining why text was refused, naming what to remove. */
export function contactMessage(hits: ContactHit[], what = 'Messages'): string {
  const kinds = [...new Set(hits.map((h) => h.kind))].map((k) => LABEL[k]);
  const list = kinds.length > 1 ? `${kinds.slice(0, -1).join(', ')} and ${kinds[kinds.length - 1]}` : kinds[0];
  return `${what} can’t include ${list}. To keep everyone protected, all contact stays on East Africa Discover. Please remove it and try again.`;
}

/** Check several fields at once; returns the refusal message or null. */
export function checkFields(fields: Record<string, string | null | undefined>, what = 'This'): string | null {
  const hits = Object.values(fields).flatMap((v) => findContacts(v ?? ''));
  return hits.length ? contactMessage(hits, what) : null;
}
