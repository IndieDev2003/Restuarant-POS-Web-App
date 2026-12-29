import crypto from "node:crypto";
import type {
  CreatePaymentIntentInput,
  PaymentIntentResult,
  PaymentProvider,
  WebhookEventResult,
} from "@/lib/payments/types";

function getRazorpayConfig() {
  return {
    keyId: process.env.RAZORPAY_KEY_ID || "",
    keySecret: process.env.RAZORPAY_KEY_SECRET || "",
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || "",
  };
}

export const razorpayProvider: PaymentProvider = {
  name: "razorpay",
  label: "Razorpay",
  description: "UPI, QR, cards, wallets, and net banking for India",
  supportedCurrencies: ["INR", "USD"],

  isConfigured() {
    const cfg = getRazorpayConfig();
    return Boolean(cfg.keyId && cfg.keySecret);
  },

  async createIntent(
    input: CreatePaymentIntentInput
  ): Promise<PaymentIntentResult> {
    const { keyId, keySecret } = getRazorpayConfig();
    if (!keyId || !keySecret) {
      throw new Error(
        "Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
      );
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(input.amount * 100),
        currency: input.currency.toUpperCase(),
        receipt: input.orderNumber,
      }),
    });

    const data = (await res.json()) as {
      id?: string;
      error?: { description?: string };
    };
    if (!res.ok || !data.id) {
      throw new Error(
        data.error?.description || "Failed to create Razorpay order"
      );
    }

    return {
      provider: "razorpay",
      providerOrderId: data.id,
      status: "requires_action",
      raw: data as Record<string, unknown>,
    };
  },

  async verifyWebhook(
    rawBody: string,
    headers: Headers
  ): Promise<WebhookEventResult> {
    const { webhookSecret } = getRazorpayConfig();
    const signature = headers.get("x-razorpay-signature") || "";

    let verified = false;
    if (webhookSecret && signature) {
      const expected = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");
      const a = Buffer.from(expected);
      const b = Buffer.from(signature);
      verified = a.length === b.length && crypto.timingSafeEqual(a, b);
    }

    const payload = JSON.parse(rawBody || "{}") as {
      event?: string;
      payload?: {
        payment?: { entity?: { order_id?: string; notes?: { orderNumber?: string } } };
      };
    };
    const eventType = payload.event || "unknown";
    const entity = payload.payload?.payment?.entity;

    return {
      provider: "razorpay",
      verified,
      eventType,
      providerOrderId: entity?.order_id,
      orderNumber: entity?.notes?.orderNumber,
      status: eventType.includes("captured")
        ? "succeeded"
        : eventType.includes("failed")
          ? "failed"
          : "pending",
    };
  },
};
