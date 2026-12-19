import type { Locale } from "./i18n";

export const CANONICAL_ORIGIN = "https://www.grammardrill.org";
export const CREATOR_NAME = "Denta Muhajir";
export const CONTACT_EMAIL = "dentamuhajir@gmail.com";
export const ABOUT_YEAR = 2026;
export const KOFI_ID = "X2A02C00D2";
export const KOFI_URL = `https://ko-fi.com/${KOFI_ID}`;
export const SOCIABUZZ_URL = "https://sociabuzz.com/dentamuhajir/support";
export const SUPPORT_URL = KOFI_URL;
export const PROJECT_REPOSITORY = "https://github.com/dentamuhajir/grammar-app-quiz";
export const CREATOR_PROFILES = [
  "https://github.com/dentamuhajir",
  "https://www.linkedin.com/in/denta-muhajir/",
  "https://www.youtube.com/@dentamuhajir",
  "https://x.com/DentaMuhajir",
] as const;

export const ABOUT_CONTENT = {
  en: {
    title: "About Grammar Drill",
    badge: "Free · No sign-up required",
    headline: "Seeing how English fits together.",
    summary: "Grammar Drill is a free app for understanding English grammar through connected sentence patterns and interactive practice. Drill grammar topics, explore all 12 tenses live, study real-life playbooks, and analyze English passages in Reading Lab.",
    storyTitle: "Why I built this",
    story: [
      "I studied English through books and private lessons. I learned individual rules, but I still struggled to see the bigger picture.",
      "Why does this sentence use this tense? How do relative clauses, gerunds, and other structures connect? I could study them separately, yet they still felt like pieces of a puzzle rather than one connected system.",
      "I also found it difficult to study consistently alongside work. I wanted a learning app that felt comfortable to read and easy to return to wherever I was, so I could make use of small pockets of time throughout the day.",
      "I built Grammar Drill to explore those connections: the pattern of a sentence, the meaning it expresses, and the context in which it is used. I wanted a place I could return to for short learning sessions whenever I had a little time. It began with my own need to understand, and I am sharing it freely in the hope that it helps other learners too.",
    ],
    shortStory: "English grammar used to feel like disconnected puzzle pieces. I understood individual rules, but struggled to see how they worked together. I built Grammar Drill to connect those pieces through real sentence patterns and short practice sessions.",
    shortPurpose: "An independent learning project, shared freely to help others learn too.",
    approachTitle: "From separate rules to connected practice",
    approach: [
      { title: "See the connections", detail: "Explore how tenses, sentence structures, and word patterns work together instead of studying each rule in isolation." },
      { title: "Learn in context", detail: "Look at a phrase in a real passage or a practical situation, then connect it to an explanation and related material." },
      { title: "Try it yourself", detail: "Build sentences, fill in grammar patterns, compare all 12 tenses, and test your own sentences with guided feedback." },
    ],
    purposeTitle: "Built for learning. Shared freely.",
    purpose: "Grammar Drill is an independent project created for learning. It is free to use, and I hope it helps anyone who has felt the same need for a clearer picture of English.",
    aiTitle: "A learning aid, still growing",
    ai: "Some features use AI to analyze text and provide feedback. AI explanations can be mistaken, and these features depend on an internet connection and the availability of the service. This project will continue to improve through learning, corrections, and feedback.",
    credit: "Built by",
    contact: "Contact me",
    fullStory: "Read the full story",
    start: "Start practicing",
    supportNote: "Grammar Drill is free to use. Support hosting and future updates if it helps your practice.",
    supportLabel: "Support on Ko-fi",
    supportAltPrefix: "In Indonesia?",
    supportAltLabel: "Support via SociaBuzz (QRIS)",
  },
  id: {
    title: "Tentang Grammar Drill",
    badge: "Gratis · Tanpa daftar",
    headline: "Melihat bagaimana bahasa Inggris saling terhubung.",
    summary: "Grammar Drill adalah aplikasi gratis untuk memahami grammar bahasa Inggris melalui pola kalimat yang saling terhubung dan latihan interaktif. Latih topik grammar, eksplorasi 12 tenses secara langsung, pelajari Playbooks, dan bedah bacaan di Reading Lab.",
    storyTitle: "Kenapa saya membuatnya",
    story: [
      "Saya belajar bahasa Inggris melalui buku dan les privat. Saya mempelajari berbagai aturan, tetapi masih kesulitan melihat gambaran besarnya.",
      "Mengapa kalimat ini memakai tense ini? Bagaimana relative clause, gerund, dan struktur lainnya saling berhubungan? Saya bisa mempelajarinya satu per satu, tetapi semuanya masih terasa seperti potongan puzzle yang belum menyatu.",
      "Saya juga kesulitan belajar secara konsisten di sela pekerjaan. Saya ingin aplikasi belajar yang nyaman dibaca dan mudah dibuka kembali di mana pun saya berada, supaya waktu luang singkat sepanjang hari bisa dimanfaatkan untuk belajar.",
      "Saya membuat Grammar Drill untuk menelusuri hubungan itu: pola sebuah kalimat, makna yang ingin disampaikan, dan konteks penggunaannya. Saya ingin punya tempat belajar yang bisa dibuka kembali untuk sesi singkat ketika ada sedikit waktu luang. Proyek ini berawal dari kebutuhan saya sendiri untuk memahami, lalu saya bagikan secara gratis dengan harapan bisa membantu orang lain yang sedang belajar juga.",
    ],
    shortStory: "Dulu, grammar bahasa Inggris terasa seperti kepingan puzzle yang terpisah. Saya memahami aturan satu per satu, tetapi sulit melihat hubungannya. Saya membuat Grammar Drill untuk menyatukan kepingan itu lewat pola kalimat nyata dan latihan singkat.",
    shortPurpose: "Proyek pembelajaran mandiri yang dibagikan gratis untuk membantu orang lain belajar juga.",
    approachTitle: "Dari aturan yang terpisah menuju latihan yang terhubung",
    approach: [
      { title: "Lihat hubungannya", detail: "Pelajari bagaimana tenses, struktur kalimat, dan pola kata bekerja bersama, bukan hanya mempelajari setiap aturan secara terpisah." },
      { title: "Pahami dalam konteks", detail: "Lihat frasa dalam bacaan atau situasi sehari-hari, lalu hubungkan dengan penjelasan dan materi yang sesuai." },
      { title: "Coba sendiri", detail: "Susun kalimat, isi pola grammar, bandingkan 12 tenses, lalu uji kalimatmu sendiri dengan masukan terarah." },
    ],
    purposeTitle: "Dibuat untuk belajar. Dibagikan secara gratis.",
    purpose: "Grammar Drill adalah proyek mandiri yang dibuat untuk pembelajaran. Aplikasi ini gratis digunakan, dengan harapan dapat membantu siapa pun yang juga ingin melihat gambaran bahasa Inggris dengan lebih jelas.",
    aiTitle: "Teman belajar yang terus berkembang",
    ai: "Sebagian fitur menggunakan AI untuk menganalisis teks dan memberikan umpan balik. Penjelasan AI dapat keliru, dan fitur tersebut memerlukan internet serta bergantung pada ketersediaan layanan. Proyek ini terus diperbaiki melalui proses belajar, koreksi, dan masukan.",
    credit: "Dibuat oleh",
    contact: "Hubungi saya",
    fullStory: "Cerita & detail proyek",
    start: "Mulai berlatih",
    supportNote: "Grammar Drill gratis digunakan. Dukung biaya hosting dan pembaruan berikutnya jika aplikasi ini membantu latihanmu.",
    supportLabel: "Dukung via SociaBuzz",
    supportAltPrefix: "PayPal / kartu internasional?",
    supportAltLabel: "Dukung lewat Ko-fi",
  },
};

