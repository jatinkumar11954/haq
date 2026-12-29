import { describe, expect, it } from "vitest";
import { closeUp, findQuote } from "@/lib/client/highlight";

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

describe("closeUp", () => {
  it.each([
    ["the top edge", { x: 0.1, y: 0.01, width: 0.8, height: 0.02 }],
    ["the middle", { x: 0.2, y: 0.5, width: 0.3, height: 0.05 }],
    ["the bottom edge", { x: 0, y: 0.97, width: 1, height: 0.03 }],
    ["most of the page", { x: 0, y: 0.02, width: 1, height: 0.96 }],
  ])("keeps the marked words in view and stays on the page at %s", (_place, box) => {
    const view = closeUp([box]);
    expect(view.left).toBeLessThanOrEqual(box.x);
    expect(view.top).toBeLessThanOrEqual(box.y);
    expect(view.left + view.width).toBeGreaterThanOrEqual(box.x + box.width - 1e-9);
    expect(view.top + view.height).toBeGreaterThanOrEqual(box.y + box.height - 1e-9);
    expect(Math.min(view.left, view.top)).toBeGreaterThanOrEqual(0);
    expect(Math.max(view.left + view.width, view.top + view.height)).toBeLessThanOrEqual(1 + 1e-9);
  });
});
