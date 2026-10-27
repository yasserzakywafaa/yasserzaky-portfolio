/**
 * One gate for every Notion API call in a function instance. Notion allows an average of ~3 requests
 * per second per integration (bursts are tolerated) and answers `429 rate_limited` with a Retry-After.
 * - token bucket: `ratePerSec` sustained, `burst` tokens so one full read (~32 calls) is not serialised;
 * - at most `concurrency` calls in flight;
 * - a rate_limited answer pauses the whole gate for Retry-After (or a backoff) and the call is retried;
 *   timeouts / 5xx get one retry.
 * No `server-only` import: unit-tested directly.
 */

export type LimiterOptions = {
  ratePerSec?: number;
  burst?: number;
  concurrency?: number;
  /** Retries of a rate_limited answer (each waits Retry-After). */
  maxRateLimitRetries?: number;
  /** Longest single Retry-After we are willing to wait (ms); longer -> fail now, the caller serves last good. */
  maxRetryAfterMs?: number;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
};

type ErrorLike = { code?: string; status?: number; headers?: unknown; message?: string } | null | undefined;

const realSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export const isRateLimited = (error: unknown) => {
  const e = error as ErrorLike;
  return e?.code === "rate_limited" || e?.status === 429;
};

const isRetryableOnce = (error: unknown) => {
  const e = error as ErrorLike;
  if (!e) return false;
  if (e.code === "notionhq_client_request_timeout" || e.code === "service_unavailable" || e.code === "internal_server_error") return true;
  return typeof e.status === "number" && e.status >= 500;
};

/** Retry-After in ms from a Notion APIResponseError (Headers object or plain record), if any. */
export const retryAfterMs = (error: unknown): number | null => {
  const h = (error as ErrorLike)?.headers;
  let raw: string | null | undefined;
  if (h && typeof (h as Headers).get === "function") raw = (h as Headers).get("retry-after");
  else if (h && typeof h === "object") raw = (h as Record<string, string | undefined>)["retry-after"];
  if (!raw) return null;
  const secs = Number(raw);
  if (Number.isFinite(secs)) return Math.max(0, secs * 1000);
  const at = Date.parse(raw);
  return Number.isFinite(at) ? Math.max(0, at - Date.now()) : null;
};

export const createLimiter = (opts: LimiterOptions = {}) => {
  const ratePerSec = opts.ratePerSec ?? 3;
  const burst = opts.burst ?? 20;
  const concurrency = opts.concurrency ?? 4;
  const maxRateLimitRetries = opts.maxRateLimitRetries ?? 3;
  const maxRetryAfterMs = opts.maxRetryAfterMs ?? 10_000;
  const now = opts.now ?? Date.now;
  const sleep = opts.sleep ?? realSleep;

  let tokens = burst;
  let refilledAt = now();
  let pausedUntil = 0;
  let active = 0;
  const waiters: (() => void)[] = [];
  const stats = { calls: 0, rateLimited: 0 };

  const refill = () => {
    const t = now();
    tokens = Math.min(burst, tokens + ((t - refilledAt) / 1000) * ratePerSec);
    refilledAt = t;
  };

  /** Resolves when a concurrency slot AND a token are available. */
  const acquire = async () => {
    if (active >= concurrency) await new Promise<void>((r) => waiters.push(r));
    active++;
    for (;;) {
      const t = now();
      if (t < pausedUntil) {
        await sleep(pausedUntil - t);
        continue;
      }
      refill();
      if (tokens >= 1) {
        tokens -= 1;
        return;
      }
      await sleep(Math.ceil(((1 - tokens) / ratePerSec) * 1000));
    }
  };

  const release = () => {
    active--;
    waiters.shift()?.();
  };

  const run = async <T,>(fn: () => Promise<T>): Promise<T> => {
    let rateLimitRetries = 0;
    let otherRetries = 0;
    for (;;) {
      await acquire();
      try {
        stats.calls++;
        return await fn();
      } catch (error) {
        if (isRateLimited(error) && rateLimitRetries < maxRateLimitRetries) {
          stats.rateLimited++;
          const wait = retryAfterMs(error) ?? 1000 * 2 ** rateLimitRetries;
          if (wait > maxRetryAfterMs) throw error;
          rateLimitRetries++;
          // Everyone backs off, not just this call: the limit is per integration.
          pausedUntil = Math.max(pausedUntil, now() + wait);
          tokens = 0;
          continue;
        }
        if (isRetryableOnce(error) && otherRetries < 1) {
          otherRetries++;
          await sleep(300);
          continue;
        }
        throw error;
      } finally {
        release();
      }
    }
  };

  return { run, stats, get active() { return active; } };
};

export type Limiter = ReturnType<typeof createLimiter>;
