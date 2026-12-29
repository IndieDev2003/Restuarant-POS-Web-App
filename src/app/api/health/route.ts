import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    success: true,
    status: "ok",
    service: "restro-pos-api",
    timestamp: new Date().toISOString(),
  });
}
