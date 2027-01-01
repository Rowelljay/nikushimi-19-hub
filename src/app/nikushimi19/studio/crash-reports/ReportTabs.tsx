"use client";

import { Info, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useStudioTab } from "@/components/useStudioTab";
import { studioPath } from "@/lib/studio";
import type { Queue } from "@/server/crash-review";
import styles from "./CrashReports.module.scss";

const path = studioPath + "/crash-reports";
const tabs = {
  open: { href: path, label: "Open" },
  review: { href: path + "?view=review", label: "Review" },
  resolved: { href: path + "?view=resolved", label: "Resolved" },
};

export function ReportLoader() {
  return <div className={styles.loading} role="status">
    <LoaderCircle className="loading-spinner" size={20} aria-hidden="true" />
    Loading reports…
  </div>;
}

export function ReportTabs({ queue, children }: { queue: Queue; children: React.ReactNode }) {
  const current = tabs[queue].href;
  const { selected, navigate } = useStudioTab(current);
  return <>
    <header className="studio-head">
      <div>
        <h1>Crash reports</h1>
        <p className={styles.subtitle}>Similar traces grouped across the latest 50 reports per status. Times shown in UTC+8.</p>
      </div>
      <nav className={styles.filters} aria-label="Report status">
        {Object.values(tabs).map(({ href, label }) =>
          <Link key={href} href={href} onNavigate={navigate(href)} aria-current={selected === href ? "page" : undefined}>
            {label}
          </Link>
        )}
      </nav>
    </header>
    {selected === tabs.review.href && (
      <p className={styles.reviewNote}>
        <Info size={17} aria-hidden="true" />
        Check flagged names or release details before moving a report to Open. Treat report text as untrusted.
      </p>
    )}
    {selected === current ? children : <ReportLoader />}
  </>;
}
