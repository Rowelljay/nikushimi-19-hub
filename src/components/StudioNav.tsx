"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bug, ChartNoAxesColumn, KeyRound, Library, LoaderCircle } from "lucide-react";
import { studioPath } from "@/lib/studio";
import { useStudioTab } from "./useStudioTab";

const nav = [
  { path: studioPath, label: "Overview", Icon: ChartNoAxesColumn },
  { path: studioPath + "/apps", label: "Apps", Icon: Library },
  { path: studioPath + "/crash-reports", label: "Crash reports", Icon: Bug },
  { path: studioPath + "/access", label: "Access", Icon: KeyRound },
];

export function StudioNav() {
  const current = usePathname();
  const { selected, navigate } = useStudioTab(current);
  return <nav className="studio-tabs" aria-label="Studio pages">{nav.map(({ path, label, Icon }) => {
    const active = selected === path || path !== studioPath && selected.startsWith(path + "/");
    return <Link key={path} href={path} onNavigate={navigate(path)} aria-current={active ? "page" : undefined}>
      {active && selected !== current
        ? <LoaderCircle className="loading-spinner" size={17} aria-label="Loading page" />
        : <Icon size={17} aria-hidden="true" />}
      {label}
    </Link>;
  })}</nav>;
}
