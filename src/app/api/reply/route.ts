import { z } from "zod";
import { planReply } from "@/lib/rules/reply";
import { answerAboutClaim } from "@/lib/server/claim-route";
import { SafeError } from "@/lib/server/errors";
import { factsSchema } from "@/lib/server/seal";
import { writeLetter } from "@/lib/server/write-letter";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const bodySchema = z.strictObject({ facts: factsSchema, seal: z.string().max(100) });

export function POST(request: Request) {
  return answerAboutClaim(request, "reply", bodySchema, (session, checked) => {
    const plan = planReply(checked.decision);
    // No letter to the insurer exists for a rejection that looks right, or for a cost check.
    if (plan.kind === "EXPLANATION" || plan.kind === "NONE") throw new SafeError("BAD_REQUEST");
    return writeLetter(session, plan, checked);
  });
}
