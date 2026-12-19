import { build } from "esbuild";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const base = process.env.DEPLOY_TARGET === "ghpages" ? "/grammar-app-quiz/" : "/";
const origin = new URL(process.env.SITE_URL || "https://www.grammardrill.org").origin;

await mkdir(join(root, ".tmp"), { recursive: true });
const bundleFile = join(root, ".tmp", `sitemap-gen-${process.pid}-${Date.now()}.mjs`);

const bundled = await build({
  stdin: {
    contents: `
      import {
        buildAppHref,
        getCanonicalRoute,
        PLAYBOOK_SLUGS,
        SENTENCE_FOCUSES,
        TENSE_SLUGS,
        TOPIC_SLUGS,
      } from "./src/routing";

      export function collectRoutePairs(base) {
        const pairs = [];
        const add = (mode, detail, priority, changefreq) => {
          // Only list indexable pages: skip routes whose canonical lives elsewhere.
          const target = getCanonicalRoute(mode, detail);
          if (target.mode !== mode || target.detail !== detail) return;
          pairs.push({
            en: buildAppHref("en", mode, base, detail),
            id: buildAppHref("id", mode, base, detail),
            mode, detail, priority,
            changefreq,
          });
        };

        // Primary hubs
        add("sentences", undefined, "1.0", "weekly");
        add("explorer", undefined, "0.9", "weekly");
        add("playbooks", undefined, "0.9", "weekly");
        add("basics", undefined, "0.9", "weekly");
        add("articles", undefined, "0.8", "weekly");
        add("story", undefined, "0.7", "monthly");
        add("qa", undefined, "0.7", "monthly");
        add("about", undefined, "0.8", "monthly");
        add("privacy", undefined, "0.5", "yearly");
        add("changelog", undefined, "0.6", "weekly");

        // 12 English Tenses
        for (const tense of Object.keys(TENSE_SLUGS)) {
          add("explorer", tense, "0.9", "monthly");
        }

        // 25 Real-Life Playbooks
        for (const playbook of Object.keys(PLAYBOOK_SLUGS)) {
          add("playbooks", playbook, "0.8", "monthly");
        }

        // Grammar topic pages (fill-in; arrange-only topics are listed as sentence focuses)
        for (const topic of Object.keys(TOPIC_SLUGS)) {
          add("basics", topic, "0.8", "monthly");
        }

        // Sentence Builder Focuses
        for (const focus of SENTENCE_FOCUSES) {
          add("sentences", focus, "0.7", "monthly");
        }

        // Deduplicate by EN path while keeping highest priority
        const seen = new Set();
        return pairs.filter((pair) => {
          if (seen.has(pair.en)) return false;
          seen.add(pair.en);
          return true;
        });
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

const xmlEscape = (value) =>
  value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]);

try {
  await writeFile(bundleFile, bundled.outputFiles[0].text);
  const { collectRoutePairs } = await import(pathToFileURL(bundleFile).href);
  const pairs = collectRoutePairs(base);
  const entries = [];

  // Editorial dates reflect a substantive content change and stay stable across builds.
  const hubContentUpdated = "2026-12-15";
  const hubModes = new Set(["sentences", "basics", "playbooks", "explorer", "articles", "qa", "story"]);
  for (const pair of pairs) {
    const lastmod = pair.mode === "privacy" ? "2026-12-13"
      : !pair.detail && hubModes.has(pair.mode) ? hubContentUpdated : undefined;
    const enUrl = new URL(pair.en, origin).href;
    const idUrl = new URL(pair.id, origin).href;
    for (const loc of [enUrl, idUrl]) {
      entries.push(
        `  <url>\n` +
        `    <loc>${xmlEscape(loc)}</loc>\n` +
        (lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : "") +
        `    <changefreq>${pair.changefreq}</changefreq>\n` +
        `    <priority>${pair.priority}</priority>\n` +
        `    <xhtml:link rel="alternate" hreflang="en" href="${xmlEscape(enUrl)}" />\n` +
        `    <xhtml:link rel="alternate" hreflang="id" href="${xmlEscape(idUrl)}" />\n` +
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(enUrl)}" />\n` +
        `  </url>`,
      );
    }
  }

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${entries.join("\n")}\n` +
    `</urlset>\n`;

  await writeFile(join(root, "dist", "sitemap.xml"), xml);
  process.stdout.write(`Generated sitemap.xml with ${entries.length} bilingual URLs (${pairs.length} route pairs) for ${origin}.\n`);
} finally {
  await unlink(bundleFile).catch(() => {});
}
