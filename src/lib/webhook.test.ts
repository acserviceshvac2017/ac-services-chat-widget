import assert from "node:assert/strict";
import { createServer } from "node:http";
import { afterEach, test } from "node:test";
import {
  DEFAULT_LEAD_WEBHOOK_URL,
  forwardLeadWebhook,
  shouldForwardLeadWebhook,
  webhookDestination,
  webhookRequestHeaders,
} from "./webhook.ts";

const originalUrl = process.env.LEAD_WEBHOOK_URL;
const originalSecret = process.env.LEAD_WEBHOOK_SECRET;

afterEach(() => {
  if (originalUrl === undefined) delete process.env.LEAD_WEBHOOK_URL;
  else process.env.LEAD_WEBHOOK_URL = originalUrl;
  if (originalSecret === undefined) delete process.env.LEAD_WEBHOOK_SECRET;
  else process.env.LEAD_WEBHOOK_SECRET = originalSecret;
});

test("falls back to the baked-in webhook URL when LEAD_WEBHOOK_URL is unset", () => {
  delete process.env.LEAD_WEBHOOK_URL;
  assert.equal(webhookDestination(), DEFAULT_LEAD_WEBHOOK_URL);
});

test("does not forward when neither secret nor explicit URL is set", () => {
  delete process.env.LEAD_WEBHOOK_URL;
  delete process.env.LEAD_WEBHOOK_SECRET;
  assert.equal(shouldForwardLeadWebhook(), false);
});

test("forwards when only the secret is set", () => {
  delete process.env.LEAD_WEBHOOK_URL;
  process.env.LEAD_WEBHOOK_SECRET = "routine-webhook-key";
  assert.equal(shouldForwardLeadWebhook(), true);
  assert.equal(webhookDestination(), DEFAULT_LEAD_WEBHOOK_URL);
});

test("adds a Bearer token whenever the secret is present", () => {
  delete process.env.LEAD_WEBHOOK_URL;
  process.env.LEAD_WEBHOOK_SECRET = "routine-webhook-key";
  assert.deepEqual(webhookRequestHeaders(), {
    "content-type": "application/json",
    authorization: "Bearer routine-webhook-key",
  });
});

test("omits Authorization when the webhook secret is unset", () => {
  process.env.LEAD_WEBHOOK_URL = "https://example.test/webhook";
  delete process.env.LEAD_WEBHOOK_SECRET;
  assert.equal(shouldForwardLeadWebhook(), true);
  assert.deepEqual(webhookRequestHeaders(), { "content-type": "application/json" });
});

test("POSTs the lead with a Bearer token and does not throw if the webhook fails", async () => {
  const received: { authorization?: string; body?: string } = {};
  const server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(chunk as Buffer));
    req.on("end", () => {
      received.authorization = req.headers.authorization;
      received.body = Buffer.concat(chunks).toString("utf8");
      res.statusCode = 500;
      res.end("nope");
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("missing port");

  process.env.LEAD_WEBHOOK_URL = `http://127.0.0.1:${address.port}/hook`;
  process.env.LEAD_WEBHOOK_SECRET = "routine-webhook-key";

  const lead = {
    id: "lead-1",
    created_at: "2026-12-26T00:00:00.000Z",
    name: "Jordan Hale",
    phone: "6065550177",
    city: "Pikeville",
    service_type: "Maintenance / Tune-Up",
    message: "Tune-up request",
    status: "New",
    is_example: false,
  };

  assert.doesNotThrow(() => forwardLeadWebhook(lead));
  await new Promise((resolve) => setTimeout(resolve, 200));
  server.close();

  assert.equal(received.authorization, "Bearer routine-webhook-key");
  assert.equal(JSON.parse(received.body ?? "{}").name, "Jordan Hale");
});
