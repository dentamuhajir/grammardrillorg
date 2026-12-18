import { TIME_SIGNALS } from "./data/timeSignals";
import type { Tense } from "./types";
import type { Locale } from "../i18n";
import {
  ASPECT_HINTS_EN,
  KIND_NOTES_EN,
  PASSIVE_NOTE_EN,
  SUBJECT_QUESTION_NOTE_EN,
  TENSE_GUIDES_EN,
  VERB_FORM_LEGEND_EN,
} from "./tenseGuidesEn";

/**
 * Learner-facing tense material written for Indonesian speakers.
 * Indonesian marks time with words (sedang, sudah, akan), so every guide
 * starts from those words and points out the usual translation traps.
 */
export interface TenseUse {
  label: string;
  example: string;
  meaning: string;
}

export interface TenseGuideInfo {
  /** Indonesian words that usually signal this tense. */
  indonesian: string;
  summary: string;
  uses: TenseUse[];
  /** Typical time signals, explained through SIGNAL_GLOSSARY. */
  signals: string[];
  pitfalls: string[];
  contrast: { tense: Tense; pair: [[string, string], [string, string]]; note: string };
  timeline: string;
}

export const TENSE_GUIDES: Record<Tense, TenseGuideInfo> = {
  presentSimple: {
    indonesian: "biasanya, selalu, setiap …, (fakta umum)",
    summary: "Untuk kebiasaan, fakta, dan jadwal tetap. Tidak ada kata “sedang” atau “sudah”.",
    uses: [
      { label: "Kebiasaan / rutinitas", example: "Emma drinks coffee every morning.", meaning: "Emma minum kopi setiap pagi." },
      { label: "Fakta umum", example: "Water boils at 100°C.", meaning: "Air mendidih pada 100°C." },
      { label: "Jadwal tetap", example: "The train leaves at 7 a.m.", meaning: "Kereta berangkat pukul 7 pagi." },
    ],
    signals: ["every day", "usually", "often", "always", "on Mondays"],
    pitfalls: [
      "Subjek he/she/it atau satu nama: kata kerja + s/es. “She works”, bukan “She work”.",
      "Pada kalimat negatif dan tanya, -s pindah ke does: “Does she work?”, bukan “Does she works?”.",
      "Jangan pakai be bersama kata kerja biasa: “She works”, bukan “She is work”.",
    ],
    contrast: {
      tense: "presentContinuous",
      pair: [["I work in Jakarta.", "pekerjaan tetap"], ["I am working from home this week.", "sementara, minggu ini saja"]],
      note: "Simple untuk hal tetap atau berulang; Continuous untuk hal yang sedang atau sementara.",
    },
    timeline: "Titik-titik berulang: kejadian terjadi berkali-kali atau berlaku umum, termasuk sekarang.",
  },
  pastSimple: {
    indonesian: "kemarin, tadi, dulu, … yang lalu",
    summary: "Untuk kejadian yang sudah selesai pada waktu tertentu di masa lalu.",
    uses: [
      { label: "Selesai pada waktu yang jelas", example: "I visited Bali last year.", meaning: "Saya ke Bali tahun lalu." },
      { label: "Urutan cerita", example: "She opened the door and turned on the light.", meaning: "Dia membuka pintu lalu menyalakan lampu." },
      { label: "Kebiasaan dulu", example: "We walked to school every day.", meaning: "Dulu kami berjalan kaki ke sekolah setiap hari." },
    ],
    signals: ["yesterday", "last week", "two days ago", "in 2020"],
    pitfalls: [
      "“Sudah” + waktu yang jelas tetap Past Simple: “I ate at 7 a.m.”, bukan “I have eaten at 7 a.m.”.",
      "Setelah did, kembali ke V1: “Did you go?”, bukan “Did you went?”.",
      "Ago diletakkan setelah lamanya: “two days ago”, bukan “ago two days”.",
    ],
    contrast: {
      tense: "presentPerfect",
      pair: [["I lost my key yesterday.", "cerita kejadian kemarin"], ["I have lost my key.", "kuncinya masih hilang sekarang"]],
      note: "Past Simple bercerita tentang masa lalu; Present Perfect menekankan akibatnya sekarang.",
    },
    timeline: "Satu titik di masa lalu: kejadian sudah selesai dan tidak dihubungkan dengan sekarang.",
  },
  futureSimple: {
    indonesian: "akan, nanti, besok",
    summary: "Untuk prediksi, keputusan saat berbicara, janji, atau tawaran.",
    uses: [
      { label: "Prediksi", example: "It will rain tomorrow.", meaning: "Besok akan hujan." },
      { label: "Keputusan saat itu juga", example: "I'm thirsty. I will buy a drink.", meaning: "Saya haus. Saya beli minum dulu." },
      { label: "Janji / tawaran", example: "I will help you.", meaning: "Saya akan membantumu." },
    ],
    signals: ["tomorrow", "next week", "soon", "next year"],
    pitfalls: [
      "Setelah will selalu V1: “She will go”, bukan “She will goes” atau “She will going”.",
      "Rencana yang sudah dipikirkan sebelumnya lebih alami dengan be going to: “I'm going to visit my aunt next week.”",
    ],
    contrast: {
      tense: "futureContinuous",
      pair: [["I will call you at 8 p.m.", "menelepon tepat pukul 8"], ["I will be working at 8 p.m.", "pukul 8 sedang bekerja"]],
      note: "Future Simple untuk kejadiannya; Future Continuous untuk kegiatan yang sedang berlangsung pada saat itu.",
    },
    timeline: "Satu titik di masa depan: kejadian diperkirakan atau diputuskan akan terjadi.",
  },
  presentContinuous: {
    indonesian: "sedang, lagi",
    summary: "Untuk kegiatan yang sedang berlangsung atau keadaan sementara.",
    uses: [
      { label: "Sedang terjadi saat berbicara", example: "She is cooking right now.", meaning: "Dia sedang memasak sekarang." },
      { label: "Sementara", example: "I am staying with my aunt this month.", meaning: "Bulan ini saya menginap di rumah bibi." },
      { label: "Rencana pasti yang dekat", example: "We are meeting Tom tomorrow.", meaning: "Kami (sudah janji) bertemu Tom besok." },
      { label: "Kebiasaan yang mengganggu (always)", example: "He is always leaving his keys on the table.", meaning: "Dia selalu saja meninggalkan kuncinya di meja (nada mengeluh)." },
    ],
    signals: ["right now", "at the moment", "today"],
    pitfalls: [
      "Jangan lupa am/is/are: “She is reading”, bukan “She reading”.",
      "Setelah be pakai V-ing, bukan V1: “She is read” salah.",
      "Kata kerja keadaan (know, like, want, own) biasanya tidak memakai -ing: “I know him”, bukan “I am knowing him”.",
    ],
    contrast: {
      tense: "presentSimple",
      pair: [["She is cooking now.", "sedang memasak saat ini"], ["She cooks every day.", "kebiasaan setiap hari"]],
      note: "Continuous untuk saat ini atau sementara; Simple untuk kebiasaan.",
    },
    timeline: "Balok melewati “sekarang”: kegiatan sudah mulai dan belum selesai.",
  },
  pastContinuous: {
    indonesian: "sedang (waktu itu), waktu itu sedang",
    summary: "Untuk kegiatan yang sedang berlangsung pada suatu saat di masa lalu.",
    uses: [
      { label: "Sedang berlangsung pada jam tertentu", example: "At 8 p.m. yesterday, I was watching TV.", meaning: "Kemarin pukul 8 malam saya sedang menonton TV." },
      { label: "Latar yang dipotong kejadian lain", example: "I was taking a shower when you called.", meaning: "Saya sedang mandi ketika kamu menelepon." },
    ],
    signals: ["at 8 p.m. yesterday", "at that moment", "when I called"],
    pitfalls: [
      "Was untuk I/he/she/it; were untuk you/we/they.",
      "Kejadian singkat yang memotong memakai Past Simple: “when you called”, bukan “when you were calling”.",
    ],
    contrast: {
      tense: "pastSimple",
      pair: [["I was cooking when she arrived.", "memasak sudah berlangsung saat dia datang"], ["I cooked when she arrived.", "mulai memasak setelah dia datang"]],
      note: "Past Continuous untuk latar yang sedang berlangsung; Past Simple untuk kejadian yang terjadi.",
    },
    timeline: "Balok melewati satu titik di masa lalu: pada saat itu kegiatan sedang berlangsung.",
  },
  futureContinuous: {
    indonesian: "akan sedang",
    summary: "Untuk kegiatan yang akan sedang berlangsung pada waktu tertentu di masa depan.",
    uses: [
      { label: "Sedang berlangsung pada jam tertentu nanti", example: "This time tomorrow, I will be flying to Bali.", meaning: "Besok pada jam ini saya sedang terbang ke Bali." },
      { label: "Bertanya rencana dengan sopan", example: "Will you be using the car tonight?", meaning: "Apakah mobilnya akan kamu pakai nanti malam?" },
    ],
    signals: ["at 8 p.m. tomorrow", "this time next week"],
    pitfalls: [
      "Bentuknya will be + V-ing: “will be working”, bukan “will working” atau “will be work”.",
    ],
    contrast: {
      tense: "futureSimple",
      pair: [["I will be working at 8 p.m.", "pukul 8 sedang bekerja"], ["I will work at 8 p.m.", "mulai bekerja pukul 8"]],
      note: "Future Continuous menekankan proses pada saat itu, bukan awal kejadiannya.",
    },
    timeline: "Balok melewati satu titik di masa depan: pada saat itu kegiatan sedang berlangsung.",
  },
  presentPerfect: {
    indonesian: "sudah, pernah, belum, baru saja",
    summary: "Untuk kejadian yang sudah terjadi dan masih terasa sekarang: pengalaman, hasil, atau keadaan yang berlanjut.",
    uses: [
      { label: "Pengalaman tanpa waktu yang jelas", example: "I have visited Bali.", meaning: "Saya pernah ke Bali." },
      { label: "Hasilnya terasa sekarang", example: "She has lost her key.", meaning: "Kuncinya hilang, dan sekarang masih hilang." },
      { label: "Mulai dulu dan masih berlanjut", example: "We have lived here since 2015.", meaning: "Kami tinggal di sini sejak 2015 sampai sekarang." },
    ],
    signals: ["already", "just", "yet", "recently", "since 2015", "for two years"],
    pitfalls: [
      "Jika ada waktu spesifik di masa lalu (yesterday, tadi pagi, in 2020), pakai Past Simple walaupun bahasa Indonesianya memakai “sudah”.",
      "Durasi sampai sekarang memakai Present Perfect: “I have lived here for five years”, bukan “I live here for five years”.",
      "Has untuk he/she/it; have untuk I/you/we/they. Setelahnya selalu V3.",
    ],
    contrast: {
      tense: "pastSimple",
      pair: [["I have lost my key.", "sekarang masih hilang"], ["I lost my key yesterday.", "cerita kejadian kemarin"]],
      note: "Present Perfect tidak menyebut waktu lampau yang spesifik.",
    },
    timeline: "Titik sebelum “sekarang” dengan panah ke sekarang: kejadiannya sudah terjadi, hasil atau pengalamannya masih terasa.",
  },
  pastPerfect: {
    indonesian: "sudah (lebih dulu) … sebelum …, telah",
    summary: "Untuk kejadian yang terjadi lebih dulu sebelum kejadian lain di masa lalu.",
    uses: [
      { label: "Lebih dulu sebelum kejadian lampau lain", example: "When I arrived, the film had started.", meaning: "Saat saya tiba, filmnya sudah mulai." },
      { label: "Alasan sebuah keadaan di masa lalu", example: "She was tired because she had worked all night.", meaning: "Dia lelah karena sudah bekerja semalaman." },
    ],
    signals: ["before she arrived", "by then", "before the meeting"],
    pitfalls: [
      "Had untuk semua subjek, lalu V3: “She had gone”, bukan “She had went”.",
      "Pakai jika memang ada dua kejadian lampau. Jika hanya satu kejadian, Past Simple sudah cukup.",
    ],
    contrast: {
      tense: "pastSimple",
      pair: [["When I arrived, the film had started.", "film mulai sebelum saya tiba"], ["When I arrived, the film started.", "film mulai saat saya tiba"]],
      note: "Past Perfect menunjukkan kejadian mana yang lebih dulu.",
    },
    timeline: "Titik sebelum patokan di masa lalu: kejadian ini selesai lebih dulu.",
  },
  futurePerfect: {
    indonesian: "akan sudah, sudah … paling lambat …",
    summary: "Untuk sesuatu yang akan sudah selesai sebelum batas waktu di masa depan.",
    uses: [
      { label: "Selesai sebelum batas waktu", example: "I will have finished the report by 5 p.m.", meaning: "Paling lambat pukul 5 laporannya sudah selesai." },
      { label: "Hitungan sampai titik masa depan", example: "By June, we will have lived here for ten years.", meaning: "Pada bulan Juni nanti, kami sudah tinggal di sini selama sepuluh tahun." },
    ],
    signals: ["by tomorrow", "by 9 p.m.", "by next year"],
    pitfalls: [
      "By di sini berarti “paling lambat / sebelum”, bukan “oleh”.",
      "Will have + V3 untuk semua subjek: “She will have finished”, bukan “She will has finished”.",
    ],
    contrast: {
      tense: "futureSimple",
      pair: [["I will have finished by 5 p.m.", "sudah selesai sebelum pukul 5"], ["I will finish at 5 p.m.", "selesai tepat pukul 5"]],
      note: "Future Perfect melihat kembali dari batas waktu: pada saat itu semuanya sudah selesai.",
    },
    timeline: "Titik sebelum patokan di masa depan: hal itu sudah selesai ketika batas waktu tiba.",
  },
  presentPerfectContinuous: {
    indonesian: "sudah … selama …, sejak … (dan masih)",
    summary: "Untuk menekankan lamanya proses yang berlangsung sampai sekarang atau baru saja berhenti.",
    uses: [
      { label: "Proses dari dulu sampai sekarang", example: "I have been studying English for two hours.", meaning: "Saya sudah belajar bahasa Inggris selama dua jam (dan masih belajar)." },
      { label: "Baru berhenti, bekasnya terlihat", example: "She is tired. She has been running.", meaning: "Dia lelah. Dia habis berlari." },
    ],
    signals: ["for two hours", "since 7 a.m.", "all day"],
    pitfalls: [
      "For + lamanya (two hours, a week); since + titik mulai (7 a.m., Monday, 2015).",
      "Kata kerja keadaan (know, have = punya) memakai Present Perfect: “I have known her for years”, bukan “I have been knowing her”.",
    ],
    contrast: {
      tense: "presentPerfect",
      pair: [["I have been reading the book.", "menekankan proses, mungkin belum selesai"], ["I have read the book.", "bukunya sudah selesai dibaca"]],
      note: "Perfect Continuous menekankan prosesnya; Perfect menekankan hasilnya.",
    },
    timeline: "Balok dari masa lalu sampai menyentuh “sekarang”: kegiatan berlangsung terus sampai saat ini.",
  },
  pastPerfectContinuous: {
    indonesian: "sudah … selama … (ketika / sebelum …)",
    summary: "Untuk menekankan lamanya kegiatan sebelum kejadian lain di masa lalu.",
    uses: [
      { label: "Durasi sebelum kejadian lampau", example: "We had been waiting for an hour when the bus came.", meaning: "Kami sudah menunggu selama satu jam ketika busnya datang." },
      { label: "Penyebab keadaan di masa lalu", example: "His eyes were red because he had been crying.", meaning: "Matanya merah karena dia habis menangis." },
    ],
    signals: ["for two hours", "all morning", "before the bus arrived"],
    pitfalls: [
      "Had been + V-ing untuk semua subjek.",
      "Kejadian yang memotong tetap Past Simple: “when the bus came”.",
    ],
    contrast: {
      tense: "pastContinuous",
      pair: [["I had been waiting for an hour when the bus came.", "menekankan sudah berapa lama"], ["I was waiting when the bus came.", "hanya: sedang menunggu"]],
      note: "Past Perfect Continuous menghitung lamanya proses sebelum patokan.",
    },
    timeline: "Balok sampai menyentuh patokan di masa lalu: kegiatan terus berlangsung sampai saat itu.",
  },
  futurePerfectContinuous: {
    indonesian: "akan sudah … selama … (pada …)",
    summary: "Untuk menghitung lamanya kegiatan sampai titik tertentu di masa depan. Jarang dipakai sehari-hari.",
    uses: [
      { label: "Durasi sampai titik masa depan", example: "By 2028, she will have been teaching for ten years.", meaning: "Pada tahun 2028 nanti, dia sudah mengajar selama sepuluh tahun." },
    ],
    signals: ["for ten years by 2028", "for three hours by 5 p.m."],
    pitfalls: [
      "Biasanya muncul bersama for + lamanya dan by + batas waktu.",
      "Will have been + V-ing untuk semua subjek.",
    ],
    contrast: {
      tense: "futurePerfect",
      pair: [["By 5 p.m., I will have been writing for three hours.", "lamanya proses"], ["By 5 p.m., I will have written three emails.", "jumlah yang selesai"]],
      note: "Perfect Continuous menghitung waktu; Perfect menghitung hasil.",
    },
    timeline: "Balok sampai menyentuh patokan di masa depan: kegiatan sudah berlangsung selama itu ketika batas waktu tiba.",
  },
};

