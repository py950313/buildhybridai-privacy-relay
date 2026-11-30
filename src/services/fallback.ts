// One cloud conversation that moves to a second model when the first is overloaded.
//
// Google sometimes answers "[500] This model is currently experiencing high demand" or does not
// answer at all for the larger model. Rather than show that error, the same masked text is sent
// once to the fallback model and the conversation stays there. Nothing else changes: the text
// handed to send() is the only text that goes out, to either model.

export interface ModelSession<H> {
  send(text: string): Promise<string>;
  /** Turns completed so far, in the shape open() accepts. A failed send adds nothing. */
  history(): Promise<H[]>;
}

export type OpenSession<H> = (model: string, history: H[], timeoutMs: number) => ModelSession<H>;

/** With a fallback available the first model gets less time, so a hang costs 30 s, not 60 s. */
export const PRIMARY_TIMEOUT_MS = 30_000;
export const CLOUD_TIMEOUT_MS = 60_000;

/** Server overload, quota or no answer: worth one try on another model. Auth and bad requests are not. */
export function isOverload(e: unknown): boolean {
  const msg = e instanceof Error ? `${e.name} ${e.message}` : String(e);
  return /\[(429|500|502|503|504)\b|\b(429|500|502|503|504)\b.*(error|unavailable|overload)|high demand|overloaded|unavailable|resource.exhausted|timeout|timed out|abort/i.test(msg);
}

export function fallbackChat<H>(primary: string, fallback: string | undefined, open: OpenSession<H>) {
  const canFall = !!fallback && fallback !== primary;
  let model = primary;
  let switched = false;
  let session = open(primary, [], canFall ? PRIMARY_TIMEOUT_MS : CLOUD_TIMEOUT_MS);
  return {
    get model() {
      return model;
    },
    async send(text: string): Promise<string> {
      try {
        return await session.send(text);
      } catch (e) {
        if (!canFall || switched || !isOverload(e)) throw e;
        const history = await session.history().catch(() => [] as H[]);
        switched = true;
        model = fallback;
        session = open(fallback, history, CLOUD_TIMEOUT_MS);
        return session.send(text);
      }
    },
  };
}
