import { BUSINESS } from "@/lib/business";
import { corsHeaders, jsonWithCors } from "@/lib/cors";
import {
  clearExampleLeads,
  createLead,
  deleteLead,
  forwardLeadWebhook,
  listLeads,
  parseLeadInput,
  recentLeadCountByPhone,
  updateLeadStatus,
} from "@/lib/leads";
import { isTrustedMutation, requireOwner } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > 8192) {
    return jsonWithCors(request, { error: "Message is too large." }, 413);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonWithCors(request, { error: "Please fill out the form." }, 400);
  }

  const parsed = parseLeadInput(body);
  if (!parsed.ok) {
    return jsonWithCors(request, { error: parsed.error }, 400);
  }

  if ((await recentLeadCountByPhone(parsed.value.phone)) >= 5) {
    return jsonWithCors(request, { error: "Please wait a few minutes before sending another message." }, 429);
  }

  const lead = await createLead(parsed.value);
  forwardLeadWebhook(lead);
  return jsonWithCors(request, { ok: true, confirmation: BUSINESS.confirmation });
}

export async function GET(request: Request) {
  const denied = await requireOwner(request);
  if (denied) return denied;
  const leads = await listLeads();
  return Response.json(
    { leads },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function PATCH(request: Request) {
  const denied = await requireOwner(request);
  if (denied) return denied;
  if (!isTrustedMutation(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const raw = body as { id?: unknown; status?: unknown };
  const id = String(raw.id ?? "");
  const status = String(raw.status ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return Response.json({ error: "Invalid lead." }, { status: 400 });
  }
  const lead = await updateLeadStatus(id, status);
  if (!lead) {
    return Response.json({ error: "Could not update that lead." }, { status: 400 });
  }
  return Response.json({ lead }, { headers: { "cache-control": "private, no-store" } });
}

export async function DELETE(request: Request) {
  const denied = await requireOwner(request);
  if (denied) return denied;
  if (!isTrustedMutation(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  const url = new URL(request.url);
  if (url.searchParams.get("examples") === "1") {
    const removed = await clearExampleLeads();
    return Response.json({ ok: true, removed }, { headers: { "cache-control": "private, no-store" } });
  }

  const id = url.searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return Response.json({ error: "Invalid lead." }, { status: 400 });
  }
  const removed = await deleteLead(id);
  if (!removed) {
    return Response.json({ error: "Lead not found." }, { status: 404 });
  }
  return Response.json({ ok: true }, { headers: { "cache-control": "private, no-store" } });
}
