import { paypalProvider } from "@/lib/payments/providers/paypal";
import { payuProvider } from "@/lib/payments/providers/payu";
import { razorpayProvider } from "@/lib/payments/providers/razorpay";
import { stripeProvider } from "@/lib/payments/providers/stripe";
import type {
  PaymentProvider,
  PaymentProviderName,
} from "@/lib/payments/types";

const PROVIDER_REGISTRY: Record<PaymentProviderName, PaymentProvider> = {
  stripe: stripeProvider,
  paypal: paypalProvider,
  razorpay: razorpayProvider,
  payu: payuProvider,
};

export function isPaymentProviderName(
  value: string
): value is PaymentProviderName {
  return value in PROVIDER_REGISTRY;
}

export function getDefaultPaymentProviderName(): PaymentProviderName {
  const configured = (process.env.PAYMENT_PROVIDER || "stripe").toLowerCase();
  return isPaymentProviderName(configured) ? configured : "stripe";
}

export function getPaymentProvider(
  name?: PaymentProviderName
): PaymentProvider {
  return PROVIDER_REGISTRY[name ?? getDefaultPaymentProviderName()];
}

export function listPaymentProviders() {
  const activeDefault = getDefaultPaymentProviderName();
  return (Object.values(PROVIDER_REGISTRY) as PaymentProvider[]).map(
    (provider) => ({
      name: provider.name,
      label: provider.label,
      description: provider.description,
      supportedCurrencies: provider.supportedCurrencies,
      configured: provider.isConfigured(),
      isDefault: provider.name === activeDefault,
    })
  );
}
