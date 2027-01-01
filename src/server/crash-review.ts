import { createHash } from "node:crypto";
import type { z } from "zod";
import type { reportSchema } from "./crash-report-input";

type Report = z.infer<typeof reportSchema>;
export type Queue = "open" | "review" | "resolved";
export type Review = {
  releaseCheck: "unreported" | "unknown" | "consistent" | "mismatch";
  reviewReason?: "release" | "label";
};

// Public release fingerprints are consistency signals. They cannot authenticate a remote client.
const signer = "5987046ccf4fe24710b47d6b030587228722296330bc45cb0f2886b08a123e59";
const builds = new Map<number, [string, string]>([
  [672, ["v344", "b884a321c9dd396ad6a35fa77f415a83965eb7a6018424cb4fa1dca14f9b5a2c"]],
  [673, ["v345", "970b1dd6b8610822f55f6b0d10527b3b87046779e0713794a87e1a57ecd15e84"]],
  [674, ["v346", "d7e290b6702a248fd2d912395f09e0e83047423c1b89cff0bbb70b4babe3d156"]],
  [675, ["v347", "f65c0f52a48c3c5cb3eb598d871aa08030dbe5253a5585e4ec7a6e69cdc74535"]],
  [676, ["v348", "19e8786857421452d34d87018f3c8979744ad4ca55f9434c6d94cf13f4876e46"]],
]);

function releaseCheck(report: Report, headers: Headers): Review["releaseCheck"] {
  const known = builds.get(report.buildCode);
  const build = report.build.replace(/^0\.3\.13-bvo\./, "");
  if ((known && known[0] !== build) || (!known && Array.from(builds.values()).some(([b]) => b === build))) {
    return "mismatch";
  }
  const cert = headers.get("x-warcraft-signer");
  const hash = headers.get("x-warcraft-apk");
  if (cert === null && hash === null) return "unreported";
  if (cert !== signer || !hash || !/^[a-f0-9]{64}$/.test(hash)) return "mismatch";
  if (!known) return "unknown";
  return known[1] === hash ? "consistent" : "mismatch";
}

// Do not infer malicious intent from map language, punctuation, a crash type, or shared Wi-Fi.
const reviewLabel = /(?:https?|file|javascript|data):|(?:^|\s)(?:ignore|disregard|override)\s+(?:all\s+)?(?:previous|prior|system|developer)\s+(?:instructions?|messages?)\b|(?:^|\s)(?:powershell|cmd\.exe|curl|wget)\s+[-/]/iu;
export function classifyReport(report: Report, headers: Headers): Review {
  const check = releaseCheck(report, headers);
  if (check === "mismatch") return { releaseCheck: check, reviewReason: "release" };
  if ([report.device, report.map ?? ""].some(s => reviewLabel.test(s.normalize("NFKC")))) {
    return { releaseCheck: check, reviewReason: "label" };
  }
  return { releaseCheck: check };
}

// Keep independent crashes, including ones with the same trace on the same phone.
// The validated schema fixes field order. Retrying with a new UUID is still one occurrence.
export function occurrenceKey(report: Report) {
  const { occurredAt, build, buildCode, androidApi, device, mode, map, kind, errors, frames } = report;
  return createHash("sha256").update(JSON.stringify([
    occurredAt, build, buildCode, androidApi, device, mode, map, kind, errors, frames,
  ])).digest("hex");
}

export function queueFilter(queue: Queue) {
  return queue === "resolved" ? { resolvedAt: { $exists: true } } :
    { resolvedAt: { $exists: false }, reviewReason: { $exists: queue === "review" } };
}
