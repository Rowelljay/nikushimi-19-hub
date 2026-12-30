"use server";

import { revalidatePath } from "next/cache";
import { studioPath } from "@/lib/studio";
import { requireOwner } from "@/server/auth";
import { reportSchema } from "@/server/crash-report-input";
import type { Queue } from "@/server/crash-review";
import { moveCrashReport } from "@/server/crash-reports";

export async function updateCrashReport(reportId: string, from: Queue, resolved: boolean) {
  await requireOwner();
  const id = reportSchema.shape.id.safeParse(reportId);
  if (!id.success || typeof resolved !== "boolean" || !["open", "review", "resolved"].includes(from)) return "failed";
  if ((from === "open" && !resolved) || (from === "resolved" && resolved)) return "failed";

  try {
    const changed = await moveCrashReport(id.data, from, resolved);
    revalidatePath(studioPath + "/crash-reports");
    return changed ? "updated" : "unavailable";
  } catch {
    return "failed";
  }
}
