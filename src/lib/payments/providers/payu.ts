import crypto from "node:crypto";
import type {
  CreatePaymentIntentInput,
  PaymentIntentResult,
  PaymentProvider,
  WebhookEventResult,
} from "@/lib/payments/types";

function getPayUConfig() {
  const mode = process.env.PAYU_MODE === "live" ? "live" : "test";
  return {
    key: process.env.PAYU_MERCHANT_KEY || "",
    salt: process.env.PAYU_MERCHANT_SALT || "",
    checkoutUrl:
      mode === "live"
        ? "https://secure.payu.in/_payment"
        : "https://test.payu.in/_payment",
  };
}

export const payuProvider: PaymentProvider = {
  name: "payu",
  label: "PayU",
  description: "Hosted checkout with UPI, cards, EMI, and net banking",
  supportedCurrencies: ["INR", "USD"],

  isConfigured() {
    const cfg = getPayUConfig();
    return Boolean(cfg.key && cfg.salt);
  },

  async createIntent(
    input: CreatePaymentIntentInput
  ): Promise<PaymentIntentResult> {
    const { key, salt, checkoutUrl } = getPayUConfig();
    if (!key || !salt) {
      throw new Error(
        "PayU is not configured. Set PAYU_MERCHANT_KEY and PAYU_MERCHANT_SALT."
      );
    }

    const txnid = input.orderNumber.replace(/[^a-zA-Z0-9_-]/g, "") + Date.now();
    const amount = input.amount.toFixed(2);
    const productinfo = `Restro POS ${input.orderNumber}`;
    const firstname = input.customerName || "Walk-in";
    const email = input.customerEmail || "guest@restropos.local";

    const hashSequence = [
      key,
      txnid,
      amount,
      productinfo,
      firstname,
      email,
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      salt,
    ].join("|");

    const hash = crypto.createHash("sha512").update(hashSequence).digest("hex");

    return {
      provider: "payu",
      providerOrderId: txnid,
      checkoutUrl,
      status: "requires_action",
      raw: { key, txnid, amount, productinfo, firstname, email, hash },
    };
  },

  async verifyWebhook(rawBody: string): Promise<WebhookEventResult> {
    const { salt } = getPayUConfig();
    const params = new URLSearchParams(rawBody);
    const key = params.get("key") || "";
    const txnid = params.get("txnid") || "";
    const amount = params.get("amount") || "";
    const productinfo = params.get("productinfo") || "";
    const firstname = params.get("firstname") || "";
    const email = params.get("email") || "";
    const status = params.get("status") || "";
    const receivedHash = params.get("hash") || "";

    const reverseHashSeq = [
      salt,
      status,
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      email,
      firstname,
      productinfo,
      amount,
      txnid,
      key,
    ].join("|");

    let verified = false;
    if (salt && receivedHash) {
      const expected = crypto
        .createHash("sha512")
        .update(reverseHashSeq)
        .digest("hex");
      const a = Buffer.from(expected);
      const b = Buffer.from(receivedHash);
      verified = a.length === b.length && crypto.timingSafeEqual(a, b);
    }

    return {
      provider: "payu",
      verified,
      eventType: `payu.${status || "unknown"}`,
      providerOrderId: txnid || undefined,
      status:
        status === "success"
          ? "succeeded"
          : status === "failure"
            ? "failed"
            : "pending",
    };
  },
};
