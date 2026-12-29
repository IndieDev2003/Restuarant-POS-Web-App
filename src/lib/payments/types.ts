export type PaymentProviderName = "stripe" | "paypal" | "razorpay" | "payu";

export interface CreatePaymentIntentInput {
  amount: number;
  currency: string;
  orderNumber: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  returnUrl?: string;
  cancelUrl?: string;
  metadata?: Record<string, string>;
}

export interface PaymentIntentResult {
  provider: PaymentProviderName;
  providerOrderId: string;
  clientSecret?: string;
  checkoutUrl?: string;
  status: "requires_action" | "pending" | "succeeded";
  raw?: Record<string, unknown>;
}

export interface WebhookEventResult {
  provider: PaymentProviderName;
  verified: boolean;
  eventType: string;
  providerOrderId?: string;
  orderNumber?: string;
  status?: "succeeded" | "failed" | "pending";
}

export interface PaymentProvider {
  readonly name: PaymentProviderName;
  readonly label: string;
  readonly description: string;
  readonly supportedCurrencies: string[];
  isConfigured(): boolean;
  createIntent(input: CreatePaymentIntentInput): Promise<PaymentIntentResult>;
  verifyWebhook(
    rawBody: string,
    headers: Headers
  ): Promise<WebhookEventResult>;
}
