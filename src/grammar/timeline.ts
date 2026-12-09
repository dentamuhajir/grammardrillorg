import type { Locale } from "../i18n";
import { buildExplorerQuestion } from "./explorer";
import { TENSE_LABELS } from "./labels";
import { signalGloss } from "./tenseGuides";
import type { Mode, Question, SentenceForm, Tense } from "./types";

export type TimelinePolarity = "positive" | "negative" | "question";

export type TimelineGeometry =
  | { kind: "repeated"; dots: number[] }
  | { kind: "point"; cx: number }
  | { kind: "span"; x: number; width: number }
  | { kind: "bridgePoint"; startX: number; endX: number }
  | { kind: "bridgeSpan"; x: number; width: number; endX: number };

export interface TimelineCallout {
  role: string;
  primary: string;
  detail?: string;
}

export interface TimelineModel {
  nowX: number;
  anchorX: number;
  showSeparateNow: boolean;
  geometry: TimelineGeometry;
  polarity: TimelinePolarity;
  polarityBadge?: string;
  svgActivityTag: string;
  svgActivityX: number;
  svgAnchorTag: string;
  svgNowTag: string;
  durationChip?: string;
  eventCallout: TimelineCallout;
  anchorCallout: TimelineCallout;
  caption: string;
}

interface ParsedSignal {
  raw?: string;
  duration?: string;
  anchor?: string;
  frequency?: string;
}

const COMPOUND_DURATION_ANCHOR = /^(for .+?)\s+((?:when|by|before) .+)$/i;
const DURATION_PREFIX = /^(?:for |since |all )/i;
const FREQUENCY_SET = new Set(["every day", "every Sunday", "on Mondays", "usually", "often", "always"]);

export function parseTimelineSignal(timeSignal?: string): ParsedSignal {
  if (!timeSignal) return {};
  const trimmed = timeSignal.trim();
  if (!trimmed) return {};

  const compound = trimmed.match(COMPOUND_DURATION_ANCHOR);
  if (compound) {
    return {
      raw: trimmed,
      duration: compound[1],
      anchor: compound[2],
    };
  }

  if (FREQUENCY_SET.has(trimmed) || /^every /i.test(trimmed) || /^on \w+days$/i.test(trimmed)) {
    return { raw: trimmed, frequency: trimmed };
  }

  if (DURATION_PREFIX.test(trimmed)) {
    return { raw: trimmed, duration: trimmed };
  }

  return { raw: trimmed, anchor: trimmed };
}

export function extractCoreClause(question: Question): string {
  if (!question.timeSignal) {
    return stripTrailingPeriod(question.answer);
  }
  const stripped = buildExplorerQuestion({
    ...question,
    timeSignal: undefined,
  }).answer;
  return stripTrailingPeriod(stripped || question.answer);
}

function stripTrailingPeriod(text: string): string {
  return text.endsWith(".") ? text.slice(0, -1) : text;
}

function getPolarity(form: SentenceForm): TimelinePolarity {
  if (form === "negative") return "negative";
  if (form === "yesNoQuestion" || form === "whQuestion") return "question";
  return "positive";
}

function getPolarityBadge(polarity: TimelinePolarity, mode: Mode, locale: Locale): string | undefined {
  if (polarity === "negative") {
    if (locale === "en") {
      return mode === "nominal" ? "✕ State denied" : "✕ Did not happen";
    }
    return mode === "nominal" ? "✕ Keadaan disangkal" : "✕ Tidak terjadi";
  }
  if (polarity === "question") {
    return locale === "en" ? "? Being asked" : "? Sedang ditanyakan";
  }
  return undefined;
}

function nounWord(mode: Mode): { en: string; id: string } {
  if (mode === "nominal") {
    return { en: "state", id: "keadaan" };
  }
  if (mode === "passive") {
    return { en: "passive action", id: "kejadian pasif" };
  }
  return { en: "action", id: "kejadian" };
}

