import { NextRequest, NextResponse } from "next/server";
import { RateLimitError, requestUnsubscribe, ValidationError } from "@/lib/waitlist/service";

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
    const result = await requestUnsubscribe(body, extractClientIp(request));
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { ok: false, message: error.message, fieldErrors: error.fieldErrors },
        { status: 400 },
      );
    }

    if (error instanceof RateLimitError) {
      return NextResponse.json({ ok: false, message: error.message }, { status: 429 });
    }

    console.error("POST /api/waitlist/unsubscribe-request error:", error);
    return NextResponse.json(
      {
        ok: false,
        message: "Unable to process your unsubscribe request right now. Please try again.",
      },
      { status: 500 },
    );
  }
}
