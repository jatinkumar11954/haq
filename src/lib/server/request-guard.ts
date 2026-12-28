import { SafeError } from "./errors";
import { allowVisitor, visitorOf, type RequestKind } from "./rate-limit";

/** Browsers set this header themselves, so another website cannot use visitors to run paid checks. */
function isFromAnotherSite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  return site !== null && site !== "same-origin";
}

/** Refuses unwanted requests before any upload is read. Returns who is asking, for further limits. */
export function guardRequest(request: Request, kind: RequestKind): string {
  if (isFromAnotherSite(request)) throw new SafeError("FORBIDDEN");
  const visitor = visitorOf(request);
  if (!allowVisitor(visitor, kind)) throw new SafeError("RATE_LIMITED");
  return visitor;
}
