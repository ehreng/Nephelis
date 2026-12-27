import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import {
  checkRateLimit,
  escapeHtml,
  isHoneypotTriggered,
  isValidEmail,
  isWithinLength,
  normalizeEmail,
  readOptionalString,
  readRequiredString,
  resetRateLimitStore,
  timingSafeTokenEqual,
} from './security.ts';

describe('escapeHtml', () => {
  it('escapes markup and quotes', () => {
    assert.equal(
      escapeHtml(`<script>alert("x")</script> & 'y'`),
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;'
    );
  });

  it('leaves plain text unchanged', () => {
    assert.equal(escapeHtml('Crew Member 12'), 'Crew Member 12');
  });
});

describe('email and length validation', () => {
  it('accepts ordinary addresses', () => {
    assert.equal(isValidEmail('crew@nephelisindustries.com'), true);
    assert.equal(normalizeEmail('  crew@example.com  '), 'crew@example.com');
  });

  it('rejects malformed or oversized addresses', () => {
    assert.equal(isValidEmail(''), false);
    assert.equal(isValidEmail('not-an-email'), false);
    assert.equal(isValidEmail('a@b'), false);
    assert.equal(isValidEmail('a@b.c'), true);
    assert.equal(isValidEmail('user@example..com'), false);
    assert.equal(isValidEmail('.user@example.com'), false);
    assert.equal(isValidEmail(`${'a'.repeat(250)}@x.com`), false);
    assert.equal(normalizeEmail(12), null);
  });

  it('enforces required and optional string limits', () => {
    assert.equal(readRequiredString('  Ada  ', 120), 'Ada');
    assert.equal(readRequiredString('', 120), null);
    assert.equal(readRequiredString('x'.repeat(121), 120), null);
    assert.equal(readOptionalString(undefined, 4000), '');
    assert.equal(readOptionalString('hello', 4000), 'hello');
    assert.equal(readOptionalString('x'.repeat(4001), 4000), null);
    assert.equal(isWithinLength('abcd', 4, 1), true);
    assert.equal(isWithinLength('abcde', 4, 1), false);
  });
});

describe('timingSafeTokenEqual', () => {
  it('accepts matching tokens and rejects mismatches', () => {
    assert.equal(timingSafeTokenEqual('ops-secret', 'ops-secret'), true);
    assert.equal(timingSafeTokenEqual('ops-secret', 'ops-secreT'), false);
    assert.equal(timingSafeTokenEqual('short', 'much-longer-token'), false);
    assert.equal(timingSafeTokenEqual('', 'ops-secret'), false);
    assert.equal(timingSafeTokenEqual('ops-secret', ''), false);
  });
});

describe('rate limiting', () => {
  afterEach(() => {
    resetRateLimitStore();
  });

  it('allows requests under the limit and then returns retry-after', () => {
    const now = 1_000_000;
    assert.equal(checkRateLimit('ip-a', 2, 10_000, now).ok, true);
    assert.equal(checkRateLimit('ip-a', 2, 10_000, now + 10).ok, true);
    const blocked = checkRateLimit('ip-a', 2, 10_000, now + 20);
    assert.equal(blocked.ok, false);
    if (!blocked.ok) {
      assert.equal(blocked.retryAfterSec >= 1, true);
    }
  });

  it('slides the window so later requests succeed', () => {
    const now = 2_000_000;
    assert.equal(checkRateLimit('ip-b', 1, 1_000, now).ok, true);
    assert.equal(checkRateLimit('ip-b', 1, 1_000, now + 100).ok, false);
    assert.equal(checkRateLimit('ip-b', 1, 1_000, now + 1_001).ok, true);
  });

  it('isolates buckets by key', () => {
    const now = 3_000_000;
    assert.equal(checkRateLimit('ip-c', 1, 5_000, now).ok, true);
    assert.equal(checkRateLimit('ip-d', 1, 5_000, now).ok, true);
    assert.equal(checkRateLimit('ip-c', 1, 5_000, now + 1).ok, false);
  });
});

describe('honeypot', () => {
  it('trips only when the trap field is filled', () => {
    assert.equal(isHoneypotTriggered(undefined), false);
    assert.equal(isHoneypotTriggered(''), false);
    assert.equal(isHoneypotTriggered('   '), false);
    assert.equal(isHoneypotTriggered('https://spam.test'), true);
  });
});