function getEventRole(tense: Tense, mode: Mode, locale: Locale): string {
  const isState = mode === "nominal";
  if (locale === "en") {
    switch (tense) {
      case "presentSimple":
        return isState ? "General / recurring state" : "Repeated habit or general fact";
      case "pastSimple":
        return isState ? "Completed past state" : "Completed past action";
      case "futureSimple":
        return isState ? "Future state" : "Future action / prediction";
      case "presentContinuous":
        return isState ? "Temporary behavior right now" : "Action in progress right now";
      case "pastContinuous":
        return isState ? "Temporary behavior at a past moment" : "Ongoing past background action";
      case "futureContinuous":
        return "Action in progress at a future moment";
      case "presentPerfect":
        return isState ? "Past state connected to Now" : "Past action connected to Now";
      case "pastPerfect":
        return isState ? "1st · Earlier past state" : "1st · Earlier past action";
      case "futurePerfect":
        return isState ? "State reached before deadline" : "Completed before future deadline";
      case "presentPerfectContinuous":
        return "Ongoing activity up to Now";
      case "pastPerfectContinuous":
        return "Ongoing activity before past anchor";
      case "futurePerfectContinuous":
        return "Ongoing activity up to future deadline";
    }
  }

  switch (tense) {
    case "presentSimple":
      return isState ? "Keadaan umum / berulang" : "Kebiasaan berulang / fakta umum";
    case "pastSimple":
      return isState ? "Keadaan lampau (sudah selesai)" : "Kejadian lampau (sudah selesai)";
    case "futureSimple":
      return isState ? "Keadaan di masa depan" : "Kejadian masa depan / prediksi";
    case "presentContinuous":
      return isState ? "Sikap sementara saat ini" : "Kegiatan sedang berlangsung sekarang";
    case "pastContinuous":
      return isState ? "Sikap sementara pada momen lampau" : "Kegiatan sedang berlangsung waktu itu";
    case "futureContinuous":
      return "Kegiatan yang akan sedang berlangsung";
    case "presentPerfect":
      return isState ? "Keadaan lampau terhubung ke Sekarang" : "Kejadian lampau berdampak ke Sekarang";
    case "pastPerfect":
      return isState ? "1 · Keadaan lampau lebih dulu" : "1 · Kejadian lampau lebih dulu";
    case "futurePerfect":
      return isState ? "Keadaan tercapai sebelum batas waktu" : "Selesai sebelum batas waktu nanti";
    case "presentPerfectContinuous":
      return "Proses berlangsung terus sampai Sekarang";
    case "pastPerfectContinuous":
      return "Proses berlangsung sebelum patokan lampau";
    case "futurePerfectContinuous":
      return "Proses berlangsung sampai batas waktu";
  }
}

