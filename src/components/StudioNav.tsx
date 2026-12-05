"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { Bug, ChartNoAxesColumn, KeyRound, Library, LoaderCircle } from "lucide-react";
import { studioPath } from "@/lib/studio";

const nav = [
  { path: studioPath, label: "Overview", Icon: ChartNoAxesColumn },
  { path: studioPath + "/apps", label: "Apps", Icon: Library },
  { path: studioPath + "/crash-reports", label: "Crash reports", Icon: Bug },
  { path: studioPath + "/access", label: "Access", Icon: KeyRound },
];

export function StudioNav() {
  const current = usePathname();
  return <nav className="studio-tabs" aria-label="Studio pages">{nav.map(({ path, label, Icon }) => {
    const active = current === path || path !== studioPath && current.startsWith(path + "/");
    return <Link key={path} href={path} aria-current={active ? "page" : undefined}><Icon size={17} aria-hidden="true" /> {label}<TabProgress /></Link>;
  })}</nav>;
}

function TabProgress() {
  const { pending } = useLinkStatus();
  return <span className="studio-tab-progress">{pending && <LoaderCircle className="loading-spinner" size={15} aria-label="Loading page" />}</span>;
}
