import { createHmac, hkdfSync, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { MAX_BILL_LINES, MAX_PAGES, MAX_QUOTE_LENGTH, MAX_VALUE_LENGTH } from "@/config/limits";
import { FACT_NAMES, FACT_STATES, LINE_KINDS, type FactName, type Facts } from "@/lib/facts";
import { SafeError } from "./errors";
import { geminiKey } from "./gemini";

const fact = z.strictObject({
  state: z.enum(FACT_STATES),
  value: z.string().max(MAX_VALUE_LENGTH).nullable(),
  page: z.number().int().min(1).max(MAX_PAGES).nullable(),
  quote: z.string().max(MAX_QUOTE_LENGTH).nullable(),
});
const line = z.strictObject({ ...fact.shape, label: z.string().max(MAX_VALUE_LENGTH), kind: z.enum(LINE_KINDS) });

/** Strict, so a verdict or anything else added to the facts is refused. */
export const factsSchema = z.strictObject({
  ...(Object.fromEntries(FACT_NAMES.map((name) => [name, fact])) as Record<FactName, typeof fact>),
  billLines: z.array(line).max(MAX_BILL_LINES),
});

/** The signing key comes from the Gemini key, so there is no second secret to manage. */
function sign(facts: Facts): Buffer {
  const key = Buffer.from(hkdfSync("sha256", geminiKey(), "", "haq-facts-seal-v1", 32));
  // Parsing puts the fields in one fixed order, so equal facts always give the same seal.
  return createHmac("sha256", key).update(JSON.stringify(factsSchema.parse(facts))).digest();
}

/** Marks facts as checked by this server. The browser holds them, because the server stores nothing. */
export const sealFacts = (facts: Facts): string => sign(facts).toString("base64url");

/** Refuses facts that were changed after Haq checked them. */
export function requireSeal(facts: Facts, seal: string): void {
  const given = Buffer.from(seal, "base64url");
  const expected = sign(facts);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw new SafeError("BAD_REQUEST");
}
