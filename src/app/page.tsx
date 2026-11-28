import { Button } from "@/components/ui/Button";
import { Catalog } from "@/components/Catalog";
import { GateNotice } from "@/components/GateNotice";
import { Visit } from "@/components/Visit";
import { lastUpdated, latestRelease } from "@/lib/catalog";
import { thumbnailUrl } from "@/lib/youtube";
import { getApps } from "@/server/catalog";
import { getGate } from "@/server/gate";
import { getSession } from "@/server/auth";
import { logoutAction } from "@/server/actions";

export const dynamic = "force-dynamic";

export default async function Home() {
  const gate = await getGate();
  if (!gate.allowed) return <GateNotice mode={gate.mode} />;
  const projects = await getApps();
  const apps = projects.map((app) => {
    const release = latestRelease(app);
    const platforms = [...new Set(app.releases.map(({ platform }) => platform))];
    const versions = new Set(app.releases.map(({ version }) => version));
    const { slug, title, category, icon, summary, featured } = app;
    const preview = app.videos?.[0];
    const cover = app.cover && app.cover !== icon ? app.cover : preview ? thumbnailUrl(preview.id) : icon;
    return { slug, title, category, icon, cover, summary, featured, updated: lastUpdated(app), platform: platforms.join(" / "), version: versions.size === 1 ? release?.version : undefined };
  });
  const projectVideos = projects.flatMap(({ title, videos }) => (videos ?? []).map((video, position) => ({ id: video.id, title: video.title, app: title, position })));
  projectVideos.sort((first, second) => first.position - second.position);
  const videos = [...new Map(projectVideos.map(({ id, title, app }) => [id, { id, title, app }])).values()];
  const session = gate.mode === "members" ? await getSession() : null;
  return <main><Visit slug="hub" /><Catalog apps={apps} videos={videos} />{session && <form className="shell signout-bottom" action={logoutAction}><Button type="submit" variant="secondary">Sign out</Button></form>}</main>;
}
