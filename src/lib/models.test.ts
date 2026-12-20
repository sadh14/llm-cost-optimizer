import { describe, expect, it } from "vitest";
import { computeLine } from "./engine";
import { MODELS } from "./models";
import type { WorkloadLine } from "./types";

describe("model catalog", () => {
  it("has unique ids and covers at least six providers", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(MODELS.map((m) => m.provider)).size).toBeGreaterThanOrEqual(6);
  });

  it("has sane prices: cache read is cheaper than input, output >= input", () => {
    for (const m of MODELS) {
      expect(m.inputPerM).toBeGreaterThan(0);
      expect(m.outputPerM).toBeGreaterThanOrEqual(m.inputPerM);
      if (m.cacheReadPerM !== null) {
        expect(m.cacheReadPerM).toBeLessThan(m.inputPerM);
      }
    }
  });

  it("never reports a higher optimised cost than current for any model", () => {
    for (const m of MODELS) {
      const line: WorkloadLine = {
        id: m.id, modelId: m.id, requestsPerMonth: 50000,
        inputTokens: 2000, outputTokens: 300, task: "chat",
        quality: "good_enough", prefixShare: 0.6, batchableShare: 0.3,
      };
      const r = computeLine(line, MODELS);
      expect(r.optimisedMonthly).toBeLessThanOrEqual(r.currentMonthly + 1e-9);
    }
  });
});