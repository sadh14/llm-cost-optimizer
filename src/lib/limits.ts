// In-memory limits. They reset when the serverless instance restarts, which is
// documented in ARCHITECTURE.md. Production upgrade: store counters in Supabase.
export const LIMITS = {
  perIpPerHour: 5,
  dailyCalls: 300, // worst case ~$0.011/call on Gemini Helium => under $4/day
};

const perIp = new Map<string, number[]>();
let day = "";
let dayCount = 0;

export function resetLimits(): void {
  perIp.clear();
  day = "";
  dayCount = 0;
}

export function checkLimits(
  ip: string,
  now: number = Date.now(),
): { ok: true } | { ok: false; reason: string } {
  const today = new Date(now).toISOString().slice(0, 10);
  if (day !== today) {
    day = today;
    dayCount = 0;
  }
  if (dayCount >= LIMITS.dailyCalls) {
    return {
      ok: false,
      reason: "The AI helper has hit today's limit. Please fill the form manually.",
    };
  }
  const recent = (perIp.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  if (recent.length >= LIMITS.perIpPerHour) {
    return { ok: false, reason: "Too many AI requests from your network. Try again later or use the form." };
  }
  recent.push(now);
  perIp.set(ip, recent);
  dayCount += 1;
  return { ok: true };
}