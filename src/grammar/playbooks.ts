import type { LocalizedText } from "../i18n";
import type { BasicsTopic } from "./basics/engine";
import type { MultiQuizFilter } from "./generator";
import type { Tense } from "./types";
import { PRIORITY_PLAYBOOKS } from "./playbooksPriority";
import { WORK_SOCIAL_PLAYBOOKS } from "./playbooksWorkSocial";
import { FINAL_PLAYBOOKS } from "./playbooksFinal";
import { EXPANSION_PLAYBOOKS } from "./playbooksExpansion";

export type PlaybookId =
  | "job-interview" | "holiday-stories" | "daily-catchup" | "work-study-update" | "plans-advice"
  | "ordering-food" | "complaints-refunds" | "airport-hotel" | "doctor-pharmacy" | "apologies-mistakes"
  | "formal-emails" | "meetings-deadlines" | "presentations-discussions" | "invitations-responses" | "directions-transport"
  | "problems-handover" | "wishes-regrets" | "introductions-childhood" | "reported-messages" | "shared-living"
  | "services-repairs" | "recommendations-reviews" | "opinions-disagreement" | "project-milestones" | "sick-leave-wellness";

export type PlaybookPatternLayer = "tense" | "modal" | "question" | "structure";
export type PlaybookQuizKind = "pattern" | "response";
export type PlaybookCategory = "work" | "travel" | "daily" | "social" | "service" | "health" | "academic";

export const PLAYBOOK_CATEGORIES: ReadonlyArray<{
  id: PlaybookCategory;
  icon: string;
  label: LocalizedText;
}> = [
  { id: "work", icon: "💼", label: { en: "Work & Career", id: "Kerja & Karier" } },
  { id: "travel", icon: "✈️", label: { en: "Travel & Places", id: "Perjalanan" } },
  { id: "daily", icon: "☕", label: { en: "Everyday Life", id: "Keseharian" } },
  { id: "social", icon: "🤝", label: { en: "Social & Relationships", id: "Sosial & Relasi" } },
  { id: "service", icon: "🛍️", label: { en: "Services & Shopping", id: "Layanan & Transaksi" } },
  { id: "health", icon: "🏥", label: { en: "Health & Care", id: "Kesehatan" } },
  { id: "academic", icon: "🎓", label: { en: "Study & Academic", id: "Studi & Akademik" } },
];

export const PLAYBOOK_LAYER_META: Record<PlaybookPatternLayer, { icon: string; label: LocalizedText }> = {
  tense: { icon: "🕒", label: { en: "Tense", id: "Tense" } },
  modal: { icon: "🎯", label: { en: "Modal & Function", id: "Modal & Fungsi" } },
  question: { icon: "❓", label: { en: "Question", id: "Pertanyaan" } },
  structure: { icon: "🧩", label: { en: "Language pattern", id: "Pola bahasa" } },
};

export type PlaybookGrammarLink =
  | { kind: "tense"; id: Tense; label?: LocalizedText }
  | { kind: "topic"; id: BasicsTopic; label?: LocalizedText }
  | { kind: "sentence"; id: NonNullable<MultiQuizFilter["focus"]>; label?: LocalizedText };

export interface PlaybookCommonMistake {
  wrong: string;
  right: string;
  note: LocalizedText;
}

export type PlaybookHighlightTone = "primary" | "secondary" | "tertiary";

export interface PlaybookExampleSegment {
  text: string;
  tone?: PlaybookHighlightTone;
  grammarLabel?: string;
}

export interface PlaybookSupportingGrammar {
  tense: string;
  formula: string;
  use: LocalizedText;
}

export interface PlaybookSituation {
  id: string;
  mainLayer: PlaybookPatternLayer;
  commonMistake?: PlaybookCommonMistake;
  links?: PlaybookGrammarLink[];
  title: LocalizedText;
  mainTense: string;
  mainFormula: string;
  purpose: LocalizedText;
  supporting: PlaybookSupportingGrammar[];
  exampleSegments: PlaybookExampleSegment[];
  exampleTranslation: string;
  cheatLabel: LocalizedText;
  cheatSupport: LocalizedText;
}

export interface PlaybookQuizItem {
  id: string;
  kind?: PlaybookQuizKind;
  prompt: string;
  promptTranslation: string;
  situationCue: LocalizedText;
  options: string[];
  answer: string;
  explanation: LocalizedText;
}

export interface Playbook {
  id: PlaybookId;
  category: PlaybookCategory;
  icon: string;
  badge: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  roleplayStarterId?: string;
  situations: PlaybookSituation[];
  mentalModel: Array<{
    cue: LocalizedText;
    pattern: string;
  }>;
  tips: Array<{
    title: LocalizedText;
    detail: LocalizedText;
  }>;
  quiz: PlaybookQuizItem[];
}

export function playbookExampleText(segments: readonly PlaybookExampleSegment[]): string {
  return segments.map((segment) => segment.text).join("");
}

