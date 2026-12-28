import type { AnalyzeEvent } from "@/lib/facts";

type Work = (send: (event: AnalyzeEvent) => void) => Promise<void>;

/** Sends one JSON message per line. `onClose` runs once if the browser leaves early. */
export function eventStream(work: Work, onClose: () => void): Response {
  const encoder = new TextEncoder();
  let open = true;
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      await work((event) => {
        if (open) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      });
      if (open) controller.close();
    },
    cancel() {
      open = false;
      onClose();
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
