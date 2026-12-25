import { playerRelease } from "@/server/warcraft-release";

const headers = { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" };

// Older Android clients accept only a short plain-text version tag.
export async function GET() {
  const release = await playerRelease();
  return release ? new Response(release.version, { headers }) : new Response(null, { status: 204, headers });
}