export const ASPECT_HINTS: Record<string, string> = {
  Simple: "Simple: kejadian biasa, kebiasaan, atau fakta.",
  Continuous: "Continuous: sedang berlangsung (sedang).",
  Perfect: "Perfect: sudah terjadi sebelum waktu patokan (sudah/pernah).",
  PerfectContinuous: "Perfect Continuous: sudah berlangsung selama … sampai waktu patokan.",
};

export const VERB_FORM_LEGEND =
  "V1 = bentuk dasar · V2 = bentuk lampau · V3 = bentuk selesai (past participle) · V-ing = bentuk sedang · s/es = untuk he/she/it atau satu nama";

export const PASSIVE_NOTE =
  "Passive mirip kata kerja “di-” dalam bahasa Indonesia: “Surat itu ditulis (oleh Emma).” Tense-nya tetap sama; yang berubah hanya be (mengikuti tense) + V3. “by + pelaku” hanya ditulis jika pelakunya informasi penting. Jika pelakunya kata ganti (by me, by them), sudah jelas, atau tidak penting, bagian ini dihilangkan. Pertanyaan passive biasanya juga tanpa pelaku: “When was the bridge built?”";

export type SignalKind = "habit" | "now" | "period" | "early" | "recent" | "yet" | "duration" | "start"
  | "pastPoint" | "pastMoment" | "interrupt" | "before" | "future" | "futureMoment" | "deadline" | "durationDeadline";

