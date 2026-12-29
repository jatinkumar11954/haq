import { expect, it, vi } from "vitest";
import { callWithLimit } from "@/lib/server/gemini";

const refusal = (status: number) => Object.assign(new Error("refused"), { status });
const open = () => new AbortController().signal;

it.each([429, 503])("tries once more when Gemini says it is busy (%i)", async (status) => {
  const call = vi.fn().mockRejectedValueOnce(refusal(status)).mockResolvedValueOnce("read");
  await expect(callWithLimit(open(), 5000, call)).resolves.toBe("read");
  expect(call).toHaveBeenCalledTimes(2);
});

it("stops after the second refusal", async () => {
  const call = vi.fn().mockRejectedValue(refusal(503));
  await expect(callWithLimit(open(), 5000, call)).rejects.toMatchObject({ code: "BUSY" });
  expect(call).toHaveBeenCalledTimes(2);
});

it.each([400, 401, 403, 404, 500])("does not repeat a call that failed for another reason (%i)", async (status) => {
  const call = vi.fn().mockRejectedValue(refusal(status));
  await expect(callWithLimit(open(), 5000, call)).rejects.toBeDefined();
  expect(call).toHaveBeenCalledTimes(1);
});

it("sends nothing more once the family has deleted the claim", async () => {
  const page = new AbortController();
  const call = vi.fn().mockImplementation(async () => {
    setTimeout(() => page.abort(), 50);
    throw refusal(503);
  });
  await expect(callWithLimit(page.signal, 5000, call)).rejects.toMatchObject({ code: "CANCELLED" });
  await new Promise((resolve) => setTimeout(resolve, 900));
  expect(call).toHaveBeenCalledTimes(1);
});

it("keeps both tries inside one time limit", async () => {
  const call = vi.fn().mockRejectedValueOnce(refusal(503)).mockImplementationOnce(() => new Promise(() => {}));
  await expect(callWithLimit(open(), 1000, call)).rejects.toMatchObject({ code: "TIMEOUT" });
});
