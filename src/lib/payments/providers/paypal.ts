import type {
  CreatePaymentIntentInput,
  PaymentIntentResult,
  PaymentProvider,
  WebhookEventResult,
} from "@/lib/payments/types";

function getPayPalConfig() {
  const mode = process.env.PAYPAL_MODE === "live" ? "live" : "sandbox";
  return {
    clientId: process.env.PAYPAL_CLIENT_ID || "",
    clientSecret: process.env.PAYPAL_CLIENT_SECRET || "",
    baseUrl:
      mode === "live"
        ? "https://api-m.paypal.com"
        : "https://api-m.sandbox.paypal.com",
  };
}

async function getAccessToken(): Promise<string> {
  const { clientId, clientSecret, baseUrl } = getPayPalConfig();
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString(
    "base64"
  );

  const res = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const data = (await res.json()) as { access_token?: string; error_description?: string };
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || "PayPal OAuth failed");
  }
  return data.access_token;
}

export const paypalProvider: PaymentProvider = {
  name: "paypal",
  label: "PayPal",
  description: "PayPal wallet checkout, Pay Later, and Venmo (US)",
  supportedCurrencies: ["USD", "EUR", "GBP", "CAD", "AUD"],

  isConfigured() {
    const cfg = getPayPalConfig();
    return Boolean(cfg.clientId && cfg.clientSecret);
  },

  async createIntent(
    input: CreatePaymentIntentInput
  ): Promise<PaymentIntentResult> {
    if (!this.isConfigured()) {
      throw new Error(
        "PayPal is not configured. Set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET."
      );
    }

    const { baseUrl } = getPayPalConfig();
    const accessToken = await getAccessToken();

    const res = await fetch(`${baseUrl}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            reference_id: input.orderNumber,
            amount: {
              currency_code: input.currency.toUpperCase(),
              value: input.amount.toFixed(2),
            },
          },
        ],
      }),
    });

    const data = (await res.json()) as {
      id?: string;
      links?: Array<{ rel: string; href: string }>;
      message?: string;
    };
    if (!res.ok || !data.id) {
      throw new Error(data.message || "Failed to create PayPal order");
    }

    const approveUrl = data.links?.find((link) => link.rel === "approve")?.href;
    return {
      provider: "paypal",
      providerOrderId: data.id,
      checkoutUrl: approveUrl,
      status: "requires_action",
      raw: data as Record<string, unknown>,
    };
  },

  async verifyWebhook(
    rawBody: string,
    headers: Headers
  ): Promise<WebhookEventResult> {
    const hasSigHeaders = Boolean(
      headers.get("paypal-transmission-sig") &&
        headers.get("paypal-transmission-id")
    );
    const payload = JSON.parse(rawBody || "{}") as {
      event_type?: string;
      resource?: { id?: string; invoice_id?: string };
    };
    const eventType = payload.event_type || "unknown";

    return {
      provider: "paypal",
      verified: hasSigHeaders,
      eventType,
      providerOrderId: payload.resource?.id,
      orderNumber: payload.resource?.invoice_id,
      status: eventType.includes("COMPLETED")
        ? "succeeded"
        : eventType.includes("DENIED") || eventType.includes("FAILED")
          ? "failed"
          : "pending",
    };
  },
};
