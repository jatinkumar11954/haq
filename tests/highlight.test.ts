import { expect, it } from "vitest";
import { findQuote } from "@/lib/client/highlight";

const line = (text: string, y: number) => ({ text, x: 0.1, y, width: 0.5, height: 0.02 });
const items = [line("First policy start date", 0.1), line("10 March 2023", 0.1), line("No break in", 0.2), line("cover. Renewed 10 March 2024", 0.3)];

it("finds a quote across table cells and wrapped lines", () => {
  expect(findQuote(items, "First policy start date 10 March 2023")).toHaveLength(2);
  const boxes = findQuote(items, "No break in cover.")!;
  expect(boxes.map((box) => box.y)).toEqual([0.2, 0.3]);
  expect(boxes[1].width).toBeLessThan(0.5);
});

it("does not guess when the quote is absent or appears twice", () => {
  expect(findQuote(items, "10 March 2025")).toBeNull();
  expect(findQuote(items, "10 March")).toBeNull();
  expect(findQuote(items, " ")).toBeNull();
});
