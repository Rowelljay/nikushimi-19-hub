import { getApp, getMode } from "@/server/catalog";

const headers = { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" };

// The launcher opens the public Hub page. No file links or private metadata leave this route.
export async function GET() {
  if (await getMode() !== "open") return new Response(null, { status: 204, headers });
  const app = await getApp("warcraft-iii-bvo");
  const release = app?.releases.find((entry) =>
    entry.edition === "warcraft-131" && entry.platform === "Android" &&
    entry.download?.enabled && !entry.download.restricted && entry.download.url.startsWith("https://") &&
    /^v[1-9]\d{0,7}$/.test(entry.version)
  );
  return release ? new Response(release.version, { headers }) : new Response(null, { status: 204, headers });
}
