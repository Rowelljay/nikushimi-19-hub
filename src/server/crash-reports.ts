import type { z } from "zod";
import { database } from "./database";
import type { reportSchema } from "./crash-report-input";

type CrashReport = z.infer<typeof reportSchema>;
export type StoredReport = Omit<CrashReport, "id"> & {
  _id: string;
  receivedAt: Date;
  expiresAt: Date;
  resolvedAt?: Date;
};

let reportIndexReady: Promise<string> | undefined;

async function collection() {
  return (await database()).collection<StoredReport>("crash_reports");
}

export async function saveCrashReport(report: CrashReport) {
  const { id, ...details } = report;
  const store = await collection();
  reportIndexReady ??= store.createIndex(
    { expiresAt: 1 },
    { expireAfterSeconds: 0, name: "expire_crash_reports" },
  ).catch((error: unknown) => {
    reportIndexReady = undefined;
    throw error;
  });
  await reportIndexReady;
  const receivedAt = new Date();
  const expiresAt = new Date(receivedAt.getTime() + 30 * 86400_000);
  // The built-in _id index handles concurrent retries without generating duplicate rows.
  try {
    await store.insertOne({ _id: id, ...details, receivedAt, expiresAt }, { timeoutMS: 4000 });
  } catch (error) {
    if (!error || typeof error !== "object" || !("code" in error) || error.code !== 11000) throw error;
  }
}

export async function recentCrashReports(resolved: boolean) {
  const store = await collection();
  return store.find({ expiresAt: { $gt: new Date() }, resolvedAt: { $exists: resolved } })
    .sort({ receivedAt: -1, _id: -1 }).limit(50).toArray();
}

export async function setCrashReportResolved(id: string, resolved: boolean) {
  const store = await collection();
  const now = new Date();
  const result = await store.updateOne(
    { _id: id, expiresAt: { $gt: now }, resolvedAt: { $exists: !resolved } },
    resolved ? { $set: { resolvedAt: now } } : { $unset: { resolvedAt: "" } },
  );
  return result.modifiedCount === 1;
}
