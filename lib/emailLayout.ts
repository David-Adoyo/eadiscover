/**
 * The East Africa Discover email look: dark card, gold kicker, wide capitals with an
 * italic gold accent, ochre pill button. Table-based and inline-styled so it holds up
 * in Gmail, Outlook and Apple Mail. Kept in step with scripts/email-templates.py.
 */
export const EMAIL_LOGO = 'https://mvlmdblcpsatgznixnac.supabase.co/storage/v1/object/public/public-media/brand/email-logo.jpg';
const INK = '#201b16', CARD = '#2a231c', LINE = '#3f352a', IVORY = '#f7f3ec', MUTED = '#c9c3b8', GOLD = '#e9cca8', OCHRE = '#c18b51';
const SANS = 'Helvetica Neue,Helvetica,Arial,sans-serif';
const SERIF = "Georgia,'Times New Roman',serif";

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export type EmailParts = {
  kicker: string; title: string; accent: string;
  /** Body HTML: escape anything that came from a person before passing it in. */
  bodyHtml: string;
  button?: { label: string; href: string };
  code?: string;
  footnote?: string;
  to?: string;
  siteUrl: string;
};

export function brandEmail(p: EmailParts): string {
  const btn = p.button ? `<tr><td style="padding:8px 0 28px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:999px;background:${OCHRE}">
<a href="${esc(p.button.href)}" style="display:inline-block;padding:16px 34px;font-family:${SANS};font-size:13px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${INK};text-decoration:none;border-radius:999px">${esc(p.button.label)} &rarr;</a>
</td></tr></table></td></tr>
<tr><td style="padding:0 0 24px;font-family:${SANS};font-size:12px;line-height:1.6;color:${MUTED}">Button not working? Copy this link into your browser:<br><a href="${esc(p.button.href)}" style="color:${GOLD};word-break:break-all">${esc(p.button.href)}</a></td></tr>` : '';
  const code = p.code ? `<tr><td style="padding:4px 0 28px"><div style="display:inline-block;padding:16px 26px;border:1px solid ${LINE};border-radius:12px;font-family:${SANS};font-size:30px;font-weight:700;letter-spacing:8px;color:${IVORY}">${esc(p.code)}</div></td></tr>` : '';
  const foot = p.footnote ? `<tr><td style="border-top:1px solid ${LINE};padding:20px 0 0;font-family:${SANS};font-size:13px;line-height:1.6;color:${MUTED}">${esc(p.footnote)}</td></tr>` : '';
  const sentTo = p.to ? `Sent to ${esc(p.to)} because of an action on <a href="${esc(p.siteUrl)}" style="color:#7d786f">our website</a>.` : `<a href="${esc(p.siteUrl)}" style="color:#7d786f">${esc(p.siteUrl.replace(/^https?:\/\//, ''))}</a>`;
  return `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><meta name="supported-color-schemes" content="dark light"><title>${esc(p.title)} ${esc(p.accent)}</title></head>
<body style="margin:0;padding:0;background:${INK}">
<div style="display:none;max-height:0;overflow:hidden;color:${INK}">${esc(p.kicker)}: ${esc(p.title)} ${esc(p.accent)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${INK}"><tr><td align="center" style="padding:36px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td align="center" style="padding:0 0 28px"><a href="${esc(p.siteUrl)}"><img src="${EMAIL_LOGO}" width="200" alt="East Africa Discover" style="display:block;width:200px;height:auto;border:0"></a></td></tr>
<tr><td style="background:${CARD};border:1px solid ${LINE};border-radius:18px;padding:36px 32px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td style="padding:0 0 14px;font-family:${SANS};font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:${GOLD}">&#8212;&nbsp; ${esc(p.kicker)}</td></tr>
<tr><td style="padding:0 0 18px;font-family:${SANS};font-size:28px;line-height:1.05;font-weight:800;letter-spacing:.5px;text-transform:uppercase;color:${IVORY}">${esc(p.title)} <span style="font-family:${SERIF};font-style:italic;font-weight:400;text-transform:none;letter-spacing:0;font-size:32px;color:${GOLD}">${esc(p.accent)}</span></td></tr>
<tr><td style="padding:0 0 26px;font-family:${SANS};font-size:16px;line-height:1.6;color:${MUTED}">${p.bodyHtml}</td></tr>
${code}${btn}${foot}
</table></td></tr>
<tr><td align="center" style="padding:26px 12px 0;font-family:${SANS};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${OCHRE}">Kenya &middot; Tanzania &middot; Zanzibar &middot; Uganda &middot; Rwanda</td></tr>
<tr><td align="center" style="padding:10px 12px 0;font-family:${SANS};font-size:12px;line-height:1.6;color:#7d786f">East Africa Discover &middot; Trips from verified local partners<br>${sentTo}</td></tr>
</table></td></tr></table></body></html>`;
}

/** Turn plain text (paragraphs split by blank lines, bare URLs) into body HTML in the brand style. */
export function textToBodyHtml(text: string): string {
  return esc(text)
    .replace(/(https?:\/\/[^\s<]+)/g, `<a href="$1" style="color:${GOLD};word-break:break-all">$1</a>`)
    .split(/\n{2,}/)
    .map((para) => `<p style="margin:0 0 16px">${para.replace(/\n/g, '<br>')}</p>`)
    .join('');
}
