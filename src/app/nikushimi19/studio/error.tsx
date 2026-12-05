"use client";

import { CircleAlert, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function StudioError({ reset }: { reset: () => void }) {
  return <section className="panel studio-panel form-stack" role="alert">
    <CircleAlert size={24} aria-hidden="true" />
    <h2>Studio could not finish that request</h2>
    <p>Try loading this tab again.</p>
    <Button onClick={reset}><RotateCcw size={16} aria-hidden="true" /> Retry</Button>
  </section>;
}
