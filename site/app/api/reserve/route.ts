import { NextRequest, NextResponse } from 'next/server';
import {
  addToAudience,
  autoReply,
  notifyTeam,
  reserveInterestAutoReply,
} from '@/lib/leads';
import {
  FIELD_LIMITS,
  escapeHtml,
  guardPublicForm,
  normalizeEmail,
  readJsonObject,
  readRequiredString,
} from '@/lib/security';

const ALLOWED_TYPES = new Set(['sponsor', 'legacy', 'dna']);

export async function POST(request: NextRequest) {
  try {
    const body = await readJsonObject(request);
    if (!body) {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const guard = await guardPublicForm(request, body, 'reserve');
    if (!guard.ok) {
      if (guard.silent) return NextResponse.json({ success: true });
      const headers = guard.retryAfterSec
        ? { 'Retry-After': String(guard.retryAfterSec) }
        : undefined;
      return NextResponse.json({ error: guard.error }, { status: guard.status, headers });
    }

    const name = readRequiredString(body.name, FIELD_LIMITS.name);
    const email = normalizeEmail(body.email);
    const type = readRequiredString(body.type, FIELD_LIMITS.tier);

    if (!name || !email || !type || !ALLOWED_TYPES.has(type)) {
      return NextResponse.json({ error: 'Valid name, email, and tier are required' }, { status: 400 });
    }

    const tierLabel =
      type === 'sponsor' || type === 'legacy'
        ? 'Balloon Engraving (Tier 1)'
        : 'DNA Capsule (Tier 2)';
    const tag = type === 'dna' ? 'tier2' : 'tier1';

    await addToAudience({
      email,
      firstName: name.split(' ')[0],
      tags: [tag, 'reserve-interest'],
    });

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const team = await notifyTeam({
      fromKind: 'reserves',
      replyTo: email,
      subject: `New Reserve Interest: ${tierLabel} from ${name}`,
      html: `
        <h2>New Reserve Interest</h2>
        <p><strong>Tier:</strong> ${tierLabel}</p>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Tag:</strong> ${tag}, reserve-interest</p>
        <p><strong>Submitted at:</strong> ${new Date().toISOString()}</p>
        <hr />
        <p>Interest-only (no payment yet). Follow up or wait for Stripe checkout.</p>
      `,
      text: `New Reserve Interest\n\nTier: ${tierLabel}\nName: ${name}\nEmail: ${email}\nAt: ${new Date().toISOString()}\n`,
    });

    if (!team.ok) {
      console.error('Resend team notify error:', team.error);
      return NextResponse.json(
        { error: typeof team.error === 'string' ? team.error : 'Failed to send email' },
        { status: 500 }
      );
    }

    const reply = reserveInterestAutoReply(name, tierLabel);
    const ar = await autoReply({
      to: email,
      fromKind: 'reserves',
      ...reply,
    });
    if (!ar.ok) {
      console.warn('Auto-reply failed (non-fatal):', ar.error);
    }

    return NextResponse.json({ success: true, id: team.id, auto_reply: ar.ok });
  } catch (err) {
    console.error('API error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
