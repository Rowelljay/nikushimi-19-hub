// Run locally with Node 22.18+ or 24+. No network requests or database writes.
import assert from "node:assert/strict";
import { readCrashReport, maxReportBytes } from "../src/server/crash-report-input.ts";

const sample = {
  id: crypto.randomUUID(), occurredAt: Date.now(), build: "v324", buildCode: 648,
  androidApi: 35, device: "Example device", mode: "solo", kind: "java",
  map: "BVO New World 5.w3x", errors: ["java.lang.IllegalStateException"],
  frames: ["example.Outer$Inner.<init>:23", "example.Outer.lambda$fn$0:-2"],
};

function parse(body, type = "application/json") {
  return readCrashReport(new Request("http://localhost/", {
    method: "POST", headers: { "content-type": type }, body,
  }));
}

for (const build of ["0.3.13-bvo.v238", "0.3.13-bvo.v238.1", "v323", "v324", "v325.1"]) {
  const result = await parse(JSON.stringify({ ...sample, build, map: "  Cafe\u0301 (AI) \u706b.W3X  " }));
  assert.equal(result.status, 200);
  assert.equal(result.report.map, "Caf\u00e9 (AI) \u706b.W3X");
}
for (const fields of [
  { extra: "unexpected" }, { id: "invalid" }, { occurredAt: 1 }, { build: "v325/" },
  { device: "two\nlines" }, { device: "label\u202e" }, { device: "a\u2028b" },
  { map: "maps/file.w3x" }, { map: "C:\\maps\\file.w3x" }, { map: "file.zip" },
  { errors: Array(5).fill("Error") }, { frames: Array(65).fill("example.Handler.run:1") },
  { errors: null }, { frames: {} }, { frames: ["foo.<other>:7"] },
]) {
  assert.equal((await parse(JSON.stringify({ ...sample, ...fields }))).status, 400, JSON.stringify(fields));
}
assert.equal((await parse(new Uint8Array([0xff]))).status, 400);
assert.equal((await parse(new Uint8Array(maxReportBytes + 1))).status, 413);
assert.equal((await parse(JSON.stringify(sample), "text/plain")).status, 415);
console.log("Crash report input checks passed");
