import { Suspense } from "react";
import { requireOwner } from "@/server/auth";
import type { Queue } from "@/server/crash-review";
import { recentCrashReports } from "@/server/crash-reports";
import { CrashReportList } from "./CrashReportList";
import { ReportLoader, ReportTabs } from "./ReportTabs";

export default async function CrashReportsPage({ searchParams }: {
  searchParams: Promise<{ view?: string }>;
}) {
  await requireOwner();
  const { view } = await searchParams;
  const queue = view === "resolved" || view === "review" ? view : "open";

  return <ReportTabs queue={queue}>
    <Suspense key={queue} fallback={<ReportLoader />}>
      <Reports queue={queue} />
    </Suspense>
  </ReportTabs>;
}

async function Reports({ queue }: { queue: Queue }) {
  const [reports, previous] = await Promise.all([
    recentCrashReports(queue),
    queue === "open" ? recentCrashReports("resolved") : [],
  ]);
  return <CrashReportList reports={reports} previous={previous} queue={queue} />;
}
