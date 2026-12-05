import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { database } from "./database";

type Quota = {
  _id: string;
  accepted: { at: number; source: string }[];
  expiresAt: Date;
};

let indexReady: Promise<string> | undefined;
let localMinute = 0;
let localAttempts = 0;

export async function chargeCrashReport(request: Request): Promise<number> {
  const address = request.headers.get("x-vercel-forwarded-for")?.trim() ?? "";
  const secret = process.env.CRASH_REPORTS_RATE_SECRET || process.env.MONGODB_URI;
  if (process.env.VERCEL_ENV !== "production" || !isIP(address) || !secret) {
    throw new Error("Crash report limiter is unavailable");
  }

  const now = Math.floor(Date.now() / 1000);
  const day = Math.floor(now / 86400);
  const minuteStart = now - now % 60;
  const sourceWindowStart = now - now % 600;
  const retryAfter = 60 - now % 60;

  // Keep repeated attempts on a warm instance from all reaching the database.
  if (localMinute !== minuteStart) {
    localMinute = minuteStart;
    localAttempts = 0;
  }
  if (localAttempts >= 50) return retryAfter;
  localAttempts++;

  // The identifier changes each day. The address is never written to MongoDB.
  const source = createHmac("sha256", secret)
    .update(`nikushimi-crash-report/${day}/${address}`)
    .digest("hex");
  const quotas = (await database()).collection<Quota>("crash_report_quota");
  indexReady ??= quotas.createIndex(
    { expiresAt: 1 },
    { expireAfterSeconds: 0, name: "expire_crash_report_quota" },
  ).catch((error: unknown) => {
    indexReady = undefined;
    throw error;
  });
  await indexReady;

  const accepted = { $ifNull: ["$accepted", []] };
  const countSince = (since: number, sameSource: boolean) => ({
    $size: {
      $filter: {
        input: accepted,
        as: "entry",
        cond: sameSource
          ? { $and: [{ $gte: ["$$entry.at", since] }, { $eq: ["$$entry.source", source] }] }
          : { $gte: ["$$entry.at", since] },
      },
    },
  });

  // Reserving the quota is one atomic update across all function instances.
  const result = await quotas.updateOne({ _id: String(day) }, [{
    $set: {
      accepted: {
        $cond: [
          {
            $and: [
              { $lt: [{ $size: accepted }, 500] },
              { $lt: [countSince(minuteStart, false), 25] },
              { $lt: [countSince(sourceWindowStart, true), 10] },
            ],
          },
          { $concatArrays: [accepted, [{ at: now, source }]] },
          accepted,
        ],
      },
      expiresAt: { $ifNull: ["$expiresAt", new Date((day + 2) * 86400000)] },
    },
  }], { upsert: true, timeoutMS: 4000 });
  return result.modifiedCount === 1 || result.upsertedCount === 1 ? 0 : retryAfter;
}