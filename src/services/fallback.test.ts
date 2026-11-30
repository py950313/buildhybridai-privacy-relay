// Protects: when the larger cloud model is overloaded, the user still gets an answer, and the
// only text that leaves is the text handed to send() (already masked by the caller).
// Does not prove: that Google's real error strings keep their wording, or that the fallback model
// is itself available; both are checked by hand on the live site.
import { describe, expect, it } from 'vitest';
import { CLOUD_TIMEOUT_MS, fallbackChat, isOverload, PRIMARY_TIMEOUT_MS, type ModelSession } from './fallback';

type Turn = { role: string; text: string };

/** A fake back end: records every text each model received; models listed in `failing` throw. */
function backend(failing: Record<string, Error>) {
  const sent: { model: string; text: string }[] = [];
  const opened: { model: string; history: Turn[]; timeoutMs: number }[] = [];
  const open = (model: string, history: Turn[], timeoutMs: number): ModelSession<Turn> => {
    opened.push({ model, history: [...history], timeoutMs });
    const turns = [...history];
    return {
      async send(text) {
        sent.push({ model, text });
        if (failing[model]) throw failing[model];
        turns.push({ role: 'user', text }, { role: 'model', text: `${model}: ok` });
        return `${model}: ok`;
      },
      history: async () => turns,
    };
  };
  return { open, sent, opened };
}

// The message the live site showed on 2026-12-01, cut at 200 characters by the UI.
const HIGH_DEMAND = new Error(
  'AI: Error fetching from https://firebasevertexai.googleapis.com/v1beta/projects/p/models/gemini-3.5-flash:generateContent: [500 ] This model is currently experiencing high demand',
);

describe('isOverload', () => {
  // Fails if an overload stops being recognised (the user would see the raw error again) or if
  // an auth/validation error starts being retried (masking a real configuration problem).
  it('recognises overload, quota and no-answer errors', () => {
    expect(isOverload(HIGH_DEMAND)).toBe(true);
    expect(isOverload(new Error('[503 ] The model is overloaded. Please try again later.'))).toBe(true);
    expect(isOverload(new Error('[429 ] Resource exhausted'))).toBe(true);
    expect(isOverload(new DOMException('The operation was aborted.', 'AbortError'))).toBe(true);
    expect(isOverload(new Error('Request timed out'))).toBe(true);
  });
  it('does not treat auth or bad-request errors as overload', () => {
    expect(isOverload(new Error('[401 ] Firebase App Check token is invalid.'))).toBe(false);
    expect(isOverload(new Error('[403 ] Permission denied'))).toBe(false);
    expect(isOverload(new Error('[400 ] Invalid argument'))).toBe(false);
    expect(isOverload(new Error('[404 ] models/gemini-x is not found'))).toBe(false);
  });
});

describe('fallbackChat', () => {
  // Fails if an overloaded first model still surfaces as an error, or if anything other than the
  // caller's text is sent to either model.
  it('answers from the fallback model when the first is overloaded, sending the same text', async () => {
    const b = backend({ big: HIGH_DEMAND });
    const chat = fallbackChat('big', 'small', b.open);
    expect(chat.model).toBe('big');
    await expect(chat.send('hi [PERSON_1]')).resolves.toBe('small: ok');
    expect(chat.model).toBe('small');
    expect(b.sent).toEqual([{ model: 'big', text: 'hi [PERSON_1]' }, { model: 'small', text: 'hi [PERSON_1]' }]);
    expect(b.opened.map((o) => o.timeoutMs)).toEqual([PRIMARY_TIMEOUT_MS, CLOUD_TIMEOUT_MS]);
  });

  // Fails if follow-ups go back to the overloaded model or the earlier turns are dropped.
  it('stays on the fallback and carries the conversation over', async () => {
    const failing: Record<string, Error> = {};
    const b = backend(failing);
    const chat = fallbackChat('big', 'small', b.open);
    await chat.send('first');
    failing.big = HIGH_DEMAND;
    await expect(chat.send('second')).resolves.toBe('small: ok');
    expect(b.opened[1].history.map((t) => t.text)).toEqual(['first', 'big: ok']);
    delete failing.big;
    await chat.send('third');
    expect(b.sent.map((s) => s.model)).toEqual(['big', 'big', 'small', 'small']);
  });

  // Fails if an App Check or validation error is hidden behind a silent retry.
  it('does not fall back on errors that are not overload', async () => {
    const b = backend({ big: new Error('[401 ] Firebase App Check token is invalid.') });
    const chat = fallbackChat('big', 'small', b.open);
    await expect(chat.send('x')).rejects.toThrow('401');
    expect(b.sent).toEqual([{ model: 'big', text: 'x' }]);
    expect(chat.model).toBe('big');
  });

  // Fails if two overloaded models cause more than one retry (an endless loop for the user).
  it('tries the fallback once and reports its error', async () => {
    const b = backend({ big: HIGH_DEMAND, small: new Error('[503 ] overloaded') });
    const chat = fallbackChat('big', 'small', b.open);
    await expect(chat.send('x')).rejects.toThrow('503');
    await expect(chat.send('x')).rejects.toThrow('503');
    expect(b.sent.map((s) => s.model)).toEqual(['big', 'small', 'small']);
  });

  // Fails if a missing or identical fallback is "retried", doubling the wait for nothing.
  it('does nothing extra without a distinct fallback model', async () => {
    for (const fb of [undefined, 'big']) {
      const b = backend({ big: HIGH_DEMAND });
      const chat = fallbackChat('big', fb, b.open);
      await expect(chat.send('x')).rejects.toThrow('high demand');
      expect(b.sent).toHaveLength(1);
      expect(b.opened[0].timeoutMs).toBe(CLOUD_TIMEOUT_MS);
    }
  });
});
