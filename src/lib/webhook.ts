export const DEFAULT_LEAD_WEBHOOK_URL =
  "https://api2.cursor.sh/automations/webhook/8b1a5557-ca24-5432-bbed-9d1f1f5abe18";

export type WebhookLead = {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  city: string;
  service_type: string;
  message: string;
  status: string;
  is_example: boolean;
};

export function webhookDestination(): string {
  return process.env.LEAD_WEBHOOK_URL?.trim() || DEFAULT_LEAD_WEBHOOK_URL;
}

export function shouldForwardLeadWebhook(): boolean {
  const explicitUrl = process.env.LEAD_WEBHOOK_URL?.trim() ?? "";
  const secret = process.env.LEAD_WEBHOOK_SECRET?.trim() ?? "";
  return secret !== "" || explicitUrl !== "";
}

export function webhookRequestHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  const secret = process.env.LEAD_WEBHOOK_SECRET?.trim() ?? "";
  if (secret !== "") {
    headers.authorization = `Bearer ${secret}`;
  }
  return headers;
}

export function forwardLeadWebhook(lead: WebhookLead): void {
  if (!shouldForwardLeadWebhook()) return;
  const url = webhookDestination();
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  fetch(parsed.toString(), {
    method: "POST",
    headers: webhookRequestHeaders(),
    body: JSON.stringify(lead),
    signal: controller.signal,
  })
    .catch(() => undefined)
    .finally(() => clearTimeout(timer));
}
