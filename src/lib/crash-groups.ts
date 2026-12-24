import type { StoredReport } from "../server/crash-reports";

// Line numbers can change between builds. No stack means no evidence of a common cause.
function signature(r: StoredReport) {
  if (!r.frames.length || !r.errors.length) return r._id;
  const start = r.frames.slice(0, 3);
  const origin = r.frames.filter(f => f.includes("warsmash.") || f.includes("hiveworkshop.")).slice(-3);
  return JSON.stringify([r.kind, r.errors, [...start, ...origin].map(f => f.replace(/:-?\d+$/, ""))]);
}

export function groupReports(reports: StoredReport[], previous: StoredReport[]) {
  const fixed = new Map<string, number>();
  for (const r of previous) {
    if (r.resolvedAt) {
      const key = signature(r);
      fixed.set(key, Math.max(fixed.get(key) ?? 0, r.resolvedAt.getTime()));
    }
  }
  const byTrace = new Map<string, StoredReport[]>();
  for (const r of reports) {
    const key = signature(r);
    const rows = byTrace.get(key);
    if (rows) rows.push(r);
    else byTrace.set(key, [r]);
  }
  return Array.from(byTrace, ([key, rows]) => {
    const dates = rows.map(r => r.occurredAt);
    const latest = Math.max(...dates);
    return {
      rows,
      first: Math.min(...dates),
      latest,
      builds: [...new Set(rows.map(r => r.build))],
      devices: [...new Set(rows.map(r => r.device))],
      returned: latest > (fixed.get(key) ?? Infinity),
    };
  });
}
