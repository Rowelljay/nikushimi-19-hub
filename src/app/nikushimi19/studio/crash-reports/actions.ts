"use server";

import { revalidatePath } from "next/cache";
import { studioPath } from "@/lib/studio";
import { requireOwner } from "@/server/auth";
import { reportSchema } from "@/server/crash-report-input";
import { setCrashReportResolved } from "@/server/crash-reports";

export async function updateCrashReport(reportId: string, resolved: boolean) {
  await requireOwner();
  const id = reportSchema.shape.id.safeParse(reportId);
  if (!id.success || typeof resolved !== "boolean") return "failed";

  try {
    const changed = await setCrashReportResolved(id.data, resolved);
    revalidatePath(studioPath + "/crash-reports");
    return changed ? "updated" : "unavailable";
  } catch {
    return "failed";
  }
}
