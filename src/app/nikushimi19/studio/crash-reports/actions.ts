"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { studioPath } from "@/lib/studio";
import { requireOwner } from "@/server/auth";
import { reportSchema } from "@/server/crash-report-input";
import { setCrashReportResolved } from "@/server/crash-reports";

export async function updateCrashReport(resolved: boolean, form: FormData) {
  await requireOwner();
  const id = reportSchema.shape.id.safeParse(form.get("id"));
  const search = new URLSearchParams(resolved ? undefined : { view: "resolved" });
  if (id.success && typeof resolved === "boolean") {
    try {
      const changed = await setCrashReportResolved(id.data, resolved);
      search.set("notice", changed ? (resolved ? "resolved" : "reopened") : "unavailable");
    } catch {
      search.set("notice", "failed");
    }
  } else {
    search.set("notice", "failed");
  }
  const path = studioPath + "/crash-reports";
  revalidatePath(path);
  redirect(path + "?" + search.toString());
}
