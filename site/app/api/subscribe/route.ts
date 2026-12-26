import { NextRequest, NextResponse } from 'next/server';
import {
  addToAudience,
  autoReply,
  crewSignalAutoReply,
  notifyTeam,
} from '@/lib/leads';
import {
  escapeHtml,
  guardPublicForm,
  normalizeEmail,
  readJsonObject,
} from '@/lib/security';

export async function POST(request: NextRequest) {
  try {
    const body = await readJsonObject(request);
    if (!body) {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const guard = await guardPublicForm(request, body, 'subscribe');
    if (!guard.ok) {
      if (guard.silent) return NextResponse.json({ success: true });
      const headers = guard.retryAfterSec
        ? { 'Retry-After': String(guard.retryAfterSec) }
        : undefined;
      return NextResponse.json({ error: guard.error }, { status: guard.status, headers });
    }

    const email = normalizeEmail(body.email);
    if (!email) {
      return NextResponse.json({ error: 'A valid email is required' }, { status: 400 });
    }

    await addToAudience({
      email,
      tags: ['crew-signal'],
    });

    const safeEmail = escapeHtml(email);
    const team = await notifyTeam({
      fromKind: 'signals',
      replyTo: email,
      subject: `New Crew Signal Subscription: ${email}`,
      html: `
        <h2>New Subscription</h2>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Tag:</strong> crew-signal</p>
        <p><strong>Submitted at:</strong> ${new Date().toISOString()}</p>
        <hr />
        <p>Contact added to Resend audience (if configured).</p>
      `,
      text: `New Subscription\n\nEmail: ${email}\nAt: ${new Date().toISOString()}\n`,
    });

    if (!team.ok) {
      console.error('Resend error:', team.error);
      return NextResponse.json(
        { error: typeof team.error === 'string' ? team.error : 'Failed to send email' },
        { status: 500 }
      );
    }

    const reply = crewSignalAutoReply(email);
    const ar = await autoReply({
      to: email,
      fromKind: 'signals',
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
