"use client";

import { Bug, Check, ClipboardCheck, Eye, LoaderCircle, RotateCcw, X } from "lucide-react";
import { useEffect, useId, useOptimistic, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { ToastNotice } from "@/components/ui/ToastNotice";
import { groupReports } from "@/lib/crash-groups";
import type { Queue } from "@/server/crash-review";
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
  dismiss?: boolean;
};

type Notice = { key: number; tone: "success" | "error"; message: string };

export function CrashReportList({ reports, previous, queue }: { reports: StoredReport[]; previous: StoredReport[]; queue: Queue }) {
  const resolved = queue === "resolved";
  const held = queue === "review";
  const [visible, hide] = useOptimistic(reports, (rows, id: string) => rows.filter(r => r._id !== id));
  const [pending, startTransition] = useTransition();
  const groups = groupReports(visible, previous);
  const dialog = useRef<HTMLDialogElement>(null);
  const initialFocus = useRef<HTMLButtonElement>(null);
  const saving = useRef(new Set<string>());
  const [selection, setSelection] = useState<Selection | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const titleId = useId();
  const descriptionId = useId();
  const moveOpen = resolved || (held && !selection?.dismiss);
  const verb = resolved ? "Reopen" : held ? selection?.dismiss ? "Dismiss" : "Move to Open" : "Resolve";
  const ActionIcon = moveOpen ? RotateCcw : Check;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    function cancel(event: Event) {
      event.preventDefault();
      element?.close();
      setSelection(null);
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
    setSelection(next);
  }

  function close() {
    dialog.current?.close();
    setSelection(null);
  }

  function confirm() {
    if (selection?.stage !== "confirm") return;
    const id = selection.report._id;
    if (saving.current.has(id)) return;
    saving.current.add(id);
    close();
    setNotice(null);
    // A failed transition restores the hidden row from the server's unchanged list.
    startTransition(async () => {
      hide(id);
      try {
        const result = await updateCrashReport(id, queue, !moveOpen);
        if (result === "failed") throw new Error("Update failed");
        setNotice({ key: Date.now(), tone: "success", message: result === "unavailable"
          ? "This report already changed or expired."
          : moveOpen ? "Report moved to Open." : "Report moved to Resolved." });
      } catch {
        setNotice({ key: Date.now(), tone: "error", message: "Could not save this change. Please retry." });
      } finally {
        saving.current.delete(id);
      }
    });
  }

  const report = selection?.report;
  const reviewing = selection?.stage === "details";

  return <>
    {notice && <ToastNotice key={notice.key} tone={notice.tone} message={notice.message} />}
    {pending && <p className={styles.saving} role="status">
      <LoaderCircle size={15} className="loading-spinner" aria-hidden="true" /> Saving changes…
    </p>}
    {visible.length ? (
      <ul className={styles.list} aria-label={held ? "Reports for review" : resolved ? "Resolved reports" : "Open reports"}>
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
              {held && <p>{item.reviewReason === "release" ? "Release details differ" : "Unusual report text"}</p>}
              <p>{item.device} <span>·</span> {item.build}</p>
              <time dateTime={item.receivedAt.toISOString()}>{dateTime.format(item.receivedAt)} <span>UTC+8</span></time>
            </div>
            <div className={styles.rowActions}>
              <Button variant="secondary" onClick={() => select({ report: item, stage: "details" })}>
                <Eye size={16} aria-hidden="true" /> View report
              </Button>
              {!held && <Button variant="quiet" onClick={() => select({ report: item, stage: "confirm" })}>
                <ActionIcon size={16} aria-hidden="true" /> {verb}
              </Button>}
            </div>
          </div>
          ))}
          </details>
        </li>)}
      </ul>
    ) : pending ? null : (
      <section className={styles.empty}>
        <ClipboardCheck size={24} aria-hidden="true" />
        <h2>{held ? "No reports to review" : resolved ? "No resolved reports" : "No open reports"}</h2>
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
            ><X size={20} aria-hidden="true" /></Button>
          </header>

          <div className={styles.dialogBody}>
            {reviewing ? <ReportDetails report={report} /> : <>
              <p id={descriptionId}>This report will move to {moveOpen ? "Open" : "Resolved"}.</p>
              <p className={styles.confirmSummary}>{report.device} · {kindNames[report.kind]}</p>
            </>}
          </div>

          <footer className={styles.dialogActions}>
            {reviewing ? (
              <>
                <Button variant="secondary" onClick={close}>Close</Button>
                {held && <Button variant="quiet" onClick={() => select({ report, stage: "confirm", fromDetails: true, dismiss: true })}>Dismiss</Button>}
                <Button onClick={() => select({ report, stage: "confirm", fromDetails: true })}>
                  <ActionIcon size={17} aria-hidden="true" /> {verb}
                </Button>
              </>
            ) : (
              <>
                <Button
                  ref={initialFocus}
                  variant="secondary"
                  onClick={() => selection.fromDetails ? select({ report, stage: "details" }) : close()}
                >Cancel</Button>
                <Button onClick={confirm}>
                  <ActionIcon size={17} aria-hidden="true" /> {verb}
                </Button>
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
      <div><dt>Device</dt><dd><bdi>{report.device}</bdi></dd></div>
      <div><dt>APK details</dt><dd>{report.releaseCheck === "consistent" ? "Reported fingerprints match"
        : report.releaseCheck === "mismatch" ? "Release details differ"
        : report.releaseCheck === "unknown" ? "Release not on file" : "No fingerprints provided"}</dd></div>
      <div><dt>Build</dt><dd>{report.build} <span>· API {report.androidApi}</span></dd></div>
      <div><dt>Game mode</dt><dd>{modeNames[report.mode]}</dd></div>
      {report.map && <div><dt>Map</dt><dd><bdi>{report.map}</bdi></dd></div>}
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
