import { describe, expect, it } from "vitest";
import { decodeWorkload, encodeWorkload } from "./share";
import type { WorkloadLine } from "./types";

const line: WorkloadLine = {
  id: "a",
  modelId: "gpt-6-3-astra",
  requestsPerMonth: 40000,
  inputTokens: 1500,
  outputTokens: 300,
  task: "chat",
  quality: "good_enough",
  prefixShare: 0.5,
  batchableShare: 0,
};

describe("share codes", () => {
  it("round-trips a workload and is URL safe", () => {
    const code = encodeWorkload([line]);
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    const back = decodeWorkload(code);
    expect(back).not.toBeNull();
    expect(back?.[0]).toMatchObject({ modelId: "gpt-6-3-astra", requestsPerMonth: 40000 });
  });

  it("rejects garbage and oversized codes", () => {
    expect(decodeWorkload("not-a-code!!")).toBeNull();
    expect(decodeWorkload("a".repeat(5000))).toBeNull();
  });

  it("rejects a code that names an unknown model", () => {
    const code = encodeWorkload([{ ...line, modelId: "gpt-4" }]);
    expect(decodeWorkload(code)).toBeNull();
  });
});
