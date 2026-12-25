import { detailPath, resourcePath } from "@/lib/catalog";
import { playerRelease, warcraft } from "@/server/warcraft-release";

// Recheck availability when the player taps Update now. Only the regular download
// handler records the click and resolves the stored file URL.
export async function GET(request: Request) {
  const version = new URL(request.url).searchParams.get("version");
  const release = await playerRelease();
  const path = release && version === release.version
    ? resourcePath(warcraft, release, "download")
    : detailPath(warcraft);
  return new Response(null, {
    status: 307,
    headers: { Location: path, "Cache-Control": "private, no-store, max-age=0" },
  });
}
