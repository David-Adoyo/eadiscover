"""Build the branded Supabase Auth email templates (docs/email-templates/*.html).
With --push, also uploads them and their subjects to the Supabase project via the Management API
(the request is authenticated by the environment; no key is read or printed here)."""
import json, subprocess, sys, pathlib

LOGO = 'https://mvlmdblcpsatgznixnac.supabase.co/storage/v1/object/public/public-media/brand/email-logo.jpg'
INK, CARD, LINE, IVORY, MUTED, GOLD, OCHRE = '#0b0f0e', '#131c19', '#26332e', '#f7f3ec', '#c9c3b8', '#e9cca8', '#c18b51'
SANS = "Helvetica Neue,Helvetica,Arial,sans-serif"
SERIF = "Georgia,'Times New Roman',serif"

def layout(kicker, title, accent, body, button=None, href=None, code=None, footnote=''):
    btn = f'''<tr><td style="padding:8px 0 28px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:999px;background:{OCHRE}">
      <a href="{href}" style="display:inline-block;padding:16px 34px;font-family:{SANS};font-size:13px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:{INK};text-decoration:none;border-radius:999px">{button} &rarr;</a>
    </td></tr></table></td></tr>
    <tr><td style="padding:0 0 24px;font-family:{SANS};font-size:12px;line-height:1.6;color:{MUTED}">Button not working? Copy this link into your browser:<br><a href="{href}" style="color:{GOLD};word-break:break-all">{href}</a></td></tr>''' if button else ''
    cd = f'''<tr><td style="padding:4px 0 28px"><div style="display:inline-block;padding:16px 26px;border:1px solid {LINE};border-radius:12px;font-family:{SANS};font-size:30px;font-weight:700;letter-spacing:8px;color:{IVORY}">{code}</div></td></tr>''' if code else ''
    return f'''<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><meta name="supported-color-schemes" content="dark light"><title>{title} {accent}</title></head>
<body style="margin:0;padding:0;background:{INK}">
<div style="display:none;max-height:0;overflow:hidden;color:{INK}">{kicker}: {title} {accent}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{INK}"><tr><td align="center" style="padding:36px 16px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
    <tr><td align="center" style="padding:0 0 28px"><img src="{LOGO}" width="200" alt="East Africa Discover" style="display:block;width:200px;height:auto;border:0"></td></tr>
    <tr><td style="background:{CARD};border:1px solid {LINE};border-radius:18px;padding:36px 32px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        <tr><td style="padding:0 0 14px;font-family:{SANS};font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:{GOLD}">&#8212;&nbsp; {kicker}</td></tr>
        <tr><td style="padding:0 0 18px;font-family:{SANS};font-size:28px;line-height:1.05;font-weight:800;letter-spacing:.5px;text-transform:uppercase;color:{IVORY}">{title} <span style="font-family:{SERIF};font-style:italic;font-weight:400;text-transform:none;letter-spacing:0;font-size:32px;color:{GOLD}">{accent}</span></td></tr>
        <tr><td style="padding:0 0 26px;font-family:{SANS};font-size:16px;line-height:1.6;color:{MUTED}">{body}</td></tr>
        {cd}{btn}
        <tr><td style="border-top:1px solid {LINE};padding:20px 0 0;font-family:{SANS};font-size:13px;line-height:1.6;color:{MUTED}">{footnote}</td></tr>
      </table>
    </td></tr>
    <tr><td align="center" style="padding:26px 12px 0;font-family:{SANS};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:{OCHRE}">Kenya &middot; Tanzania &middot; Zanzibar &middot; Uganda &middot; Rwanda</td></tr>
    <tr><td align="center" style="padding:10px 12px 0;font-family:{SANS};font-size:12px;line-height:1.6;color:#7d786f">East Africa Discover &middot; Trips from verified local partners<br>Sent to {{{{ .Email }}}} because of an action on <a href="{{{{ .SiteURL }}}}" style="color:#7d786f">our website</a>.</td></tr>
  </table>
</td></tr></table>
</body></html>'''

