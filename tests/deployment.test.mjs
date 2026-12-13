import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const config = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
const rewriteFor = path => config.rewrites.find(rule => new RegExp(`^${rule.source}$`).test(new URL(path, "https://example.test").pathname));

test("Vercel deep links use the clean app root rather than the unservable index.html path", () => {
  assert.equal(config.cleanUrls, true);
  // With cleanUrls, Vercel serves existing files before SPA rewrites. Do not
  // target .html or /index, which Vercel canonicalizes to another path.
  for (const rule of config.rewrites) {
    assert.doesNotMatch(rule.destination, /(?:\.html|\/index)\/?$/);
  }
  for (const path of ["/", "/id", "/tenses", "/id/tenses/present-perfect", "/playbooks/shared-living", "/id/articles",
    "/sentences/modals/build", "/id/sentences/questions/fill-in?pattern=tags", "/topics/passiveVoice", "/basics/articles"]) {
    assert.equal(rewriteFor(path)?.destination, "/", path);
  }
});

test("SPA fallback leaves API endpoints and asset misses to their normal handlers", () => {
  for (const path of ["/api", "/api/", "/api/article", "/api/roleplay", "/api/story", "/assets/missing", "/assets/app.js",
    "/audio/missing", "/audio/focus-lofi.mp3", "/icon.svg", "/missing.png", "/manifest.webmanifest", "/sw.js",
    "/robots.txt", "/ads.txt", "/sitemap.xml", "/og-image.png"]) {
    assert.equal(rewriteFor(path), undefined, path);
  }
  assert.equal(config.outputDirectory, "dist");
});
