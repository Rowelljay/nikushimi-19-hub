import { readCrashReport } from "@/server/crash-report-input";
import { chargeCrashReport } from "@/server/crash-report-limit";
import { saveCrashReport } from "@/server/crash-reports";

export const runtime = "nodejs";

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
    const retryAfter = await chargeCrashReport(request);
    if (retryAfter > 0) return respond(429, retryAfter);
    await saveCrashReport(parsed.report);
    return respond(200);
  } catch {
    return respond(503);
  }
}
