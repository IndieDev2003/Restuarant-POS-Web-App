import { NextResponse } from "next/server";
import {
  getDefaultPaymentProviderName,
  listPaymentProviders,
} from "@/lib/payments";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    success: true,
    defaultProvider: getDefaultPaymentProviderName(),
    providers: listPaymentProviders(),
  });
}