export function getAboutMeta(locale: Locale) {
  return {
    title: locale === "en" ? `About Grammar Drill — Created by ${CREATOR_NAME}` : `Tentang Grammar Drill — Dibuat oleh ${CREATOR_NAME}`,
    description: ABOUT_CONTENT[locale].summary,
  };
}

export function creatorStructuredData(siteUrl: string) {
  const aboutUrl = new URL("about", siteUrl).href;
  return {
    "@type": "Person",
    "@id": `${aboutUrl}#creator`,
    name: CREATOR_NAME,
    url: aboutUrl,
    sameAs: [...CREATOR_PROFILES],
  };
}

export function aboutStructuredData(locale: Locale, siteUrl: string, pageUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": pageUrl,
    url: pageUrl,
    name: ABOUT_CONTENT[locale].title,
    description: ABOUT_CONTENT[locale].summary,
    inLanguage: locale,
    mainEntity: {
      "@type": "WebApplication",
      "@id": `${siteUrl}#application`,
      name: "Grammar Drill",
      url: siteUrl,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      isAccessibleForFree: true,
      creator: creatorStructuredData(siteUrl),
    },
  };
}

export function siteStructuredData(locale: Locale, siteUrl: string, pageUrl: string) {
  const creator = creatorStructuredData(siteUrl);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}#website`,
        url: siteUrl,
        name: "Grammar Drill",
        inLanguage: ["en", "id"],
        author: { "@id": creator["@id"] },
      },
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}#application`,
        name: "Grammar Drill",
        url: pageUrl,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Web",
        inLanguage: locale,
        isAccessibleForFree: true,
        creator: { "@id": creator["@id"] },
      },
      creator,
    ],
  };
}
