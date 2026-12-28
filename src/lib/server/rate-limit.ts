import { DAY_MS, PAID_LIMITS, VISITOR_LIMITS, WINDOW_MS } from "@/config/limits";
import { SafeError } from "./errors";

export type RequestKind = keyof typeof VISITOR_LIMITS;
export type PaidKind = keyof typeof PAID_LIMITS;
type Limit = { perWindow: number; perDay: number };

/** Times of recent requests by counter name. Memory only, per server instance, and never logged. */
const recent = new Map<string, number[]>();

function forgetOldTimes(now: number): void {
  for (const [name, times] of recent) {
    const kept = times.filter((time) => now - time < DAY_MS);
    if (kept.length > 0) recent.set(name, kept);
    else recent.delete(name);
  }
}

function count(name: string, { perWindow, perDay }: Limit, now: number): boolean {
  const times = recent.get(name) ?? [];
  const inWindow = times.filter((time) => now - time < WINDOW_MS);
  if (inWindow.length >= perWindow || times.length >= perDay) return false;
  recent.set(name, [...times, now]);
  return true;
}

/** Limits how often one visitor may ask. */
export function allowVisitor(visitor: string, kind: RequestKind, now = Date.now()): boolean {
  forgetOldTimes(now);
  return count(`visitor ${kind} ${visitor}`, VISITOR_LIMITS[kind], now);
}

/** Limits what all visitors together may spend. Checking and writing have separate budgets, so neither can block the other. */
export function allowPaidCall(kind: PaidKind, now = Date.now()): boolean {
  forgetOldTimes(now);
  return count(`paid ${kind}`, PAID_LIMITS[kind], now);
}

/** Call only for a valid request, right before its first paid AI call. */
export function requirePaidCall(kind: PaidKind): void {
  if (!allowPaidCall(kind)) throw new SafeError("BUSY");
}

/** One home connection owns a whole /64 block of IPv6 addresses, so the block counts as one visitor. */
function visitorKey(address: string): string {
  if (!address.includes(":") || address.startsWith("::ffff:")) return address;
  const [head, tail = ""] = address.split("::");
  const start = head.split(":").filter(Boolean);
  const end = tail.split(":").filter(Boolean);
  const zeros = address.includes("::") ? Array<string>(Math.max(0, 8 - start.length - end.length)).fill("0") : [];
  return [...start, ...zeros, ...end].slice(0, 4).map((part) => part.replace(/^0+(?=.)/, "").toLowerCase()).join(":");
}

/** Cloud Run adds the real client address last. Earlier entries can be forged. */
export function visitorOf(request: Request): string {
  return visitorKey(request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown");
}