function getAnchorCallout(
  tense: Tense,
  parsed: ParsedSignal,
  locale: Locale,
): TimelineCallout {
  const signalText = parsed.anchor ?? parsed.raw;
  const gloss = signalText ? signalGloss(signalText, locale) : undefined;
  const glossSuffix = locale === "id" && gloss?.meaning ? ` (${gloss.meaning})` : "";

  if (locale === "en") {
    switch (tense) {
      case "presentSimple":
        return {
          role: "Reference span",
          primary: 'Across time (includes "Now")',
          detail: parsed.frequency
            ? `Frequency: "${parsed.frequency}" — holds past, present & future`
            : "Applies generally across past, present, and future",
        };
      case "pastSimple":
        return {
          role: "Past time point",
          primary: parsed.anchor ? `"${parsed.anchor}"` : "Specific past time",
          detail: 'Finished in the past — disconnected from "Now"',
        };
      case "futureSimple":
        return {
          role: "Future time point",
          primary: parsed.anchor ? `"${parsed.anchor}"` : "Future moment",
          detail: 'Happens after "Now"',
        };
      case "presentContinuous":
        return {
          role: "Reference anchor",
          primary: 'Present Moment ("Now")',
          detail: parsed.anchor
            ? `"${parsed.anchor}" — unfinished moment/period around now`
            : "Happening around this very moment",
        };
      case "pastContinuous": {
        const isInterruption = parsed.anchor && /^when /i.test(parsed.anchor);
        return {
          role: isInterruption ? "Interrupting past event" : "Past reference moment",
          primary: parsed.anchor ? `"${parsed.anchor}"` : "Specific moment in the past",
          detail: isInterruption
            ? "Shorter Simple Past event that crossed the ongoing action"
            : "The action was already underway at this past moment",
        };
      }
      case "futureContinuous":
        return {
          role: "Future reference moment",
          primary: parsed.anchor ? `"${parsed.anchor}"` : "Specific moment in the future",
          detail: "The action will already be underway at this point",
        };
      case "presentPerfect":
        return {
          role: "Reference anchor",
          primary: 'Present Moment ("Now")',
          detail: parsed.anchor
            ? `"${parsed.anchor}" — unfinished period or link up to now`
            : parsed.duration
              ? "Connected right up to the present moment"
              : "Result or relevance still holds right now",
        };
      case "pastPerfect":
        return {
          role: "2nd · Past reference point",
          primary: parsed.anchor ? `"${parsed.anchor}"` : "Later past event (anchor)",
          detail: "The Past Perfect part happened BEFORE this past point",
        };
      case "futurePerfect":
        return {
          role: "Future deadline (anchor)",
          primary: parsed.anchor ? `"${parsed.anchor}"` : "Future deadline",
          detail: "Already completed before this future cutoff arrives",
        };
      case "presentPerfectContinuous":
        return {
          role: "Reference anchor",
          primary: 'Present Moment ("Now")',
          detail: "Duration is measured right up to the present moment",
        };
      case "pastPerfectContinuous":
        return {
          role: "Past reference point",
          primary: parsed.anchor ? `"${parsed.anchor}"` : "Later past event (anchor)",
          detail: "Duration continued right up to this past event",
        };
      case "futurePerfectContinuous":
        return {
          role: "Future deadline (anchor)",
          primary: parsed.anchor ? `"${parsed.anchor}"` : "Future milestone",
          detail: "Duration is counted up to this future point",
        };
    }
  }

  // Indonesian locale
  switch (tense) {
    case "presentSimple":
      return {
        role: "Rentang waktu",
        primary: 'Berlaku umum (mencakup "Sekarang")',
        detail: parsed.frequency
          ? `Frekuensi: "${parsed.frequency}"${glossSuffix} — berulang dari dulu, sekarang, hingga nanti`
          : "Berlaku umum melewati masa lalu, sekarang, dan masa depan",
      };
    case "pastSimple":
      return {
        role: "Titik waktu lampau",
        primary: parsed.anchor ? `"${parsed.anchor}"${glossSuffix}` : "Waktu tertentu di masa lalu",
        detail: 'Sudah selesai di masa lalu — terputus dari "Sekarang"',
      };
    case "futureSimple":
      return {
        role: "Titik waktu masa depan",
        primary: parsed.anchor ? `"${parsed.anchor}"${glossSuffix}` : "Waktu di masa depan",
        detail: 'Terjadi setelah momen "Sekarang"',
      };
    case "presentContinuous":
      return {
        role: "Titik patokan",
        primary: 'Momen Sekarang ("Now")',
        detail: parsed.anchor
          ? `"${parsed.anchor}"${glossSuffix} — sedang berlangsung di sekitar saat ini`
          : "Sedang berlangsung tepat pada saat ini",
      };
    case "pastContinuous": {
      const isInterruption = parsed.anchor && /^when /i.test(parsed.anchor);
      return {
        role: isInterruption ? "Kejadian pemotong (lampau)" : "Momen patokan lampau",
        primary: parsed.anchor ? `"${parsed.anchor}"${glossSuffix}` : "Momen tertentu di masa lalu",
        detail: isInterruption
          ? "Kejadian singkat (Past Simple) di tengah kegiatan yang sedang berlangsung"
          : "Pada titik lampau ini, kegiatannya sudah sedang berlangsung",
      };
    }
    case "futureContinuous":
      return {
        role: "Momen patokan masa depan",
        primary: parsed.anchor ? `"${parsed.anchor}"${glossSuffix}` : "Momen tertentu di masa depan",
        detail: "Pada titik masa depan ini, kegiatannya sedang berlangsung",
      };
    case "presentPerfect":
      return {
        role: "Titik patokan",
        primary: 'Momen Sekarang ("Now")',
        detail: parsed.anchor
          ? `"${parsed.anchor}"${glossSuffix} — periode belum selesai / masih nyambung ke sekarang`
          : parsed.duration
            ? "Berlanjut atau terhubung langsung sampai saat ini"
            : "Hasil atau pengalamannya masih terasa sampai sekarang",
      };
    case "pastPerfect":
      return {
        role: "2 · Titik patokan lampau",
        primary: parsed.anchor ? `"${parsed.anchor}"${glossSuffix}` : "Kejadian lampau patokan",
        detail: "Bagian Past Perfect sudah terjadi LEBIH DULU sebelum titik ini",
      };
    case "futurePerfect":
      return {
        role: "Batas waktu masa depan",
        primary: parsed.anchor ? `"${parsed.anchor}"${glossSuffix}` : "Batas waktu nanti",
        detail: "Sudah tuntas sebelum batas waktu masa depan ini tiba",
      };
    case "presentPerfectContinuous":
      return {
        role: "Titik patokan",
        primary: 'Momen Sekarang ("Now")',
        detail: "Lamanya proses dihitung terus sampai saat ini",
      };
    case "pastPerfectContinuous":
      return {
        role: "Titik patokan lampau",
        primary: parsed.anchor ? `"${parsed.anchor}"${glossSuffix}` : "Kejadian lampau patokan",
        detail: "Proses sudah berlangsung terus sampai titik lampau ini",
      };
    case "futurePerfectContinuous":
      return {
        role: "Batas waktu masa depan",
        primary: parsed.anchor ? `"${parsed.anchor}"${glossSuffix}` : "Titik batas masa depan",
        detail: "Lamanya proses dihitung sampai titik masa depan ini tiba",
      };
  }
}

