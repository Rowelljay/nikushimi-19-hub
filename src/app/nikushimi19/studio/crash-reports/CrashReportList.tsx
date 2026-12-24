"use client";

import { Bug, Check, CircleAlert, ClipboardCheck, Eye, LoaderCircle, RotateCcw, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ToastNotice } from "@/components/ui/ToastNotice";
import { groupReports } from "@/lib/crash-groups";
import type { StoredReport } from "@/server/crash-reports";
import { updateCrashReport } from "./actions";
import styles from "./CrashReports.module.scss";

const kindNames = {
  anr: "App not responding",
  java: "Java exception",
  native: "Native crash",
  "low-memory": "Low memory",
};

const modeNames = { launcher: "Launcher", solo: "Solo match", lan: "LAN match" };
const dateTime = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Taipei",
});

type Selection = {
  report: StoredReport;
  stage: "details" | "confirm";
  fromDetails?: boolean;
};

type Notice = { key: number; tone: "success" | "error"; message: string };

export function CrashReportList({ reports, previous, resolved }: { reports: StoredReport[]; previous: StoredReport[]; resolved: boolean }) {
  const groups = groupReports(reports, previous);
  const dialog = useRef<HTMLDialogElement>(null);
  const initialFocus = useRef<HTMLButtonElement>(null);
  const saving = useRef(false);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const titleId = useId();
  const descriptionId = useId();
  const verb = resolved ? "Reopen" : "Resolve";
  const ActionIcon = resolved ? RotateCcw : Check;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    function cancel(event: Event) {
      event.preventDefault();
      if (!saving.current) {
        element?.close();
        setSelection(null);
      }
    }
    element.addEventListener("cancel", cancel);
    return () => element.removeEventListener("cancel", cancel);
  }, []);

  useEffect(() => {
    if (!selection || !dialog.current) return;
    if (!dialog.current.open) dialog.current.showModal();
    initialFocus.current?.focus();
  }, [selection]);

  function select(next: Selection) {
    setFailed(false);
    setSelection(next);
  }

  function close() {
    dialog.current?.close();
    setSelection(null);
  }

  async function confirm() {
    if (saving.current || selection?.stage !== "confirm") return;
    const id = selection.report._id;
    saving.current = true;
    setPending(true);
    setFailed(false);
    try {
      const result = await updateCrashReport(id, !resolved);
      if (result === "failed") {
        setFailed(true);
        return;
      }
      close();
      setNotice((last) => ({
        key: (last?.key ?? 0) + 1,
        tone: result === "updated" ? "success" : "error",
        message: result === "unavailable" ? "That report has already changed or expired."
          : resolved ? "Report reopened." : "Report marked resolved.",
      }));
    } catch {
      setFailed(true);
    } finally {
      saving.current = false;
      setPending(false);
    }
  }

  const report = selection?.report;
  const reviewing = selection?.stage === "details";

  return <>
    {notice && <ToastNotice key={notice.key} tone={notice.tone} message={notice.message} />}
    {reports.length ? (
      <ul className={styles.list} aria-label={resolved ? "Resolved reports" : "Open reports"}>
        {groups.map(group => <li key={group.rows[0]._id}>
          <details className={styles.group}>
            <summary>
              <strong>{group.rows[0].errors.at(-1)?.split(".").at(-1) || kindNames[group.rows[0].kind]}</strong>
              <b>{group.rows.length} {group.rows.length === 1 ? "report" : "reports"}</b>
              {group.returned && <em>Seen after resolution</em>}
              <span>{group.builds.join(", ")} · {group.devices.join(", ")}</span>
              <span>First {dateTime.format(group.first)} · Latest {dateTime.format(group.latest)}</span>
              {group.rows[0].frames[0] && <code>{group.rows[0].frames[0]}</code>}
            </summary>
          {group.rows.map(item => (
          <div key={item._id} className={styles.row}>
            <span className={styles.reportIcon}><Bug size={20} aria-hidden="true" /></span>
            <div className={styles.summary}>
              <h2>{kindNames[item.kind]}</h2>
              <p>{item.device} <span>·</span> {item.build}</p>
              <time dateTime={item.receivedAt.toISOString()}>{dateTime.format(item.receivedAt)} <span>UTC+8</span></time>
            </div>
            <div className={styles.rowActions}>
              <Button variant="secondary" onClick={() => select({ report: item, stage: "details" })}>
                <Eye size={16} aria-hidden="true" /> View report
              </Button>
              <Button variant="quiet" onClick={() => select({ report: item, stage: "confirm" })}>
                <ActionIcon size={16} aria-hidden="true" /> {verb}
              </Button>
            </div>
          </div>
          ))}
          </details>
        </li>)}
      </ul>
    ) : (
      <section className={styles.empty}>
        <ClipboardCheck size={24} aria-hidden="true" />
        <h2>{resolved ? "No resolved reports" : "No open reports"}</h2>
      </section>
    )}

    <dialog
      ref={dialog}
      className={styles.dialog}
      data-view={reviewing ? "details" : "confirm"}
      aria-labelledby={titleId}
      aria-describedby={reviewing ? undefined : descriptionId}
    >
      {selection && report && (
        <>
          <header className={styles.dialogHeader}>
            <h2 id={titleId}>{reviewing ? kindNames[report.kind] : verb + " this report?"}</h2>
            <Button
              ref={reviewing ? initialFocus : undefined}
              className={styles.close}
              variant="quiet"
              onClick={close}
              aria-label="Close dialog"
              disabled={pending}
            ><X size={20} aria-hidden="true" /></Button>
          </header>

          <div className={styles.dialogBody} aria-busy={pending}>
            {reviewing ? <ReportDetails report={report} /> : <>
              <p id={descriptionId}>This report will move to {resolved ? "Open" : "Resolved"}.</p>
              <p className={styles.confirmSummary}>{report.device} · {kindNames[report.kind]}</p>
              {failed && <p className={styles.error} role="alert"><CircleAlert size={17} aria-hidden="true" /> Could not update the report. Try again.</p>}
            </>}
          </div>

          <footer className={styles.dialogActions}>
            {reviewing ? (
              <>
                <Button variant="secondary" onClick={close}>Close</Button>
                <Button onClick={() => select({ report, stage: "confirm", fromDetails: true })}>
                  <ActionIcon size={17} aria-hidden="true" /> {verb}
                </Button>
              </>
            ) : (
              <>
                <Button
                  ref={initialFocus}
                  variant="secondary"
                  disabled={pending}
                  onClick={() => selection.fromDetails ? select({ report, stage: "details" }) : close()}
                >Cancel</Button>
                <Button disabled={pending} onClick={confirm}>
                  {pending ? <LoaderCircle size={17} className="loading-spinner" aria-hidden="true" />
                    : <ActionIcon size={17} aria-hidden="true" />}
                  {pending ? (resolved ? "Reopening…" : "Resolving…") : verb}
                </Button>
                {pending && <span role="status" className="sr-only">Updating report…</span>}
              </>
            )}
          </footer>
        </>
      )}
    </dialog>
  </>;
}

