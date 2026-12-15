import { useEffect, useRef } from "react";
import { ABOUT_CONTENT, CONTACT_EMAIL, CREATOR_NAME, SUPPORT_URL } from "../aboutContent";
import { useLocale } from "../i18n/LocaleContext";
import { buildAppHref, getAppBase } from "../routing";

export function SupportButton() {
  const { locale } = useLocale();
  return (
    <a lang={locale} className="about-support-button" href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <path d="M12 21 3.7 12.7a5.5 5.5 0 0 1 7.8-7.8l.5.5.5-.5a5.5 5.5 0 0 1 7.8 7.8Z" />
      </svg>
      {ABOUT_CONTENT[locale].supportLabel}
    </a>
  );
}

export function AboutDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { locale } = useLocale();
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
        <a className="about-full-link" href={buildAppHref(locale, "about", getAppBase())}>{copy.fullStory} →</a>
      </section>
      <section className="about-support-card" aria-label="Support Grammar Drill">
        <p>{copy.supportNote}</p>
        <SupportButton />
      </section>
      <footer className="about-credit-card">
        <p>{copy.credit} {CREATOR_NAME}</p>
        <div className="about-dialog-footer-links">
          <a href={buildAppHref(locale, "privacy", getAppBase())}>Privacy Policy</a>
          <span aria-hidden="true">·</span>
          <a href={`mailto:${CONTACT_EMAIL}`} title={CONTACT_EMAIL}>Contact</a>
        </div>
      </footer>
    </div>
  </dialog>;
}