function buildCaption(
  question: Question,
  polarity: TimelinePolarity,
  parsed: ParsedSignal,
  locale: Locale,
): string {
  const noun = nounWord(question.mode);
  const label = TENSE_LABELS[question.tense];

  if (locale === "en") {
    const aNoun = noun.en === "action" ? "an action" : `a ${noun.en}`;
    const baseByTense: Record<Tense, string> = {
      presentSimple: `Describes ${aNoun} that repeats regularly or holds true across time, including right now.`,
      pastSimple: `Marks ${aNoun} finished at a definite past time${parsed.anchor ? ` (${parsed.anchor})` : ""}, with no arrow connecting it to Now.`,
      futureSimple: `Places the ${noun.en} at a point after Now${parsed.anchor ? ` (${parsed.anchor})` : ""}.`,
      presentContinuous: `Shows ${aNoun} already started and still in progress across the Present ("Now").`,
      pastContinuous: `Shows ${aNoun} already in progress around a past reference point${parsed.anchor ? ` (${parsed.anchor})` : ""}.`,
      futureContinuous: `Shows ${aNoun} that will be in progress around a future reference point${parsed.anchor ? ` (${parsed.anchor})` : ""}.`,
      presentPerfect: `Links an earlier ${noun.en} to the Present ("Now") — either continuing up to now or leaving a current result.`,
      pastPerfect: `Anchors two past times: this ${noun.en} happened BEFORE the past reference point${parsed.anchor ? ` (${parsed.anchor})` : ""}.`,
      futurePerfect: `Looks back from a future deadline${parsed.anchor ? ` (${parsed.anchor})` : ""}: this ${noun.en} will already be complete before then.`,
      presentPerfectContinuous: `Measures an ongoing activity stretching from the past right up to Now${parsed.duration ? ` (${parsed.duration})` : ""}.`,
      pastPerfectContinuous: `Measures how long an activity had been running${parsed.duration ? ` (${parsed.duration})` : ""} up to a past anchor${parsed.anchor ? ` (${parsed.anchor})` : ""}.`,
      futurePerfectContinuous: `Measures how long an activity will have been running${parsed.duration ? ` (${parsed.duration})` : ""} by a future deadline${parsed.anchor ? ` (${parsed.anchor})` : ""}.`,
    };
    const polarityTail =
      polarity === "negative"
        ? ` Because this sentence is negative, the hollow ✕ marker shows that this ${noun.en} did not hold in that time slot.`
        : polarity === "question"
          ? ` Because this is a question, the ? marker highlights the time slot being asked about.`
          : "";
    return `${label}: ${baseByTense[question.tense]}${polarityTail}`;
  }

  const baseByTenseId: Record<Tense, string> = {
    presentSimple: `Menggambarkan ${noun.id} yang berulang teratur atau berlaku umum melewati masa lalu, sekarang, hingga masa depan.`,
    pastSimple: `Menandai ${noun.id} yang sudah selesai di titik lampau${parsed.anchor ? ` (${parsed.anchor})` : ""}, terputus tanpa panah ke Sekarang.`,
    futureSimple: `Menempatkan ${noun.id} di titik waktu setelah Sekarang${parsed.anchor ? ` (${parsed.anchor})` : ""}.`,
    presentContinuous: `Menunjukkan ${noun.id} yang sudah mulai dan masih sedang berlangsung melewati titik Sekarang ("Now").`,
    pastContinuous: `Menunjukkan ${noun.id} yang sedang berlangsung ketika momen patokan lampau terjadi${parsed.anchor ? ` (${parsed.anchor})` : ""}.`,
    futureContinuous: `Menunjukkan ${noun.id} yang akan sedang berlangsung pada momen patokan masa depan${parsed.anchor ? ` (${parsed.anchor})` : ""}.`,
    presentPerfect: `Menghubungkan ${noun.id} dari masa lalu ke Sekarang ("Now") — baik masih berlanjut maupun hasilnya masih terasa kini.`,
    pastPerfect: `Membandingkan dua waktu lampau: ${noun.id} ini terjadi LEBIH DULU sebelum titik patokan lampau${parsed.anchor ? ` (${parsed.anchor})` : ""}.`,
    futurePerfect: `Melihat dari batas waktu masa depan${parsed.anchor ? ` (${parsed.anchor})` : ""}: ${noun.id} ini sudah tuntas sebelum batas itu tiba.`,
    presentPerfectContinuous: `Menekankan durasi kegiatan yang berlangsung terus dari masa lalu sampai menyentuh Sekarang${parsed.duration ? ` (${parsed.duration})` : ""}.`,
    pastPerfectContinuous: `Menghitung durasi kegiatan${parsed.duration ? ` (${parsed.duration})` : ""} yang berlangsung terus sampai patokan lampau${parsed.anchor ? ` (${parsed.anchor})` : ""}.`,
    futurePerfectContinuous: `Menghitung durasi kegiatan${parsed.duration ? ` (${parsed.duration})` : ""} sampai batas waktu di masa depan${parsed.anchor ? ` (${parsed.anchor})` : ""}.`,
  };
  const polarityTailId =
    polarity === "negative"
      ? ` Karena kalimat negatif, simbol berongga ✕ menandai bahwa ${noun.id} tersebut disangkal/tidak terjadi pada rentang waktu itu.`
      : polarity === "question"
        ? ` Karena kalimat tanya, simbol ? menandai rentang waktu ${noun.id} yang sedang ditanyakan.`
        : "";
  return `${label}: ${baseByTenseId[question.tense]}${polarityTailId}`;
}

