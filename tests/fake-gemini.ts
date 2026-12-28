import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import type { ReadFacts } from "@/lib/server/read-papers";

/** `writing` is what the stand-in returns when a letter or an answer is asked for. */
type Behaviour = { reading: ReadFacts; writing?: object; probability?: (fact: string) => number; delayMs?: number; status?: string; httpStatus?: number; noProof?: boolean };
type Call = { path: string; body: Record<string, unknown> };

const NOTHING_USEFUL = { letter: "", canAnswer: false, answer: "" };

const asksForReading = (body: Record<string, unknown>) => JSON.stringify(body.response_format ?? "").includes("policyClause");

/** A local stand-in for Google's servers. The real SDK talks to it over HTTP. Tests only. */
export async function startFakeGemini(behaviour: Behaviour, port = 0) {
  const calls: Call[] = [];
  const server = createServer(async (request, response) => {
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk as Buffer);
    const body = JSON.parse(Buffer.concat(chunks).toString() || "{}");
    const path = request.url ?? "";
    calls.push({ path, body });
    if (behaviour.delayMs) await new Promise((resolve) => setTimeout(resolve, behaviour.delayMs));
    response.setHeader("Content-Type", "application/json");
    if (behaviour.httpStatus) {
      response.statusCode = behaviour.httpStatus;
      response.end(JSON.stringify({ error: { message: "Secret detail from Google" } }));
      return;
    }
    if (path.includes("/interactions")) {
      const text = JSON.stringify(asksForReading(body) ? behaviour.reading : (behaviour.writing ?? NOTHING_USEFUL));
      response.end(
        JSON.stringify({
          id: "fake",
          object: "interaction",
          model: body.model,
          status: behaviour.status ?? "completed",
          created: "2026-01-01T00:00:00Z",
          updated: "2026-01-01T00:00:00Z",
          steps: [{ type: "model_output", content: [{ type: "text", text }] }],
        }),
      );
    } else {
      const answers = Object.fromEntries(
        Object.keys(body.questions ?? {}).map((name) => {
          const noul = behaviour.probability?.(name) ?? 0.99;
          return [name, { type: "noul", noul, confidence: Math.max(noul, 1 - noul) }];
        }),
      );
      response.end(JSON.stringify(behaviour.noProof ? { usage: {} } : { answers, usage: {} }));
    }
  });
  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", resolve));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    calls,
    behaviour,
    close: () => {
      server.closeAllConnections();
      server.close();
    },
  };
}