const KIND_NOTES: Record<SignalKind, string> = {
  habit: "menandai kebiasaan atau hal yang berulang",
  now: "menandai kegiatan yang sedang terjadi saat ini",
  period: "menandai periode yang belum selesai; dengan Continuous berarti sedang/sementara, dengan Perfect berarti sudah terjadi dalam periode itu",
  early: "menandai sesuatu yang sudah atau baru saja terjadi dan masih terasa sekarang",
  recent: "menandai kejadian di waktu dekat yang masih berhubungan dengan sekarang",
  yet: "berarti “belum” pada kalimat negatif dan “sudah…kah?” pada pertanyaan",
  duration: "menyebut lamanya kegiatan (for + lamanya)",
  start: "menyebut titik mulai kegiatan (since + titik waktu)",
  pastPoint: "menyebut waktu lampau yang sudah selesai",
  pastMoment: "menyebut satu momen di masa lalu ketika kegiatan sedang berlangsung",
  interrupt: "menyebut kejadian singkat yang terjadi di tengah kegiatan lain",
  before: "menyebut patokan; kejadian utama terjadi lebih dulu",
  future: "menyebut waktu di masa depan",
  futureMoment: "menyebut satu momen di masa depan ketika kegiatan sedang berlangsung",
  deadline: "berarti “paling lambat / sebelum” (bukan “oleh”); kejadian sudah selesai saat batas itu tiba",
  durationDeadline: "menyebut lamanya kegiatan yang dihitung sampai batas waktu",
};

