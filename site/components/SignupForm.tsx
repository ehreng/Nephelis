'use client';

import React, { useId, useState } from 'react';

type Status = 'idle' | 'loading' | 'success' | 'error' | 'invalid';

// Pragmatic email check: one "@", no spaces, a dot in the domain.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function SignupForm({ variant = 'default' }: { variant?: 'default' | 'footer' }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const id = useId();
  const inputId = `crew-signal-email-${id}`;
  const feedbackId = `crew-signal-feedback-${id}`;
  const isFooter = variant === 'footer';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL_RE.test(value)) {
      setStatus('invalid');
      return;
    }

    setStatus('loading');

    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: value }),
      });

      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(result.error || 'Failed to subscribe');
      }

      // Confirmation stays visible until the visitor edits the field again.
      setStatus('success');
      setEmail('');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  }

  const buttonClass = isFooter
    ? 'px-6 py-3 bg-white text-black font-mono uppercase text-xs tracking-widest hover:bg-venus disabled:opacity-60 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-venus'
    : 'px-8 py-3 bg-venus text-black font-mono uppercase text-sm tracking-widest hover:bg-white disabled:opacity-60 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

  const align = isFooter ? 'text-left' : 'text-center';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Crew Signals email signup"
      className={isFooter ? 'w-full max-w-sm' : 'max-w-md mx-auto'}
    >
      <label
        htmlFor={inputId}
        className={isFooter ? 'sr-only' : 'block mb-2 text-[10px] font-mono uppercase tracking-widest text-foreground/60 text-center'}
      >
        Email address
      </label>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          id={inputId}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== 'idle' && status !== 'loading') setStatus('idle');
          }}
          placeholder="your@signal.earth"
          required
          aria-invalid={status === 'invalid' ? true : undefined}
          aria-describedby={feedbackId}
          className="flex-1 min-w-0 bg-black/60 border border-white/15 px-4 py-3 text-sm font-mono placeholder:text-gray-500 focus:outline-none focus:border-venus focus-visible:border-venus"
        />
        <button type="submit" disabled={status === 'loading'} className={buttonClass}>
          {status === 'loading' ? 'JOINING...' : 'SUBSCRIBE'}
        </button>
      </div>
      <div id={feedbackId} role="status" aria-live="polite" className={`mt-2 text-xs ${align}`}>
        {status === 'success' && (
          <p className="text-venus">Thanks — you&apos;re on the list. Expect signals from the clouds.</p>
        )}
        {status === 'invalid' && (
          <p className="text-red-400">Please enter a valid email address.</p>
        )}
        {status === 'error' && (
          <p className="text-red-400">Something went wrong. Please try again, or use the contact link below.</p>
        )}
      </div>
      <p className={`mt-2 text-[10px] text-foreground/50 ${align}`}>Low volume. No spam. Mission updates + crew calls.</p>
    </form>
  );
}
