import assert from "node:assert/strict";
import {groupReports} from "../src/lib/crash-groups.ts";
import {readCrashReport} from "../src/server/crash-report-input.ts";
const vitals={freeRamMiB:128,ramMiB:3072,heapMiB:228,limitMiB:256,warnings:3,seconds:2160,units:630,particles:12050,effects:300,fps:28,target:60,resolution:2,quality:1,shadows:1,vsync:1,control:"skill"};
const now=Date.now();
const report={id:crypto.randomUUID(),occurredAt:now,build:"v333",buildCode:657,androidApi:30,device:"Example",mode:"solo",kind:"java",errors:["java.lang.StackOverflowError"],frames:Array(64).fill("a.Frame.render:70"),vitals};
async function check(data) {
 return (await readCrashReport(new Request("http://localhost/",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({...report,vitals:data})}))).status;
}
assert.equal(await check(vitals),200);
assert.equal(await check(undefined),200);
for(const fields of [{fps:-1},{freeRamMiB:65536},{text:"private"},{resolution:4},{control:"raw input"},{warnings:3.5},{target:10000}])assert.equal(await check({...vitals,...fields}),400);
const r={...report,_id:"one"};
const b={...r,_id:"two",build:"v332",device:"B",frames:["a.Frame.render:31","a.Frame.render:90","a.Frame.render:45"],occurredAt:now-8000};
const prev={...b,resolvedAt:new Date(now-1000)};
const groups=groupReports([r,b,{...b,_id:"third",frames:["b.Frame.draw:2"]}],[prev]);
assert.equal(groups.length,2);
assert.equal(groups[0].returned,true);
assert.equal(groups[0].first,b.occurredAt);
assert.equal(groups[0].devices.length,2);
assert.equal(groupReports([b],[prev])[0].returned,false);
assert.equal(groupReports([r,b].map(x=>({...x,frames:[]})),[]).length,2);
console.log("v333 snapshots, grouping and recurrence passed");
