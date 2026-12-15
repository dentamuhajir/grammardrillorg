import { build } from "esbuild";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const base = process.env.DEPLOY_TARGET === "ghpages" ? "/grammar-app-quiz/" : "/";
const origin = new URL(process.env.SITE_URL || "https://www.grammardrill.org").origin;
const siteUrl = new URL(base, origin).href;
const ogImage = new URL("og-image.png", siteUrl).href;

const stripSeoHead = (html) =>
  html
    .replace(/^\s*<link rel="(?:canonical|alternate)"[^>]*>\r?\n?/gm, "")
    .replace(/^\s*<meta (?:property="og:[^"]+"|name="twitter:[^"]+")[^>]*>\r?\n?/gm, "")
    .replace(/^\s*<script id="grammar-drill-(?:about-)?jsonld"[^>]*>.*?<\/script>\r?\n?/gms, "");

const template = stripSeoHead(await readFile(join(root, "dist/index.html"), "utf8"));
await mkdir(join(root, ".tmp"), { recursive: true });
const bundleFile = join(root, ".tmp", `prerender-routes-${process.pid}-${Date.now()}.mjs`);

const bundled = await build({
  stdin: {
    contents: `
      import {
        hasStaticGuide,

        buildAppHref,
        buildAppPath,
        getCanonicalRoute,
        getRouteMeta,
        getRouteStructuredData,
        PLAYBOOK_SLUGS,
        SENTENCE_FOCUSES,
        TENSE_SLUGS,
        TOPIC_SLUGS,
      } from "./src/routing";
      import { BASICS_LABELS, getBasicsSublabel, TENSE_LABELS, TENSE_ORDER } from "./src/grammar/labels";
      import { getTenseGuide } from "./src/grammar/tenseGuides";
      import { PLAYBOOKS, getPlaybookById } from "./src/grammar/playbooks";
      import { getBasicsTopicGuide } from "./src/grammar/basics/topicGuidesEn";
      import { SENTENCE_TOPIC_BINDINGS } from "./src/grammar/topicCatalog";
      import { getSentenceFocusGroups } from "./src/grammar/sentenceSettings";
      import { PRIVACY_CONTENT } from "./src/privacyContent";
      export { legacyAliases } from "./scripts/legacy-route-aliases";
      import { getHubIntro } from "./src/seoContent";

      function renderHubIntro(mode, locale) {
        const intro = getHubIntro(mode, locale);
        if (!intro) return "";
        const faqTitle = locale === "en" ? "Frequently asked questions" : "Pertanyaan yang sering diajukan";
        return \`\${intro.paragraphs.map((p) => \`<p>\${esc(p)}</p>\`).join("")}
          <section><h2>\${faqTitle}</h2>\${intro.faq.map((item) => \`<h3>\${esc(item.q)}</h3><p>\${esc(item.a)}</p>\`).join("")}</section>\`;
      }

      // The guide section sits below the app heading, so shift its headings one level down.
      const demoteHeadings = (html) =>
        html.replace(/<(\\/?)h3\\b/g, "<$1h4").replace(/<(\\/?)h2\\b/g, "<$1h3").replace(/<(\\/?)h1\\b/g, "<$1h2");

      const esc = (value) =>
        String(value ?? "").replace(/[&<>"']/g, (char) => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char]);

      const tokensToText = (tokens = []) => tokens.map((t) => t.text).join("");

      function renderShell(locale, base, mode, detail, bodyHtml) {
        const isEn = locale === "en";
        const otherLocale = isEn ? "id" : "en";
        const navLinks = [
          { href: buildAppHref(locale, "sentences", base), label: isEn ? "Practice" : "Latihan" },
          { href: buildAppHref(locale, "explorer", base), label: isEn ? "12 Tenses" : "12 Tenses" },
          { href: buildAppHref(locale, "playbooks", base), label: "Playbooks" },
          { href: buildAppHref(locale, "articles", base), label: "Reading Lab" },
          { href: buildAppHref(locale, "basics", base), label: isEn ? "Topics" : "Topik" },
          { href: buildAppHref(locale, "about", base), label: isEn ? "About" : "Tentang" },
        ];
        const switchHref = buildAppHref(otherLocale, mode, base, detail);
        return \`<div class="page">
          <header class="header">
            <a class="brand" href="\${esc(buildAppHref(locale, "sentences", base))}">Grammar <span class="brand-accent">Drill</span></a>
            <nav aria-label="\${isEn ? "Main navigation" : "Navigasi utama"}">
              \${navLinks.map((link) => \`<a href="\${esc(link.href)}">\${esc(link.label)}</a>\`).join(" ")}
              <a href="\${esc(switchHref)}" hreflang="\${otherLocale}">\${otherLocale.toUpperCase()}</a>
            </nav>
          </header>
          <main style="max-width:860px;margin:0 auto;padding:1.25rem 1rem 2rem">\${bodyHtml}</main>
          <footer class="site-footer">
            <a href="\${esc(buildAppHref(locale, "about", base))}">\${isEn ? "Built by Denta Muhajir" : "Dibuat oleh Denta Muhajir"}</a>
            <span aria-hidden="true">·</span>
            <a href="\${esc(buildAppHref(locale, "privacy", base))}">\${isEn ? "Privacy Policy" : "Kebijakan Privasi"}</a>
            <span aria-hidden="true">·</span>
            <a href="\${esc(buildAppHref(locale, "changelog", base))}">Changelog</a>
          </footer>
        </div>\`;
      }

      function renderTenseLinks(locale, base) {
        return \`<section><h2>\${locale === "en" ? "Explore All 12 English Tenses" : "Eksplorasi 12 Tenses Bahasa Inggris"}</h2><ul>\${TENSE_ORDER.map(
          (tense) => \`<li><a href="\${esc(buildAppHref(locale, "explorer", base, tense))}">\${esc(TENSE_LABELS[tense])}</a></li>\`
        ).join("")}</ul></section>\`;
      }

      function renderPlaybookLinks(locale, base) {
        return \`<section><h2>\${locale === "en" ? "Real-Life English Playbooks" : "Playbooks Bahasa Inggris Situasi Nyata"}</h2><ul>\${PLAYBOOKS.map(
          (pb) => \`<li><a href="\${esc(buildAppHref(locale, "playbooks", base, pb.id))}">\${esc(pb.title[locale])}</a> — \${esc(pb.subtitle[locale])}</li>\`
        ).join("")}</ul></section>\`;
      }

      function renderTopicLinks(locale, base) {
        const topics = Object.keys(TOPIC_SLUGS);
        return \`<section><h2>\${locale === "en" ? "28 Essential English Grammar Topics" : "28 Topik Grammar Bahasa Inggris"}</h2><ul>\${topics.map(
          (topic) => \`<li><a href="\${esc(buildAppHref(locale, "basics", base, topic))}">\${esc(BASICS_LABELS[topic])}</a> — \${esc(getBasicsSublabel(topic, locale))}</li>\`
        ).join("")}</ul></section>\`;
      }

      function renderTopicGuideHtml(topicId, locale) {
        const guide = getBasicsTopicGuide(topicId, locale);
        if (!guide) return "";
        const rulesHtml = guide.rules.map((rule) => {
          const formula = rule.visual ? \`<p><strong>\${esc(rule.visual.formulaLabel || (locale === "en" ? "Formula" : "Rumus"))}:</strong> \${esc(tokensToText(rule.visual.formula))}</p>\` : "";
          const examples = rule.visual?.examples?.length
            ? \`<ul>\${rule.visual.examples.slice(0, 4).map((ex) => {
                const sentence = ex.groups
                  ? ex.groups.map((g) => \`\${g.label}: \${tokensToText(g.tokens)}\`).join(" | ")
                  : tokensToText(ex.tokens);
                return \`<li><strong>\${esc(sentence)}</strong> — \${esc(ex.note)}</li>\`;
              }).join("")}</ul>\`
            : "";
          return \`<section><h3>\${esc(rule.label)}</h3>\${formula}<p>\${esc(rule.detail)}</p>\${examples}</section>\`;
        }).join("");
        return \`<p>\${esc(guide.summary)}</p>\${rulesHtml}\`;
      }

      function renderBody(locale, base, mode, detail, meta) {
        const isEn = locale === "en";
        if (mode === "explorer" && detail) {
          const guide = getTenseGuide(detail, locale);
          const label = TENSE_LABELS[detail];
          const contrastLabel = TENSE_LABELS[guide.contrast.tense];
          return \`<article>
            <h1>\${esc(label)}\${isEn ? " Tense — Rules, Timeline & Examples" : " — Rumus, Garis Waktu & Contoh"}</h1>
            <p>\${esc(guide.summary)}</p>
            <p><strong>\${isEn ? "Timeline" : "Garis Waktu"}:</strong> \${esc(guide.timeline)}</p>
            \${!isEn && guide.indonesian ? \`<p><strong>Penanda dalam Bahasa Indonesia:</strong> \${esc(guide.indonesian)}</p>\` : ""}
            <h2>\${isEn ? "When to Use " + label : "Kapan Menggunakan " + label}</h2>
            <ul>\${guide.uses.map((u) => \`<li><strong>\${esc(u.label)}:</strong> <span lang="en">\${esc(u.example)}</span> — \${esc(u.meaning)}</li>\`).join("")}</ul>
            <h2>\${isEn ? "Common Time Signals" : "Penanda Waktu Umum"}</h2>
            <p>\${esc(guide.signals.join(", "))}</p>
            <h2>\${isEn ? "Common Mistakes to Avoid" : "Kesalahan Umum yang Perlu Dihindari"}</h2>
            <ul>\${guide.pitfalls.map((p) => \`<li>\${esc(p)}</li>\`).join("")}</ul>
            <h2>\${isEn ? \`Compare with \${contrastLabel}\` : \`Bandingkan dengan \${contrastLabel}\`}</h2>
            <p>\${esc(guide.contrast.note)}</p>
            <ul>\${guide.contrast.pair.map(([s, note]) => \`<li><strong lang="en">\${esc(s)}</strong> — \${esc(note)}</li>\`).join("")}</ul>
            <p><a href="\${esc(buildAppHref(locale, "explorer", base, guide.contrast.tense))}">\${isEn ? \`Study \${contrastLabel} →\` : \`Pelajari \${contrastLabel} →\`}</a></p>
            \${renderTenseLinks(locale, base)}
          </article>\`;
        }

        if (mode === "playbooks" && detail) {
          const pb = getPlaybookById(detail);
          const situationsHtml = pb.situations.map((s) => {
            const example = s.exampleSegments.map((seg) => seg.text).join("");
            const mistake = s.commonMistake
              ? \`<p><strong>\${isEn ? "Common mistake" : "Kesalahan umum"}:</strong> <s>\${esc(s.commonMistake.wrong)}</s> → <strong>\${esc(s.commonMistake.right)}</strong> (\${esc(s.commonMistake.note[locale])})</p>\`
              : "";
            return \`<section>
              <h2>\${esc(s.title[locale])}</h2>
              <p><strong>\${esc(s.mainTense)}:</strong> <code>\${esc(s.mainFormula)}</code></p>
              <p>\${esc(s.purpose[locale])}</p>
              <blockquote lang="en">\${esc(example)}</blockquote>
              \${!isEn && s.exampleTranslation ? \`<p>\${esc(s.exampleTranslation)}</p>\` : ""}
              \${mistake}
            </section>\`;
          }).join("");
          return \`<article>
            <h1>\${esc(pb.title[locale])}</h1>
            <p>\${esc(pb.subtitle[locale])}</p>
            \${situationsHtml}
            \${renderPlaybookLinks(locale, base)}
          </article>\`;
        }

        if (mode === "basics" && detail) {
          const label = BASICS_LABELS[detail];
          const sublabel = getBasicsSublabel(detail, locale);
          return \`<article>
            <h1>\${esc(label)} — \${isEn ? "Grammar Guide & Fill-in Practice" : "Panduan Grammar & Latihan Isian"}</h1>
            <p>\${esc(sublabel)}</p>
            \${renderTopicGuideHtml(detail, locale)}
            \${Object.entries(SENTENCE_TOPIC_BINDINGS)
              .filter(([, binding]) => binding.topicId === detail)
              .map(([focus]) => \`<p><a href="\${esc(buildAppHref(locale, "sentences", base, focus))}">\${isEn ? "Build sentences" : "Latihan susun kalimat"} · \${esc(getSentenceFocusGroups(locale).flatMap(group => group.items).find(item => item.value === focus)?.label || label)}</a></p>\`).join("")}
            \${renderTopicLinks(locale, base)}
          </article>\`;
        }

        if (mode === "sentences" && detail) {
          const focusItem = getSentenceFocusGroups(locale)
            .flatMap((g) => g.items)
            .find((item) => item.value === detail);
          const binding = SENTENCE_TOPIC_BINDINGS[detail];
          const heading = focusItem ? focusItem.label : detail;
          return \`<article>
            <h1>\${esc(heading)} — \${isEn ? "Sentence Builder Practice" : "Latihan Menyusun Kalimat"}</h1>
            \${focusItem ? \`<p>\${esc(focusItem.sublabel)}</p>\` : ""}
            \${binding ? renderTopicGuideHtml(binding.topicId, locale) : ""}
            \${binding ? \`<p><a href="\${esc(buildAppHref(locale, "basics", base, binding.topicId))}">\${isEn ? "Practice fill-in exercises for this topic →" : "Latihan isian untuk topik ini →"}</a></p>\` : ""}
            \${renderTopicLinks(locale, base)}
          </article>\`;
        }

        if (mode === "privacy") {
          const copy = PRIVACY_CONTENT[locale];
          const sectionsHtml = copy.sections
            .map((section) => {
              const paragraphs = section.paragraphs.map((p) => \`<p>\${esc(p)}</p>\`).join("");
              const bullets = section.bullets
                ? \`<ul>\${section.bullets.map((item) => \`<li>\${esc(item)}</li>\`).join("")}</ul>\`
                : "";
              return \`<section id="\${esc(section.id)}"><h2>\${esc(section.heading)}</h2>\${paragraphs}\${bullets}</section>\`;
            })
            .join("");
          return \`<article>
            <h1>\${esc(copy.title)}</h1>
            <p>\${esc(copy.updatedLabel)}: \${esc(copy.updatedDate)}</p>
            <p>\${esc(copy.intro)}</p>
            \${sectionsHtml}
          </article>\`;
        }

        if (mode === "explorer") {
          return \`<article><h1>\${esc(meta.title)}</h1><p>\${esc(meta.description)}</p>\${renderHubIntro("explorer", locale)}\${renderTenseLinks(locale, base)}</article>\`;
        }
        if (mode === "playbooks") {
          return \`<article><h1>\${esc(meta.title)}</h1><p>\${esc(meta.description)}</p>\${renderHubIntro("playbooks", locale)}\${renderPlaybookLinks(locale, base)}</article>\`;
        }
        if (mode === "basics") {
          return \`<article><h1>\${esc(meta.title)}</h1><p>\${esc(meta.description)}</p>\${renderHubIntro("basics", locale)}\${renderTopicLinks(locale, base)}</article>\`;
        }
        if (mode === "sentences") {
          return \`<article>
            <h1>\${isEn ? "Grammar Drill — Free English Grammar Practice" : "Grammar Drill — Latihan Grammar Bahasa Inggris Gratis"}</h1>
            <p>\${esc(meta.description)}</p>
            \${renderHubIntro("sentences", locale)}
            \${renderTenseLinks(locale, base)}
            \${renderPlaybookLinks(locale, base)}
            \${renderTopicLinks(locale, base)}
          </article>\`;
        }

        return \`<article>
          <h1>\${esc(meta.title)}</h1>
          <p>\${esc(meta.description)}</p>
          \${renderHubIntro(mode, locale)}
          \${renderTenseLinks(locale, base)}
        </article>\`;
      }

      export function buildPrerenderPages(origin, base) {
        const specs = [
          { mode: "sentences" },
          { mode: "explorer" },
          { mode: "playbooks" },
          { mode: "basics" },
          { mode: "articles" },
          { mode: "story" },
          { mode: "qa" },
          { mode: "privacy" },
          { mode: "sentences", detail: "mixed" },
          { mode: "sentences", detail: "combined" },
          ...Object.keys(TENSE_SLUGS).map((detail) => ({ mode: "explorer", detail })),
          ...Object.keys(PLAYBOOK_SLUGS).map((detail) => ({ mode: "playbooks", detail })),
          ...Object.keys(TOPIC_SLUGS).map((detail) => ({ mode: "basics", detail })),
          ...SENTENCE_FOCUSES.map((detail) => ({ mode: "sentences", detail })),
        ];

        const seenPaths = new Set();
        const pages = [];
        for (const spec of specs) {
          const enPath = buildAppPath("en", spec.mode, spec.detail);
          if (seenPaths.has(enPath)) continue;
          seenPaths.add(enPath);

          // Sentence-builder pages point to their topic's fill-in page as canonical.
          const target = getCanonicalRoute(spec.mode, spec.detail);
          const enHref = buildAppHref("en", target.mode, base, target.detail);
          const idHref = buildAppHref("id", target.mode, base, target.detail);
          const enUrl = new URL(enHref, origin).href;
          const idUrl = new URL(idHref, origin).href;

          for (const locale of ["en", "id"]) {
            const appPath = buildAppPath(locale, spec.mode, spec.detail);
            const meta = getRouteMeta(locale, spec.mode, spec.detail);
            const jsonld = getRouteStructuredData(locale, spec.mode, spec.detail, origin, base);
            const article = renderBody(locale, base, spec.mode, spec.detail, meta);
            const guide = hasStaticGuide(spec.mode, spec.detail);
            // With a guide section, the app root keeps only the page heading; the full
            // article lives in #seo-guide, which React does not replace on mount.
            const h1 = guide ? (article.match(/<h1>([\\s\\S]*?)<\\/h1>/) || [])[1] || esc(meta.title) : "";
            const body = renderShell(locale, base, spec.mode, spec.detail,
              guide ? \`<h1>\${h1}</h1><p>\${esc(meta.description)}</p>\` : article);
            pages.push({
              locale,
              appPath,
              href: buildAppHref(locale, spec.mode, base, spec.detail),
              guideHtml: guide ? demoteHeadings(article) : "",
              canonical: locale === "id" ? idUrl : enUrl,
              enUrl,
              idUrl,
              meta,
              jsonld,
              body,
            });
          }
        }
        return pages;
      }
    `,
    loader: "ts",
    resolveDir: root,
  },
  bundle: true,
  write: false,
  format: "esm",
  platform: "node",
  packages: "external",
  loader: { ".md": "text" },
});

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

