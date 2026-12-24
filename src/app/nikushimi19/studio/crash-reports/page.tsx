import Link from "next/link";
import { studioPath } from "@/lib/studio";
import { requireOwner } from "@/server/auth";
import { recentCrashReports } from "@/server/crash-reports";
import { CrashReportList } from "./CrashReportList";
import styles from "./CrashReports.module.scss";

const path = studioPath + "/crash-reports";

export default async function CrashReportsPage({ searchParams }: {
  searchParams: Promise<{ view?: string }>;
}) {
  await requireOwner();
  const resolved = (await searchParams).view === "resolved";
  const [reports, previous] = await Promise.all([
    recentCrashReports(resolved),
    resolved ? [] : recentCrashReports(true),
  ]);

  return <>
    <header className="studio-head">
      <div>
        <h1>Crash reports</h1>
        <p className={styles.subtitle}>Similar traces grouped across the latest 50 reports per status. Times shown in UTC+8.</p>
      </div>
      <nav className={styles.filters} aria-label="Report status">
        <Link href={path} aria-current={!resolved ? "page" : undefined}>Open</Link>
        <Link href={path + "?view=resolved"} aria-current={resolved ? "page" : undefined}>Resolved</Link>
      </nav>
    </header>
    <CrashReportList key={resolved ? "resolved" : "open"} reports={reports} previous={previous} resolved={resolved} />
  </>;
}
