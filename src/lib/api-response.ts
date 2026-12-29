import mongoose from "mongoose";
import { NextResponse } from "next/server";

export function ok<T extends Record<string, unknown>>(
  data: T,
  status = 200
): NextResponse {
  return NextResponse.json({ success: true, ...data }, { status });
}

export function fail(message: string, status = 400): NextResponse {
  return NextResponse.json({ success: false, message }, { status });
}

export function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id);
}

interface MongoErrorLike {
  name?: string;
  code?: number;
  message?: string;
  keyPattern?: Record<string, unknown>;
}

export function handleRouteError(error: unknown): NextResponse {
  const err = error as MongoErrorLike;

  if (err?.code === 11000) {
    const field = err.keyPattern ? Object.keys(err.keyPattern)[0] : "field";
    return fail(`A record with this ${field} already exists`, 409);
  }

  if (err?.name === "ValidationError") {
    return fail(err.message || "Validation failed", 400);
  }

  if (err?.name === "CastError") {
    return fail("Invalid identifier format", 400);
  }

  if (err?.message?.includes("MONGO_URI")) {
    return fail("Database configuration missing (MONGO_URI)", 500);
  }

  console.error("[API Error]", error);
  return fail("Internal server error", 500);
}

export async function parseJsonBody<T = Record<string, unknown>>(
  req: Request
): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}
