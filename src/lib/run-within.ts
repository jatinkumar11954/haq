export class TimeLimitError extends Error {}
export class CancelledError extends Error {}

/**
 * Runs work that must stop on time, or as soon as it is cancelled.
 *
 * It uses a plain timer on purpose. In Node, AbortSignal.timeout and AbortSignal.any can be removed by
 * memory clean-up while they are still needed, and then the time limit never fires.
 */
export async function runWithin<T>(limitMs: number, cancelled: AbortSignal, work: (signal: AbortSignal) => PromiseLike<T>): Promise<T> {
  if (cancelled.aborted) throw new CancelledError();
  const controller = new AbortController();
  let stop!: (reason: Error) => void;
  const stopped = new Promise<never>((_, reject) => {
    stop = (reason) => {
      controller.abort(reason);
      reject(reason);
    };
  });
  const cancel = () => stop(new CancelledError());
  const timer = setTimeout(() => stop(new TimeLimitError()), limitMs);
  cancelled.addEventListener("abort", cancel);
  try {
    // The race ends the wait even if the work itself ignores the signal.
    return await Promise.race([work(controller.signal), stopped]);
  } finally {
    clearTimeout(timer);
    cancelled.removeEventListener("abort", cancel);
  }
}
