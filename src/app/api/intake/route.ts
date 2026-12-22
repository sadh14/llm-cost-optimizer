import { NextResponse } from "next/server";
import { MAX_INPUT_CHARS, buildPrompt, intakeSchema, toLines } from "../../../lib/intake";
import { checkLimits } from "../../../lib/limits";

const FALLBACK = "The AI helper could not read that. Please fill in the form manually.";

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();

  let description = "";
  try {
    const body = (await req.json()) as { description?: unknown };
    description = String(body.description ?? "").trim();
  } catch {
    return NextResponse.json({ error: FALLBACK }, { status: 400 });
  }
  if (description.length < 10 || description.length > MAX_INPUT_CHARS) {
    return NextResponse.json(
      { error: `Please write between 10 and ${MAX_INPUT_CHARS} characters.` },
      { status: 400 },
    );
  }

  const limit = checkLimits(ip);
  if (!limit.ok) return NextResponse.json({ error: limit.reason }, { status: 429 });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: FALLBACK }, { status: 503 });

  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-helium:generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: buildPrompt(description) }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
            maxOutputTokens: 4000,
            thinkingConfig: { thinkingLevel: "minimal" },
          },
        }),
        signal: AbortSignal.timeout(12_000),
      },
    );
    if (!res.ok) return NextResponse.json({ error: FALLBACK }, { status: 502 });

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const parsed = intakeSchema.safeParse(JSON.parse(text));
    if (!parsed.success) return NextResponse.json({ error: FALLBACK }, { status: 502 });

    return NextResponse.json(toLines(parsed.data));
  } catch {
    return NextResponse.json({ error: FALLBACK }, { status: 502 });
  }
}