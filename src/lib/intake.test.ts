import { beforeEach, describe, expect, it } from "vitest";
import { intakeSchema, toLines } from "./intake";
import { LIMITS, checkLimits, resetLimits } from "./limits";

const good = {
  lines: [
    {
      modelId: "gpt-6-3-astra",
      requestsPerMonth: 40000,
      inputTokens: 1500,
      outputTokens: 300,
      task: "chat",
      quality: "good_enough",
      prefixShare: 0.6,
      batchableShare: 0,
      inferred: ["inputTokens"],
    },
  ],
};

describe("intake validation", () => {
  it("accepts well-formed LLM output", () => {
    expect(intakeSchema.safeParse(good).success).toBe(true);
  });

  it("rejects an unknown model id", () => {
    const bad = { lines: [{ ...good.lines[0], modelId: "gpt-4" }] };
    expect(intakeSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects out-of-range or malformed values", () => {
    const share = { lines: [{ ...good.lines[0], prefixShare: 1.7 }] };
    const text = { lines: [{ ...good.lines[0], requestsPerMonth: "lots" }] };
    expect(intakeSchema.safeParse(share).success).toBe(false);
    expect(intakeSchema.safeParse(text).success).toBe(false);
    expect(intakeSchema.safeParse({ lines: [] }).success).toBe(false);
  });

  it("assigns ids and records which fields were inferred", () => {
    const { lines, inferred } = toLines(intakeSchema.parse(good));
    expect(lines).toHaveLength(1);
    expect(inferred[lines[0].id]).toEqual(["inputTokens"]);
  });
});

describe("abuse limits", () => {
  beforeEach(() => resetLimits());

  it("blocks an IP after its hourly quota", () => {
    for (let i = 0; i < LIMITS.perIpPerHour; i++) {
      expect(checkLimits("1.1.1.1", 1_000).ok).toBe(true);
    }
    expect(checkLimits("1.1.1.1", 2_000).ok).toBe(false);
    expect(checkLimits("2.2.2.2", 2_000).ok).toBe(true);
  });

  it("stops everyone once the daily cap is reached", () => {
    for (let i = 0; i < LIMITS.dailyCalls; i++) checkLimits(`ip-${i}`, 5_000);
    expect(checkLimits("fresh-ip", 6_000).ok).toBe(false);
  });
});
