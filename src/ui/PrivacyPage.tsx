import { ABOUT_YEAR, CONTACT_EMAIL, CREATOR_NAME } from "../aboutContent";
import { useLocale } from "../i18n/LocaleContext";
import { PRIVACY_CONTENT, PRIVACY_LAST_UPDATED } from "../privacyContent";
import { buildAppHref, getAppBase } from "../routing";

export function PrivacyPage({ base = getAppBase() }: { base?: string }) {
  const { locale } = useLocale();
  const copy = PRIVACY_CONTENT[locale];

  return (
    <main className="about-page privacy-page" lang={locale}>
      <nav className="about-page-nav" aria-label={locale === "id" ? "Navigasi kebijakan privasi" : "Privacy policy navigation"}>
        <a href={buildAppHref(locale, "sentences", base)}>← {copy.backToPractice}</a>
        <a href={buildAppHref(locale, "about", base)}>{copy.aboutLink}</a>
      </nav>

      <header className="about-hero">
        <div className="about-hero-meta">
          <p className="about-eyebrow">{copy.eyebrow}</p>
          <span className="about-badge">
            {copy.updatedLabel}: <time dateTime={PRIVACY_LAST_UPDATED}>{copy.updatedDate}</time>
          </span>
        </div>
        <h1>{copy.title}</h1>
        <p className="about-summary">{copy.intro}</p>
      </header>

      <div className="privacy-sections">
        {copy.sections.map((section) => (
          <section key={section.id} id={section.id} className="privacy-section">
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.bullets && (
              <ul className="privacy-list">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <footer className="about-credit">
        <p>
          <strong>{CREATOR_NAME}</strong> · Grammar Drill · {ABOUT_YEAR}
        </p>
        <div className="about-links">
          <a href={buildAppHref(locale, "about", base)}>{copy.aboutLink}</a>
          <a href={`mailto:${CONTACT_EMAIL}`} title={CONTACT_EMAIL}>
            {copy.contactLink}: {CONTACT_EMAIL} ↗
          </a>
        </div>
      </footer>
    </main>
  );
}
