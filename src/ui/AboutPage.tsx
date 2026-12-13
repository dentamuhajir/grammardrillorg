import { ABOUT_CONTENT, ABOUT_YEAR, CONTACT_EMAIL, CREATOR_NAME } from "../aboutContent";
import { useLocale } from "../i18n/LocaleContext";
import { buildAppHref, getAppBase } from "../routing";
import { KofiSupportButton } from "./AboutDialog";

export function AboutPage({ base = getAppBase() }: { base?: string }) {
  const { locale } = useLocale();
  const copy = ABOUT_CONTENT.en;
  return <main className="about-page" lang="en">
    <nav className="about-page-nav" aria-label="About page navigation">
      <a href={buildAppHref(locale, "sentences", base)}>← {copy.start}</a>
    </nav>
    <header className="about-hero"><div className="about-hero-meta"><p className="about-eyebrow">{copy.title}</p><span className="about-badge">{copy.badge}</span></div><h1>{copy.headline}</h1><p className="about-summary">{copy.summary}</p></header>
    <section className="about-story"><h2>{copy.storyTitle}</h2>{copy.story.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</section>
    <section className="about-approach"><h2>{copy.approachTitle}</h2><div className="about-approach-grid">{copy.approach.map((item, index) => <article key={item.title}><span aria-hidden="true">0{index + 1}</span><h3>{item.title}</h3><p>{item.detail}</p></article>)}</div></section>
    <section className="about-purpose"><h2>{copy.purposeTitle}</h2><p>{copy.purpose}</p><div className="about-page-support"><p>{copy.supportNote}</p><KofiSupportButton label={copy.supportLabel} /></div></section>
    <section className="about-ai"><h2>{copy.aiTitle}</h2><p>{copy.ai}</p></section>
    <footer className="about-credit"><p>{copy.credit} <strong>{CREATOR_NAME}</strong> · {ABOUT_YEAR}</p><div className="about-links"><a href={buildAppHref(locale, "privacy", base)}>{locale === "id" ? "Kebijakan Privasi" : "Privacy Policy"}</a><a href={`mailto:${CONTACT_EMAIL}`} title={CONTACT_EMAIL}>{copy.contact} ↗</a></div></footer>
  </main>;
}
