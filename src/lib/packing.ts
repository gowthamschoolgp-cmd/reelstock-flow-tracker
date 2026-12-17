// Packing and delivery maths, shared by the packing and delivery pages.

export const RETENTION_DAYS = 30;

export interface BundleLine {
  bundle_weight_kg: number;
  bundle_count: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function lineWeight(line: BundleLine): number {
  return round2(line.bundle_weight_kg * line.bundle_count);
}

export function packedWeight(lines: BundleLine[]): number {
  return round2(lines.reduce((sum, l) => sum + l.bundle_weight_kg * l.bundle_count, 0));
}

export function bundleCount(lines: BundleLine[]): number {
  return lines.reduce((sum, l) => sum + l.bundle_count, 0);
}

export interface PackingSummary {
  reelKg: number;
  packedKg: number;
  bundles: number;
  wastageKg: number;
  /** Reel weight minus packed weight minus wastage. Negative when over. */
  remainingKg: number;
  state: "matched" | "remaining" | "over";
}

/** All reels of one ml size are treated as a single reel. */
export function summarizePacking(
  reelWeights: number[],
  lines: BundleLine[],
  wastage: number[],
): PackingSummary {
  const reelKg = round2(reelWeights.reduce((a, b) => a + b, 0));
  const packedKg = packedWeight(lines);
  const wastageKg = round2(wastage.reduce((a, b) => a + b, 0));
  const remainingKg = round2(reelKg - packedKg - wastageKg);
  return {
    reelKg,
    packedKg,
    bundles: bundleCount(lines),
    wastageKg,
    remainingKg,
    state: remainingKg > 0 ? "remaining" : remainingKg < 0 ? "over" : "matched",
  };
}

export interface BundleStock {
  bundle_weight_kg: number;
  packed: number;
  delivered: number;
  remaining: number;
  remainingKg: number;
}

/** Packed bundles minus delivered bundles, per bundle weight. */
export function bundleStock(packed: BundleLine[], delivered: BundleLine[]): BundleStock[] {
  const map = new Map<number, BundleStock>();
  const row = (w: number) => {
    let r = map.get(w);
    if (!r) {
      r = { bundle_weight_kg: w, packed: 0, delivered: 0, remaining: 0, remainingKg: 0 };
      map.set(w, r);
    }
    return r;
  };
  for (const l of packed) row(l.bundle_weight_kg).packed += l.bundle_count;
  for (const l of delivered) row(l.bundle_weight_kg).delivered += l.bundle_count;
  return [...map.values()]
    .map((r) => {
      const remaining = r.packed - r.delivered;
      return { ...r, remaining, remainingKg: round2(remaining * r.bundle_weight_kg) };
    })
    .sort((a, b) => b.bundle_weight_kg - a.bundle_weight_kg);
}

/** Time left before delivered data is deleted, e.g. "29d 23h left" or "23hrs left". */
export function countdownLabel(deliveredAt: string | Date, now: Date): string {
  const end = new Date(deliveredAt).getTime() + RETENTION_DAYS * 24 * 60 * 60 * 1000;
  const ms = end - now.getTime();
  if (ms <= 0) return "Deleting now";
  const minutes = Math.floor(ms / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days >= 1) return `${days}d ${hours % 24}h left`;
  if (hours >= 1) return `${hours}hrs left`;
  return `${Math.max(minutes, 1)} min left`;
}

export function formatKg(n: number): string {
  return `${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(n)} kg`;
}
