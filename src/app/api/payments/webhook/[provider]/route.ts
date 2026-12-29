import { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api-response";
import { getPaymentProvider, isPaymentProviderName } from "@/lib/payments";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ provider: string }>;
}

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const { provider: providerParam } = await context.params;
    const normalized = providerParam.toLowerCase();
    if (!isPaymentProviderName(normalized)) {
      return fail(`Unsupported payment provider: ${providerParam}`, 404);
    }

    const rawBody = await req.text();
    const provider = getPaymentProvider(normalized);
    const event = await provider.verifyWebhook(rawBody, req.headers);

    if (!event.verified) {
      return fail("Invalid webhook signature", 401);
    }

    return ok({ event });
  } catch (error) {
    console.error("[Payment Webhook Error]", error);
    return fail("Webhook processing failed", 500);
  }
}
