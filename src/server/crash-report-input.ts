import { z } from "zod";

export const maxReportBytes = 32 * 1024;
const plain = (max: number) => z.string().trim().min(1).max(max).regex(/^[^\p{C}<>]+$/u);

export const reportSchema = z.strictObject({
  id: z.uuid(),
  occurredAt: z.number().int().positive(),
  // Regular APKs switched to short version names (v305) while older reports can still be pending.
  build: z.string().regex(/^(?:0\.3\.13-bvo\.)?v\d{2,4}(?:\.\d{1,3})?$/),
  buildCode: z.number().int().min(420).max(99999),
  androidApi: z.number().int().min(26).max(1000),
  device: plain(100),
  map: plain(128).optional(),
  mode: z.enum(["solo", "lan", "launcher"]),
  kind: z.enum(["java", "native", "anr", "low-memory"]),
  errors: z.array(z.string().regex(/^[\w.$]+$/).max(160)).max(4),
  frames: z.array(z.string().regex(/^[\w.$<>]+:-?\d{1,10}$/).max(245)).max(64),
});

export async function readCrashReport(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return { status: 415 } as const;
  }
  const length = request.headers.get("content-length");
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > maxReportBytes)) {
    return { status: 413 } as const;
  }
  if (!request.body) return { status: 400 } as const;

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.length;
      if (bytes > maxReportBytes) {
        void reader.cancel().catch(() => {});
        return { status: 413 } as const;
      }
      text += decoder.decode(value, { stream: true });
    }
    const report = reportSchema.safeParse(JSON.parse(text + decoder.decode()));
    const now = Date.now();
    if (!report.success || report.data.occurredAt > now + 86_400_000 ||
        report.data.occurredAt < now - 30 * 86_400_000) return { status: 400 } as const;
    return { status: 200, report: report.data } as const;
  } catch {
    return { status: 400 } as const;
  } finally {
    reader.releaseLock();
  }
}
