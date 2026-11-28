import { getRequestIP } from "@tanstack/start-server-core";

type RateLimitEntry = { count: number; resetsAt: number };

const globalForRateLimit = globalThis as unknown as {
  publicRateLimits?: Map<string, RateLimitEntry>;
};

const publicRateLimits = globalForRateLimit.publicRateLimits ?? new Map<string, RateLimitEntry>();
globalForRateLimit.publicRateLimits = publicRateLimits;

/**
 * A lightweight first line of defence for the public booking form. Deployments
 * that run multiple instances should also enforce an equivalent limit at the
 * CDN or load balancer, because in-memory counters are per process.
 */
function assertPublicRateLimit(scope: "reservation" | "order", maximum: number) {
  const now = Date.now();
  const ip = getRequestIP({ xForwardedFor: true }) ?? "unknown";
  const key = `${scope}:${ip}`;
  const existing = publicRateLimits.get(key);
  if (!existing || existing.resetsAt <= now) {
    publicRateLimits.set(key, { count: 1, resetsAt: now + 10 * 60_000 });
    return;
  }
  if (existing.count >= maximum) {
    throw new Error(
      `Too many ${scope} attempts. Please wait a few minutes or call the restaurant.`,
    );
  }
  existing.count += 1;
}

export function assertReservationRateLimit() {
  assertPublicRateLimit("reservation", 5);
}

export function assertOrderRateLimit() {
  assertPublicRateLimit("order", 3);
}
