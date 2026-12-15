import { writeFile } from "node:fs/promises";

// GitHub Pages has no rewrite rule for SPA routes. Return to the app root once,
// then main.tsx restores the original in-scope path before the first React render.
if (process.env.DEPLOY_TARGET === "ghpages") {
  const base = "/grammar-app-quiz/";
  await writeFile("dist/404.html", `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<title>Opening Grammar Drill</title>
<script>location.replace(${JSON.stringify(base)} + "?__grammar_route=" + encodeURIComponent(location.pathname + location.search + location.hash));</script>
</head><body><a href="${base}">Open Grammar Drill</a></body></html>`);
  console.log("Generated GitHub Pages deep-link fallback.");
} else {
  // Every supported Vercel route has a static file. Missing paths use this page.
  await writeFile("dist/404.html", `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page not found | Grammar Drill</title>
<link rel="icon" type="image/svg+xml" href="/icon.svg">
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #fbf6ea; color: #202124;
    font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { max-width: 32rem; padding: 2rem 1.25rem; text-align: center; }
  .brand { font-weight: 800; font-size: 1.25rem; color: inherit; text-decoration: none; }
  .brand span { color: #0f766e; }
  h1 { font-size: 1.75rem; margin: 1.5rem 0 .5rem; }
  p { color: #4d4e50; line-height: 1.6; margin: .25rem 0; }
  nav { display: flex; flex-wrap: wrap; gap: .5rem; justify-content: center; margin-top: 1.5rem; }
  nav a { padding: .55rem 1rem; border: 1.5px solid #cfcbc3; border-radius: 999px; color: inherit; text-decoration: none; font-weight: 700; background: #fff; }
  nav a:first-child { background: #0f766e; border-color: #0f766e; color: #fff; }
</style>
</head>
<body>
<main>
  <a class="brand" href="/">Grammar <span>Drill</span></a>
  <h1>Page not found</h1>
  <p>The page you are looking for does not exist or has moved.</p>
  <p lang="id">Halaman yang kamu cari tidak ada atau sudah dipindahkan.</p>
  <nav aria-label="Main sections">
    <a href="/">Start practice</a>
    <a href="/tenses">12 Tenses</a>
    <a href="/playbooks">Playbooks</a>
    <a href="/articles">Reading Lab</a>
    <a href="/id" hreflang="id">Bahasa Indonesia</a>
  </nav>
</main>
</body>
</html>
`);
  console.log("Generated 404 page.");
}
