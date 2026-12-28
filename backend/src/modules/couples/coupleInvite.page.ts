import { NextFunction, Request, Response } from 'express';
import os from 'os';
import { env } from '../../config/env';
import { AppError } from '../../utils/appError';
import { describeInvite } from './coupleInvite.service';

/** This computer's address on the Wi-Fi, for trying invitations out before the server is online. */
function lanAddress(): string | undefined {
  const addresses = Object.entries(os.networkInterfaces())
    .filter(([name]) => !/virtual|vethernet|vmware|docker|wsl|loopback/i.test(name))
    .flatMap(([, list]) => list ?? [])
    .filter((item) => item.family === 'IPv4' && !item.internal)
    .map((item) => item.address);
  return addresses.find((address) => address.startsWith('192.168.')) ?? addresses[0];
}

/** Where the link points. Set PUBLIC_URL once the server has an address of its own. */
export function inviteUrl(req: Request, token: string): string {
  if (env.publicUrl) return `${env.publicUrl}/invite/${token}`;
  const host = req.get('host') ?? `localhost:${env.port}`;
  // Only this phone understands "localhost". Its partner needs an address both can reach.
  const local = /^(localhost|127\.0\.0\.1|10\.0\.2\.2)(?=:|$)/;
  return `${req.protocol}://${host.replace(local, (own) => lanAddress() ?? own)}/invite/${token}`;
}

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (text: string) => text.replace(/[&<>"']/g, (char) => ENTITIES[char]);

const page = (title: string, body: string) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
<meta property="og:title" content="${title}">
<meta property="og:description" content="Together, a private space for two.">
<style>
  :root { color-scheme: light dark; --page: #fbf6f2; --ink: #38263d; --soft: #77657f; --line: #ddcbd8; --rose: #c23a78; }
  @media (prefers-color-scheme: dark) { :root { --page: #1f1228; --ink: #fff4fa; --soft: #cdb3d6; --line: #5c4468; --rose: #ff9dbe; } }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; min-height: 100dvh; display: grid; align-items: center; justify-items: center; padding: 32px 24px; background: var(--page); color: var(--ink); font: 400 17px/1.55 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { width: 100%; max-width: 400px; }
  .brand { margin: 0 0 40px; color: var(--soft); font-size: 15px; }
  h1 { margin: 0 0 14px; font: 400 clamp(32px, 9vw, 42px)/1.18 Georgia, "Noto Serif", serif; text-wrap: balance; overflow-wrap: anywhere; }
  p { margin: 0; color: var(--soft); }
  a.open { display: block; margin: 34px 0 0; padding: 16px 20px; border-radius: 999px; background: #a63c7c; color: #fff; text-align: center; text-decoration: none; font-weight: 600; }
  a.open:focus-visible { outline: 3px solid var(--rose); outline-offset: 3px; }
  .backup { margin-top: 40px; padding-top: 22px; border-top: 1px solid var(--line); font-size: 15px; }
  .backup a { color: var(--rose); }
  .code { display: block; margin-top: 10px; color: var(--ink); font: 400 26px/1.3 Georgia, "Noto Serif", serif; letter-spacing: .12em; user-select: all; }
</style>
</head>
<body><main><p class="brand">Together</p>${body}</main></body>
</html>`;

/** What opens when the link is tapped on a phone. It only looks, so link previews never use up the invitation. */
export async function invitePage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    res.set('Cache-Control', 'no-store');
    const token = String(req.params.token);
    const { inviterName, inviteCode } = await describeInvite(token);
    const name = escape(inviterName);
    const install = env.appDownloadUrl
      ? `<a href="${escape(env.appDownloadUrl)}">Get the app</a>, then come back and tap the button again.`
      : 'Install it first, then come back and tap the button again.';
    res.type('html').send(
      page(
        `${name} invited you to Together`,
        `<h1>${name} is waiting for you.</h1>
<p>Accept, and the two of you share one private space for messages, games, films and memories.</p>
<a class="open" href="together://invite/${token}">Open in Together</a>
<p class="backup">Don't have the app yet? ${install}<br><br>You can also enter this code in the app:<span class="code">${escape(inviteCode)}</span></p>`,
      ),
    );
  } catch (error) {
    if (!(error instanceof AppError)) return next(error);
    res.status(404).type('html').send(page('This invitation has ended', '<h1>This invitation has ended.</h1><p>It was already used, or it is more than seven days old. Ask your partner to send you a new link.</p>'));
  }
}
