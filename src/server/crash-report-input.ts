import { z } from "zod";

export const maxReportBytes = 32 * 1024;
// Match the APK's metadata-only format. Keep localized labels, never paths or multiline text.
const plain = (max: number) => z.string().max(max).regex(/^[^\p{C}\p{Zl}\p{Zp}<>]+$/u)
  .trim().normalize().min(1).max(max);
const maxErrors = 4;
const maxFrames = 64;
const symbol = /^[\w$]+(?:\.[\w$]+)*$/;
const frame = /^[\w$]+(?:\.[\w$]+)*\.(?:[\w$]+|<init>|<clinit>):-?\d{1,10}$/;

const counter = z.number().int().min(0).max(65534);
const vitals = z.strictObject({
  freeRamMiB: counter.optional(), ramMiB: counter.optional(),
  heapMiB: counter, limitMiB: counter, warnings: counter,
  seconds: counter.optional(), units: counter.optional(), particles: counter.optional(),
  effects: counter.optional(), fps: counter.optional(),
  target: z.union([z.literal(30), z.literal(60), z.literal(120)]).optional(),
  resolution: counter.max(3).optional(), quality: counter.max(2).optional(),
  shadows: counter.max(1).optional(), vsync: counter.max(1).optional(),
  control: z.enum(["none", "world", "hud", "menu", "move", "attack", "skill", "item", "shop", "courier"]),
});

export const reportSchema = z.strictObject({
  id: z.uuid(),
  occurredAt: z.number().int().positive(),
  // Regular APKs switched to short version names (v305) while older reports can still be pending.
  build: z.string().regex(/^(?:0\.3\.13-bvo\.)?v\d{2,4}(?:\.\d{1,3})?$/),
  buildCode: z.number().int().min(420).max(99999),
  androidApi: z.number().int().min(26).max(1000),
  device: plain(100),
  map: plain(128).regex(/^[^/\\:]+\.w3[xm]$/i).optional(),
  mode: z.enum(["solo", "lan", "launcher"]),
  kind: z.enum(["java", "native", "anr", "low-memory"]),
  vitals: vitals.optional(),
  errors: z.array(z.string().max(160).regex(symbol)).max(maxErrors),
  frames: z.array(z.string().max(245).regex(frame)).max(maxFrames),
});

export async function readCrashReport(request: Request) {
  if ((request.headers.get("content-encoding") ?? "identity").toLowerCase() !== "identity" ||
      request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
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
    const data: unknown = JSON.parse(text + decoder.decode());
    // Bound collection sizes before constructing per-element validation errors.
    if (!data || typeof data !== "object" || Array.isArray(data) ||
        !("errors" in data) || !Array.isArray(data.errors) || data.errors.length > maxErrors ||
        !("frames" in data) || !Array.isArray(data.frames) || data.frames.length > maxFrames) {
      return { status: 400 } as const;
    }
    const report = reportSchema.safeParse(data);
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
