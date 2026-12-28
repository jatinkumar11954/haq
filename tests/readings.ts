import { SAVED_FACTS, type SampleId } from "@/lib/demo/saved-facts";
import type { ReadFacts } from "@/lib/server/read-papers";
import { toReading } from "./case1-reading";

type SampleCase = { id: SampleId; file: string; photos: string[]; reading: ReadFacts };

const sample = (id: SampleId, file: string, photos: string[]): SampleCase => ({ id, file, photos, reading: toReading(SAVED_FACTS[id]) });

export const SAMPLE_CASES: SampleCase[] = [
  sample("wrong", "Case_1_wrong_rejection.pdf", ["Case_1_letter", "Case_1_policy", "Case_1_hospital"]),
  sample("valid", "Case_2_valid_rejection.pdf", ["Case_2_letter", "Case_2_policy", "Case_2_hospital"]),
  sample("papers", "Case_3_more_papers_needed.pdf", ["Case_3_letter", "Case_3_policy", "Case_3_hospital"]),
  sample("cost", "Case_4_room_rent_check.pdf", ["Case_4_policy", "Case_4_estimate"]),
];