export function buildTimelineModel(question: Question, locale: Locale = "id"): TimelineModel {
  const NOW_X = 320;
  const polarity = getPolarity(question.form);
  const parsed = parseTimelineSignal(question.timeSignal);
  const coreClause = extractCoreClause(question);
  const svgNowTag = locale === "en" ? "Now" : "Sekarang";

  const durationGloss = parsed.duration ? signalGloss(parsed.duration, locale) : undefined;
  const eventDetail = parsed.duration
    ? locale === "en"
      ? `Duration / span: "${parsed.duration}"`
      : `Durasi / rentang: "${parsed.duration}"${durationGloss?.meaning ? ` (${durationGloss.meaning})` : ""}`
    : parsed.frequency
      ? locale === "en"
        ? `Frequency: "${parsed.frequency}"`
        : `Frekuensi: "${parsed.frequency}"`
      : undefined;

  const eventCallout: TimelineCallout = {
    role: getEventRole(question.tense, question.mode, locale),
    primary: coreClause,
    detail: eventDetail,
  };

  const anchorCallout = getAnchorCallout(question.tense, parsed, locale);
  const polarityBadge = getPolarityBadge(polarity, question.mode, locale);
  const caption = buildCaption(question, polarity, parsed, locale);

  let anchorX = NOW_X;
  let showSeparateNow = false;
  let geometry: TimelineGeometry;
  let svgActivityTag: string;
  let svgActivityX: number;
  let svgAnchorTag: string;
  let durationChip: string | undefined = parsed.duration;

  switch (question.tense) {
    case "presentSimple":
      anchorX = NOW_X;
      geometry = { kind: "repeated", dots: [176, 248, 320, 392, 464] };
      svgActivityX = 212;
      svgActivityTag = parsed.frequency ?? (locale === "en" ? "Repeated" : "Berulang");
      svgAnchorTag = locale === "en" ? 'Now (general)' : 'Sekarang (umum)';
      break;

    case "pastSimple":
      anchorX = 170;
      showSeparateNow = true;
      geometry = { kind: "point", cx: 170 };
      svgActivityX = 170;
      svgActivityTag =
        polarity === "negative"
          ? locale === "en" ? "Did not happen" : "Tidak terjadi"
          : polarity === "question"
            ? locale === "en" ? "Did it happen?" : "Terjadi?"
            : locale === "en" ? "Completed" : "Selesai";
      svgAnchorTag = parsed.anchor && parsed.anchor.length <= 16
        ? parsed.anchor
        : locale === "en" ? "Finished past" : "Titik lampau";
      break;

    case "futureSimple":
      anchorX = 470;
      showSeparateNow = true;
      geometry = { kind: "point", cx: 470 };
      svgActivityX = 470;
      svgActivityTag =
        polarity === "negative"
          ? locale === "en" ? "Won't happen" : "Tidak terjadi"
          : polarity === "question"
            ? locale === "en" ? "Will it happen?" : "Akan terjadi?"
            : locale === "en" ? "Future event" : "Akan terjadi";
      svgAnchorTag = parsed.anchor && parsed.anchor.length <= 16
        ? parsed.anchor
        : locale === "en" ? "Future point" : "Titik depan";
      break;

    case "presentContinuous":
      anchorX = NOW_X;
      geometry = { kind: "span", x: 256, width: 128 };
      svgActivityX = 320;
      svgActivityTag = locale === "en" ? "In progress" : "Sedang terjadi";
      svgAnchorTag = locale === "en" ? 'Now ("Present")' : 'Sekarang ("Now")';
      break;

    case "pastContinuous": {
      anchorX = 175;
      showSeparateNow = true;
      geometry = { kind: "span", x: 111, width: 128 };
      svgActivityX = 175;
      const isWhen = parsed.anchor && /^when /i.test(parsed.anchor);
      svgActivityTag = locale === "en" ? "In progress" : "Sedang terjadi";
      svgAnchorTag = isWhen
        ? locale === "en" ? "Interrupted" : "Saat dipotong"
        : locale === "en" ? "Past moment" : "Momen lampau";
      break;
    }

    case "futureContinuous":
      anchorX = 470;
      showSeparateNow = true;
      geometry = { kind: "span", x: 406, width: 128 };
      svgActivityX = 470;
      svgActivityTag = locale === "en" ? "In progress" : "Sedang terjadi";
      svgAnchorTag = locale === "en" ? "Future moment" : "Momen depan";
      break;

    case "presentPerfect":
      anchorX = NOW_X;
      geometry = { kind: "bridgePoint", startX: 185, endX: 314 };
      svgActivityX = 235;
      svgActivityTag = parsed.duration ?? (locale === "en" ? "Up to Now →" : "Terhubung ke Now →");
      svgAnchorTag = locale === "en" ? 'Present ("Now")' : 'Sekarang ("Now")';
      break;

    case "pastPerfect":
      anchorX = 215;
      showSeparateNow = true;
      geometry = { kind: "bridgePoint", startX: 95, endX: 209 };
      svgActivityX = 138;
      svgActivityTag = parsed.duration ?? (locale === "en" ? "1st · Earlier" : "1 · Lebih dulu");
      svgAnchorTag = locale === "en" ? "2nd · Past anchor" : "2 · Patokan lampau";
      break;

    case "futurePerfect":
      anchorX = 510;
      showSeparateNow = true;
      geometry = { kind: "bridgePoint", startX: 392, endX: 504 };
      svgActivityX = 438;
      svgActivityTag = parsed.duration ?? (locale === "en" ? "Done before →" : "Selesai sblm →");
      svgAnchorTag = locale === "en" ? "Future deadline" : "Batas waktu";
      break;

    case "presentPerfectContinuous":
      anchorX = NOW_X;
      geometry = { kind: "bridgeSpan", x: 175, width: 138, endX: 317 };
      svgActivityX = 238;
      svgActivityTag = parsed.duration ?? (locale === "en" ? "Ongoing → Now" : "Terus → Now");
      svgAnchorTag = locale === "en" ? 'Present ("Now")' : 'Sekarang ("Now")';
      break;

    case "pastPerfectContinuous":
      anchorX = 215;
      showSeparateNow = true;
      geometry = { kind: "bridgeSpan", x: 86, width: 122, endX: 212 };
      svgActivityX = 140;
      svgActivityTag = parsed.duration ?? (locale === "en" ? "Ongoing before →" : "Terus sblm →");
      svgAnchorTag = locale === "en" ? "Past anchor" : "Patokan lampau";
      break;

    case "futurePerfectContinuous":
      anchorX = 510;
      showSeparateNow = true;
      geometry = { kind: "bridgeSpan", x: 382, width: 122, endX: 508 };
      svgActivityX = 438;
      svgActivityTag = parsed.duration ?? (locale === "en" ? "Ongoing until →" : "Terus hingga →");
      svgAnchorTag = locale === "en" ? "Future deadline" : "Batas waktu";
      break;
  }

  return {
    nowX: NOW_X,
    anchorX,
    showSeparateNow,
    geometry,
    polarity,
    polarityBadge,
    svgActivityTag,
    svgActivityX,
    svgAnchorTag,
    svgNowTag,
    durationChip,
    eventCallout,
    anchorCallout,
    caption,
  };
}
