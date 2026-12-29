import crypto from "node:crypto";
import type {
  CreatePaymentIntentInput,
  PaymentIntentResult,
  PaymentProvider,
  WebhookEventResult,
} from "@/lib/payments/types";

function getStripeConfig() {
  return {
    secretKey: process.env.STRIPE_SECRET_KEY || "",
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
  };
}

function verifyStripeSignature(
  rawBody: string,
  sigHeader: string | null,
  webhookSecret: string
): boolean {
  if (!sigHeader || !webhookSecret) return false;
  const parts = Object.fromEntries(
    sigHeader.split(",").map((kv) => {
      const [k, v] = kv.split("=");
      return [k, v];
    })
  );
  const timestamp = parts.t;
  const expectedSig = parts.v1;
  if (!timestamp || !expectedSig) return false;

  const computed = crypto
    .createHmac("sha256", webhookSecret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  const a = Buffer.from(computed);
  const b = Buffer.from(expectedSig);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export const stripeProvider: PaymentProvider = {
  name: "stripe",
  label: "Stripe",
  description: "Cards, Apple Pay, Google Pay, and global payment intents",
  supportedCurrencies: ["USD", "EUR", "GBP", "INR", "CAD", "AUD"],

  isConfigured() {
    return Boolean(getStripeConfig().secretKey);
  },

  async createIntent(
    input: CreatePaymentIntentInput
  ): Promise<PaymentIntentResult> {
    const { secretKey } = getStripeConfig();
    if (!secretKey) {
      throw new Error("Stripe is not configured. Set STRIPE_SECRET_KEY.");
    }

    const params = new URLSearchParams({
      amount: String(Math.round(input.amount * 100)),
      currency: input.currency.toLowerCase(),
      "automatic_payment_methods[enabled]": "true",
      "metadata[orderNumber]": input.orderNumber,
    });
    if (input.customerEmail) {
      params.set("receipt_email", input.customerEmail);
    }

    const res = await fetch("https://api.stripe.com/v1/payment_intents", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const data = (await res.json()) as Record<string, unknown>;
    if (!res.ok) {
      const errObj = data.error as { message?: string } | undefined;
      throw new Error(errObj?.message || "Failed to create Stripe intent");
    }

    return {
      provider: "stripe",
      providerOrderId: String(data.id),
      clientSecret: String(data.client_secret || ""),
      status: "requires_action",
      raw: data,
    };
  },

  async verifyWebhook(
    rawBody: string,
    headers: Headers
  ): Promise<WebhookEventResult> {
    const { webhookSecret } = getStripeConfig();
    const verified = verifyStripeSignature(
      rawBody,
      headers.get("stripe-signature"),
      webhookSecret
    );

    const payload = JSON.parse(rawBody || "{}") as {
      type?: string;
      data?: { object?: { id?: string; metadata?: { orderNumber?: string } } };
    };
    const obj = payload.data?.object;
    const eventType = payload.type || "unknown";

    return {
      provider: "stripe",
      verified,
      eventType,
      providerOrderId: obj?.id,
      orderNumber: obj?.metadata?.orderNumber,
      status:
        eventType === "payment_intent.succeeded"
          ? "succeeded"
          : eventType === "payment_intent.payment_failed"
            ? "failed"
            : "pending",
    };
  },
};
