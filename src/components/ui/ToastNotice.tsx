"use client";

import { CircleAlert, CircleCheck, X } from "lucide-react";
import { useEffect, useState } from "react";

export function ToastNotice({ tone, message }: { tone: "error" | "success"; message: string }) {
  const [dismissed, setDismissed] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (tone !== "success" || paused || dismissed) return;
    const timer = window.setTimeout(() => setDismissed(true), 6500);
    return () => window.clearTimeout(timer);
  }, [tone, paused, dismissed]);
  if (dismissed) return null;

  const Icon = tone === "error" ? CircleAlert : CircleCheck;
  return <div className="toast-notice" data-tone={tone} onMouseEnter={() => setPaused(true)}
    onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
    }}>
    <Icon className="toast-icon" size={20} aria-hidden="true" />
    <p role={tone === "error" ? "alert" : "status"}>{message}</p>
    <button type="button" aria-label="Dismiss notification" onClick={() => setDismissed(true)}>
      <X size={17} aria-hidden="true" />
    </button>
  </div>;
}