const SIGNAL_GLOSSARY: Record<string, { meaning: string; kind: SignalKind }> = {
  "every day": { meaning: "setiap hari", kind: "habit" },
  "every Sunday": { meaning: "setiap hari Minggu", kind: "habit" },
  "on Mondays": { meaning: "setiap hari Senin", kind: "habit" },
  usually: { meaning: "biasanya", kind: "habit" },
  often: { meaning: "sering", kind: "habit" },
  always: { meaning: "selalu", kind: "habit" },
  "right now": { meaning: "sekarang ini", kind: "now" },
  "at the moment": { meaning: "saat ini", kind: "now" },
  today: { meaning: "hari ini", kind: "period" },
  "this week": { meaning: "minggu ini", kind: "period" },
  already: { meaning: "sudah", kind: "early" },
  just: { meaning: "baru saja", kind: "early" },
  yet: { meaning: "belum / sudah…kah", kind: "yet" },
  recently: { meaning: "baru-baru ini", kind: "recent" },
  lately: { meaning: "akhir-akhir ini", kind: "recent" },
  "for two weeks": { meaning: "selama dua minggu", kind: "duration" },
  "for three days": { meaning: "selama tiga hari", kind: "duration" },
  "for two years": { meaning: "selama dua tahun", kind: "duration" },
  "for two hours": { meaning: "selama dua jam", kind: "duration" },
  "for a year": { meaning: "selama setahun", kind: "duration" },
  "for a week": { meaning: "selama seminggu", kind: "duration" },
  "since Monday": { meaning: "sejak hari Senin", kind: "start" },
  "since 2015": { meaning: "sejak 2015", kind: "start" },
  "since 7 a.m.": { meaning: "sejak pukul 7 pagi", kind: "start" },
  "all day": { meaning: "sepanjang hari", kind: "duration" },
  "all morning": { meaning: "sepanjang pagi", kind: "duration" },
  yesterday: { meaning: "kemarin", kind: "pastPoint" },
  "last week": { meaning: "minggu lalu", kind: "pastPoint" },
  "last year": { meaning: "tahun lalu", kind: "pastPoint" },
  "two days ago": { meaning: "dua hari yang lalu", kind: "pastPoint" },
  "in 2020": { meaning: "pada tahun 2020", kind: "pastPoint" },
  "at 8 p.m. yesterday": { meaning: "kemarin pukul 8 malam", kind: "pastMoment" },
  "at that moment": { meaning: "pada saat itu", kind: "pastMoment" },
  "when I called": { meaning: "ketika saya menelepon", kind: "interrupt" },
  "before she arrived": { meaning: "sebelum dia (perempuan) datang", kind: "before" },
  "before the meeting": { meaning: "sebelum rapat", kind: "before" },
  "before noon": { meaning: "sebelum tengah hari", kind: "before" },
  "before the test started": { meaning: "sebelum ujian dimulai", kind: "before" },
  "before she moved": { meaning: "sebelum dia pindah", kind: "before" },
  "before the class started": { meaning: "sebelum kelas dimulai", kind: "before" },
  "before the bus arrived": { meaning: "sebelum bus datang", kind: "before" },
  "before the lights went out": { meaning: "sebelum lampu padam", kind: "before" },
  "by then": { meaning: "pada saat itu (sudah)", kind: "before" },
  "for two hours when the class started": { meaning: "selama dua jam ketika kelas dimulai", kind: "durationDeadline" },
  tomorrow: { meaning: "besok", kind: "future" },
  "next week": { meaning: "minggu depan", kind: "future" },
  "next year": { meaning: "tahun depan", kind: "future" },
  soon: { meaning: "sebentar lagi", kind: "future" },
  "one day": { meaning: "suatu hari nanti", kind: "future" },
  "at 8 p.m. tomorrow": { meaning: "besok pukul 8 malam", kind: "futureMoment" },
  "this time next week": { meaning: "minggu depan pada jam yang sama", kind: "futureMoment" },
  "tomorrow morning": { meaning: "besok pagi", kind: "futureMoment" },
  "by 9 p.m.": { meaning: "paling lambat pukul 9 malam", kind: "deadline" },
  "by 8 p.m. tomorrow": { meaning: "paling lambat besok pukul 8 malam", kind: "deadline" },
  "by next year": { meaning: "paling lambat tahun depan", kind: "deadline" },
  "by tomorrow": { meaning: "paling lambat besok", kind: "deadline" },
  "by December": { meaning: "paling lambat bulan Desember", kind: "deadline" },
  "by 2030": { meaning: "paling lambat tahun 2030", kind: "deadline" },
  "by 2028": { meaning: "paling lambat tahun 2028", kind: "deadline" },
  "by 5 p.m.": { meaning: "paling lambat pukul 5 sore", kind: "deadline" },
  "for a week by Friday": { meaning: "selama seminggu pada hari Jumat nanti", kind: "durationDeadline" },
  "for five years by 2030": { meaning: "selama lima tahun pada tahun 2030 nanti", kind: "durationDeadline" },
  "for ten years by 2028": { meaning: "selama sepuluh tahun pada tahun 2028 nanti", kind: "durationDeadline" },
  "for three hours by 5 p.m.": { meaning: "selama tiga jam pada pukul 5 sore nanti", kind: "durationDeadline" },
  "for two hours by 8 p.m. tomorrow": { meaning: "selama dua jam pada besok pukul 8 malam", kind: "durationDeadline" },
};

