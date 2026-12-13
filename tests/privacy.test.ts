import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server.browser";
import { CONTACT_EMAIL } from "../src/aboutContent";
import { LocaleProvider } from "../src/i18n/LocaleContext";
import { getPrivacyMeta, PRIVACY_CONTENT } from "../src/privacyContent";
import { buildAppHref, parseAppRoute } from "../src/routing";
import { PrivacyPage } from "../src/ui/PrivacyPage";

test("Privacy Policy page renders complete bilingual AdSense-ready content and routes", () => {
  for (const locale of ["en", "id"] as const) {
    for (const base of ["/", "/grammar-app-quiz/"]) {
      const href = buildAppHref(locale, "privacy", base);
      assert.deepEqual(parseAppRoute(href, base), { locale, mode: "privacy", needsNormalize: false });

      const html = renderToStaticMarkup(
        createElement(LocaleProvider, { initialLocale: locale }, createElement(PrivacyPage, { base })),
      );
      assert.match(html, /class="about-page privacy-page"/);
      assert.ok(html.includes(PRIVACY_CONTENT[locale].title));
      assert.ok(html.includes("Google AdSense"));
      assert.ok(html.includes("adssettings.google.com"));
      assert.ok(html.includes(CONTACT_EMAIL));
      assert.ok(html.includes(buildAppHref(locale, "sentences", base)));
      assert.ok(html.includes(buildAppHref(locale, "about", base)));
      assert.match(getPrivacyMeta(locale).title, locale === "id" ? /Kebijakan Privasi/ : /Privacy Policy/);
      assert.doesNotMatch(html, /<script|dangerouslySetInnerHTML/);
    }
  }
});

test("privacy-policy alias normalizes to canonical /privacy route", () => {
  assert.deepEqual(parseAppRoute("/privacy-policy", "/"), { locale: "en", mode: "privacy", needsNormalize: true });
  assert.deepEqual(parseAppRoute("/id/privacy-policy", "/"), { locale: "id", mode: "privacy", needsNormalize: true });
});
