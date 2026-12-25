import { getApp, getMode } from "@/server/catalog";

export const warcraft = { slug: "warcraft-iii-bvo" };

// Keep the old plain-text feed and the launcher's download button on the same release.
export async function playerRelease() {
  if (await getMode() !== "open") return;
  const app = await getApp(warcraft.slug);
  return app?.releases.filter((entry) =>
    entry.status === "published" && entry.edition === "warcraft-131" && entry.platform === "Android" &&
    entry.download?.enabled && !entry.download.restricted && entry.download.url.startsWith("https://") &&
    /^[a-z0-9-]{1,80}$/i.test(entry.id) && /^v[1-9]\d{0,7}$/.test(entry.version)
  ).sort((a, b) => Number(b.version.slice(1)) - Number(a.version.slice(1)))[0];
}
