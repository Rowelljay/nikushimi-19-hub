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
  const reports = await recentCrashReports(resolved);

  return <>
    <header className="studio-head">
      <div>
        <h1>Crash reports</h1>
        <p className={styles.subtitle}>Review reports sent from the Android app.</p>
      </div>
      <nav className={styles.filters} aria-label="Report status">
        <Link href={path} aria-current={!resolved ? "page" : undefined}>Open</Link>
        <Link href={path + "?view=resolved"} aria-current={resolved ? "page" : undefined}>Resolved</Link>
      </nav>
    </header>
    <CrashReportList reports={reports} resolved={resolved} />
  </>;
}
