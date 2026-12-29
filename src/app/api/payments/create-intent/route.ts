import { NextRequest } from "next/server";
import { fail, ok, parseJsonBody } from "@/lib/api-response";
import {
  getDefaultPaymentProviderName,
  getPaymentProvider,
  isPaymentProviderName,
} from "@/lib/payments";
import type { PaymentProviderName } from "@/lib/payments/types";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await parseJsonBody<{
      provider?: string;
      amount?: number;
      currency?: string;
      orderNumber?: string;
      customerName?: string;
      customerEmail?: string;
      customerPhone?: string;
    }>(req);

    if (!body) {
      return fail("Invalid JSON body", 400);
    }

    const amount = Number(body.amount);
    if (Number.isNaN(amount) || amount <= 0) {
      return fail("Amount must be greater than zero", 400);
    }

    const orderNumber = body.orderNumber?.trim();
    if (!orderNumber) {
      return fail("orderNumber is required", 400);
    }

    const requested = (body.provider || "").toLowerCase();
    const providerName: PaymentProviderName = isPaymentProviderName(requested)
      ? requested
      : getDefaultPaymentProviderName();

    const provider = getPaymentProvider(providerName);
    if (!provider.isConfigured()) {
      return fail(
        `${provider.label} credentials are not configured in environment variables.`,
        503
      );
    }

    const intent = await provider.createIntent({
      amount,
      currency: body.currency || "USD",
      orderNumber,
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      customerPhone: body.customerPhone,
    });

    return ok({ intent }, 201);
  } catch (error) {
    console.error("[Payment Intent Error]", error);
    const message =
      error instanceof Error ? error.message : "Payment creation failed";
    return fail(message, 502);
  }
}
