import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { BRAND_TOKENS } from "@/lib/brand/tokens";

export const runtime = "nodejs";
export const alt = "PromptChanic — Early Access Waitlist";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const logoBytes = fs.readFileSync(
    path.join(process.cwd(), "public", "brand", "promptchanic-logo.png"),
  );
  const logoDataUri = `data:image/png;base64,${logoBytes.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: `linear-gradient(180deg, ${BRAND_TOKENS.surfaceBrand} 0%, ${BRAND_TOKENS.bgPrimary} 100%)`,
          color: BRAND_TOKENS.textPrimary,
          padding: 64,
        }}
      >
        <div
          style={{
            display: "flex",
            borderRadius: 28,
            overflow: "hidden",
            border: `2px solid ${BRAND_TOKENS.accent}`,
            marginBottom: 32,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoDataUri}
            alt="PromptChanic logo"
            width={240}
            height={116}
            style={{ objectFit: "contain" }}
          />
        </div>
        <div
          style={{
            fontSize: 52,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            textAlign: "center",
            color: BRAND_TOKENS.textPrimary,
            marginBottom: 16,
          }}
        >
          Write Clearer Prompts. Master Every AI Tool.
        </div>
        <div
          style={{
            fontSize: 24,
            color: BRAND_TOKENS.neutral,
            textAlign: "center",
            maxWidth: 880,
          }}
        >
          Prompt Enhancer • Prompt Library • Prompt Skills Arena • AI Tool Shortcuts Hub
        </div>
      </div>
    ),
    { ...size },
  );
}
