import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const config = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
test("Vercel serves generated files and lets unknown routes reach its 404 handler", () => {
  assert.equal(config.cleanUrls, true);
  assert.equal(config.outputDirectory, "dist");
  assert.deepEqual(config.rewrites ?? [], []);
});

test("Vercel serves one URL per page and keeps *.vercel.app hosts out of the index", () => {
  assert.equal(config.trailingSlash, false);
  const noindex = config.headers.find(rule => rule.has?.some(condition => condition.type === "host"));
  assert.ok(noindex, "host-scoped header rule");
  const hostPattern = new RegExp(`^${noindex.has[0].value}$`);
  assert.match("grammar-app-quiz.vercel.app", hostPattern);
  assert.doesNotMatch("www.grammardrill.org", hostPattern);
  assert.deepEqual(noindex.headers, [{ key: "X-Robots-Tag", value: "noindex" }]);
});
