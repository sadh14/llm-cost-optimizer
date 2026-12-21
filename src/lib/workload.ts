import { z } from "zod";
import type { QualityNeed, TaskType, WorkloadLine } from "./types";
import { MODELS } from "./models";

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat assistant",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

export const QUALITY_LABELS: Record<QualityNeed, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

const modelIds = MODELS.map((m) => m.id) as [string, ...string[]];

export const lineSchema = z.object({
  id: z.string().min(1),
  modelId: z.enum(modelIds),
  requestsPerMonth: z.number().int().min(0).max(1_000_000_000),
  inputTokens: z.number().min(1).max(2_000_000),
  outputTokens: z.number().min(0).max(500_000),
  task: z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]),
  quality: z.enum(["frontier", "good_enough", "cheapest"]),
  prefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export const workloadSchema = z.object({
  lines: z.array(lineSchema).min(1).max(8),
});

export function newLine(): WorkloadLine {
  return {
    id: crypto.randomUUID(),
    modelId: "gpt-6-3-astra",
    requestsPerMonth: 40000,
    inputTokens: 1500,
    outputTokens: 300,
    task: "chat",
    quality: "good_enough",
    prefixShare: 0.5,
    batchableShare: 0,
  };
}