import { CHECKS_AT_ONCE, CHECKS_AT_ONCE_PER_VISITOR } from "@/config/limits";
import { SafeError } from "./errors";

/** Checks running now, by visitor. Each one holds its page images in memory. */
const running = new Map<string, number>();

/** Reserves room for one check, so that large uploads cannot use up the server's memory. Call the result when done. */
export function reserveCheck(visitor: string): () => void {
  const mine = running.get(visitor) ?? 0;
  const all = [...running.values()].reduce((sum, count) => sum + count, 0);
  if (all >= CHECKS_AT_ONCE || mine >= CHECKS_AT_ONCE_PER_VISITOR) throw new SafeError("BUSY");
  running.set(visitor, mine + 1);

  let released = false;
  return () => {
    if (released) return;
    released = true;
    const left = (running.get(visitor) ?? 1) - 1;
    if (left > 0) running.set(visitor, left);
    else running.delete(visitor);
  };
}
