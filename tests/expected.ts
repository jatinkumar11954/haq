import { expect } from "vitest";
import type { Checked } from "@/lib/facts";
import { compareSample } from "./compare-sample";

/** Compares every verdict and number that Expected_results.json gives for this file. */
export function expectSampleResult(file: string, checked: Checked) {
  const rows = compareSample(file, checked);
  expect(Object.fromEntries(rows.map(({ key, actual }) => [key, actual]))).toEqual(Object.fromEntries(rows.map(({ key, expected }) => [key, expected])));
}
