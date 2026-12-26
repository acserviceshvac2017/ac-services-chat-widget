import { getLeadsPasscode, isUnlocked } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const unlocked = await isUnlocked(request);
  const { passcode, localPreview } = await getLeadsPasscode();
  return Response.json(
    {
      unlocked,
      configured: passcode !== "",
      localPreviewPasscode: !unlocked && localPreview ? passcode : undefined,
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
