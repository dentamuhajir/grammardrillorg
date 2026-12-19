import type { Locale } from "./i18n";
import { CANONICAL_ORIGIN, CONTACT_EMAIL, CREATOR_NAME } from "./aboutContent";

export const PRIVACY_LAST_UPDATED = "2026-12-19";

export interface PrivacySection {
  id: string;
  heading: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
}

export interface PrivacyCopy {
  eyebrow: string;
  title: string;
  updatedLabel: string;
  updatedDate: string;
  intro: string;
  backToPractice: string;
  aboutLink: string;
  contactLink: string;
  sections: readonly PrivacySection[];
}

export const PRIVACY_CONTENT: Record<Locale, PrivacyCopy> = {
  en: {
    eyebrow: "PRIVACY POLICY",
    title: "Privacy Policy",
    updatedLabel: "Last updated",
    updatedDate: "December 19, 2026",
    intro: `This Privacy Policy explains how Grammar Drill (${CANONICAL_ORIGIN}), created by ${CREATOR_NAME}, handles information when you use this website. Grammar Drill is free to use and does not require account registration.`,
    backToPractice: "Back to Practice",
    aboutLink: "About Grammar Drill",
    contactLink: "Contact",
    sections: [
      {
        id: "information-stored",
        heading: "1. Information Stored Locally on Your Device",
        paragraphs: [
          "Grammar Drill does not require you to create an account or submit personal details such as your name, address, or phone number to practice.",
          "To keep your learning experience comfortable, certain preferences and practice progress are stored locally in your browser (using localStorage), including:",
        ],
        bullets: [
          "Language preference (English or Indonesian), color theme, and appearance settings.",
          "Practice progress, streaks, saved drafts, and Reading Lab or Playbook history.",
        ],
      },
      {
        id: "ai-features",
        heading: "2. AI-Powered Practice Features",
        paragraphs: [
          "Optional interactive features — such as Reading Lab text analysis, Story Challenge feedback, and Playbook roleplay — send the text you type to our server endpoint and third-party AI providers solely to generate grammar explanations and learning feedback.",
          "Please avoid entering sensitive personal, financial, or confidential information into practice text fields.",
        ],
      },
      {
        id: "advertising-cookies",
        heading: "3. Advertising, Analytics, Cookies, and Third-Party Vendors",
        paragraphs: [
          "To support hosting, maintenance, and ongoing development while keeping Grammar Drill free, this site may display advertisements served by Google AdSense and its partners. We also use Google Analytics 4 (GA4) to understand aggregated traffic trends, popular lessons, and how visitors navigate the site.",
          "Third-party vendors, including Google, use cookies to measure site usage and serve ads based on a user's prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to users based on their visit to this site and/or other sites on the internet.",
        ],
        bullets: [
          "You may opt out of personalized advertising by visiting Google Ads Settings (https://adssettings.google.com/).",
          "You can opt out of Google Analytics measurement using the Google Analytics Opt-out Browser Add-on (https://tools.google.com/dlpage/gaoptout).",
          "You can also opt out of some third-party vendors' uses of cookies for personalized advertising at https://www.aboutads.info/choices/.",
          "You may disable or clear cookies at any time through your browser settings.",
        ],
      },
      {
        id: "third-party-links",
        heading: "4. External Links & Support Platforms",
        paragraphs: [
          "Grammar Drill may include links to external services such as Ko-fi, SociaBuzz, GitHub, or other learning resources. We are not responsible for the privacy practices or content of third-party websites; please review their respective privacy policies when visiting them.",
        ],
      },
      {
        id: "children",
        heading: "5. Children's Privacy",
        paragraphs: [
          "Grammar Drill is an educational website intended for general audiences. We do not knowingly collect personally identifiable information from children under 13. If you believe a child has sent personal information via email, please contact us so we can delete it promptly.",
        ],
      },
      {
        id: "changes",
        heading: "6. Changes to This Policy",
        paragraphs: [
          "We may update this Privacy Policy from time to time as new features or monetization services are added. Any changes will be posted on this page with an updated revision date.",
        ],
      },
      {
        id: "contact",
        heading: "7. Contact Us",
        paragraphs: [
          `If you have any questions about this Privacy Policy, your data, or Grammar Drill in general, you can reach ${CREATOR_NAME} directly by email at ${CONTACT_EMAIL}.`,
        ],
      },
    ],
  },
  id: {
    eyebrow: "KEBIJAKAN PRIVASI",
    title: "Kebijakan Privasi",
    updatedLabel: "Terakhir diperbarui",
    updatedDate: "19 Desember 2026",
    intro: `Kebijakan Privasi ini menjelaskan bagaimana Grammar Drill (${CANONICAL_ORIGIN}), yang dibuat oleh ${CREATOR_NAME}, menangani informasi saat Anda menggunakan situs ini. Grammar Drill gratis digunakan dan tidak memerlukan pendaftaran akun.`,
    backToPractice: "Kembali ke Latihan",
    aboutLink: "Tentang Grammar Drill",
    contactLink: "Kontak",
    sections: [
      {
        id: "information-stored",
        heading: "1. Informasi yang Disimpan Secara Lokal di Perangkat Anda",
        paragraphs: [
          "Grammar Drill tidak mewajibkan Anda membuat akun atau mengirimkan data pribadi seperti nama, alamat, atau nomor telepon untuk berlatih.",
          "Agar pengalaman belajar tetap nyaman, beberapa preferensi dan progres latihan disimpan secara lokal di browser Anda (menggunakan localStorage), meliputi:",
        ],
        bullets: [
          "Pilihan bahasa (Inggris atau Indonesia), tema warna, dan pengaturan tampilan.",
          "Progres latihan, streak, draf jawaban, serta riwayat Reading Lab atau Playbooks.",
        ],
      },
      {
        id: "ai-features",
        heading: "2. Fitur Latihan Berbasis AI",
        paragraphs: [
          "Fitur interaktif opsional — seperti analisis teks di Reading Lab, umpan balik Story Challenge, dan latihan percakapan Playbooks — mengirimkan teks yang Anda ketik ke endpoint server kami dan penyedia AI pihak ketiga semata-mata untuk menghasilkan penjelasan grammar dan masukan belajar.",
          "Mohon hindari memasukkan informasi pribadi sensitif, data keuangan, atau informasi rahasia ke dalam kolom latihan.",
        ],
      },
      {
        id: "advertising-cookies",
        heading: "3. Iklan, Analitik, Cookie, dan Pihak Ketiga",
        paragraphs: [
          "Untuk mendukung biaya hosting, pemeliharaan, dan pengembangan berkelanjutan agar Grammar Drill tetap gratis diakses, situs ini dapat menayangkan iklan yang disediakan oleh Google AdSense dan mitranya. Kami juga menggunakan Google Analytics 4 (GA4) untuk memahami tren kunjungan secara agregat, materi yang paling sering dipelajari, dan cara pengguna menavigasi situs.",
          "Vendor pihak ketiga, termasuk Google, menggunakan cookie untuk mengukur penggunaan situs dan menayangkan iklan berdasarkan kunjungan pengguna sebelumnya ke situs ini atau situs lain di internet. Penggunaan cookie iklan oleh Google memungkinkan Google dan mitranya menayangkan iklan berdasarkan kunjungan Anda ke situs ini dan/atau situs lain.",
        ],
        bullets: [
          "Anda dapat menonaktifkan iklan yang dipersonalisasi melalui Pengaturan Iklan Google (https://adssettings.google.com/).",
          "Anda dapat menonaktifkan pengukuran Google Analytics melalui Google Analytics Opt-out Browser Add-on (https://tools.google.com/dlpage/gaoptout).",
          "Anda juga dapat mengelola preferensi cookie iklan pihak ketiga melalui https://www.aboutads.info/choices/.",
          "Anda dapat menonaktifkan atau menghapus cookie kapan saja melalui pengaturan browser Anda.",
        ],
      },
      {
        id: "third-party-links",
        heading: "4. Tautan Eksternal & Platform Dukungan",
        paragraphs: [
          "Grammar Drill dapat memuat tautan ke layanan eksternal seperti Ko-fi, SociaBuzz, GitHub, atau sumber belajar lainnya. Kami tidak bertanggung jawab atas kebijakan privasi atau konten situs pihak ketiga tersebut; silakan tinjau kebijakan privasi masing-masing situs saat mengunjunginya.",
        ],
      },
      {
        id: "children",
        heading: "5. Privasi Anak-Anak",
        paragraphs: [
          "Grammar Drill adalah situs edukasi untuk khalayak umum. Kami tidak secara sengaja mengumpulkan informasi pribadi yang dapat diidentifikasi dari anak-anak di bawah usia 13 tahun. Jika Anda merasa ada anak yang mengirimkan informasi pribadi melalui email, silakan hubungi kami agar dapat segera dihapus.",
        ],
      },
      {
        id: "changes",
        heading: "6. Perubahan Kebijakan Privasi",
        paragraphs: [
          "Kami dapat memperbarui Kebijakan Privasi ini sewaktu-waktu seiring penambahan fitur baru atau layanan monetisasi. Setiap perubahan akan dipublikasikan di halaman ini beserta tanggal pembaruan terbaru.",
        ],
      },
      {
        id: "contact",
        heading: "7. Hubungi Kami",
        paragraphs: [
          `Jika Anda memiliki pertanyaan mengenai Kebijakan Privasi ini, data Anda, atau Grammar Drill secara umum, Anda dapat menghubungi ${CREATOR_NAME} langsung melalui email di ${CONTACT_EMAIL}.`,
        ],
      },
    ],
  },
};

export function getPrivacyMeta(locale: Locale) {
  return locale === "id"
    ? {
        title: "Kebijakan Privasi | Grammar Drill",
        description:
          "Kebijakan privasi Grammar Drill mengenai penyimpanan lokal, fitur latihan AI, penggunaan cookie, iklan Google AdSense, dan kontak pengelola.",
      }
    : {
        title: "Privacy Policy | Grammar Drill",
        description:
          "Privacy Policy for Grammar Drill explaining local browser storage, optional AI practice features, cookies, Google AdSense advertising, and contact details.",
      };
}
