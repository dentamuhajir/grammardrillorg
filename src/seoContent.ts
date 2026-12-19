import type { Locale } from "./i18n";

/**
 * Static, crawlable intro copy for hub pages. Rendered at build time by
 * scripts/prerender-routes.mjs as part of the initial page content.
 */
export interface HubIntro {
  paragraphs: string[];
  faq: { q: string; a: string }[];
}

type HubMode = "sentences" | "basics" | "explorer" | "playbooks" | "articles" | "story" | "qa";

export const HUB_INTROS: Record<HubMode, Record<Locale, HubIntro>> = {
  sentences: {
    en: {
      paragraphs: [
        "Grammar Drill is a free English grammar practice site for learners who understand the rules but still hesitate when they have to build a sentence. Instead of memorising isolated rules, you practise connected sentence patterns: the same idea in positive, negative, and question form, across the 12 English tenses.",
        "Start with sentence building: arrange words into a correct sentence, translate from Indonesian, or answer from context when the tense is hidden. Each answer gets instant, color-coded feedback that shows which part of the sentence changed and why.",
        "When you want to focus, pick one of 24 grammar topics such as conditionals, passive voice, modals, relative clauses, or reported speech. Every topic has a visual guide and fill-in exercises, and you can combine two patterns in one sentence once the basics feel easy.",
      ],
      faq: [
        { q: "Is Grammar Drill free?", a: "Yes. Every exercise is free and you do not need an account. Your progress and preferences are saved in your own browser." },
        { q: "Who is it for?", a: "Indonesian and international learners from pre-intermediate to advanced level who want to turn grammar knowledge into accurate sentences for school, work, or exams." },
        { q: "Which level should I start with?", a: "Start with the default sentence practice. If a tense or topic feels hard, open its guide, then return to the exercise with that focus selected." },
      ],
    },
    id: {
      paragraphs: [
        "Grammar Drill adalah situs latihan grammar bahasa Inggris gratis untuk pelajar yang sudah tahu rumusnya tetapi masih ragu saat harus menyusun kalimat sendiri. Bukan menghafal aturan satu per satu, kamu berlatih pola kalimat yang saling terhubung: satu ide dalam bentuk positif, negatif, dan pertanyaan, di 12 tenses bahasa Inggris.",
        "Mulai dari susun kalimat: urutkan kata menjadi kalimat yang benar, terjemahkan dari bahasa Indonesia, atau jawab berdasarkan konteks saat tense disembunyikan. Setiap jawaban langsung mendapat koreksi berwarna yang menunjukkan bagian kalimat yang berubah dan alasannya.",
        "Kalau ingin fokus, pilih salah satu dari 24 topik grammar seperti conditionals, passive voice, modals, relative clause, atau reported speech. Setiap topik punya panduan visual dan latihan isian, dan kamu bisa menggabungkan dua pola dalam satu kalimat setelah dasarnya terasa mudah.",
      ],
      faq: [
        { q: "Apakah Grammar Drill gratis?", a: "Ya. Semua latihan gratis dan tidak perlu membuat akun. Progres dan pengaturan disimpan di browser kamu sendiri." },
        { q: "Untuk siapa aplikasi ini?", a: "Untuk pelajar Indonesia maupun internasional dari level pre-intermediate sampai advanced yang ingin mengubah pengetahuan grammar menjadi kalimat yang akurat untuk sekolah, kerja, atau ujian." },
        { q: "Mulai dari level mana?", a: "Mulai dari latihan kalimat bawaan. Jika ada tense atau topik yang terasa sulit, buka panduannya, lalu kembali ke latihan dengan fokus tersebut." },
      ],
    },
  },
  basics: {
    en: {
      paragraphs: [
        "These grammar topics cover the building blocks that appear in almost every English sentence: articles, prepositions, pronouns, plurals, determiners, and quantifiers, through to advanced structures such as conditionals, inversion, noun clauses, causatives, and reported speech.",
        "Each topic page starts with a short visual guide: the rule, its formula, and example sentences with notes. Then you practise with fill-in exercises that ask for the exact word or form, so you notice small mistakes that multiple-choice quizzes often hide.",
        "Use mixed practice to review several topics at once, or open a single topic when you want to fix one weak point before moving on.",
      ],
      faq: [
        { q: "How many topics are there?", a: "There are 30 grammar topics grouped into eight categories, from sentence foundations to clauses, advanced structures and vocabulary patterns." },
        { q: "What is the difference between fill-in and sentence building?", a: "Fill-in practice checks one word or form inside a sentence. Sentence building asks you to produce the whole sentence, which is the next step once the rule feels familiar." },
      ],
    },
    id: {
      paragraphs: [
        "Topik-topik grammar ini mencakup dasar yang muncul di hampir setiap kalimat bahasa Inggris: articles, prepositions, pronouns, plurals, determiners, dan quantifiers, sampai struktur lanjutan seperti conditionals, inversion, noun clauses, causatives, dan reported speech.",
        "Setiap halaman topik diawali panduan visual singkat: aturan, rumus, dan contoh kalimat beserta catatannya. Setelah itu kamu berlatih dengan soal isian yang meminta kata atau bentuk yang tepat, sehingga kesalahan kecil yang sering lolos di soal pilihan ganda jadi terlihat.",
        "Gunakan latihan campuran untuk mengulang beberapa topik sekaligus, atau buka satu topik saja saat ingin memperbaiki satu kelemahan sebelum lanjut.",
      ],
      faq: [
        { q: "Ada berapa topik?", a: "Ada 30 topik grammar yang dikelompokkan ke dalam delapan kategori, dari fondasi kalimat sampai klausa, struktur lanjutan, dan pola kosakata." },
        { q: "Apa bedanya latihan isian dan susun kalimat?", a: "Latihan isian memeriksa satu kata atau bentuk di dalam kalimat. Susun kalimat memintamu membuat kalimat utuh, langkah berikutnya setelah aturan terasa familiar." },
      ],
    },
  },
  explorer: {
    en: {
      paragraphs: [
        "English has 12 tenses: present, past, and future, each in simple, continuous, perfect, and perfect continuous form. This explorer puts them side by side so you can see exactly what changes from one tense to the next.",
        "For every tense you can compare verbal and nominal sentences, active and passive voice, and positive, negative, and question forms. A visual timeline shows when the action happens, and each guide lists common time signals, typical mistakes, and the tense it is most often confused with.",
        "Open a tense below to read its rules and examples, then practise it in sentence building to make the pattern automatic.",
      ],
      faq: [
        { q: "Which tenses should I learn first?", a: "Present Simple, Past Simple, Present Continuous, Present Perfect, and Future Simple cover most everyday English. Learn the perfect continuous tenses after those feel comfortable." },
        { q: "What is a nominal sentence?", a: "A nominal sentence uses a form of 'be' instead of an action verb, for example 'She is a teacher' or 'They were at home'." },
      ],
    },
    id: {
      paragraphs: [
        "Bahasa Inggris punya 12 tenses: present, past, dan future, masing-masing dalam bentuk simple, continuous, perfect, dan perfect continuous. Halaman ini menampilkan semuanya berdampingan agar kamu bisa melihat persis apa yang berubah dari satu tense ke tense lain.",
        "Untuk setiap tense kamu bisa membandingkan kalimat verbal dan nominal, kalimat aktif dan pasif, serta bentuk positif, negatif, dan pertanyaan. Garis waktu visual menunjukkan kapan aksi terjadi, dan setiap panduan memuat penanda waktu, kesalahan umum, serta tense yang paling sering tertukar.",
        "Buka salah satu tense di bawah untuk membaca rumus dan contohnya, lalu latih di menu susun kalimat agar polanya jadi otomatis.",
      ],
      faq: [
        { q: "Tense mana yang sebaiknya dipelajari dulu?", a: "Present Simple, Past Simple, Present Continuous, Present Perfect, dan Future Simple sudah mencakup sebagian besar bahasa Inggris sehari-hari. Pelajari bentuk perfect continuous setelah kelimanya terasa nyaman." },
        { q: "Apa itu kalimat nominal?", a: "Kalimat nominal memakai bentuk 'be' sebagai pengganti kata kerja aksi, misalnya 'She is a teacher' atau 'They were at home'." },
      ],
    },
  },
  playbooks: {
    en: {
      paragraphs: [
        "Grammar Playbooks connect grammar to real situations. Each playbook maps the sentence patterns you need for one context, such as a job interview, a meeting, a formal email, airport check-in, or a complaint in a shop.",
        "Inside a playbook you will find the situations step by step, the main tense and formula for each one, a natural example, and the common mistake learners make there. You can then practise the conversation in a guided roleplay.",
        "Playbooks are grouped into work, study, travel, services and shopping, health, social life, and everyday situations, so you can prepare for the conversation you actually have next.",
      ],
      faq: [
        { q: "How are playbooks different from grammar topics?", a: "Topics teach one rule at a time. Playbooks start from a real situation and show which rules you need together to handle it." },
        { q: "Are playbooks suitable for beginners?", a: "Yes. Each situation shows a complete example sentence and its pattern, so you can copy the structure first and adapt it later." },
      ],
    },
    id: {
      paragraphs: [
        "Grammar Playbooks menghubungkan grammar dengan situasi nyata. Setiap playbook memetakan pola kalimat yang kamu butuhkan untuk satu konteks, seperti wawancara kerja, rapat, email formal, check-in di bandara, atau komplain di toko.",
        "Di dalam playbook ada situasi langkah demi langkah, tense dan rumus utama untuk tiap situasi, contoh kalimat yang natural, dan kesalahan yang sering dibuat pelajar. Setelah itu kamu bisa melatih percakapannya lewat roleplay terpandu.",
        "Playbook dikelompokkan menjadi kerja, studi, perjalanan, layanan dan belanja, kesehatan, sosial, dan keseharian, jadi kamu bisa bersiap untuk percakapan yang benar-benar akan kamu hadapi.",
      ],
      faq: [
        { q: "Apa bedanya playbook dengan topik grammar?", a: "Topik mengajarkan satu aturan dalam satu waktu. Playbook berangkat dari situasi nyata dan menunjukkan aturan mana saja yang dipakai bersama untuk menghadapinya." },
        { q: "Apakah playbook cocok untuk pemula?", a: "Cocok. Setiap situasi menampilkan contoh kalimat lengkap beserta polanya, jadi kamu bisa meniru strukturnya dulu lalu menyesuaikannya." },
      ],
    },
  },
  articles: {
    en: {
      paragraphs: [
        "Reading Lab turns any English text into grammar practice. Paste an article, a news story, or your own writing, and each sentence is broken down into its tense, clauses, and sentence pattern so you can see how real writers use the grammar you study.",
        "If you do not have a text ready, pick one of the curated readings. After reading, you can practise with quizzes built from the same sentences, so the grammar stays connected to its context.",
      ],
      faq: [
        { q: "What kind of text can I analyse?", a: "Any English text: articles, emails, essays, or textbook passages. Shorter texts give the clearest sentence-by-sentence breakdown." },
        { q: "Does it help with reading tests?", a: "Yes. Recognising tenses and clause structure quickly makes long sentences in reading tests such as TOEFL and IELTS easier to follow." },
      ],
    },
    id: {
      paragraphs: [
        "Reading Lab mengubah teks bahasa Inggris apa pun menjadi latihan grammar. Tempel artikel, berita, atau tulisanmu sendiri, lalu setiap kalimat diuraikan menjadi tense, klausa, dan pola kalimatnya sehingga kamu bisa melihat bagaimana penulis asli memakai grammar yang kamu pelajari.",
        "Kalau belum punya teks, pilih salah satu bacaan yang sudah disiapkan. Setelah membaca, kamu bisa berlatih dengan kuis dari kalimat-kalimat yang sama, jadi grammar tetap terhubung dengan konteksnya.",
      ],
      faq: [
        { q: "Teks apa saja yang bisa dianalisis?", a: "Teks bahasa Inggris apa pun: artikel, email, esai, atau bacaan dari buku pelajaran. Teks yang lebih pendek memberi uraian per kalimat yang paling jelas." },
        { q: "Apakah membantu untuk tes reading?", a: "Ya. Mengenali tense dan struktur klausa dengan cepat membuat kalimat panjang di tes reading seperti TOEFL dan IELTS lebih mudah diikuti." },
      ],
    },
  },
  story: {
    en: {
      paragraphs: [
        "Story Challenge is guided writing practice. You get a short scenario and a grammar checklist, for example use the Past Continuous twice and include one relative clause, and then write a few sentences of your own story.",
        "As you write, every sentence is analysed and color-coded so you can see which grammar missions you have completed and where a sentence needs fixing. It is a low-pressure way to move from exercises to free writing.",
      ],
      faq: [
        { q: "How long should my story be?", a: "Three to eight sentences is enough. The goal is to use the target grammar correctly, not to write a long text." },
        { q: "Can I write about my own life?", a: "Yes. Choose the personal story mode to write about your own experiences with the same grammar feedback." },
      ],
    },
    id: {
      paragraphs: [
        "Story Challenge adalah latihan menulis terpandu. Kamu mendapat skenario singkat dan checklist grammar, misalnya gunakan Past Continuous dua kali dan satu relative clause, lalu menulis beberapa kalimat ceritamu sendiri.",
        "Saat menulis, setiap kalimat dianalisis dan diberi warna sehingga kamu bisa melihat misi grammar mana yang sudah selesai dan kalimat mana yang perlu diperbaiki. Ini cara santai untuk berpindah dari latihan soal ke menulis bebas.",
      ],
      faq: [
        { q: "Seberapa panjang ceritanya?", a: "Tiga sampai delapan kalimat sudah cukup. Tujuannya memakai grammar target dengan benar, bukan menulis teks panjang." },
        { q: "Boleh menulis tentang pengalaman sendiri?", a: "Boleh. Pilih mode cerita pribadi untuk menulis tentang pengalamanmu dengan koreksi grammar yang sama." },
      ],
    },
  },
  qa: {
    en: {
      paragraphs: [
        "Chat & Q&A trains the part of English that matters most in conversation: answering questions quickly and correctly. You reply to everyday Yes/No and WH-questions inside short chat dialogues, and each reply is checked for tense and sentence pattern.",
        "You can also practise asking: forming direct questions, follow-up questions, and polite clarifications, which many learners find harder than answering.",
      ],
      faq: [
        { q: "Why practise answering questions?", a: "In real conversations the question tells you which tense to use. Practising answers trains you to match that tense automatically." },
        { q: "What is a WH-question?", a: "A question that starts with a question word such as what, where, when, why, who, or how, and needs more than a yes or no answer." },
      ],
    },
    id: {
      paragraphs: [
        "Chat & Q&A melatih bagian bahasa Inggris yang paling penting dalam percakapan: menjawab pertanyaan dengan cepat dan benar. Kamu membalas pertanyaan Yes/No dan WH-question sehari-hari dalam dialog chat singkat, dan setiap balasan diperiksa tense dan pola kalimatnya.",
        "Kamu juga bisa berlatih bertanya: membuat pertanyaan langsung, pertanyaan lanjutan, dan klarifikasi yang sopan, yang bagi banyak pelajar justru lebih sulit daripada menjawab.",
      ],
      faq: [
        { q: "Kenapa perlu latihan menjawab pertanyaan?", a: "Dalam percakapan nyata, pertanyaan memberi tahu tense yang harus dipakai. Latihan menjawab membuatmu terbiasa menyesuaikan tense secara otomatis." },
        { q: "Apa itu WH-question?", a: "Pertanyaan yang diawali kata tanya seperti what, where, when, why, who, atau how, dan butuh jawaban lebih dari sekadar ya atau tidak." },
      ],
    },
  },
};

export function getHubIntro(mode: string, locale: Locale): HubIntro | undefined {
  return Object.prototype.hasOwnProperty.call(HUB_INTROS, mode) ? HUB_INTROS[mode as HubMode][locale] : undefined;
}