export const PLAYBOOKS: readonly Playbook[] = [
  {
    id: "job-interview",
    category: "work",
    icon: "💼",
    badge: { en: "Career", id: "Karier" },
    title: {
      en: "Job Interview (General)",
      id: "Interview Kerja (General)",
    },
    subtitle: {
      en: "Map useful language patterns for your current role, past achievements, daily skills, and career goals.",
      id: "Peta pola kalimat untuk menjawab pertanyaan tentang pekerjaan saat ini, pencapaian, keahlian, dan tujuan karier.",
    },
    roleplayStarterId: "mock-interview-general",
    situations: [
      {
        id: "current-project",
        mainLayer: "tense",
        commonMistake: {
          wrong: "I leading a new project.",
          right: "I am leading a new project.",
          note: {
            en: "Use am/is/are before V-ing for an activity in progress.",
            id: "Gunakan am/is/are sebelum V-ing untuk kegiatan yang sedang berlangsung."
          }
        },
        links: [{ kind: "tense", id: "presentContinuous" }, { kind: "tense", id: "presentPerfectContinuous" }],
        title: {
          en: "Current Role & Active Projects",
          id: "Pekerjaan & Project yang Sedang Dikerjakan",
        },
        mainTense: "Present Continuous",
        mainFormula: "am/is/are + V-ing",
        purpose: {
          en: "Explain activities, tasks, or projects that are actively in progress right now.",
          id: "Menjelaskan aktivitas atau project yang sedang aktif berjalan saat ini.",
        },
        supporting: [
          {
            tense: "Present Simple",
            formula: "V1 / V-s",
            use: {
              en: "Describe routine responsibilities or regular workflows in your role.",
              id: "Menjelaskan tugas rutin atau alur kerja tetap di pekerjaan tersebut.",
            },
          },
          {
            tense: "Present Perfect Continuous",
            formula: "have/has + been + V-ing",
            use: {
              en: "State how long you have been working on that project or role.",
              id: "Menyebut sudah berapa lama project atau tugas itu dikerjakan.",
            },
          },
        ],
        exampleSegments: [
          { text: "Right now, " },
          {
            text: "I'm leading a customer onboarding revamp",
            tone: "primary",
            grammarLabel: "Present Continuous",
          },
          { text: " for our operations team. Day to day, " },
          {
            text: "I coordinate with clients and track weekly milestones",
            tone: "secondary",
            grammarLabel: "Present Simple",
          },
          { text: ", and " },
          {
            text: "I've been managing this initiative for about three months",
            tone: "tertiary",
            grammarLabel: "Present Perfect Continuous",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Saat ini, saya sedang memimpin pembaruan proses onboarding pelanggan untuk tim operasional kami. Sehari-hari, saya berkoordinasi dengan klien dan memantau target mingguan, dan saya sudah mengelola inisiatif ini selama sekitar tiga bulan.",
        cheatLabel: { en: "Current project", id: "Project saat ini" },
        cheatSupport: {
          en: "Present Simple, Present Perfect Continuous",
          id: "Present Simple, Present Perfect Continuous",
        },
      },
      {
        id: "past-experience",
        mainLayer: "tense",
        commonMistake: {
          wrong: "I have led that project last year.",
          right: "I led that project last year.",
          note: {
            en: "Use Past Simple with a finished past time such as last year.",
            id: "Gunakan Past Simple bersama waktu lampau yang sudah selesai seperti last year."
          }
        },
        links: [{ kind: "tense", id: "presentPerfect" }, { kind: "tense", id: "pastSimple" }],
        title: {
          en: "Work Experience & Past Achievements",
          id: "Pengalaman Kerja & Project Masa Lalu",
        },
        mainTense: "Present Perfect & Past Simple",
        mainFormula: "have/has + V3  /  V2",
        purpose: {
          en: "Use Present Perfect for general experience still relevant today, and Past Simple for one finished achievement at a specific past time.",
          id: "Present Perfect untuk pengalaman umum yang hasilnya masih relevan sampai sekarang; Past Simple untuk satu project/pencapaian spesifik yang sudah selesai di masa lalu.",
        },
        supporting: [
          {
            tense: "Past Continuous",
            formula: "was/were + V-ing",
            use: {
              en: "Set the background situation when a challenge happened.",
              id: "Memberi latar belakang cerita saat sebuah tantangan terjadi.",
            },
          },
        ],
        exampleSegments: [
          { text: "Over the past few years, " },
          {
            text: "I have managed several cross-functional campaigns",
            tone: "primary",
            grammarLabel: "Present Perfect",
          },
          { text: ". For example, at my previous company, " },
          {
            text: "I redesigned our reporting process and cut weekly prep time by 40%",
            tone: "secondary",
            grammarLabel: "Past Simple",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Selama beberapa tahun terakhir, saya telah mengelola beberapa kampanye lintas tim. Misalnya, di perusahaan sebelumnya, saya merancang ulang proses pelaporan kami dan memangkas waktu persiapan mingguan hingga 40%.",
        cheatLabel: { en: "Past experience", id: "Pengalaman & hasil" },
        cheatSupport: {
          en: "Past Continuous (story background)",
          id: "Past Continuous (latar belakang cerita)",
        },
      },
      {
        id: "skills-habits",
        mainLayer: "tense",
        commonMistake: {
          wrong: "She use this tool every day.",
          right: "She uses this tool every day.",
          note: {
            en: "Add -s to the verb with he/she/it in positive Present Simple sentences.",
            id: "Tambahkan -s pada kata kerja dengan he/she/it dalam Present Simple positif."
          }
        },
        links: [{ kind: "tense", id: "presentSimple" }, { kind: "topic", id: "agreement" }],
        title: {
          en: "Skills, Tools & Work Habits",
          id: "Keahlian, Alat Kerja & Kebiasaan Kerja",
        },
        mainTense: "Present Simple",
        mainFormula: "V1 / V-s",
        purpose: {
          en: "Describe tools, methods, strengths, or work habits you regularly use today.",
          id: "Menjelaskan keahlian, alat kerja, metode, atau kebiasaan kerja yang dikuasai dan rutin dipakai saat ini.",
        },
        supporting: [
          {
            tense: "Past Simple",
            formula: "V2",
            use: {
              en: "Mention tools or workflows you used in an older job but no longer use.",
              id: "Menyebut alat atau cara kerja yang dulu dipakai di kantor lama tapi sekarang tidak lagi.",
            },
          },
        ],
        exampleSegments: [
          { text: "Currently, " },
          {
            text: "I use Notion, Excel, and Looker Studio every day",
            tone: "primary",
            grammarLabel: "Present Simple",
          },
          { text: ", and " },
          {
            text: "I always start my morning by reviewing team priorities",
            tone: "primary",
            grammarLabel: "Present Simple",
          },
          { text: ". In my previous role, " },
          {
            text: "we relied mostly on manual spreadsheets",
            tone: "secondary",
            grammarLabel: "Past Simple",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Saat ini, saya memakai Notion, Excel, dan Looker Studio setiap hari, dan saya selalu memulai pagi dengan meninjau prioritas tim. Di peran sebelumnya, kami sebagian besar mengandalkan spreadsheet manual.",
        cheatLabel: { en: "Skills & tools", id: "Keahlian & alat kerja" },
        cheatSupport: {
          en: "Past Simple (previous role)",
          id: "Past Simple (alat di kantor lama)",
        },
      },
      {
        id: "career-goals",
        mainLayer: "structure",
        commonMistake: {
          wrong: "I would like grow into a team lead role.",
          right: "I would like to grow into a team lead role.",
          note: {
            en: "Use would like to + base verb to express an ambition politely.",
            id: "Gunakan would like to + kata kerja dasar untuk menyampaikan keinginan dengan sopan."
          }
        },
        links: [{ kind: "topic", id: "modals" }, { kind: "topic", id: "gerunds" }],
        title: {
          en: "Career Goals & Next Steps",
          id: "Rencana & Tujuan Karier ke Depan",
        },
        mainTense: "be going to / would like to",
        mainFormula: "am going to + V1  /  would like to + V1",
        purpose: {
          en: "Express clear career intentions, growth plans, and how you want to contribute.",
          id: "Menyampaikan niat karier yang jelas, rencana berkembang, dan kontribusi yang ingin diberikan.",
        },
        supporting: [
          {
            tense: "Future Simple",
            formula: "will + V1",
            use: {
              en: "Share confident expectations or promises about your contribution.",
              id: "Menyampaikan keyakinan atau harapan tentang kontribusi ke depan.",
            },
          },
        ],
        exampleSegments: [
          { text: "In the next two years, " },
          {
            text: "I'd like to grow into a team lead role",
            tone: "primary",
            grammarLabel: "would like to",
          },
          { text: ". " },
          {
            text: "I'm going to focus on improving my leadership skills",
            tone: "secondary",
            grammarLabel: "be going to",
          },
          { text: ", and I believe " },
          {
            text: "this position will give me the right challenge",
            tone: "tertiary",
            grammarLabel: "Future Simple",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Dalam dua tahun ke depan, saya ingin berkembang ke peran pemimpin tim. Saya berencana fokus meningkatkan kemampuan kepemimpinan saya, dan saya yakin posisi ini akan memberi tantangan yang tepat.",
        cheatLabel: { en: "Career goals", id: "Tujuan karier" },
        cheatSupport: {
          en: "Future Simple (will + V1)",
          id: "Future Simple (will + V1)",
        },
      },
    ],
    mentalModel: [
      { cue: { en: "Happening right now", id: "Sedang dikerjakan sekarang" }, pattern: "am/is/are + V-ing" },
      { cue: { en: "Facts, habits & current skills", id: "Fakta, kebiasaan & skill saat ini" }, pattern: "V1 / V-s" },
      { cue: { en: "General experience up to now", id: "Pengalaman umum / hasil hingga kini" }, pattern: "have/has + V3" },
      { cue: { en: "Specific finished past event", id: "Kejadian spesifik di masa lalu" }, pattern: "V2" },
    ],
    tips: [
      {
        title: {
          en: "Focus on time, not tense names",
          id: "Fokus pada waktu kejadian, bukan hafalan nama rumus",
        },
        detail: {
          en: "Ask yourself: is it happening now, a habit, a finished past story, or experience up to today?",
          id: "Tanyakan ke diri sendiri: sedang terjadi sekarang, rutinitas, cerita spesifik yang sudah lewat, atau pengalaman sampai hari ini?",
        },
      },
      {
        title: {
          en: "Story flow beats 100% perfection",
          id: "Alur cerita lebih penting dari 100% sempurna",
        },
        detail: {
          en: "Do not freeze over grammar. As long as your time context is clear, interviewers will follow your story easily.",
          id: "Jangan takut berbicara karena memikirkan tense. Selama konteks waktunya jelas, pesanmu akan tersampaikan dengan baik.",
        },
      },
    ],
    quiz: [
      {
        id: "ji-q1",
        prompt: "What project are you working on at the moment?",
        promptTranslation: "Project apa yang sedang Anda kerjakan saat ini?",
        situationCue: { en: "Active project right now", id: "Project yang sedang aktif berjalan" },
        options: ["Present Continuous", "Past Simple", "Past Perfect"],
        answer: "Present Continuous",
        explanation: {
          en: "Use Present Continuous (am/is/are + V-ing) for work actively happening right now.",
          id: "Pakai Present Continuous (am/is/are + V-ing) karena project sedang aktif berjalan saat ini.",
        },
      },
      {
        id: "ji-q2",
        prompt: "Tell me about a big challenge you solved at your last job.",
        promptTranslation: "Ceritakan tantangan besar yang Anda selesaikan di pekerjaan terakhir.",
        situationCue: { en: "Specific finished event in the past", id: "Kejadian spesifik yang sudah selesai di masa lalu" },
        options: ["Present Simple", "Past Simple", "Future Simple"],
        answer: "Past Simple",
        explanation: {
          en: "Your last job is a finished past period, so Past Simple (V2) is the main tense.",
          id: "Pekerjaan sebelumnya adalah periode lampau yang sudah selesai, jadi tense utamanya Past Simple (V2).",
        },
      },
      {
        id: "ji-q3",
        prompt: "What tools or habits help you stay organized every day?",
        promptTranslation: "Alat atau kebiasaan apa yang membantu Anda tetap rapi setiap hari?",
        situationCue: { en: "Daily routine and current skills", id: "Rutinitas harian dan keahlian saat ini" },
        options: ["Present Simple", "Past Continuous", "Present Perfect Continuous"],
        answer: "Present Simple",
        explanation: {
          en: "Daily habits, routines, and tools you regularly use take Present Simple (V1).",
          id: "Kebiasaan harian, rutinitas, dan alat yang rutin dipakai selalu memakai Present Simple (V1).",
        },
      },
      {
        id: "ji-q4",
        prompt: "How long have you been handling this responsibility?",
        promptTranslation: "Sudah berapa lama Anda memegang tanggung jawab ini?",
        situationCue: { en: "Duration from past until now", id: "Durasi dari dulu sampai sekarang masih jalan" },
        options: ["Past Simple", "Present Perfect Continuous", "Future Simple"],
        answer: "Present Perfect Continuous",
        explanation: {
          en: "Use Present Perfect Continuous (have been + V-ing) to emphasize how long an ongoing task has lasted.",
          id: "Gunakan Present Perfect Continuous (have been + V-ing) untuk menekankan durasi tugas yang dimulai dulu dan masih berjalan sekarang.",
        },
      },
      {
        id: "ji-q5",
        kind: "response",
        prompt: "What would you like to achieve in this role?",
        promptTranslation: "Apa yang ingin Anda capai dalam posisi ini?",
        situationCue: {
          en: "Express a professional ambition politely",
          id: "Sampaikan tujuan profesional dengan sopan"
        },
        options: [
          "I'd like to help the team improve its workflow.",
          "I helped the team yesterday.",
          "You must give me a promotion."
        ],
        answer: "I'd like to help the team improve its workflow.",
        explanation: {
          en: "Would like to expresses an ambition politely and directly answers the question.",
          id: "Would like to menyampaikan keinginan dengan sopan dan langsung menjawab pertanyaan."
        }
      },
    ],
  },
  {
    id: "holiday-stories",
    category: "travel",
    icon: "✈️",
    badge: { en: "Storytelling", id: "Cerita" },
    title: {
      en: "Holiday & Travel Stories",
      id: "Bercerita tentang Liburan",
    },
    subtitle: {
      en: "Tell engaging travel stories by mixing main events, vivid scenery, first-time moments, and lasting impressions.",
      id: "Cara bercerita tentang liburan agar hidup: gabungkan rangkaian kejadian, suasana sekitar, dan kesan yang masih terasa.",
    },
    roleplayStarterId: "holiday-story",
    situations: [
      {
        id: "holiday-main-events",
        mainLayer: "tense",
        commonMistake: {
          wrong: "We go to the beach yesterday.",
          right: "We went to the beach yesterday.",
          note: {
            en: "A finished trip event takes the past form of the verb.",
            id: "Kejadian liburan yang sudah selesai memakai bentuk kata kerja lampau."
          }
        },
        links: [{ kind: "tense", id: "pastSimple" }, { kind: "topic", id: "conjunctions" }],
        title: {
          en: "Main Events & Itinerary",
          id: "Rangkaian Kejadian Utama",
        },
        mainTense: "Past Simple",
        mainFormula: "V2 / was / were",
        purpose: {
          en: "Move the story forward step by step: where you went, what you ate, and what you did.",
          id: "Menggerakkan alur cerita langkah demi langkah: pergi ke mana, makan apa, dan melakukan apa.",
        },
        supporting: [
          {
            tense: "Time Connectors",
            formula: "First, then, after that, finally",
            use: {
              en: "Connect events smoothly so the listener can follow your trip.",
              id: "Menghubungkan urutan kejadian agar cerita enak diikuti.",
            },
          },
        ],
        exampleSegments: [
          { text: "Last month, " },
          {
            text: "we flew to Yogyakarta and stayed near Malioboro",
            tone: "primary",
            grammarLabel: "Past Simple",
          },
          { text: ". On the first day, " },
          {
            text: "we visited Prambanan Temple and tried local street food",
            tone: "primary",
            grammarLabel: "Past Simple",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Bulan lalu, kami terbang ke Yogyakarta dan menginap dekat Malioboro. Di hari pertama, kami mengunjungi Candi Prambanan dan mencoba jajanan lokal.",
        cheatLabel: { en: "Main trip events", id: "Urutan kejadian" },
        cheatSupport: {
          en: "Time connectors (first, then, finally)",
          id: "Kata hubung waktu (first, then, finally)",
        },
      },
      {
        id: "holiday-scene",
        mainLayer: "tense",
        commonMistake: {
          wrong: "People was swimming when we arrived.",
          right: "People were swimming when we arrived.",
          note: {
            en: "Use were with a plural subject for an ongoing background action.",
            id: "Gunakan were dengan subjek jamak untuk kegiatan latar yang sedang berlangsung."
          }
        },
        links: [{ kind: "tense", id: "pastContinuous" }, { kind: "tense", id: "pastSimple" }],
        title: {
          en: "Setting the Scene & Atmosphere",
          id: "Menggambarkan Suasana & Latar Cerita",
        },
        mainTense: "Past Continuous",
        mainFormula: "was/were + V-ing",
        purpose: {
          en: "Describe what was happening in the background (weather, crowd, scenery) when a memorable moment occurred.",
          id: "Menggambarkan suasana yang sedang berlangsung di latar belakang (cuaca, keramaian, pemandangan) saat momen tertentu terjadi.",
        },
        supporting: [
          {
            tense: "Past Simple",
            formula: "when + V2",
            use: {
              en: "Introduce the sudden or standout moment during that scene.",
              id: "Memasukkan momen utama atau kejadian mendadak di tengah suasana itu.",
            },
          },
        ],
        exampleSegments: [
          { text: "The sun " },
          {
            text: "was setting and local musicians were playing near the beach",
            tone: "primary",
            grammarLabel: "Past Continuous",
          },
          { text: " when " },
          {
            text: "we found a quiet café with an ocean view",
            tone: "secondary",
            grammarLabel: "Past Simple",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Matahari sedang terbenam dan musisi lokal sedang bermain di dekat pantai ketika kami menemukan kafe tenang dengan pemandangan laut.",
        cheatLabel: { en: "Scenery / atmosphere", id: "Suasana / latar" },
        cheatSupport: {
          en: "Past Simple (when + sudden moment)",
          id: "Past Simple (when + kejadian utama)",
        },
      },
      {
        id: "holiday-before",
        mainLayer: "tense",
        commonMistake: {
          wrong: "I had never saw the ocean before that trip.",
          right: "I had never seen the ocean before that trip.",
          note: {
            en: "Past Perfect uses had + past participle for a time before another past event.",
            id: "Past Perfect memakai had + V3 untuk waktu sebelum kejadian lampau lain."
          }
        },
        links: [{ kind: "tense", id: "pastPerfect" }, { kind: "tense", id: "pastSimple" }],
        title: {
          en: "First-Time Moments & Earlier Background",
          id: "Momen Pertama Kali & Kejadian Sebelumnya",
        },
        mainTense: "Past Perfect",
        mainFormula: "had + V3",
        purpose: {
          en: "Show something that happened (or had never happened) before a moment in your trip.",
          id: "Menjelaskan sesuatu yang sudah atau belum pernah terjadi sebelum momen liburan tersebut.",
        },
        supporting: [
          {
            tense: "Past Simple",
            formula: "V2",
            use: {
              en: "Anchor the main past moment you are comparing against.",
              id: "Menjadi titik waktu patokan di cerita liburanmu.",
            },
          },
        ],
        exampleSegments: [
          {
            text: "I was really amazed",
            tone: "secondary",
            grammarLabel: "Past Simple",
          },
          { text: " because " },
          {
            text: "I had never seen a sunrise above the clouds before",
            tone: "primary",
            grammarLabel: "Past Perfect",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Saya benar-benar takjub karena sebelumnya saya belum pernah melihat matahari terbit di atas awan.",
        cheatLabel: { en: "Before that moment", id: "Sebelum kejadian itu" },
        cheatSupport: {
          en: "Past Simple (anchor moment)",
          id: "Past Simple (titik waktu patokan)",
        },
      },
      {
        id: "holiday-takeaway",
        mainLayer: "tense",
        commonMistake: {
          wrong: "I have been to Bali last year.",
          right: "I went to Bali last year.",
          note: {
            en: "Use Past Simple with last year; use Present Perfect for experience without a finished past date.",
            id: "Gunakan Past Simple dengan last year; gunakan Present Perfect untuk pengalaman tanpa tanggal lampau yang sudah selesai."
          }
        },
        links: [{ kind: "tense", id: "presentPerfect" }, { kind: "tense", id: "pastSimple" }],
        title: {
          en: "Overall Impression & Recommendations",
          id: "Kesan & Pengalaman sampai Sekarang",
        },
        mainTense: "Present Perfect",
        mainFormula: "have/has + V3",
        purpose: {
          en: "Sum up how the trip ranks in your life experience up to today.",
          id: "Menyimpulkan kesan liburan itu sebagai bagian dari pengalaman hidup sampai sekarang.",
        },
        supporting: [
          {
            tense: "Present Simple",
            formula: "V1 / is",
            use: {
              en: "Give general facts or recommendations about the destination.",
              id: "Memberi fakta umum atau rekomendasi tentang tempat tersebut.",
            },
          },
        ],
        exampleSegments: [
          { text: "Honestly, it's the most relaxing trip " },
          {
            text: "I have ever taken",
            tone: "primary",
            grammarLabel: "Present Perfect",
          },
          { text: ". " },
          {
            text: "The food there is amazing and the locals are super friendly",
            tone: "secondary",
            grammarLabel: "Present Simple",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Jujur, itu perjalanan paling menenangkan yang pernah saya lakukan. Makanan di sana luar biasa dan warga lokalnya sangat ramah.",
        cheatLabel: { en: "Impression up to now", id: "Kesan sampai kini" },
        cheatSupport: {
          en: "Present Simple (facts & tips)",
          id: "Present Simple (fakta & rekomendasi)",
        },
      },
    ],
    mentalModel: [
      { cue: { en: "What happened next (plot)", id: "Urutan kejadian (alur utama)" }, pattern: "V2" },
      { cue: { en: "What was going on around you", id: "Suasana yang sedang berlangsung" }, pattern: "was/were + V-ing" },
      { cue: { en: "Already / never before that trip", id: "Sudah / belum pernah sebelum itu" }, pattern: "had + V3" },
      { cue: { en: "Best experience in your life so far", id: "Kesan pengalaman hidup sampai kini" }, pattern: "have/has + V3" },
    ],
    tips: [
      {
        title: {
          en: "Start with Past Simple, spice it up with Past Continuous",
          id: "Mulai dari Past Simple, percantik dengan Past Continuous",
        },
        detail: {
          en: "Past Simple carries 80% of a travel story. Add one Past Continuous sentence to make the listener feel like they were there.",
          id: "Sekitar 80% cerita liburan cukup pakai Past Simple. Tambahkan satu kalimat Past Continuous agar pendengar bisa membayangkan suasananya.",
        },
      },
      {
        title: {
          en: "Watch out for common irregular verbs",
          id: "Siapkan beberapa kata kerja V2 yang sering dipakai saat liburan",
        },
        detail: {
          en: "Go → went, eat → ate, see → saw, take → took, fly → flew, buy → bought cover almost every travel story.",
          id: "Go → went, eat → ate, see → saw, take → took, fly → flew, buy → bought sudah mencakup hampir semua cerita jalan-jalan.",
        },
      },
    ],
    quiz: [
      {
        id: "hs-q1",
        prompt: "What were people doing on the beach when you arrived?",
        promptTranslation: "Apa yang sedang dilakukan orang-orang di pantai saat kamu tiba?",
        situationCue: { en: "Background scene in progress", id: "Suasana latar yang sedang berlangsung" },
        options: ["Past Continuous", "Present Perfect", "Future Simple"],
        answer: "Past Continuous",
        explanation: {
          en: "Use Past Continuous (was/were + V-ing) to paint the ongoing scene around you.",
          id: "Pakai Past Continuous (was/were + V-ing) untuk melukiskan suasana yang sedang berlangsung di sekitar kamu.",
        },
      },
      {
        id: "hs-q2",
        prompt: "What did you do on the second day of your trip?",
        promptTranslation: "Apa saja yang kamu lakukan di hari kedua liburanmu?",
        situationCue: { en: "Sequence of finished past actions", id: "Urutan kegiatan yang sudah selesai" },
        options: ["Present Simple", "Past Simple", "Present Continuous"],
        answer: "Past Simple",
        explanation: {
          en: "Use Past Simple (V2) to tell the main sequence of finished actions on a specific day of your trip.",
          id: "Gunakan Past Simple (V2) untuk menceritakan urutan utama kegiatan yang sudah selesai di hari tertentu saat liburan.",
        },
      },
      {
        id: "hs-q3",
        prompt: "Have you ever been to a place that surprised you like that?",
        promptTranslation: "Apakah kamu pernah ke tempat yang membuatmu sekagum itu?",
        situationCue: { en: "Life experience up to now", id: "Pengalaman hidup sampai sekarang" },
        options: ["Present Perfect", "Past Continuous", "be going to"],
        answer: "Present Perfect",
        explanation: {
          en: "Life experiences without a fixed past date use Present Perfect (have/has + V3).",
          id: "Pengalaman hidup tanpa menyebut waktu spesifik memakai Present Perfect (have/has + V3).",
        },
      },
      {
        id: "hs-q4",
        kind: "pattern",
        prompt: "Had you ever flown before that trip?",
        promptTranslation: "Apakah kamu pernah naik pesawat sebelum perjalanan itu?",
        situationCue: {
          en: "Experience before a past reference point",
          id: "Pengalaman sebelum titik waktu lampau"
        },
        options: [
          "Past Simple",
          "Past Perfect",
          "Future Simple"
        ],
        answer: "Past Perfect",
        explanation: {
          en: "Had + past participle places the earlier experience before that trip.",
          id: "Had + V3 menempatkan pengalaman lebih awal daripada perjalanan itu."
        }
      },
      {
        id: "hs-q5",
        kind: "response",
        prompt: "How was your trip? Tell me one thing you did yesterday.",
        promptTranslation: "Bagaimana perjalananmu? Ceritakan satu hal yang kamu lakukan kemarin.",
        situationCue: {
          en: "Share a finished trip event",
          id: "Ceritakan kejadian perjalanan yang sudah selesai"
        },
        options: [
          "We visited the old town yesterday.",
          "We have visited the old town yesterday.",
          "We will visit the old town tomorrow."
        ],
        answer: "We visited the old town yesterday.",
        explanation: {
          en: "Visited describes a finished event yesterday and answers the request.",
          id: "Visited menjelaskan kejadian yang sudah selesai kemarin dan sesuai permintaan."
        }
      },
    ],
  },
  {
    id: "daily-catchup",
    category: "daily",
    icon: "☕",
    badge: { en: "Everyday", id: "Keseharian" },
    title: {
      en: "Daily Life & Weekend Catch-Up",
      id: "Obrolan Sehari-hari & Akhir Pekan",
    },
    subtitle: {
      en: "Sound natural in casual chats about routines, what you've been up to lately, and how your weekend went.",
      id: "Ngobrol santai dengan teman atau rekan kerja soal rutinitas, kesibukan akhir-akhir ini, dan cerita akhir pekan.",
    },
    roleplayStarterId: "weekend-catchup",
    situations: [
      {
        id: "daily-routines",
        mainLayer: "tense",
        commonMistake: {
          wrong: "I am usually walk to work.",
          right: "I usually walk to work.",
          note: {
            en: "A routine uses Present Simple; do not add am before a base verb.",
            id: "Rutinitas memakai Present Simple; jangan tambahkan am sebelum kata kerja dasar."
          }
        },
        links: [{ kind: "tense", id: "presentSimple" }, { kind: "sentence", id: "frequencyAdverbs" }],
        title: {
          en: "Routines, Work & Hobbies",
          id: "Rutinitas, Aktivitas Tetap & Hobi",
        },
        mainTense: "Present Simple",
        mainFormula: "V1 / V-s",
        purpose: {
          en: "Talk about habits, likes, schedules, and things that are generally true.",
          id: "Membicarakan kebiasaan, kesukaan, jadwal rutin, dan fakta umum tentang diri sendiri.",
        },
        supporting: [
          {
            tense: "Frequency Adverbs",
            formula: "usually, often, on weekends",
            use: {
              en: "Show how often you do a habit.",
              id: "Menunjukkan seberapa sering kebiasaan itu dilakukan.",
            },
          },
        ],
        exampleSegments: [
          { text: "Usually, " },
          {
            text: "I wake up around six and go for a quick jog",
            tone: "primary",
            grammarLabel: "Present Simple",
          },
          { text: ". On weekends, " },
          {
            text: "I love trying new coffee shops with friends",
            tone: "primary",
            grammarLabel: "Present Simple",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Biasanya saya bangun sekitar jam enam lalu joging sebentar. Di akhir pekan, saya suka mencoba kedai kopi baru bersama teman.",
        cheatLabel: { en: "Routines & hobbies", id: "Rutinitas & hobi" },
        cheatSupport: {
          en: "Frequency adverbs (usually, often)",
          id: "Kata keterangan frekuensi (usually, often)",
        },
      },
      {
        id: "daily-busy-lately",
        mainLayer: "tense",
        commonMistake: {
          wrong: "I learning Spanish this month.",
          right: "I am learning Spanish this month.",
          note: {
            en: "Use am/is/are + V-ing for a temporary activity around now.",
            id: "Gunakan am/is/are + V-ing untuk kegiatan sementara di sekitar waktu sekarang."
          }
        },
        links: [{ kind: "tense", id: "presentContinuous" }, { kind: "tense", id: "presentPerfectContinuous" }],
        title: {
          en: "What You're Busy With These Days",
          id: "Kesibukan Sementara Akhir-akhir Ini",
        },
        mainTense: "Present Continuous",
        mainFormula: "am/is/are + V-ing",
        purpose: {
          en: "Share temporary projects, new classes, or things keeping you busy this week or month.",
          id: "Menceritakan kegiatan sementara yang lagi menyibukkan minggu atau bulan ini.",
        },
        supporting: [
          {
            tense: "Present Perfect Continuous",
            formula: "have/has been + V-ing",
            use: {
              en: "Emphasize recent repeated activity up to now ('I've been learning...').",
              id: "Menekankan aktivitas yang belakangan ini terus dilakukan ('I've been learning...').",
            },
          },
        ],
        exampleSegments: [
          { text: "These days, " },
          {
            text: "I'm preparing for a half-marathon",
            tone: "primary",
            grammarLabel: "Present Continuous",
          },
          { text: ", so " },
          {
            text: "I've been training almost every evening",
            tone: "secondary",
            grammarLabel: "Present Perfect Continuous",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Belakangan ini, saya sedang mempersiapkan half-marathon, jadi saya sudah berlatih hampir setiap sore.",
        cheatLabel: { en: "Busy lately", id: "Kesibukan belakangan" },
        cheatSupport: {
          en: "Present Perfect Continuous",
          id: "Present Perfect Continuous",
        },
      },
      {
        id: "daily-recent-news",
        mainLayer: "tense",
        commonMistake: {
          wrong: "She has just start a new job.",
          right: "She has just started a new job.",
          note: {
            en: "Present Perfect uses have/has + past participle to announce fresh news.",
            id: "Present Perfect memakai have/has + V3 untuk menyampaikan kabar terbaru."
          }
        },
        links: [{ kind: "tense", id: "presentPerfect" }, { kind: "tense", id: "pastSimple" }],
        title: {
          en: "Recent News & Life Updates",
          id: "Kabar Terbaru yang Masih Terasa",
        },
        mainTense: "Present Perfect",
        mainFormula: "have/has + V3",
        purpose: {
          en: "Announce fresh news or changes without focusing on the exact date.",
          id: "Mengabarkan hal baru atau perubahan terbaru tanpa fokus pada tanggal pastinya.",
        },
        supporting: [
          {
            tense: "Past Simple",
            formula: "V2",
            use: {
              en: "Add details once you mention when it happened.",
              id: "Menambahkan detail saat sudah menyebut kapan tepatnya terjadi.",
            },
          },
        ],
        exampleSegments: [
          {
            text: "I've just moved to a new apartment",
            tone: "primary",
            grammarLabel: "Present Perfect",
          },
          { text: "! " },
          {
            text: "We unpacked the last boxes on Sunday",
            tone: "secondary",
            grammarLabel: "Past Simple",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Saya baru saja pindah ke apartemen baru! Kami baru selesai membongkar kardus terakhir hari Minggu kemarin.",
        cheatLabel: { en: "Fresh news", id: "Kabar terbaru" },
        cheatSupport: {
          en: "Past Simple (exact details)",
          id: "Past Simple (detail waktunya)",
        },
      },
      {
        id: "daily-weekend",
        mainLayer: "tense",
        commonMistake: {
          wrong: "I did not went out last weekend.",
          right: "I did not go out last weekend.",
          note: {
            en: "After did not, use the base verb rather than the past form.",
            id: "Setelah did not, gunakan kata kerja dasar, bukan bentuk lampau."
          }
        },
        links: [{ kind: "tense", id: "pastSimple" }],
        title: {
          en: "How Your Weekend Went",
          id: "Cerita Akhir Pekan Lalu",
        },
        mainTense: "Past Simple",
        mainFormula: "V2 / was / were",
        purpose: {
          en: "Recap what you did on Saturday and Sunday.",
          id: "Menceritakan kembali kegiatan yang kamu lakukan hari Sabtu dan Minggu kemarin.",
        },
        supporting: [
          {
            tense: "Present Simple",
            formula: "is / feels",
            use: {
              en: "Share how you feel now or general opinions about a place/movie.",
              id: "Menyampaikan perasaan sekarang atau komentar umum soal tempat/filmnya.",
            },
          },
        ],
        exampleSegments: [
          {
            text: "My weekend was pretty chill",
            tone: "primary",
            grammarLabel: "Past Simple",
          },
          { text: ". " },
          {
            text: "I cooked pasta at home and watched a great documentary",
            tone: "primary",
            grammarLabel: "Past Simple",
          },
          { text: ". " },
          {
            text: "I really recommend it",
            tone: "secondary",
            grammarLabel: "Present Simple",
          },
          { text: "!" },
        ],
        exampleTranslation:
          "Akhir pekan saya cukup santai. Saya memasak pasta di rumah dan menonton film dokumenter yang bagus. Saya benar-benar merekomendasikannya!",
        cheatLabel: { en: "Last weekend", id: "Akhir pekan lalu" },
        cheatSupport: {
          en: "Present Simple (recommendation)",
          id: "Present Simple (rekomendasi)",
        },
      },
    ],
    mentalModel: [
      { cue: { en: "Always / usually / hobbies", id: "Kebiasaan / hobi tetap" }, pattern: "V1 / V-s" },
      { cue: { en: "Busy this week / temporary", id: "Lagi sibuk minggu/bulan ini" }, pattern: "am/is/are + V-ing" },
      { cue: { en: "Just happened / fresh update", id: "Baru saja terjadi / kabar baru" }, pattern: "have/has + V3" },
      { cue: { en: "Yesterday / last weekend", id: "Kemarin / akhir pekan lalu" }, pattern: "V2" },
    ],
    tips: [
      {
        title: {
          en: "Notice the switch from Present Perfect to Past Simple",
          id: "Perhatikan perpindahan dari Present Perfect ke Past Simple",
        },
        detail: {
          en: "Open with news ('I've just started a new class!'), then switch to Past Simple for details ('My first session was on Monday').",
          id: "Buka dengan kabar baru ('I've just started a new class!'), lalu pindah ke Past Simple saat masuk detail ('My first session was on Monday').",
        },
      },
    ],
    quiz: [
      {
        id: "dc-q1",
        prompt: "How was your weekend? Did you go anywhere?",
        promptTranslation: "Bagaimana akhir pekanmu? Pergi ke mana saja?",
        situationCue: { en: "Finished weekend events", id: "Kegiatan akhir pekan yang sudah lewat" },
        options: ["Past Simple", "Present Continuous", "Future Simple"],
        answer: "Past Simple",
        explanation: {
          en: "Last weekend is over, so answer with Past Simple (was/were, V2).",
          id: "Akhir pekan lalu sudah selesai, jadi jawab pakai Past Simple (was/were, V2).",
        },
      },
      {
        id: "dc-q2",
        prompt: "What have you been busy with lately?",
        promptTranslation: "Akhir-akhir ini lagi sibuk apa?",
        situationCue: { en: "Temporary ongoing focus", id: "Kesibukan sementara yang sedang berjalan" },
        options: ["Past Perfect", "Present Continuous", "Future Simple"],
        answer: "Present Continuous",
        explanation: {
          en: "Present Continuous (or Present Perfect Continuous) describes what is keeping you busy these days.",
          id: "Present Continuous (atau Present Perfect Continuous) cocok untuk kesibukan sementara belakangan ini.",
        },
      },
      {
        id: "dc-q3",
        kind: "pattern",
        prompt: "What do you usually do after work?",
        promptTranslation: "Apa yang biasanya kamu lakukan setelah bekerja?",
        situationCue: {
          en: "A regular after-work habit",
          id: "Kebiasaan rutin setelah bekerja"
        },
        options: [
          "Present Perfect",
          "Present Simple",
          "Past Perfect"
        ],
        answer: "Present Simple",
        explanation: {
          en: "Usually signals a regular habit, so use Present Simple.",
          id: "Usually menunjukkan kebiasaan rutin, jadi gunakan Present Simple."
        }
      },
      {
        id: "dc-q4",
        kind: "response",
        prompt: "Any news? I've heard you have a new job!",
        promptTranslation: "Ada kabar baru? Katanya kamu punya pekerjaan baru!",
        situationCue: {
          en: "Confirm fresh news without a finished past date",
          id: "Konfirmasi kabar baru tanpa waktu lampau spesifik"
        },
        options: [
          "Yes, I've just started a new job!",
          "Yes, I will start it last week.",
          "Yes, I have start a new job."
        ],
        answer: "Yes, I've just started a new job!",
        explanation: {
          en: "Have just started announces fresh news with the correct past participle.",
          id: "Have just started menyampaikan kabar baru dengan bentuk V3 yang tepat."
        }
      },
      {
        id: "dc-q5",
        kind: "response",
        prompt: "How was your weekend?",
        promptTranslation: "Bagaimana akhir pekanmu?",
        situationCue: {
          en: "Answer about the weekend that has ended",
          id: "Jawab tentang akhir pekan yang sudah berlalu"
        },
        options: [
          "I usually go hiking.",
          "I went hiking with my sister.",
          "I am going hiking next weekend."
        ],
        answer: "I went hiking with my sister.",
        explanation: {
          en: "Went gives a relevant account of a finished weekend activity.",
          id: "Went menceritakan kegiatan akhir pekan yang sudah selesai dan sesuai pertanyaan."
        }
      },
    ],
  },
  {
    id: "work-study-update",
    category: "work",
    icon: "📋",
    badge: { en: "Productivity", id: "Kerja & Studi" },
    title: {
      en: "Work & Study Progress Update",
      id: "Update Progress Kerja & Kuliah",
    },
    subtitle: {
      en: "Give clear, structured status updates in meetings, standups, or group projects: done, in progress, and next.",
      id: "Menyampaikan laporan progress yang jelas di rapat, standup, atau tugas kelompok: sudah selesai, sedang jalan, dan langkah berikutnya.",
    },
    roleplayStarterId: "progress-update",
    situations: [
      {
        id: "update-done",
        mainLayer: "tense",
        commonMistake: {
          wrong: "I have finished the draft yesterday.",
          right: "I finished the draft yesterday.",
          note: {
            en: "A specific finished time calls for Past Simple; omit it when highlighting a current result with Present Perfect.",
            id: "Waktu lampau spesifik memakai Past Simple; hilangkan waktunya saat menekankan hasil sekarang dengan Present Perfect."
          }
        },
        links: [{ kind: "tense", id: "pastSimple" }, { kind: "tense", id: "presentPerfect" }],
        title: {
          en: "Completed Tasks",
          id: "Tugas yang Sudah Selesai",
        },
        mainTense: "Past Simple & Present Perfect",
        mainFormula: "V2  /  have/has + V3",
        purpose: {
          en: "Use Past Simple when naming when you finished (yesterday), or Present Perfect to highlight the current ready state.",
          id: "Past Simple saat menyebut waktu selesainya (kemarin); Present Perfect untuk menekankan hasilnya sudah siap sekarang.",
        },
        supporting: [],
        exampleSegments: [
          { text: "Yesterday, " },
          {
            text: "I finished the first draft of the presentation",
            tone: "primary",
            grammarLabel: "Past Simple",
          },
          { text: ", and " },
          {
            text: "I've already shared it in the group folder",
            tone: "secondary",
            grammarLabel: "Present Perfect",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Kemarin saya menyelesaikan draf pertama presentasi, dan saya sudah membagikannya di folder grup.",
        cheatLabel: { en: "Done / completed", id: "Sudah selesai" },
        cheatSupport: {
          en: "already / just (Present Perfect)",
          id: "already / just (Present Perfect)",
        },
      },
      {
        id: "update-ongoing",
        mainLayer: "tense",
        commonMistake: {
          wrong: "I have been wait since Monday.",
          right: "I have been waiting since Monday.",
          note: {
            en: "Use have/has been + V-ing for an ongoing activity that started earlier.",
            id: "Gunakan have/has been + V-ing untuk kegiatan yang dimulai sebelumnya dan masih berlangsung."
          }
        },
        links: [{ kind: "tense", id: "presentContinuous" }, { kind: "tense", id: "presentPerfectContinuous" }],
        title: {
          en: "Ongoing Work & Duration",
          id: "Yang Sedang Dikerjakan & Durasinya",
        },
        mainTense: "Present Continuous",
        mainFormula: "am/is/are + V-ing",
        purpose: {
          en: "Show what you are actively working on today, plus how long if there's a delay or deep focus.",
          id: "Menjelaskan fokus kerja hari ini, ditambah durasinya jika sedang mendalami atau menghadapi kendala.",
        },
        supporting: [
          {
            tense: "Present Perfect Continuous",
            formula: "have/has been + V-ing",
            use: {
              en: "Mention how long you've been working on or waiting for something.",
              id: "Menyebut sudah berapa lama mengerjakan atau menunggu sesuatu.",
            },
          },
        ],
        exampleSegments: [
          { text: "Today, " },
          {
            text: "I'm reviewing the survey numbers",
            tone: "primary",
            grammarLabel: "Present Continuous",
          },
          { text: ". " },
          {
            text: "I've been waiting for the final data from Finance since Monday",
            tone: "secondary",
            grammarLabel: "Present Perfect Continuous",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Hari ini saya sedang meninjau angka survei. Saya sudah menunggu data final dari tim Keuangan sejak hari Senin.",
        cheatLabel: { en: "In progress", id: "Sedang berjalan" },
        cheatSupport: {
          en: "Present Perfect Continuous (since/for)",
          id: "Present Perfect Continuous (since/for)",
        },
      },
      {
        id: "update-next",
        mainLayer: "tense",
        commonMistake: {
          wrong: "I going to update the slides.",
          right: "I am going to update the slides.",
          note: {
            en: "The plan pattern is am/is/are going to + base verb.",
            id: "Pola rencana adalah am/is/are going to + kata kerja dasar."
          }
        },
        links: [{ kind: "tense", id: "futureSimple" }, { kind: "sentence", id: "sentenceStructure" }],
        title: {
          en: "Next Steps & Blockers",
          id: "Rencana Berikutnya & Kendala",
        },
        mainTense: "be going to",
        mainFormula: "am/is/are going to + V1",
        purpose: {
          en: "State your planned next action clearly, and use Present Simple to describe any current blocker.",
          id: "Menyampaikan langkah berikutnya yang sudah direncanakan, lalu Present Simple untuk menjelaskan kendala saat ini.",
        },
        supporting: [
          {
            tense: "Present Simple",
            formula: "need / wait / block",
            use: {
              en: "State facts about what you need right now.",
              id: "Menyebut fakta kebutuhan atau kendala yang ada saat ini.",
            },
          },
        ],
        exampleSegments: [
          { text: "Next, " },
          {
            text: "I'm going to update the budget slides",
            tone: "primary",
            grammarLabel: "be going to",
          },
          { text: ", so " },
          {
            text: "I just need quick approval from the manager",
            tone: "secondary",
            grammarLabel: "Present Simple",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Selanjutnya, saya akan memperbarui slide anggaran, jadi saya hanya butuh persetujuan singkat dari manajer.",
        cheatLabel: { en: "Next steps", id: "Langkah berikutnya" },
        cheatSupport: {
          en: "Present Simple (current blocker)",
          id: "Present Simple (kendala saat ini)",
        },
      },
    ],
    mentalModel: [
      { cue: { en: "Finished yesterday", id: "Selesai kemarin" }, pattern: "V2" },
      { cue: { en: "Ready / done already", id: "Sudah beres & siap sekarang" }, pattern: "have/has + V3" },
      { cue: { en: "Working on today", id: "Sedang dikerjakan hari ini" }, pattern: "am/is/are + V-ing" },
      { cue: { en: "Planned next step", id: "Rencana langkah berikutnya" }, pattern: "am going to + V1" },
    ],
    tips: [
      {
        title: {
          en: "Use the 3-beat rhythm: Yesterday → Today → Next",
          id: "Pakai ritme 3 langkah: Kemarin → Hari ini → Berikutnya",
        },
        detail: {
          en: "Past Simple → Present Continuous → be going to. Three clean sentences are enough for almost any status update.",
          id: "Past Simple → Present Continuous → be going to. Tiga kalimat rapi saja sudah cukup untuk hampir semua laporan progress.",
        },
      },
    ],
    quiz: [
      {
        id: "wu-q1",
        prompt: "What are you planning to tackle after lunch?",
        promptTranslation: "Apa yang rencananya akan kamu kerjakan setelah makan siang?",
        situationCue: { en: "Planned next action", id: "Rencana langkah berikutnya" },
        options: ["be going to", "Past Simple", "Past Perfect"],
        answer: "be going to",
        explanation: {
          en: "Use 'be going to + V1' for an intentional plan you already decided on.",
          id: "Pakai 'be going to + V1' untuk rencana yang sudah diputuskan sebelumnya.",
        },
      },
      {
        id: "wu-q2",
        prompt: "Have you sent the revised report to the client yet?",
        promptTranslation: "Apakah kamu sudah mengirim laporan revisi ke klien?",
        situationCue: { en: "Current completion status", id: "Status apakah sudah selesai sekarang" },
        options: ["Present Perfect", "Past Continuous", "Present Simple"],
        answer: "Present Perfect",
        explanation: {
          en: "Present Perfect (have/has + V3) checks or confirms whether something is done up to now.",
          id: "Present Perfect (have/has + V3) dipakai untuk mengecek atau memastikan apakah sesuatu sudah selesai hingga sekarang.",
        },
      },
      {
        id: "wu-q3",
        kind: "pattern",
        prompt: "What are you working on right now?",
        promptTranslation: "Apa yang sedang kamu kerjakan sekarang?",
        situationCue: {
          en: "An activity in progress now",
          id: "Kegiatan yang sedang berlangsung sekarang"
        },
        options: [
          "Past Perfect",
          "Future Simple",
          "Present Continuous"
        ],
        answer: "Present Continuous",
        explanation: {
          en: "Use am/is/are + V-ing for work in progress right now.",
          id: "Gunakan am/is/are + V-ing untuk pekerjaan yang sedang berlangsung sekarang."
        }
      },
      {
        id: "wu-q4",
        kind: "response",
        prompt: "When did you finish the draft?",
        promptTranslation: "Kapan kamu menyelesaikan drafnya?",
        situationCue: {
          en: "Give a specific finished time",
          id: "Berikan waktu selesai yang spesifik"
        },
        options: [
          "I finished it yesterday.",
          "I have finished it yesterday.",
          "I finish it tomorrow."
        ],
        answer: "I finished it yesterday.",
        explanation: {
          en: "Past Simple fits a finished event with the specific time yesterday.",
          id: "Past Simple sesuai untuk kejadian selesai dengan waktu spesifik yesterday."
        }
      },
      {
        id: "wu-q5",
        kind: "response",
        prompt: "Could you send the slides after the manager approves them?",
        promptTranslation: "Bisakah kamu mengirim slide setelah manajer menyetujuinya?",
        situationCue: {
          en: "Agree to a request with a clear next step",
          id: "Setujui permintaan dengan langkah berikutnya yang jelas"
        },
        options: [
          "I sent them tomorrow.",
          "Yes, I'll send them as soon as I get approval.",
          "You should sent them."
        ],
        answer: "Yes, I'll send them as soon as I get approval.",
        explanation: {
          en: "The reply politely agrees and states the next step. Use Present Simple after as soon as for this future time clause.",
          id: "Jawaban menyetujui dengan sopan dan menyebut langkah berikutnya. Gunakan Present Simple setelah as soon as pada klausa waktu masa depan ini."
        }
      },
    ],
  },
  {
    id: "plans-advice",
    category: "social",
    icon: "🗓️",
    badge: { en: "Social", id: "Sosial" },
    title: {
      en: "Making Plans & Giving Advice",
      id: "Bikin Rencana & Kasih Saran",
    },
    subtitle: {
      en: "Arrange meetups, react spontaneously, offer polite suggestions, and discuss realistic options smoothly.",
      id: "Mengatur janji temu, merespons keputusan spontan, memberi saran yang sopan, dan membahas opsi kemungkinan dengan natural.",
    },
    roleplayStarterId: "weekend-plans-advice",
    situations: [
      {
        id: "fixed-plans",
        mainLayer: "tense",
        commonMistake: {
          wrong: "We meeting at nine tomorrow.",
          right: "We are meeting at nine tomorrow.",
          note: {
            en: "Present Continuous needs am/is/are, including for a future arrangement.",
            id: "Present Continuous membutuhkan am/is/are, termasuk untuk janji yang sudah diatur."
          }
        },
        links: [{ kind: "tense", id: "presentContinuous" }, { kind: "sentence", id: "timePrepositions" }],
        title: {
          en: "Fixed Arrangements & Plans",
          id: "Jadwal & Rencana yang Sudah Pasti",
        },
        mainTense: "Present Continuous / be going to",
        mainFormula: "am/is/are + V-ing  /  going to + V1",
        purpose: {
          en: "Talk about appointments, bookings, or plans you already arranged.",
          id: "Membicarakan janji temu, jadwal yang sudah dipesan, atau rencana yang sudah matang.",
        },
        supporting: [],
        exampleSegments: [
          {
            text: "We're meeting at the station at nine",
            tone: "primary",
            grammarLabel: "Present Continuous",
          },
          { text: ", and " },
          {
            text: "we're going to grab breakfast nearby",
            tone: "secondary",
            grammarLabel: "be going to",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Kita ketemuan di stasiun jam sembilan, dan kita bakal sarapan di dekat situ.",
        cheatLabel: { en: "Fixed plans", id: "Janji / rencana fix" },
        cheatSupport: {
          en: "Time expression (at nine, tomorrow)",
          id: "Keterangan waktu (at nine, tomorrow)",
        },
      },
      {
        id: "spontaneous-will",
        mainLayer: "tense",
        commonMistake: {
          wrong: "I will to bring an umbrella.",
          right: "I will bring an umbrella.",
          note: {
            en: "Use will + base verb without to for a spontaneous offer.",
            id: "Gunakan will + kata kerja dasar tanpa to untuk tawaran spontan."
          }
        },
        links: [{ kind: "tense", id: "futureSimple" }, { kind: "topic", id: "modals" }],
        title: {
          en: "Spontaneous Decisions & Offers",
          id: "Keputusan Spontan & Tawaran Langsung",
        },
        mainTense: "Future Simple (will)",
        mainFormula: "will / 'll + V1",
        purpose: {
          en: "Decide something on the spot, volunteer to help, or make a quick promise.",
          id: "Memutuskan sesuatu secara spontan saat mengobrol, menawarkan bantuan, atau berjanji cepat.",
        },
        supporting: [],
        exampleSegments: [
          { text: "Oh, you forgot your umbrella? Don't worry, " },
          {
            text: "I'll bring an extra one for you",
            tone: "primary",
            grammarLabel: "Future Simple (will)",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Oh, kamu lupa bawa payung? Tenang saja, aku akan bawakan satu cadangan buatmu.",
        cheatLabel: { en: "On-the-spot offer", id: "Keputusan spontan" },
        cheatSupport: {
          en: "Short form ('ll + V1)",
          id: "Bentuk singkat ('ll + V1)",
        },
      },
      {
        id: "giving-advice",
        mainLayer: "modal",
        commonMistake: {
          wrong: "You should to book early.",
          right: "You should book early.",
          note: {
            en: "Should, could, and might take a base verb without to.",
            id: "Should, could, dan might diikuti kata kerja dasar tanpa to."
          }
        },
        links: [{ kind: "topic", id: "modals" }, { kind: "sentence", id: "modals" }],
        title: {
          en: "Suggestions & Polite Advice",
          id: "Memberi Saran & Pilihan Opsi",
        },
        mainTense: "Modals (should / could / might)",
        mainFormula: "should / could / might + V1",
        purpose: {
          en: "Use 'should' for clear advice, 'could' for friendly options, and 'might' for gentle possibilities.",
          id: "'Should' untuk saran jelas, 'could' untuk pilihan santai, dan 'might' untuk kemungkinan yang halus.",
        },
        supporting: [],
        exampleSegments: [
          {
            text: "You should book the tickets early",
            tone: "primary",
            grammarLabel: "should (advice)",
          },
          { text: ", or " },
          {
            text: "we could take the morning train instead",
            tone: "secondary",
            grammarLabel: "could (option)",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Sebaiknya kamu pesan tiketnya lebih awal, atau kita bisa naik kereta pagi saja sebagai gantinya.",
        cheatLabel: { en: "Advice & options", id: "Saran & opsi" },
        cheatSupport: {
          en: "should (advice), could (option)",
          id: "should (saran), could (opsi)",
        },
      },
      {
        id: "real-conditions",
        mainLayer: "structure",
        commonMistake: {
          wrong: "If it will rain, we will stay inside.",
          right: "If it rains, we will stay inside.",
          note: {
            en: "For this real future condition, use Present Simple in the if-clause and will + base verb in the result.",
            id: "Untuk syarat masa depan nyata ini, gunakan Present Simple pada klausa if dan will + kata kerja dasar pada hasilnya."
          }
        },
        links: [{ kind: "topic", id: "conditionals" }, { kind: "sentence", id: "conditionals" }],
        title: {
          en: "Realistic Conditions & Backup Plans",
          id: "Rencana Cadangan & Syarat Nyata",
        },
        mainTense: "Conditional Type 1",
        mainFormula: "If + V1, ... will/can + V1",
        purpose: {
          en: "Discuss backup plans depending on weather, time, or availability.",
          id: "Membahas rencana cadangan yang bergantung pada cuaca, waktu, atau kondisi.",
        },
        supporting: [],
        exampleSegments: [
          { text: "If " },
          {
            text: "it rains in the afternoon",
            tone: "primary",
            grammarLabel: "If + Present Simple",
          },
          { text: ", " },
          {
            text: "we'll move our hangout to an indoor café",
            tone: "secondary",
            grammarLabel: "will + V1",
          },
          { text: "." },
        ],
        exampleTranslation:
          "Kalau sore nanti hujan, kita akan pindah nongkrong ke kafe indoor.",
        cheatLabel: { en: "Backup plan (If)", id: "Rencana cadangan (If)" },
        cheatSupport: {
          en: "Present Simple after 'if'",
          id: "Present Simple setelah 'if'",
        },
      },
    ],
    mentalModel: [
      { cue: { en: "Already scheduled / booked", id: "Sudah dijadwalkan / fix" }, pattern: "am/is/are + V-ing" },
      { cue: { en: "Decided right now / offer", id: "Diputuskan spontan saat ngobrol" }, pattern: "'ll + V1" },
      { cue: { en: "Friendly advice or option", id: "Saran atau pilihan opsi" }, pattern: "should / could + V1" },
      { cue: { en: "Real backup plan", id: "Kalau-kalau / rencana cadangan" }, pattern: "If + V1, will + V1" },
    ],
    tips: [
      {
        title: { en: "Talking about tomorrow", id: "Membicarakan masa depan" },
        detail: {
          en: "Tomorrow tells us when, not which form to use. A decision now: I'll study English tomorrow. An existing intention: I'm going to study English tomorrow. An arrangement: I'm studying English with Rina tomorrow. A timetable: My English class starts at 9 tomorrow. These uses overlap: will can also express plans, promises or predictions. Simple Present also describes habits. Tomorrow is spelled with one m and two r's.",
          id: "Tomorrow menunjukkan waktu, bukan otomatis menentukan bentuk kalimat. Keputusan saat berbicara: I'll study English tomorrow. Niat yang sudah ada: I'm going to study English tomorrow. Janji yang sudah diatur: I'm studying English with Rina tomorrow. Jadwal tetap: My English class starts at 9 tomorrow. Penggunaannya bisa tumpang tindih: will juga bisa menyatakan rencana, janji, atau prediksi. Simple Present juga dipakai untuk kebiasaan. Tomorrow ditulis dengan satu m dan dua r."
        },
      },
      {
        title: {
          en: "Never put 'will' right after 'if' in Type 1",
          id: "Jangan taruh 'will' tepat setelah 'if'",
        },
        detail: {
          en: "Say 'If it rains, we will stay inside' — not 'If it will rain'.",
          id: "Gunakan 'If it rains, we will stay inside' — bukan 'If it will rain'.",
        },
      },
    ],
    quiz: [
      {
        id: "pa-future-intention", kind: "response",
        prompt: "You decided yesterday to study English tomorrow. Which sentence explicitly uses going to for that intention?",
        promptTranslation: "Kemarin kamu sudah berniat belajar bahasa Inggris besok. Kalimat mana yang secara khusus memakai going to untuk niat itu?",
        situationCue: { en: "Express an existing intention with going to", id: "Nyatakan niat yang sudah ada dengan going to" },
        options: ["I'm going to study English tomorrow.", "I studied English yesterday.", "I'm going study English tomorrow."],
        answer: "I'm going to study English tomorrow.",
        explanation: { en: "Be going to + base verb can express an intention formed earlier; other future forms may also be possible in context.", id: "Be going to + kata kerja dasar dapat menyatakan niat yang sudah ada; bentuk masa depan lain juga bisa digunakan sesuai konteks." },
      },
      {
        id: "pa-future-arrangement", kind: "response",
        prompt: "You and Rina have arranged to study tomorrow. Which sentence uses Present Continuous for the arrangement?",
        promptTranslation: "Kamu dan Rina sudah janjian belajar besok. Kalimat mana yang memakai Present Continuous untuk janji itu?",
        situationCue: { en: "Describe an arrangement with Present Continuous", id: "Nyatakan janji dengan Present Continuous" },
        options: ["I'm studying English with Rina tomorrow.", "I studying English with Rina tomorrow.", "I studied English with Rina yesterday."],
        answer: "I'm studying English with Rina tomorrow.",
        explanation: { en: "Am + verb-ing can describe an arranged future activity when the context makes the time clear.", id: "Am + verb-ing dapat menyatakan kegiatan mendatang yang sudah diatur saat waktunya jelas dari konteks." },
      },
      {
        id: "pa-future-timetable", kind: "response",
        prompt: "The official timetable says your English class starts at 9 tomorrow. Which sentence reports it in Present Simple?",
        promptTranslation: "Jadwal resmi menyebut kelas bahasa Inggrismu mulai pukul 9 besok. Kalimat mana yang menyampaikannya dengan Present Simple?",
        situationCue: { en: "Report a timetable with Present Simple", id: "Sampaikan jadwal dengan Present Simple" },
        options: ["My English class starts at 9 tomorrow.", "My English class start at 9 tomorrow.", "My English class started at 9 yesterday."],
        answer: "My English class starts at 9 tomorrow.",
        explanation: { en: "Present Simple can describe a future timetable; the singular subject class takes starts.", id: "Present Simple dapat menyatakan jadwal mendatang; subjek tunggal class memakai starts." },
      },
      {
        id: "pa-q1",
        prompt: "Oh no, I didn't bring enough cash for the parking fee.",
        promptTranslation: "Wah, aku tidak bawa uang tunai cukup buat bayar parkir.",
        situationCue: { en: "Spontaneous offer right now", id: "Tawaran spontan saat itu juga" },
        options: ["Future Simple (will)", "Past Simple", "Present Perfect"],
        answer: "Future Simple (will)",
        explanation: {
          en: "For an instant offer decided at the moment of speaking, use 'I'll + V1' ('I'll cover it for you').",
          id: "Untuk tawaran spontan yang diputuskan saat itu juga, gunakan 'I'll + V1' ('I'll cover it for you').",
        },
      },
      {
        id: "pa-q2",
        prompt: "What should we do if the outdoor restaurant is full?",
        promptTranslation: "Kita sebaiknya bagaimana kalau restoran outdoor-nya penuh?",
        situationCue: { en: "Realistic backup condition", id: "Rencana cadangan dengan syarat nyata" },
        options: ["Conditional Type 1", "Past Continuous", "Past Perfect"],
        answer: "Conditional Type 1",
        explanation: {
          en: "Use Conditional Type 1 (If + Present Simple, will/can + V1) for realistic backup plans.",
          id: "Gunakan Conditional Type 1 (If + Present Simple, will/can + V1) untuk rencana cadangan yang realistis.",
        },
      },
      {
        id: "pa-q3",
        kind: "pattern",
        prompt: "I'm worried the tickets will sell out. What do you suggest?",
        promptTranslation: "Aku khawatir tiketnya akan habis. Apa saranmu?",
        situationCue: {
          en: "Give advice using should",
          id: "Berikan saran memakai should"
        },
        options: [
          "should + V1",
          "should + to + V1",
          "should + V-ing"
        ],
        answer: "should + V1",
        explanation: {
          en: "Should takes a base verb: You should book early.",
          id: "Should diikuti kata kerja dasar: You should book early."
        }
      },
      {
        id: "pa-q4",
        kind: "response",
        prompt: "I've forgotten my umbrella. Could you help?",
        promptTranslation: "Aku lupa membawa payung. Bisa bantu?",
        situationCue: {
          en: "Make a spontaneous helpful offer",
          id: "Berikan tawaran bantuan spontan"
        },
        options: [
          "I'll bring a spare one for you.",
          "I brought one last year.",
          "You should to buy one."
        ],
        answer: "I'll bring a spare one for you.",
        explanation: {
          en: "I'll + base verb makes a natural offer at the moment of speaking.",
          id: "I'll + kata kerja dasar memberi tawaran yang natural saat berbicara."
        }
      },
      {
        id: "pa-q5",
        kind: "response",
        prompt: "What will we do if it rains tomorrow?",
        promptTranslation: "Apa yang akan kita lakukan kalau besok hujan?",
        situationCue: {
          en: "State a realistic backup plan",
          id: "Sampaikan rencana cadangan yang realistis"
        },
        options: [
          "If it will rain, we stay inside.",
          "If it rains, we'll meet at the indoor cafe.",
          "If it rained yesterday, we met outside."
        ],
        answer: "If it rains, we'll meet at the indoor cafe.",
        explanation: {
          en: "Present Simple in the if-clause and will in the result describe a realistic future plan.",
          id: "Present Simple pada klausa if dan will pada hasil menggambarkan rencana masa depan yang realistis."
        }
      },
    ],
  },
  ...PRIORITY_PLAYBOOKS,
  ...WORK_SOCIAL_PLAYBOOKS,
  ...FINAL_PLAYBOOKS,
  ...EXPANSION_PLAYBOOKS,
];

export function getPlaybookById(id: string): Playbook | undefined {
  return PLAYBOOKS.find((item) => item.id === id);
}

export function getPlaybookByStarterId(starterId: string): Playbook | undefined {
  return PLAYBOOKS.find((item) => item.roleplayStarterId === starterId);
}
