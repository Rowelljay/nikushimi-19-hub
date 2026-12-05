"use client";

import { LoaderCircle } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "./Button";

type Props = {
  children: ReactNode;
  pendingLabel: string;
  variant?: "primary" | "secondary" | "quiet";
  confirmation?: { title: string; description: string };
};

export function SubmitButton({ children, pendingLabel, variant, confirmation }: Props) {
  const { pending } = useFormStatus();
  const [opened, setOpened] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!pending && dialog.current?.open) {
      dialog.current.close();
      setOpened(false);
    }
  }, [pending]);

  function close() {
    dialog.current?.close();
    setOpened(false);
  }

  const submit = (
    <Button type="submit" variant={confirmation ? "primary" : variant} disabled={pending || (!!confirmation && !opened)} data-pending={pending || undefined}>
      {pending && <LoaderCircle size={16} className="loading-spinner" aria-hidden="true" />}
      {pending ? pendingLabel : children}
    </Button>
  );

  if (!confirmation) return submit;
  return <>
    <Button type="submit" variant={variant} disabled={pending} onClick={(event) => {
      event.preventDefault();
      if (!event.currentTarget.form?.reportValidity()) return;
      dialog.current?.showModal();
      setOpened(true);
      cancel.current?.focus();
    }}>{children}</Button>
    <dialog
      ref={dialog}
      className="studio-confirm"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) close();
      }}
    >
      <h2 id={titleId}>{confirmation.title}</h2>
      <p id={descriptionId}>{confirmation.description}</p>
      <div className="button-row">
        <Button ref={cancel} variant="secondary" disabled={pending} onClick={close}>Cancel</Button>
        {submit}
      </div>
      {pending && <span role="status" className="sr-only">{pendingLabel}</span>}
    </dialog>
  </>;
}
