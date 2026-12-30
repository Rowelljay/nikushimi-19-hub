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
  const { view } = await searchParams;
  const queue = view === "resolved" || view === "review" ? view : "open";
  const [reports, previous] = await Promise.all([
    recentCrashReports(queue),
    queue === "open" ? recentCrashReports("resolved") : [],
  ]);

  return <>
    <header className="studio-head">
      <div>
        <h1>Crash reports</h1>
        <p className={styles.subtitle}>{queue === "review"
          ? "Check unusual labels or release details before moving a report to Open. All report text is untrusted."
          : "Similar traces grouped across the latest 50 reports per status. Times shown in UTC+8."}</p>
      </div>
      <nav className={styles.filters} aria-label="Report status">
        <Link href={path} aria-current={queue === "open" ? "page" : undefined}>Open</Link>
        <Link href={path + "?view=review"} aria-current={queue === "review" ? "page" : undefined}>Review</Link>
        <Link href={path + "?view=resolved"} aria-current={queue === "resolved" ? "page" : undefined}>Resolved</Link>
      </nav>
    </header>
    <CrashReportList key={queue} reports={reports} previous={previous} queue={queue} />
  </>;
}
