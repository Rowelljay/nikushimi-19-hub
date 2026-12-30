import { readCrashReport } from "@/server/crash-report-input";
import { chargeCrashReport } from "@/server/crash-report-limit";
import { saveCrashReport } from "@/server/crash-reports";

import { classifyReport, occurrenceKey } from "@/server/crash-review";

export const runtime = "nodejs";

// A small per-instance cache avoids charging the shared quota for a successful retry.
// MongoDB's unique indexes still arbitrate concurrent and cross-instance requests.
const accepted = new Map<string, number>();

function respond(status: number, retryAfter?: number) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (retryAfter !== undefined) headers.set("Retry-After", String(retryAfter));
  return Response.json({ received: status === 200 }, { status, headers });
}

export async function POST(request: Request) {
  if (process.env.VERCEL_ENV !== "production" || process.env.CRASH_REPORTS_ENABLED === "0") return respond(503);
  const parsed = await readCrashReport(request);
  if (parsed.status !== 200) return respond(parsed.status);

  try {
    const key = occurrenceKey(parsed.report);
    const now = Date.now();
    if ((accepted.get(key) ?? 0) > now) return respond(200);
    const retryAfter = await chargeCrashReport(request);
    if (retryAfter > 0) return respond(429, retryAfter);
    await saveCrashReport(parsed.report, key, classifyReport(parsed.report, request.headers));
    if (accepted.size >= 500) accepted.delete(accepted.keys().next().value!);
    accepted.set(key, now + 600_000);
    return respond(200);
  } catch {
    return respond(503);
  }
}
