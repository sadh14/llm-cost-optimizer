import { workloadSchema } from "./workload";
import type { WorkloadLine } from "./types";

const MAX_CODE_LENGTH = 4000;

/**
 * A share code is the workload itself (models, volumes, token counts), base64url
 * encoded. It never contains an email or company name, and needs no database read.
 */
export function encodeWorkload(lines: WorkloadLine[]): string {
  const compact = lines.map((l) => {
    const copy: Partial<WorkloadLine> = { ...l };
    delete copy.id;
    return copy;
  });
  return btoa(JSON.stringify(compact))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function decodeWorkload(code: string): WorkloadLine[] | null {
  try {
    if (!code || code.length > MAX_CODE_LENGTH) return null;
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const raw: unknown = JSON.parse(atob(padded));
    if (!Array.isArray(raw)) return null;
    const withIds = raw.map((l, i) => ({ ...(l as object), id: `line-${i}` }));
    const parsed = workloadSchema.safeParse({ lines: withIds });
    return parsed.success ? parsed.data.lines : null;
  } catch {
    return null;
  }
}
