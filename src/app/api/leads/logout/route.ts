import { clearSessionCookie, isTrustedMutation } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isTrustedMutation(request)) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  return Response.json(
    { ok: true },
    {
      headers: {
        "cache-control": "private, no-store",
        "set-cookie": clearSessionCookie(request),
      },
    },
  );
}
