import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { validateContact, type ContactInput } from '@/lib/contact';
import { site } from '@/lib/site';

export const runtime = 'nodejs';

// Best-effort rate limit per server instance (5 messages / 10 min / IP).
// For stricter limits across instances, use Vercel KV or Upstash.
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const clip = (s: unknown, max: number) => String(s ?? '').slice(0, max);

export async function POST(req: Request) {
  let body: Partial<ContactInput>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_request' }, { status: 400 });
  }

  // Honeypot: pretend success so bots learn nothing
  if (body.website) return NextResponse.json({ ok: true });

  const data: ContactInput = {
    name: clip(body.name, 120).trim(),
    email: clip(body.email, 200).trim(),
    company: clip(body.company, 160).trim(),
    projectType: clip(body.projectType, 40),
    budget: clip(body.budget, 40),
    timeline: clip(body.timeline, 40),
    message: clip(body.message, 5000).trim(),
    website: '',
    locale: body.locale === 'fr' ? 'fr' : 'en',
  };

  const errors = validateContact(data);
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (rateLimited(ip)) return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('[contact] RESEND_API_KEY is not set');
    return NextResponse.json({ ok: false, error: 'server' }, { status: 500 });
  }

  const resend = new Resend(apiKey);
  const to = process.env.CONTACT_TO_EMAIL || site.email;
  const from = process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>';

  const rows: [string, string][] = [
    ['Name', data.name],
    ['Email', data.email],
    ['Company', data.company || '—'],
    ['Project type', data.projectType],
    ['Budget', data.budget],
    ['Timeline', data.timeline],
    ['Language', data.locale.toUpperCase()],
  ];

  const html = `
    <div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#111">
      <h2 style="margin:0 0 16px">New project enquiry</h2>
      <table style="border-collapse:collapse">${rows
        .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#666">${k}</td><td style="padding:4px 0">${escape(v)}</td></tr>`)
        .join('')}</table>
      <p style="margin:24px 0 8px;color:#666">Message</p>
      <p style="white-space:pre-wrap;margin:0">${escape(data.message)}</p>
    </div>`;
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${data.message}`;

  try {
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: data.email,
      subject: `New enquiry: ${data.name}${data.company ? ` (${data.company})` : ''}`,
      html,
      text,
    });
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[contact] send failed', err);
    return NextResponse.json({ ok: false, error: 'server' }, { status: 502 });
  }
}
