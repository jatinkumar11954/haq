import { analyzeClaim } from "@/lib/server/analyze";
import { reserveCheck } from "@/lib/server/busy";
import { codeOf, errorResponse } from "@/lib/server/error-response";
import { eventStream } from "@/lib/server/event-stream";
import { geminiClient } from "@/lib/server/gemini";
import { requirePaidCall } from "@/lib/server/rate-limit";
import { guardRequest } from "@/lib/server/request-guard";
import { readUpload } from "@/lib/server/uploads";

export const dynamic = "force-dynamic";
export const maxDuration = 90;

export async function POST(request: Request) {
  let release = () => {};
  try {
    const visitor = guardRequest(request, "check");
    const ai = geminiClient();
    release = reserveCheck(visitor);
    const upload = await readUpload(request);
    requirePaidCall("checking");

    // Stops paid work, and stops sending papers to Google, once the family closes or deletes the claim.
    const left = new AbortController();
    request.signal.addEventListener("abort", () => left.abort());
    return eventStream(
      async (send) => {
        try {
          const analysis = await analyzeClaim({ ai, signal: left.signal }, upload, (step) => send({ type: "progress", step }));
          send({ type: "result", analysis });
        } catch (error) {
          send({ type: "error", code: codeOf(error) });
        } finally {
          release();
        }
      },
      () => left.abort(),
    );
  } catch (error) {
    release();
    return errorResponse(error);
  }
}