confirm = lambda t, n: f'{{{{ .SiteURL }}}}/auth/confirm?token_hash={{{{ .TokenHash }}}}&type={t}&next={n}'
ignore = 'Didn’t ask for this? You can ignore this email; nothing changes without the link.'
T = {
  'magic_link': ('Your East Africa Discover sign-in link', layout('Sign in', 'Welcome', 'back.', 'Tap the button to sign in to East Africa Discover. The link works once, on any device, and expires in an hour.', 'Sign in', confirm('email', '/account'), footnote=ignore)),
  'confirmation': ('Confirm your email for East Africa Discover', layout('Your account', 'Welcome to', 'East Africa.', 'Confirm your email address to finish creating your account. You’ll be able to save places, follow your trip requests and share moments after you travel.', 'Confirm my email', confirm('email', '/account'), footnote=ignore)),
  'recovery': ('Reset your East Africa Discover password', layout('Password', 'Choose a new', 'password.', 'Someone asked to reset the password for this account. Tap the button to choose a new one. The link works once and expires in an hour.', 'Set new password', confirm('recovery', '/reset-password/new'), footnote='Didn’t ask for this? Ignore this email and your password stays the same.')),
  'invite': ('You’re invited to East Africa Discover', layout('Invitation', 'You’re', 'invited.', 'You’ve been invited to join East Africa Discover. Accept the invitation to create your account, then choose a password.', 'Accept the invitation', confirm('invite', '/reset-password/new'), footnote='Not expecting this? You can ignore this email.')),
  'email_change': ('Confirm your new email for East Africa Discover', layout('Your account', 'Confirm your new', 'email.', 'Confirm that you want to change the email on your East Africa Discover account from {{ .Email }} to {{ .NewEmail }}.', 'Confirm the change', confirm('email_change', '/account'), footnote='Didn’t ask for this? Ignore this email and contact us; your email stays the same.')),
  'reauthentication': ('{{ .Token }} is your East Africa Discover code', layout('Security check', 'Your', 'code.', 'Enter this code to confirm it’s you. It expires shortly.', code='{{ .Token }}', footnote='Didn’t ask for a code? Someone may know your password: change it from your account.')),
  'password_changed_notification': ('Your East Africa Discover password was changed', layout('Security', 'Password', 'changed.', 'The password for your East Africa Discover account was just changed.', footnote='Wasn’t you? Reset your password from the sign-in page straight away and contact us.')),
  'email_changed_notification': ('Your East Africa Discover email was changed', layout('Security', 'Email', 'changed.', 'The email on your East Africa Discover account was changed from {{ .OldEmail }} to {{ .Email }}.', footnote='Wasn’t you? Contact us straight away.')),
}

out = pathlib.Path(__file__).resolve().parent.parent / 'docs' / 'email-templates'
out.mkdir(parents=True, exist_ok=True)
(out / 'magic-link.html').unlink(missing_ok=True)
for k, (subj, html) in T.items():
    (out / f'{k.replace("_", "-")}.html').write_text(f'<!-- Subject: {subj} -->\n' + html)

if '--push' in sys.argv:
    body = {}
    for k, (subj, html) in T.items():
        body[f'mailer_subjects_{k}'] = subj
        body[f'mailer_templates_{k}_content'] = html
    body['mailer_notifications_password_changed_enabled'] = True
    body['mailer_notifications_email_changed_enabled'] = True
    r = subprocess.run(['curl', '-s', '-X', 'PATCH', 'https://api.supabase.com/v1/projects/mvlmdblcpsatgznixnac/config/auth', '-H', 'content-type: application/json', '-d', json.dumps(body)], capture_output=True, text=True)
    d = json.loads(r.stdout)
    print('pushed' if 'mailer_subjects_magic_link' in d else d, d.get('mailer_subjects_magic_link'))
