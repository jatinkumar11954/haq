/** Gemini accepts 20 MB per inline request, and base64 adds a third. */
export const MAX_PAGES = 12;
export const MAX_PAGE_BYTES = 2 * 1024 * 1024;
export const MAX_TOTAL_BYTES = 14 * 1024 * 1024;
/** Size of a photo or PDF the user may pick, before it is shrunk on the device. */
export const MAX_PICKED_BYTES = 25 * 1024 * 1024;

/** Longest wait for an upload to arrive. */
export const UPLOAD_TIMEOUT_MS = 45_000;
/** How long the browser waits for a whole check: the upload, then both AI steps. */
export const CHECK_GIVE_UP_MS = 75_000;

/** Letters and questions send only checked facts, never pictures. */
export const MAX_JSON_BYTES = 400 * 1024;
export const JSON_TIMEOUT_MS = 10_000;
export const MAX_QUESTION_LENGTH = 300;
export const MAX_ANSWER_LENGTH = 1200;
export const MAX_LETTER_LENGTH = 3000;
/** How long the browser waits for a letter or an answer. */
export const WRITING_GIVE_UP_MS = 30_000;

export const WINDOW_MS = 10 * 60 * 1000;
export const DAY_MS = 24 * 60 * 60 * 1000;

/** Requests from one address. Several families can share a mobile network address, so these are not tight. */
export const VISITOR_LIMITS = {
  check: { perWindow: 10, perDay: 60 },
  reply: { perWindow: 10, perDay: 60 },
  ask: { perWindow: 30, perDay: 200 },
} as const;

/** AI spending for all visitors together, per server instance. */
export const PAID_LIMITS = {
  checking: { perWindow: 100, perDay: 1000 },
  writing: { perWindow: 200, perDay: 2000 },
} as const;

/** Each check can hold about 100 MB, so six fit safely in 1 GB. */
export const CHECKS_AT_ONCE = 6;
export const CHECKS_AT_ONCE_PER_VISITOR = 2;

/** Longest text accepted from the AI for one fact. A clause that lists many illnesses can be very long. */
export const MAX_QUOTE_LENGTH = 4000;
export const MAX_VALUE_LENGTH = 300;

export const MAX_BILL_LINES = 40;