try {
  await writeFile(bundleFile, bundled.outputFiles[0].text);
  const { buildPrerenderPages, legacyAliases } = await import(pathToFileURL(bundleFile).href);
  const pages = buildPrerenderPages(origin, base);

  for (const page of pages) {
    const jsonldStr = JSON.stringify(page.jsonld).replace(/</g, "\\u003c");
    const html = template
      .replace('<html lang="en">', `<html lang="${page.locale}">`)
      .replace(/<title>.*?<\/title>/s, `<title>${escapeHtml(page.meta.title)}</title>`)
      .replace(
        /<meta name="description" content="[^"]*"\s*\/?\s*>/,
        `<meta name="description" content="${escapeHtml(page.meta.description)}" />`,
      )
      .replace(
        "</head>",
        `    <link rel="canonical" href="${page.canonical}" />
    <link rel="alternate" hreflang="en" href="${page.enUrl}" />
    <link rel="alternate" hreflang="id" href="${page.idUrl}" />
    <link rel="alternate" hreflang="x-default" href="${page.enUrl}" />
    <meta property="og:site_name" content="Grammar Drill" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="${page.locale === "id" ? "id_ID" : "en_US"}" />
    <meta property="og:title" content="${escapeHtml(page.meta.title)}" />
    <meta property="og:description" content="${escapeHtml(page.meta.description)}" />
    <meta property="og:url" content="${page.canonical}" />
    <meta property="og:image" content="${ogImage}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:creator" content="@DentaMuhajir" />
    <meta name="twitter:title" content="${escapeHtml(page.meta.title)}" />
    <meta name="twitter:description" content="${escapeHtml(page.meta.description)}" />
    <meta name="twitter:image" content="${ogImage}" />
    <script id="grammar-drill-jsonld" type="application/ld+json">${jsonldStr}</script>
  </head>`,
      )
      .replace('<div id="root"></div>', `<div id="root">${page.body}</div>${page.guideHtml
        ? `\n    <section id="seo-guide" class="seo-guide" data-path="${escapeHtml(page.href)}" aria-label="${page.locale === "id" ? "Panduan dan ringkasan" : "Guide and overview"}">${page.guideHtml}</section>`
        : ""}`)
      .replace("<body>", page.guideHtml ? '<body class="has-seo-guide">' : "<body>");

    const segments = page.appPath.split("/").filter(Boolean);
    const destination = segments.length ? join(root, "dist", ...segments) : join(root, "dist");
    await mkdir(destination, { recursive: true });
    await writeFile(join(destination, "index.html"), html);
  }

  const enPaths = pages.filter(page => page.locale === "en").map(page => page.appPath);
  for (const [alias, href] of legacyAliases([...enPaths, "/about", "/changelog"], base)) {
    const dir = join(root, "dist", alias);
    await mkdir(dir, { recursive: true });
    const url = escapeHtml(new URL(href, origin).href);
    const redirect = `<!doctype html><html><head><meta charset="utf-8"><title>Grammar Drill</title>
<link rel="canonical" href="${url}">
<script>location.replace(${JSON.stringify(href)} + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0;url=${escapeHtml(href)}"></head><body><a href="${escapeHtml(href)}">Grammar Drill</a></body></html>`;
    await writeFile(join(dir, "index.html"), redirect);
  }

  process.stdout.write(`Prerendered ${pages.length} static SEO pages (EN & ID) for ${origin}.\n`);
} finally {
  await unlink(bundleFile).catch(() => {});
}
