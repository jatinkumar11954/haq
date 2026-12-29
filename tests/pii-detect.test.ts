import { describe, expect, it } from "vitest";
import type { TextItem } from "@/lib/client/highlight";
import { detectPiiBoxes, isProtectedClaimText, personalDetailBoxes } from "@/lib/client/pii-detect";

const item = (text: string, x: number, y: number, width = 0.2, height = 0.02): TextItem => ({
  text,
  x,
  y,
  width,
  height,
});

describe("on-device PII blackout detector", () => {
  it("detects patient names, policy numbers, and claim references from sample-style PDF rows", () => {
    const items: TextItem[] = [
      item("Date", 0.1, 0.1),
      item("5 October 2026", 0.35, 0.1),
      item("Claim reference", 0.1, 0.14),
      item("SAMPLE-CLM-001", 0.35, 0.14),
      item("Policyholder", 0.1, 0.18),
      item("Meera Sample", 0.35, 0.18),
      item("Policy number", 0.1, 0.22),
      item("SAMPLE-POL-001", 0.35, 0.22),
      item("Sum insured", 0.1, 0.26),
      item("Rs 5,00,000", 0.35, 0.26),
    ];

    const hits = detectPiiBoxes(items);
    expect(hits).toHaveLength(3);
    expect(hits.map((h) => h.kind)).toEqual(["id", "name", "id"]);
    expect(hits.map((h) => h.box.y)).toEqual([0.14, 0.18, 0.22]);
  });

  it("detects standalone Indian mobile numbers, emails, Aadhaar, PAN, and inline labels", () => {
    const items: TextItem[] = [
      item("Patient Name: Ravi Kumar", 0.1, 0.1, 0.4),
      item("Call +91 98765 43210 for queries", 0.1, 0.15, 0.4),
      item("family.help@example.in", 0.1, 0.2, 0.3),
      item("1234 5678 9012", 0.1, 0.25, 0.25),
      item("ABCDE1234F", 0.1, 0.3, 0.2),
    ];

    const hits = detectPiiBoxes(items);
    expect(hits).toHaveLength(5);
    expect(hits.map((h) => h.kind)).toEqual(["name", "contact", "contact", "id", "id"]);
    // Inline label masks only the value half, keeping the label readable.
    expect(hits[0].box.x).toBeGreaterThan(0.1);
  });

  it("never masks dates, rupee amounts, or policy clause numbers", () => {
    expect(isProtectedClaimText("10 March 2023")).toBe(true);
    expect(isProtectedClaimText("Rs 5,00,000")).toBe(true);
    expect(isProtectedClaimText("₹8,000")).toBe(true);
    expect(isProtectedClaimText("Clause 4.2(b)")).toBe(true);
    expect(isProtectedClaimText("5.1")).toBe(true);

    const items: TextItem[] = [
      item("First policy start date", 0.1, 0.1),
      item("10 March 2023", 0.35, 0.1),
      item("Admission date", 0.1, 0.14),
      item("4 October 2026", 0.35, 0.14),
      item("Room rent", 0.1, 0.18),
      item("Rs 8,000 per day", 0.35, 0.18),
      item("4.2(b) Listed conditions.", 0.1, 0.24),
    ];

    expect(detectPiiBoxes(items)).toEqual([]);
  });
});

describe("personalDetailBoxes", () => {
  it("covers the whole name with a margin, and leaves the date alone", () => {
    const items: TextItem[] = [
      { text: "Date", x: 0.1, y: 0.1, width: 0.1, height: 0.02 },
      { text: "5 October 2026", x: 0.35, y: 0.1, width: 0.2, height: 0.02 },
      { text: "Policyholder", x: 0.1, y: 0.18, width: 0.15, height: 0.02 },
      { text: "Meera Sample", x: 0.35, y: 0.18, width: 0.2, height: 0.02 },
    ];
    const boxes = personalDetailBoxes(items, 1000, 1400);
    expect(boxes).toHaveLength(1);
    const [box] = boxes;
    expect(box.x).toBeLessThan(350);
    expect(box.x + box.width).toBeGreaterThan(550);
    expect(box.y).toBeLessThan(252);
    expect(box.y + box.height).toBeGreaterThan(280);
  });
});
