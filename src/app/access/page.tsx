import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";
import { localReturn } from "@/server/gate";
import { SignInForm } from "./SignInForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function Access({ searchParams }: { searchParams: Promise<{ next?: string; studio?: string }> }) {
  const query = await searchParams;
  const studio = query.studio === "1";
  return <main className="shell empty-page"><section className="panel notice access-panel">
    <span className="access-mark"><KeyRound size={24} aria-hidden="true" /></span>
    <div className="access-heading">
      <h1>{studio ? "Studio sign in" : "Sign in"}</h1>
      <p>{studio ? "Use your owner account to manage the Hub." : "Use the account provided by the Hub owner."}</p>
    </div>
    <SignInForm next={localReturn(query.next)} studio={studio} />
    <Link className="back-link" href="/"><ArrowLeft size={16} /> Downloads</Link>
  </section></main>;
}
