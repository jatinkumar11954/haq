import type { Decision, Facts } from "@/lib/facts";
import { decideRoomRent } from "./room-rent";
import { decideWaitingPeriod } from "./waiting-period";

/** A hospital estimate with no sign of a rejection letter is a cost question, not a rejection. */
function isCostCheck(facts: Facts): boolean {
  const noLetter = facts.insurerReason.state === "MISSING" && facts.insurerClause.state === "MISSING";
  return noLetter && (facts.billLines.length > 0 || facts.roomRent.state !== "MISSING");
}

/** Decides the verdict from proven facts only. AI output never chooses it. */
export function decide(facts: Facts): Decision {
  return isCostCheck(facts)
    ? { check: "ROOM_RENT", ...decideRoomRent(facts) }
    : { check: "WAITING_PERIOD", ...decideWaitingPeriod(facts) };
}
