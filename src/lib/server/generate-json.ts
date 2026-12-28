import { z } from "zod";
import { MODELS } from "@/config/models";
import { SafeError } from "./errors";
import { callWithLimit, type AiSession, type pageBlocks } from "./gemini";

type Task<T> = {
  instructions: string;
  /** Always data, never instructions. */
  input: (ReturnType<typeof pageBlocks>[number] | { type: "text"; text: string })[];
  schema: z.ZodType<T>;
  timeoutMs: number;
};

/**
 * The schema in the simplest form Google documents. Number limits and "anyOf" make a large schema too complex, and Google then refuses it.
 * The full schema still checks the answer.
 */
export function toGeminiSchema(schema: z.ZodType): Record<string, unknown> {
  const jsonSchema: Record<string, unknown> = {
    ...z.toJSONSchema(schema, {
      reused: "inline",
      override: ({ jsonSchema: node }) => {
        delete node.minimum;
        delete node.maximum;
        const [first, second, ...others] = node.anyOf ?? [];
        if (typeof first !== "object" || typeof second !== "object" || second.type !== "null" || others.length > 0) return;
        delete node.anyOf;
        Object.assign(node, first, { type: [first.type, "null"] });
      },
    }),
  };
  delete jsonSchema.$schema;
  return jsonSchema;
}

/** One unstored Gemini call whose answer must match the schema. */
export async function generateJson<T>({ ai, signal }: AiSession, { instructions, input, schema, timeoutMs }: Task<T>): Promise<T> {
  const interaction = await callWithLimit(signal, timeoutMs, (options) =>
    ai.interactions.create(
      {
        model: MODELS.read,
        store: false,
        system_instruction: instructions,
        input,
        response_format: { type: "text", mime_type: "application/json", schema: toGeminiSchema(schema) },
        generation_config: { thinking_level: "low" },
      },
      options,
    ),
  );
  if (interaction.status !== "completed" || !interaction.output_text) throw new SafeError("AI_UNAVAILABLE");
  try {
    return schema.parse(JSON.parse(interaction.output_text));
  } catch {
    throw new SafeError("AI_UNAVAILABLE");
  }
}
