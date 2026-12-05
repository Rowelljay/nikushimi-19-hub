import { Button, ButtonLink } from "@/components/ui/Button";
import { ToastNotice } from "@/components/ui/ToastNotice";
import { studioPath } from "@/lib/studio";
import { requireOwner } from "@/server/auth";
import { recentCrashReports } from "@/server/crash-reports";
import { updateCrashReport } from "./actions";

const path = studioPath + "/crash-reports";
const notices = {
  resolved: "Report marked resolved.",
  reopened: "Report reopened.",
  failed: "Could not update the report. Try again.",
  unavailable: "That report has already changed or expired.",
};

export default async function CrashReportsPage({ searchParams }: {
  searchParams: Promise<{ view?: string; notice?: string }>;
}) {
  await requireOwner();
  const { view, notice } = await searchParams;
  const resolved = view === "resolved";
  const reports = await recentCrashReports(resolved);

  return <>
    <div className="studio-head">
      <h1>Crash reports</h1>
      <nav className="button-row" aria-label="Report status">
        <ButtonLink href={path} variant={resolved ? "secondary" : "primary"} aria-current={!resolved ? "page" : undefined}>Open</ButtonLink>
        <ButtonLink href={path + "?view=resolved"} variant={resolved ? "primary" : "secondary"} aria-current={resolved ? "page" : undefined}>Resolved</ButtonLink>
      </nav>
    </div>
    {(notice === "resolved" || notice === "reopened" || notice === "failed" || notice === "unavailable") &&
      <ToastNotice key={notice} tone={notice === "resolved" || notice === "reopened" ? "success" : "error"} message={notices[notice]} />}
    <section className="panel studio-panel">
      {reports.length === 0 ? <p>{resolved ? "No resolved crash reports." : "No open crash reports."}</p> :
        <div className="table-scroll"><table>
          <thead><tr><th>Received (UTC)</th><th>Build</th><th>Device</th><th>Map</th><th>Details</th><th>Action</th></tr></thead>
          <tbody>{reports.map((report) => <tr key={report._id}>
            <td>{report.receivedAt.toISOString().slice(0, 16).replace("T", " ")}</td>
            <td>{report.build}</td><td>{report.device} · API {report.androidApi}</td>
            <td>{report.map ?? "—"}</td>
            <td><details><summary>{report.kind} · {report.mode}</summary>
              <pre className="mt-2 whitespace-pre-wrap break-all">{[...report.errors, ...report.frames].join("\n")}</pre>
            </details></td>
            <td><form action={updateCrashReport.bind(null, !resolved)}>
              <input type="hidden" name="id" value={report._id} />
              <Button type="submit" variant="secondary">{resolved ? "Reopen" : "Resolve"}</Button>
            </form></td>
          </tr>)}</tbody>
        </table></div>}
    </section>
  </>;
}
