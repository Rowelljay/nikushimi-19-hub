// Run with Node 22.18+ after installing the Hub dependencies. All external services are stubbed.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import * as input from "../src/server/crash-report-input.ts";
import * as review from "../src/server/crash-review.ts";

const env = { VERCEL_ENV: "production" };
const mocks = {
  "@/server/crash-report-input": input,
  "@/server/crash-review": review,
  "./crash-review": review,
  "@/server/crash-report-limit": { chargeCrashReport() { charges++; return wait; } },
  "@/server/auth": { requireOwner() { if (!owner) throw Error("unauthorized"); } },
  "@/lib/studio": { studioPath: "/studio" },
  "next/cache": { revalidatePath() {} },
  "./database": { database: () => ({ collection(name) {
    assert.equal(name, "crash_reports");
    return collection;
  } }) },
};
function load(file) {
  const text = readFileSync(new URL("../src/" + file + ".ts", import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(text, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
  } });
  const mod = { exports: {} };
  new Function("module", "exports", "require", "process", outputText)(mod, mod.exports, id => {
    assert.ok(Object.hasOwn(mocks, id), id);
    return mocks[id];
  }, { env });
  return mod.exports;
}

let charges = 0, wait = 0, owner = false, unavailable = true;
const rows = [];
const collection = {
  async createIndexes(indexes) {
    assert.ok(indexes.some(i => i.key.occurrence && i.unique && i.sparse));
    assert.ok(indexes.some(i => i.key.expiresAt && i.expireAfterSeconds === 0));
    return [];
  },
  async insertOne(data) {
    if (unavailable) throw Error("offline");
    if (rows.some(r => r._id === data._id || r.occurrence === data.occurrence)) throw { code: 11000 };
    rows.push(data);
  },
  async updateOne(filter, update) {
    const row = rows.find(r => r._id === filter._id);
    if (!row || row.expiresAt <= filter.expiresAt.$gt) return { modifiedCount: 0 };
    for (const key of ["reviewReason", "resolvedAt"]) {
      if (filter[key] && Object.hasOwn(row, key) !== filter[key].$exists) return { modifiedCount: 0 };
    }
    Object.assign(row, update.$set);
    for (const key of Object.keys(update.$unset ?? {})) delete row[key];
    return { modifiedCount: 1 };
  },
};
mocks["@/server/crash-reports"] = load("server/crash-reports");
const route = "app/api/crash-reports/route";
const { POST } = load(route);
const { updateCrashReport } = load("app/nikushimi19/studio/crash-reports/actions");
const sample = {
  id: crypto.randomUUID(), occurredAt: Date.now(), build: "v346", buildCode: 674,
  androidApi: 34, device: "Example", mode: "lan", kind: "java",
  map: "FOCS 🔥.w3x", errors: ["java.lang.IllegalStateException"], frames: ["example.Test.run:10"],
};
const request = (changes = {}, headers = {}) => new Request("https://example.invalid/", {
  method: "POST", headers: { "Content-Type": "application/json", ...headers },
  body: JSON.stringify({ ...sample, ...changes }),
});
env.VERCEL_ENV = "preview";
assert.equal((await POST(request())).status, 503);
env.VERCEL_ENV = "production";
assert.equal((await POST(request({ reviewReason: "release" }))).status, 400);
assert.equal(charges, 0);
assert.equal((await POST(request())).status, 503);
unavailable = false;
assert.equal((await POST(request())).status, 200);
assert.equal(rows[0].releaseCheck, "unreported");
assert.equal((await POST(request({ id: crypto.randomUUID() }))).status, 200);
assert.equal(charges, 2);
wait = 9;
const limited = await POST(request({ occurredAt: sample.occurredAt - 1 }));
assert.equal(limited.status, 429);
assert.equal(limited.headers.get("Retry-After"), "9");
wait = 0;
const cold = load(route);
assert.equal((await cold.POST(request({ id: crypto.randomUUID() }))).status, 200);
assert.equal(rows.length, 1);
const id = crypto.randomUUID();
assert.equal((await POST(request({ id, occurredAt: sample.occurredAt - 2 },
  { "X-Warcraft-Signer": "other", "X-Warcraft-Apk": "a".repeat(64) }))).status, 200);
assert.equal(rows[1].reviewReason, "release");
await assert.rejects(updateCrashReport(id, "review", false), /unauthorized/);
owner = true;
assert.equal(await updateCrashReport(id, "open", true), "unavailable");
assert.equal(await updateCrashReport(id, "review", false), "updated");
assert.equal(rows[1].reviewReason, undefined);
assert.equal(await updateCrashReport(id, "review", true), "unavailable");
assert.equal(await updateCrashReport(id, "open", true), "updated");
assert.equal(await updateCrashReport(id, "resolved", false), "updated");
console.log("Crash route retries, quota, review transitions and owner checks passed");
