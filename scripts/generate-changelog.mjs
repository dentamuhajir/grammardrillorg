import { build } from "esbuild";
import { mkdir, readFile, writeFile, unlink } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const base = process.env.DEPLOY_TARGET === "ghpages" ? "/grammar-app-quiz/" : "/";
const origin = new URL(process.env.SITE_URL || "https://www.grammardrill.org").origin;
const siteUrl = new URL(base, origin).href;
const stripSeoHead = (html) => html
  .replace(/^\s*<link rel="(?:canonical|alternate)"[^>]*>\r?\n?/gm, "")
  .replace(/^\s*<meta (?:property="og:[^"]+"|name="twitter:[^"]+")[^>]*>\r?\n?/gm, "")
  .replace(/^\s*<script id="grammar-drill-(?:about-)?jsonld"[^>]*>.*?<\/script>\r?\n?/gms, "");
const template = stripSeoHead(await readFile(join(root, "dist/index.html"), "utf8"));
await mkdir(join(root, ".tmp"), { recursive: true });
const bundleFile = join(root, ".tmp", `changelog-prerender-${process.pid}-${Date.now()}.mjs`);
const bundled = await build({ stdin: { contents: `
  import React from 'react';
  import { renderToStaticMarkup } from 'react-dom/server';
  import { LocaleProvider } from './src/i18n/LocaleContext';
  import { ChangelogPage } from './src/ui/ChangelogPage';
  export { getChangelogMeta } from './src/changelog';
  export function render(locale, base) {
    return renderToStaticMarkup(<LocaleProvider initialLocale={locale}><div className="page page-changelog"><ChangelogPage base={base} /></div></LocaleProvider>);
  }`, loader: "tsx", resolveDir: root }, bundle: true, write: false, format: "esm", platform: "node", packages: "external", jsx: "automatic", loader: { ".md": "text" } });
const escape = value => value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
try {
  await writeFile(bundleFile, bundled.outputFiles[0].text);
  const { render, getChangelogMeta } = await import(pathToFileURL(bundleFile).href);
  const urls = { en: new URL(`${base}changelog`, origin).href, id: new URL(`${base}id/changelog`, origin).href };
  const ogImage = new URL("og-image.jpg", siteUrl).href;
  for (const locale of ["en", "id"]) {
    const meta = getChangelogMeta(locale);
    const html = template.replace('<html lang="en">', `<html lang="${locale}">`)
      .replace(/<title>.*?<\/title>/s, `<title>${escape(meta.title)}</title>`)
      .replace(/<meta name="description" content="[^"]*"\s*\/?\s*>/, `<meta name="description" content="${escape(meta.description)}" />`)
      .replace("</head>", `    <link rel="canonical" href="${urls[locale]}" />
    <link rel="alternate" hreflang="en" href="${urls.en}" />
    <link rel="alternate" hreflang="id" href="${urls.id}" />
    <link rel="alternate" hreflang="x-default" href="${urls.en}" />
    <meta property="og:site_name" content="Grammar Drill" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="${locale === "id" ? "id_ID" : "en_US"}" />
    <meta property="og:title" content="${escape(meta.title)}" />
    <meta property="og:description" content="${escape(meta.description)}" />
    <meta property="og:url" content="${urls[locale]}" />
    <meta property="og:image" content="${ogImage}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:creator" content="@DentaMuhajir" />
    <meta name="twitter:title" content="${escape(meta.title)}" />
    <meta name="twitter:description" content="${escape(meta.description)}" />
    <meta name="twitter:image" content="${ogImage}" />
  </head>`)
      .replace('<div id="root"></div>', `<div id="root">${render(locale, base)}</div>`);
    const destination = join(root, "dist", ...(locale === "id" ? ["id", "changelog"] : ["changelog"]));
    await mkdir(destination, { recursive: true });
    await writeFile(join(destination, "index.html"), html);
  }
  console.log("Generated English and Indonesian Changelog pages from CHANGELOG.md.");
} finally { await unlink(bundleFile).catch(() => {}); }
