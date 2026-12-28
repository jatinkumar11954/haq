import type { ErrorCode } from "@/lib/facts";

/** Carries only a safe code. Never put paper contents or upstream messages in it. */
export class SafeError extends Error {
  constructor(readonly code: ErrorCode) {
    super(code);
  }
}
