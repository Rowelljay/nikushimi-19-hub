import { ButtonLink } from "@/components/ui/Button";
import { ToastNotice } from "@/components/ui/ToastNotice";
import { modes, studioPath } from "@/lib/studio";
import { requireOwner } from "@/server/auth";
import { getApps, getMode } from "@/server/catalog";
import { getTraffic } from "@/server/traffic";

import { TrafficDashboard } from "@/components/TrafficDashboard";

export default async function Studio({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; notice?: string }> }) {
  await requireOwner();
  const [apps, traffic, mode, query] = await Promise.all([getApps(true), getTraffic(), getMode(), searchParams]);
  return <>
    <div className="studio-head"><div><h1>Overview</h1><p>Hub activity and access</p></div><ButtonLink href={studioPath + "/apps/new"}>New app</ButtonLink></div>
    {query.error
      ? <ToastNotice key={query.notice ?? query.error} tone="error" message={query.error} />
      : query.saved === "signed-in" && <ToastNotice key={query.notice} tone="success" message="Signed in to Studio." />}
    <TrafficDashboard traffic={traffic} today={new Date().toISOString().slice(0,10)}
      apps={[...apps.map(({ slug, title }) => ({ slug, title })), { slug: "hub", title: "Hub home" }]} />
    <section className="panel studio-panel"><div className="studio-head"><h2>Site access</h2><span className="pill">{modes.find((item) => item.value === mode)?.label}</span></div><p className="mt-3">{modes.find((item) => item.value === mode)?.description}</p><ButtonLink variant="secondary" className="mt-4" href={studioPath + "/access"}>Manage access</ButtonLink></section>
  </>;
}
