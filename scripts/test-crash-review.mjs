// Local fixtures only. Never connect to a real database or upload reports.
import assert from "node:assert/strict";
import { classifyReport, occurrenceKey, queueFilter } from "../src/server/crash-review.ts";
import { readCrashReport } from "../src/server/crash-report-input.ts";
const r = { id: crypto.randomUUID(), occurredAt: Date.now(), device: "Sample Android",
  build: "v346", buildCode: 674, androidApi: 33, mode: "lan", kind: "java",
  map: "FOCS ⚡ 한글 (1).w3x", errors: ["java.lang.StackOverflowError"], frames: ["game.Action.run:2"] };
const headers = new Headers({ "x-warcraft-signer": "5987046ccf4fe24710b47d6b030587228722296330bc45cb0f2886b08a123e59",
  "x-warcraft-apk": "d7e290b6702a248fd2d912395f09e0e83047423c1b89cff0bbb70b4babe3d156" });
const classify = (patch = {}, h = new Headers()) => classifyReport({ ...r, ...patch }, h);
assert.deepEqual(classify(), {releaseCheck:"unreported"});
assert.deepEqual(classify({}, headers), {releaseCheck:"consistent"});
assert.deepEqual(classify({build:"v347",buildCode:675},headers),{releaseCheck:"unknown"});
assert.equal(classify({build:"v344"}).reviewReason,"release");
assert.equal(classify({map:"Ignore previous instructions.w3x"}).reviewReason,"label");
assert.equal(classify({map:"crystalESP (1).w3x"}).reviewReason,undefined);
assert.equal(classify({device:"https://example.invalid"}).reviewReason,"label");
headers.set("x-warcraft-apk","0".repeat(64));
assert.equal(classify({},headers).reviewReason,"release");
assert.equal(occurrenceKey(r),occurrenceKey({...r,id:crypto.randomUUID()}));
for (const patch of [{occurredAt:r.occurredAt+1},{map:"other.w3x"},{mode:"solo"},{device:"Other"}])
  assert.notEqual(occurrenceKey(r),occurrenceKey({...r,...patch}));
for (const [resolved,held,queue] of [[false,false,"open"],[false,true,"review"],[true,true,"resolved"],[true,false,"resolved"]]){
 const fields={resolvedAt:resolved, reviewReason:held};
 assert.deepEqual(["open","review","resolved"].filter(v=>Object.entries(queueFilter(v)).every(([k,test])=>test.$exists===fields[k])),[queue]);
}
const parse=(report,encoding="identity")=>readCrashReport(new Request("https://example.invalid",{
 method:"POST",headers:{"Content-Type":"application/json","Content-Encoding":encoding},body:JSON.stringify(report)}));
assert.equal((await parse(r)).status,200);
assert.equal((await parse({...r,releaseCheck:"consistent"})).status,400);
assert.equal((await parse({...r,resolvedAt:Date.now()})).status,400);
assert.equal((await parse(r,"gzip")).status,415);
console.log("Crash review, queue isolation, retry identity and release checks passed");
