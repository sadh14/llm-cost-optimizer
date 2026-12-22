import { ImageResponse } from "next/og";
import { computeReport } from "../../../../lib/engine";
import { usd } from "../../../../lib/explain";
import { MODELS } from "../../../../lib/models";
import { decodeWorkload } from "../../../../lib/share";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const lines = decodeWorkload(code);
  const report = lines ? computeReport(lines, MODELS) : null;
  const headline = report ? usd(report.annualSavings) : "TokenTrim";
  const detail = report
    ? `${usd(report.currentMonthly)} a month today, ${usd(report.optimisedMonthly)} optimised`
    : "Check if you are overpaying for LLM APIs";

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          background: "#064e3b",
          color: "white",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", fontSize: 40, fontWeight: 700 }}>TokenTrim</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 36, color: "#a7f3d0" }}>
            Potential LLM savings
          </div>
          <div style={{ display: "flex", fontSize: 150, fontWeight: 700 }}>{headline}</div>
          <div style={{ display: "flex", fontSize: 36 }}>per year</div>
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#d1fae5" }}>{detail}</div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
    },
  );
}
