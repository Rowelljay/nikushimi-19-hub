import { SubmitButton } from "@/components/ui/SubmitButton";
import { StudioNav } from "@/components/StudioNav";
import { requireOwner } from "@/server/auth";
import { logoutAction } from "@/server/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Studio", robots: { index: false, follow: false } };

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  await requireOwner();
  return <main className="shell studio"><aside className="studio-sidebar" aria-label="Owner Studio">
    <strong>Owner studio</strong><StudioNav />
    <form action={logoutAction}><SubmitButton pendingLabel="Signing out…" variant="secondary">Sign out</SubmitButton></form>
  </aside><div className="studio-main">{children}</div></main>;
}
