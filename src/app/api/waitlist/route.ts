import { NextRequest, NextResponse } from "next/server";
import { joinWaitlist, RateLimitError, ValidationError } from "@/lib/waitlist/service";

export const runtime = "nodejs";

function extractClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  try {
    const result = await joinWaitlist(body, extractClientIp(request));
    const status = result.outcome === "pending_sent" ? 201 : 200;
    return NextResponse.json(result, { status });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        {
          ok: false,
          message: error.message,
          fieldErrors: error.fieldErrors,
        },
        { status: 400 },
      );
    }

    if (error instanceof RateLimitError) {
      return NextResponse.json({ ok: false, message: error.message }, { status: 429 });
    }

    console.error("POST /api/waitlist error:", error);
    return NextResponse.json(
      {
        ok: false,
        message: "We could not save your waitlist signup right now. Please try again shortly.",
      },
      { status: 500 },
    );
  }
}
