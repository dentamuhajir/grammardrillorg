import { useEffect, useRef } from "react";
import { ABOUT_CONTENT, CONTACT_EMAIL, CREATOR_NAME, KOFI_URL } from "../aboutContent";
import { buildAppHref, getAppBase } from "../routing";

export function KofiSupportButton({ label = ABOUT_CONTENT.en.supportLabel }: { label?: string }) {
  return (
    <a className="about-kofi-button" href={KOFI_URL} target="_blank" rel="noopener noreferrer">
      <svg className="about-kofi-icon" width="22" height="16" viewBox="0 0 24 18" fill="none" aria-hidden="true">
        <path
          d="M17.5 4.5H19a3.25 3.25 0 0 1 0 6.5h-1.5"
          stroke="#1f1f23"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2.5 3.5h15v6.75A5.25 5.25 0 0 1 12.25 15.5h-4.5A5.25 5.25 0 0 1 2.5 10.25V3.5Z"
          fill="#ffffff"
          stroke="#1f1f23"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M10 12.35s-3.1-1.9-3.1-3.95c0-1.08.84-1.9 1.86-1.9.62 0 1.02.31 1.24.72.22-.41.62-.72 1.24-.72 1.02 0 1.86.82 1.86 1.9 0 2.05-3.1 3.95-3.1 3.95Z"
          fill="#ff5e5b"
        />
      </svg>
      <span>{label}</span>
    </a>
  );
}

export function AboutDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const copy = ABOUT_CONTENT.en;
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    if (!element.open) element.showModal();
    return () => { if (element.open) element.close(); };
  }, [open]);
  if (!open) return null;
  return <dialog ref={dialog} className="about-dialog" lang="en" aria-labelledby="about-dialog-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className="about-dialog-header">
      <div className="about-dialog-brand">
        <h2 id="about-dialog-title">Grammar <span className="about-brand-accent">Drill</span></h2>
        <span className="about-badge">{copy.badge}</span>
      </div>
      <button type="button" className="sheet-close about-dialog-close" onClick={onClose} aria-label="Close">✕</button>
    </header>
    <div className="about-dialog-body">
      <section className="about-story-card">
        <h3>{copy.storyTitle}</h3>
        <p>{copy.shortStory}</p>
        <a className="about-full-link" href={buildAppHref("en", "about", getAppBase())}>{copy.fullStory} →</a>
      </section>
      <section className="about-support-card" aria-label="Support Grammar Drill">
        <p>{copy.supportNote}</p>
        <KofiSupportButton label={copy.supportLabel} />
      </section>
      <footer className="about-credit-card">
        <p>{copy.credit} {CREATOR_NAME}</p>
        <div className="about-dialog-footer-links">
          <a href={buildAppHref("en", "privacy", getAppBase())}>Privacy Policy</a>
          <span aria-hidden="true">·</span>
          <a href={`mailto:${CONTACT_EMAIL}`} title={CONTACT_EMAIL}>Contact</a>
        </div>
      </footer>
    </div>
  </dialog>;
}