function patternKind(text: string): SignalKind | undefined {
  const t = text.toLowerCase();
  if (t.startsWith("for ") && t.includes(" by ")) return "durationDeadline";
  if (t.startsWith("for ")) return "duration";
  if (t.startsWith("since ")) return "start";
  if (t.startsWith("by ")) return "deadline";
  if (t.startsWith("before ")) return "before";
  if (t.startsWith("when ")) return "interrupt";
  if (t.startsWith("every ") || t.startsWith("on ")) return "habit";
  if (t.startsWith("last ") || t.endsWith(" ago") || t.includes("yesterday")) return "pastPoint";
  if (t.startsWith("next ") || t.includes("tomorrow")) return "future";
}

export interface SignalGloss {
  text: string;
  meaning?: string;
  note?: string;
  position: "mid" | "end";
}

export function getTenseGuide(tense: Tense, locale: Locale = "id"): TenseGuideInfo {
  return locale === "en" ? TENSE_GUIDES_EN[tense] : TENSE_GUIDES[tense];
}

export function getAspectHint(aspect: string, locale: Locale = "id"): string {
  return (locale === "en" ? ASPECT_HINTS_EN : ASPECT_HINTS)[aspect] ?? "";
}

export function getVerbFormLegend(locale: Locale = "id"): string {
  return locale === "en" ? VERB_FORM_LEGEND_EN : VERB_FORM_LEGEND;
}

