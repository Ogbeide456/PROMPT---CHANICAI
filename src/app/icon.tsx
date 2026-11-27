import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const size = { width: 48, height: 48 };
export const contentType = "image/png";

export default function Icon() {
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
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoDataUri}
          alt="PromptChanic"
          width={48}
          height={48}
          style={{ objectFit: "contain" }}
        />
      </div>
    ),
    { ...size },
  );
}
