"use client";

import { useRef, useState } from "react";
import { Dialog } from "../../components/Dialog";

const title = "Save this find?";
const description = "Keep the Wireless Headphone in your favorites so it is easy to find later.";

export function DialogDemo() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="ds-dialog-playground" data-dialog-demo>
      <div className="ds-dialog-preview-stage" aria-hidden="true">
        <div className="nt-dialog nt-dialog-preview">
          <div className="nt-dialog-content">
            <span className="nt-dialog-close"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19" /></svg></span>
            <p className="nt-dialog-eyebrow">YOUR PICKS</p>
            <h2>{title}</h2>
            <p className="nt-dialog-description">{description}</p>
            <div className="nt-dialog-actions"><span className="nt-dialog-secondary">Maybe later</span><span className="nt-dialog-primary">Save item <span>→</span></span></div>
          </div>
        </div>
      </div>
      <div className="ds-dialog-playground-copy">
        <span className="ds-dialog-overline">LIVE COMPONENT / MODAL</span>
        <h3>One clear decision at a time.</h3>
        <p>Native modal behavior, with a focused action, quiet secondary choice, and the same orange accent used across the storefront.</p>
        <button ref={triggerRef} className="ds-dialog-trigger" data-dialog-open type="button" onClick={() => setOpen(true)}>Open dialog <span aria-hidden="true">↗</span></button>
        <p className="ds-dialog-status" data-dialog-status role="status">{saved ? "Wireless Headphone saved to favorites." : "Try Escape, the close button, or the backdrop to dismiss it."}</p>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        returnFocusRef={triggerRef}
        eyebrow="YOUR PICKS"
        title={title}
        description={description}
        secondaryAction={{ label: "Maybe later" }}
        primaryAction={{ label: "Save item", onClick: () => setSaved(true) }}
      />
    </div>
  );
}
