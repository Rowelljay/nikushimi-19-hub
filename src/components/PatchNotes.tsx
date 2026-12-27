"use client";

import { useId, useRef } from "react";
import { ChevronRight, X } from "lucide-react";

export function PatchNotes({ version, notes, url }: { version: string; notes: string; url?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const title = useId();
  const sections = notes.trim().split(/\r?\n\s*\r?\n/);
  const summary = version === "v341"
    ? "FOCS damage fixes, BVO skill previews, smoother joystick controls and improved LAN lobbies."
    : notes.split(/\r?\n/).find(line => line.startsWith("• "))?.slice(2) ?? notes;

  return <div className="release-notes">
    <p className="line-clamp-3">{summary}</p>
    {sections.at(-1)?.startsWith("LAN players ") && <p className="patch-warning">{sections.at(-1)}</p>}
    <button type="button" className="patch-open" aria-haspopup="dialog" onClick={() => {
      dialog.current?.showModal();
      body.current?.scrollTo(0, 0);
    }}>
      See full patch notes <ChevronRight size={17} aria-hidden="true" />
    </button>
    <dialog ref={dialog} className="patch-dialog" aria-labelledby={title}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="patch-heading">
        <h2 id={title}>Patch notes · {version}</h2>
        <button type="button" aria-label="Close patch notes" onClick={() => dialog.current?.close()}><X size={21} /></button>
      </div>
      <div ref={body} className="patch-body" tabIndex={0}>
        {sections.map((section, index) => {
          const [heading, ...items] = section.split(/\r?\n/);
          return items.length && items.every(item => item.startsWith("• ")) && !heading.startsWith("• ")
            ? <section key={index}><h3>{heading}</h3>
                <ul>{items.map((item, i) => <li key={i}>{item.slice(2)}</li>)}</ul>
              </section>
            : <p className="long-text" key={index}>{section}</p>;
        })}
        {url && <a href={url} target="_blank" rel="noopener noreferrer">Release notes</a>}
      </div>
    </dialog>
  </div>;
}
