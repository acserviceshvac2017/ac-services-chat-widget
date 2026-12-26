import { randomUUID } from "node:crypto";
import { LEAD_STATUSES, SERVICE_TYPES, type LeadStatus } from "./business";
import { sql } from "./db";

export type Lead = {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  city: string;
  service_type: string;
  message: string;
  status: LeadStatus;
  is_example: boolean;
};

export type LeadInput = {
  name: string;
  phone: string;
  city: string;
  serviceType: string;
  message: string;
};

const MAX = {
  name: 80,
  phone: 32,
  city: 80,
  serviceType: 80,
  message: 2000,
};

function clip(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function parseLeadInput(body: unknown): { ok: true; value: LeadInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Please fill out the form." };
  }
  const raw = body as Record<string, unknown>;
  const name = clip(raw.name, MAX.name);
  const phone = clip(raw.phone, MAX.phone);
  const city = clip(raw.city, MAX.city);
  const serviceType = clip(raw.serviceType ?? raw.service_type, MAX.serviceType);
  const message = clip(raw.message, MAX.message);
  const digits = phone.replace(/\D/g, "");

  if (name.length < 2) return { ok: false, error: "Please enter your name." };
  if (digits.length < 10) return { ok: false, error: "Please enter a valid mobile phone number." };
  if (city.length < 2) return { ok: false, error: "Please enter your city or town." };
  if (!SERVICE_TYPES.includes(serviceType as (typeof SERVICE_TYPES)[number])) {
    return { ok: false, error: "Please choose a service type." };
  }
  if (message.length < 4) return { ok: false, error: "Please add a brief description of the issue." };

  return { ok: true, value: { name, phone, city, serviceType, message } };
}

export async function createLead(input: LeadInput): Promise<Lead> {
  const id = randomUUID();
  const rows = await sql<Lead>(
    `insert into leads (id, name, phone, city, service_type, message, status, is_example)
     values ($1, $2, $3, $4, $5, $6, 'New', false)
     returning id, created_at, name, phone, city, service_type, message, status, is_example`,
    [id, input.name, input.phone, input.city, input.serviceType, input.message],
  );
  return rows[0];
}

export async function listLeads(): Promise<Lead[]> {
  return sql<Lead>(
    `select id, created_at, name, phone, city, service_type, message, status, is_example
     from leads
     order by created_at desc`,
  );
}

export async function updateLeadStatus(id: string, status: string): Promise<Lead | null> {
  if (!LEAD_STATUSES.includes(status as LeadStatus)) return null;
  const rows = await sql<Lead>(
    `update leads set status = $2
     where id = $1
     returning id, created_at, name, phone, city, service_type, message, status, is_example`,
    [id, status],
  );
  return rows[0] ?? null;
}

export async function deleteLead(id: string): Promise<boolean> {
  const rows = await sql<{ id: string }>("delete from leads where id = $1 returning id", [id]);
  return rows.length > 0;
}

export async function clearExampleLeads(): Promise<number> {
  const rows = await sql<{ id: string }>("delete from leads where is_example = true returning id");
  return rows.length;
}

export async function recentLeadCountByPhone(phone: string): Promise<number> {
  const digits = phone.replace(/\D/g, "");
  const rows = await sql<{ count: string }>(
    `select count(*)::text as count
     from leads
     where is_example = false
       and regexp_replace(phone, '\\D', '', 'g') = $1
       and created_at > now() - interval '15 minutes'`,
    [digits],
  );
  return Number(rows[0]?.count ?? 0);
}

export function forwardLeadWebhook(lead: Lead): void {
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
    headers: { "content-type": "application/json" },
    body: JSON.stringify(lead),
    signal: controller.signal,
  })
    .catch(() => undefined)
    .finally(() => clearTimeout(timer));
}
