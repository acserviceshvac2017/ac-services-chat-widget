import { createSessionCookie, isTrustedMutation, passcodeConfigured, verifyPasscode } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isTrustedMutation(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  if (!(await passcodeConfigured())) {
    return Response.json(
      { error: "The leads inbox stays locked until LEADS_PASSCODE is configured." },
      { status: 503, headers: { "cache-control": "private, no-store" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Enter the owner passcode." }, { status: 400 });
  }
  const passcode = String((body as { passcode?: unknown }).passcode ?? "");
  if (!(await verifyPasscode(passcode))) {
    return Response.json({ error: "That passcode did not match." }, { status: 401 });
  }

  return Response.json(
    { ok: true },
    {
      headers: {
        "cache-control": "private, no-store",
        "set-cookie": await createSessionCookie(request),
      },
    },
  );
}
