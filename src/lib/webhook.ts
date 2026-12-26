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

export function webhookRequestHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  const url = process.env.LEAD_WEBHOOK_URL?.trim() ?? "";
  const secret = process.env.LEAD_WEBHOOK_SECRET?.trim() ?? "";
  if (url !== "" && secret !== "") {
    headers.authorization = `Bearer ${secret}`;
  }
  return headers;
}

export function forwardLeadWebhook(lead: WebhookLead): void {
  const url = process.env.LEAD_WEBHOOK_URL?.trim() ?? "";
  if (url === "") return;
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