function ReportDetails({ report }: { report: StoredReport }) {
  const v = report.vitals;
  const log = [...report.errors, ...report.frames].join("\n");
  return <>
    <dl className={styles.metadata}>
      <div><dt>Device</dt><dd>{report.device}</dd></div>
      <div><dt>Build</dt><dd>{report.build} <span>· API {report.androidApi}</span></dd></div>
      <div><dt>Game mode</dt><dd>{modeNames[report.mode]}</dd></div>
      {report.map && <div><dt>Map</dt><dd>{report.map}</dd></div>}
      <div><dt>Crash occurred</dt><dd>{dateTime.format(report.occurredAt)} <span>UTC+8</span></dd></div>
      <div><dt>Report received</dt><dd>{dateTime.format(report.receivedAt)} <span>UTC+8</span></dd></div>
      {report.resolvedAt && <div><dt>Resolved</dt><dd>{dateTime.format(report.resolvedAt)} <span>UTC+8</span></dd></div>}
    </dl>
    {v && <section className={styles.log}>
      <h3>Last performance sample</h3>
      <dl className={styles.metadata}>
        <div><dt>Java heap</dt><dd>{v.heapMiB} / {v.limitMiB} MiB</dd></div>
        {v.freeRamMiB != null && <div><dt>Available RAM</dt><dd>{v.freeRamMiB} of {v.ramMiB} MiB</dd></div>}
        <div><dt>Memory warnings</dt><dd>{v.warnings}</dd></div>
        {v.seconds != null && <div><dt>Match time</dt><dd>{Math.floor(v.seconds / 60)}m {v.seconds % 60}s</dd></div>}
        {v.control !== "none" && <div><dt>Last control</dt><dd>{v.control}</dd></div>}
        {v.fps != null && <div><dt>FPS / target</dt><dd>{v.fps} / {v.target}</dd></div>}
        {v.units != null && <div><dt>Scene</dt><dd>{v.units} units · {v.effects} render effects · {v.particles} particles</dd></div>}
        {v.resolution != null && <div><dt>Video</dt><dd>{["Native", "540p", "720p", "1080p"][v.resolution]} · {["Low", "Medium", "High"][v.quality ?? 0]} particles · Shadows {v.shadows ? "on" : "off"} · VSync {v.vsync ? "on" : "off"}</dd></div>}
      </dl>
    </section>}
    <section className={styles.log}>
      <h3>Stack trace</h3>
      {log ? <pre tabIndex={0}>{log}</pre> : <p>No stack trace was captured.</p>}
    </section>
  </>;
}
