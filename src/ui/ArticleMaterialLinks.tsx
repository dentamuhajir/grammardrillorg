import type { GrammarHighlight } from "../grammar/articles/reader";
import { normalizeMaterialReferences } from "../grammar/articles/materialCatalog.js";
import { BASICS_LABELS, TENSE_LABELS } from "../grammar/labels";
import { getGrammarTopic } from "../grammar/topicCatalog";
import { buildAppHref, getAppBase, type RouteDetail, type PracticeRouteOptions } from "../routing";
import { useLocale } from "../i18n/LocaleContext";

export type NavigateArticleMaterial = (mode: "basics" | "sentences" | "explorer", detail: RouteDetail, options?: PracticeRouteOptions) => void;

export function ArticleMaterialLinks({ note, onNavigate }: { note: GrammarHighlight; onNavigate?: NavigateArticleMaterial }) {
  const { locale, t } = useLocale();
  const refs = normalizeMaterialReferences(note);
  const links = [
    ...refs.topicIds.map(id => ({ kind: "topic" as const, id })),
    ...refs.tenseIds.map(id => ({ kind: "tense" as const, id })),
  ];
  if (!links.length) return <p className="reader-material-empty">{note.topicIds === undefined && note.tenseIds === undefined
    ? t({ en: "Material links have not been added to this saved analysis yet.", id: "Tautan materi belum ditambahkan pada analisis tersimpan ini." })
    : t({ en: "No matching lesson is linked to this construction yet. You can still use the explanation above.", id: "Belum ada materi yang ditautkan untuk struktur ini. Kamu tetap bisa mempelajari penjelasan di atas." })}</p>;
  return <nav className="reader-material-links" aria-label={t({ en: "Related learning material", id: "Materi belajar terkait" })}>
    <strong>{t({ en: "Learn more", id: "Pelajari lebih lanjut" })}</strong>
    {links.map(link => {
      const focus = link.kind === "topic" ? getGrammarTopic(link.id).sentenceFocuses[0] : undefined;
      const mode = link.kind === "topic" ? (focus ? "sentences" : "basics") : "explorer";
      const detail: RouteDetail = link.kind === "topic" ? (focus ?? link.id) : link.id;
      const options: PracticeRouteOptions | undefined = link.kind === "topic" ? { view: "guide" } : undefined;
      const name = link.kind === "topic" ? BASICS_LABELS[link.id] : TENSE_LABELS[link.id];
      return <a key={`${link.kind}-${link.id}`} href={buildAppHref(locale, mode, getAppBase(), detail, options)} onClick={event => {
        if (!onNavigate || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onNavigate(mode, detail, options);
      }}><span>{link.kind === "topic" ? t({ en: "Grammar topic", id: "Topik grammar" }) : "Tenses Explorer"}</span>{name} →</a>;
    })}
  </nav>;
}
