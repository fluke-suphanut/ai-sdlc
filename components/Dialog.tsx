"use client";

import { useEffect, useId, useRef, type MouseEvent, type ReactNode, type RefObject, type SyntheticEvent } from "react";
import "./dialog.css";

type DialogAction = {
  label: string;
  onClick?: () => void;
};

type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  eyebrow?: string;
  primaryAction: DialogAction;
  secondaryAction?: DialogAction;
  children?: ReactNode;
  returnFocusRef?: RefObject<HTMLElement | null>;
};

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  eyebrow,
  primaryAction,
  secondaryAction,
  children,
  returnFocusRef,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;

    openerRef.current = returnFocusRef?.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
    };
  }, [open, returnFocusRef]);

  function handleClose() {
    onOpenChange(false);
    setTimeout(() => openerRef.current?.focus(), 0);
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    onOpenChange(false);
    setTimeout(() => openerRef.current?.focus(), 0);
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
      onOpenChange(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="nt-dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={handleClose}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
    >
      <div className="nt-dialog-content">
        <button ref={closeRef} className="nt-dialog-close" type="button" aria-label="Close dialog" data-dialog-close onClick={() => onOpenChange(false)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
        </button>
        {eyebrow && <p className="nt-dialog-eyebrow">{eyebrow}</p>}
        <h2 id={titleId}>{title}</h2>
        {description && <p className="nt-dialog-description" id={descriptionId}>{description}</p>}
        {children}
        <div className="nt-dialog-actions">
          {secondaryAction && <button className="nt-dialog-secondary" type="button" data-dialog-close onClick={() => { secondaryAction.onClick?.(); onOpenChange(false); }}>{secondaryAction.label}</button>}
          <button className="nt-dialog-primary" type="button" data-dialog-primary onClick={() => { primaryAction.onClick?.(); onOpenChange(false); }}>{primaryAction.label}<span aria-hidden="true">→</span></button>
        </div>
      </div>
    </dialog>
  );
}