export const SUBJECT_QUESTION_NOTE =
  "Who sebagai subjek: “Who” menggantikan pelaku, jadi susunannya tetap seperti kalimat positif, tanpa do/does/did dan tanpa pembalikan. Kata kerjanya mengikuti orang ketiga tunggal: “Who cooks dinner?”, bukan “Who does cook dinner?” atau “Who cook dinner?”.";

export function getSubjectQuestionNote(locale: Locale = "id"): string {
  return locale === "en" ? SUBJECT_QUESTION_NOTE_EN : SUBJECT_QUESTION_NOTE;
}

export function getPassiveNote(locale: Locale = "id"): string {
  return locale === "en" ? PASSIVE_NOTE_EN : PASSIVE_NOTE;
}

/** Localized meaning, purpose and position for a time expression. */
export function signalGloss(text: string, locale: Locale = "id"): SignalGloss {
  const entry = SIGNAL_GLOSSARY[text];
  const kind = entry?.kind ?? patternKind(text);
  const known = Object.values(TIME_SIGNALS).flatMap(group => [...group.action, ...group.state, ...group.role])
    .find(signal => signal.text === text);
  const notes = locale === "en" ? KIND_NOTES_EN : KIND_NOTES;
  return {
    text,
    meaning: locale === "id" ? entry?.meaning : undefined,
    note: kind && notes[kind],
    position: known?.pos ?? "end",
  };
}

export function signalReason(text: string, locale: Locale = "id"): string {
  const gloss = signalGloss(text, locale);
  if (locale === "en") {
    const purpose = gloss.note ? ` It ${gloss.note}.` : "";
    const position = gloss.position === "mid"
      ? " It goes in mid-position: before the main verb, or after be / the first auxiliary."
      : " It usually goes at the end of the sentence.";
    return `Time signal “${text}”.${purpose}${position}`;
  }
  const meaning = gloss.meaning ? ` (${gloss.meaning})` : "";
  const purpose = gloss.note ? ` ${gloss.note.charAt(0).toUpperCase()}${gloss.note.slice(1)}.` : "";
  const position = gloss.position === "mid"
    ? " Letaknya di tengah kalimat: sebelum kata kerja utama, tetapi setelah be atau kata bantu pertama."
    : " Letaknya di akhir kalimat.";
  return `Keterangan “${text}”${meaning}.${purpose}${position}`;
}
