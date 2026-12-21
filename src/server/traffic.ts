import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { database } from "./database";

type Kind = "visitor" | "view" | "download" | "source" | "guide" | "file";
type Times = { day: string; slug: string; version: string; kind: Kind; count: number };
const utcDay = () => new Date().toISOString().slice(0, 10);

export async function recordTraffic(slug: string, version: string, kind: Kind) {
  const db = await database();
  const day = utcDay();
  const connection = await headers();
  if (connection.get("purpose") === "prefetch" || connection.get("sec-purpose")?.includes("prefetch")) return;
  // Short windows coalesce refreshes and repeated taps without storing raw IPs.
  const client = [
    connection.get("x-real-ip") ?? connection.get("x-forwarded-for")?.split(",")[0] ?? "unknown",
    connection.get("user-agent") ?? "unknown",
  ];
  const fingerprint = [...client, Math.floor(Date.now() / 30_000), slug, version, kind, process.env.MONGODB_URI].join("|");
  const id = createHash("sha256").update(fingerprint).digest("hex");
  const events = db.collection<{ _id: string; expiresAt: Date }>("trafficDedup");
  try {
    await events.insertOne({ _id: id, expiresAt: new Date(Date.now() + 60_000) });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return;
    throw error;
  }
  await increment(day, slug, version, kind);
  if (kind !== "view" || client[0] === "unknown") return;
  // The daily hashes expire after the UTC day. No IP or browser strings go into the counters.
  const expiresAt = new Date(Date.parse(day) + 86_400_000 + 60_000);
  await Promise.all([slug, "*"].map(async scope => {
    const key = createHash("sha256").update(JSON.stringify([day, scope, ...client, process.env.MONGODB_URI])).digest("hex");
    try {
      await events.insertOne({ _id: key, expiresAt });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) return;
      throw error;
    }
    await increment(day, scope, "", "visitor");
  }));
}

async function increment(day: string, slug: string, version: string, kind: Kind) {
  const db = await database();
  const key = [day, slug, version, kind].join("|");
  await db.collection<Times & { _id: string }>("traffic").updateOne(
    { _id: key },
    { $setOnInsert: { day, slug, version, kind }, $inc: { count: 1 } },
    { upsert: true },
  );
}

export async function getTraffic() {
  const db = await database();
  const cutoff = new Date(Date.now() - 29 * 86400_000).toISOString().slice(0, 10);
  return db.collection<Times>("traffic").find({ day: { $gte: cutoff } }, { projection: { _id: 0 } })
    .sort({ day: 1 }).toArray();
}
