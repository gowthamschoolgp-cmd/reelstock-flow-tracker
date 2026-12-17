import { describe, expect, it } from "vitest";

import { bundleStock, countdownLabel, packedWeight, summarizePacking } from "@/lib/packing";

describe("packing rules", () => {
  it("multiplies bundle weight by bundle count: 50 kg x 500", () => {
    expect(packedWeight([{ bundle_weight_kg: 50, bundle_count: 500 }])).toBe(25000);
  });

  it("adds multiple lines: 50 kg x 2 and 10 kg x 2", () => {
    expect(
      packedWeight([
        { bundle_weight_kg: 50, bundle_count: 2 },
        { bundle_weight_kg: 10, bundle_count: 2 },
      ]),
    ).toBe(120);
  });

  it("shows the weight left to pack when it does not match the reel weight", () => {
    const s = summarizePacking([170], [{ bundle_weight_kg: 50, bundle_count: 2 }, { bundle_weight_kg: 10, bundle_count: 2 }], []);
    expect(s.remainingKg).toBe(50);
    expect(s.state).toBe("remaining");
  });

  it("merges reels of the same ml size and counts wastage", () => {
    const s = summarizePacking([100, 60], [{ bundle_weight_kg: 50, bundle_count: 3 }], [2, 3]);
    expect(s.reelKg).toBe(160);
    expect(s.packedKg).toBe(150);
    expect(s.wastageKg).toBe(5);
    expect(s.remainingKg).toBe(5);
  });

  it("matches when packed plus wastage equals the reel weight", () => {
    expect(summarizePacking([100], [{ bundle_weight_kg: 49, bundle_count: 2 }], [2]).state).toBe("matched");
  });
});

describe("delivery rules", () => {
  it("shows the stock that is packed but not delivered", () => {
    const stock = bundleStock(
      [{ bundle_weight_kg: 50, bundle_count: 500 }, { bundle_weight_kg: 50, bundle_count: 20 }],
      [{ bundle_weight_kg: 50, bundle_count: 200 }],
    );
    expect(stock).toEqual([
      { bundle_weight_kg: 50, packed: 520, delivered: 200, remaining: 320, remainingKg: 16000 },
    ]);
  });

  it("counts down 30 days from delivery", () => {
    const delivered = new Date("2026-01-01T00:00:00Z");
    expect(countdownLabel(delivered, new Date("2026-01-01T00:30:00Z"))).toBe("29d 23h left");
    expect(countdownLabel(delivered, new Date("2026-01-30T00:30:00Z"))).toBe("23hrs left");
    expect(countdownLabel(delivered, new Date("2026-01-31T00:00:00Z"))).toBe("Deleting now");
  });
});
