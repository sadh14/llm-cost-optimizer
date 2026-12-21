import { MODEL_BY_ID } from "./models";
import { QUALITY_LABELS, TASK_LABELS } from "./workload";
import type { LineResult, Tier, WorkloadLine } from "./types";

export const TIER_LABELS: Record<Tier, string> = {
  3: "Frontier",
  2: "Strong",
  1: "Basic",
};

export function usd(n: number): string {
  const digits = Math.abs(n) >= 100 ? 0 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

/** One deterministic sentence explaining a line's recommendation. */
export function explainLine(r: LineResult, line: WorkloadLine): string {
  const rec = MODEL_BY_ID[r.recommendedModelId];
  const parts: string[] = [];

  if (r.recommendedModelId !== r.currentModelId) {
    parts.push(
      `Switch to ${rec.name}: it meets your "${QUALITY_LABELS[line.quality]}" bar for ${TASK_LABELS[line.task].toLowerCase()} at lower list prices`,
    );
  } else if (line.quality === "frontier") {
    parts.push("You need frontier quality, so the model stays");
  } else {
    parts.push("Your model is already the cheapest that meets your quality bar");
  }

  const extras: string[] = [];
  if (r.routedToModelId) {
    extras.push(
      `route ${Math.round(r.routedShare * 100)}% of easy requests to ${MODEL_BY_ID[r.routedToModelId].name}`,
    );
  }
  if (r.savings.caching > 0.005) extras.push("cache the repeated prefix");
  if (r.savings.batch > 0.005) extras.push("batch what can wait 24 hours");
  if (extras.length) parts.push(`then ${extras.join(", ")}`);

  return parts.join(", ") + ".";
}