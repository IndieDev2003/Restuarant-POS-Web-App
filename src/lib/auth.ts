import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { bearer } from "better-auth/plugins/bearer";
import { getMongoDb, mongoClient } from "@/lib/mongodb";

function getTrustedOrigins(): string[] {
  const origins = [
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.ELECTRON_APP_ORIGIN,
    "http://localhost:3000",
    "app://restro-pos",
  ].filter((origin): origin is string => Boolean(origin && origin.trim()));

  return Array.from(new Set(origins));
}

export const auth = betterAuth({
  appName: "Restro POS",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret:
    process.env.BETTER_AUTH_SECRET ||
    "dev-only-change-me-in-production-min-32-chars",
  database: mongodbAdapter(getMongoDb(), {
    client: mongoClient,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh daily
  },
  trustedOrigins: getTrustedOrigins(),
  plugins: [
    // Next.js App Router cookie integration for web sessions
    nextCookies(),
    // Bearer token support for the planned Electron desktop client
    bearer(),
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
export type AuthUser = typeof auth.$Infer.Session.user;
