import { buildAppHref, buildAppPath, parseAppRoute, FOCUS_SLUGS, MODE_SLUGS, TENSE_SLUGS, TOPIC_SLUGS } from "../src/routing";
import { SENTENCE_TOPIC_BINDINGS } from "../src/grammar/topicCatalog";

// Old bookmarks and explicit English URLs get a small redirect document.
// Enumerating accepted routes leaves unknown slugs to the host's 404 handler.
export function legacyAliases(paths: string[], base: string) {
  const candidates = new Set([...paths, ...Object.values(MODE_SLUGS).map(s => "/" + s),
    "/basics", "/explorer", "/story", "/qa", "/privacy-policy", "/sentences/tenses",
    "/sentences/tense-practice", "/sentences/mixed/fill-in"]);
  const addDetails = (prefixes: string[], map: Record<string, string>, suffixes: string[]) => {
    for (const prefix of prefixes) for (const [id, slug] of Object.entries(map)) {
      for (const spelling of new Set([id, id.toLowerCase(), slug])) for (const suffix of suffixes) {
        candidates.add("/" + prefix + "/" + spelling + suffix);
      }
    }
  };
  addDetails(["tenses", "explorer"], TENSE_SLUGS, [""]);
  addDetails(["topics", "basics"], TOPIC_SLUGS, [""]);
  addDetails(["sentences"], TOPIC_SLUGS, ["", "/fill-in"]);
  addDetails(["sentences"], FOCUS_SLUGS, [""]);
  for (const [focus, binding] of Object.entries(SENTENCE_TOPIC_BINDINGS)) {
    const subtopics = ["", ...new Set([focus, focus.toLowerCase(), FOCUS_SLUGS[focus as keyof typeof FOCUS_SLUGS]])].map(s => s ? "/build/" + s : "/build");
    addDetails(["sentences"], { [binding.topicId]: TOPIC_SLUGS[binding.topicId] }, subtopics);
  }
  const aliases = new Map<string, string>();
  for (const path of candidates) for (const prefix of ["", "/en", "/id"]) {
    const alias = prefix + (path === "/" ? "" : path) || "/";
    const { locale, mode, detail } = parseAppRoute(alias);
    if (alias !== buildAppPath(locale, mode, detail)) aliases.set(alias, buildAppHref(locale, mode, base, detail));
  }
  return aliases;
}
