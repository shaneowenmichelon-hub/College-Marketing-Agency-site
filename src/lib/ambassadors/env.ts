/** Where links in texts and emails should point. Preview always uses its own host. */
export function appUrl(): string {
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  const configured = process.env.APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  if (process.env.VERCEL_ENV === "production") return "https://collegiateagency.com";
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function loginUrl(): string {
  return `${appUrl()}/dashboard/login`;
}

export function questionnaireUrl(token: string): string {
  return `${appUrl()}/dashboard/questionnaire/${token}`;
}

export function campaignUrl(id: string): string {
  return `${appUrl()}/dashboard?campaign=${encodeURIComponent(id)}`;
}

export function applyLink(tag: string): string {
  const base = `${appUrl()}/become-an-ambassador?src=apply-link`;
  return tag ? `${base}&tag=${encodeURIComponent(tag)}` : base;
}

/** OTP plaintext may be shown only when Twilio is unset and this is not production. */
export function stubSecretsVisible(): boolean {
  if (process.env.VERCEL_ENV === "production") return false;
  return process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "development";
}

export function payoutsEnabled(): boolean {
  return process.env.STRIPE_PAYOUTS_ENABLED === "true";
}

export function stripeSecret(): string {
  return process.env.STRIPE_SECRET_KEY?.trim() || "";
}

export function stripeTestMode(): boolean {
  const key = stripeSecret();
  return key.startsWith("sk_test_") || key.startsWith("rk_test_");
}
