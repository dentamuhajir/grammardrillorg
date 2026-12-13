import type { LocalizedText } from "../i18n";
import type { PlaybookId } from "./playbooks";

export interface PlaybookMeta {
  id: PlaybookId;
  title: LocalizedText;
  subtitle: LocalizedText;
}

export const PLAYBOOK_META: readonly PlaybookMeta[] = [
  {
    "id": "job-interview",
    "title": {
      "en": "Job Interview (General)",
      "id": "Interview Kerja (General)"
    },
    "subtitle": {
      "en": "Map useful language patterns for your current role, past achievements, daily skills, and career goals.",
      "id": "Peta pola kalimat untuk menjawab pertanyaan tentang pekerjaan saat ini, pencapaian, keahlian, dan tujuan karier."
    }
  },
  {
    "id": "holiday-stories",
    "title": {
      "en": "Holiday & Travel Stories",
      "id": "Bercerita tentang Liburan"
    },
    "subtitle": {
      "en": "Tell engaging travel stories by mixing main events, vivid scenery, first-time moments, and lasting impressions.",
      "id": "Cara bercerita tentang liburan agar hidup: gabungkan rangkaian kejadian, suasana sekitar, dan kesan yang masih terasa."
    }
  },
  {
    "id": "daily-catchup",
    "title": {
      "en": "Daily Life & Weekend Catch-Up",
      "id": "Obrolan Sehari-hari & Akhir Pekan"
    },
    "subtitle": {
      "en": "Sound natural in casual chats about routines, what you've been up to lately, and how your weekend went.",
      "id": "Ngobrol santai dengan teman atau rekan kerja soal rutinitas, kesibukan akhir-akhir ini, dan cerita akhir pekan."
    }
  },
  {
    "id": "work-study-update",
    "title": {
      "en": "Work & Study Progress Update",
      "id": "Update Progress Kerja & Kuliah"
    },
    "subtitle": {
      "en": "Give clear, structured status updates in meetings, standups, or group projects: done, in progress, and next.",
      "id": "Menyampaikan laporan progress yang jelas di rapat, standup, atau tugas kelompok: sudah selesai, sedang jalan, dan langkah berikutnya."
    }
  },
  {
    "id": "plans-advice",
    "title": {
      "en": "Making Plans & Giving Advice",
      "id": "Bikin Rencana & Kasih Saran"
    },
    "subtitle": {
      "en": "Arrange meetups, react spontaneously, offer polite suggestions, and discuss realistic options smoothly.",
      "id": "Mengatur janji temu, merespons keputusan spontan, memberi saran yang sopan, dan membahas opsi kemungkinan dengan natural."
    }
  },
  {
    "id": "ordering-food",
    "title": {
      "en": "Ordering Food & Drinks",
      "id": "Pesan Makanan & Minuman"
    },
    "subtitle": {
      "en": "Order politely, choose quantities, ask for recommendations, and request changes.",
      "id": "Pesan dengan sopan, tentukan jumlah, tanyakan rekomendasi, dan minta perubahan pesanan."
    }
  },
  {
    "id": "complaints-refunds",
    "title": {
      "en": "Complaints, Exchanges & Refunds",
      "id": "Komplain, Tukar Barang & Refund"
    },
    "subtitle": {
      "en": "Explain a purchase, describe a problem, compare replacements, and ask about a refund.",
      "id": "Jelaskan pembelian, ceritakan masalah, bandingkan barang pengganti, dan tanyakan pengembalian dana."
    }
  },
  {
    "id": "airport-hotel",
    "title": {
      "en": "Airports, Immigration & Hotel Check-in",
      "id": "Bandara, Imigrasi & Check-in Hotel"
    },
    "subtitle": {
      "en": "Explain travel arrangements, describe your stay, check what is included, and ask for information politely.",
      "id": "Jelaskan rencana perjalanan, ceritakan masa tinggal, periksa fasilitas yang termasuk, dan tanyakan informasi dengan sopan."
    }
  },
  {
    "id": "doctor-pharmacy",
    "title": {
      "en": "At the Doctor & Pharmacy",
      "id": "Ke Dokter & Apotek"
    },
    "subtitle": {
      "en": "Describe symptoms and their duration, say when they began, and ask a professional to clarify instructions.",
      "id": "Jelaskan gejala dan durasinya, sebutkan kapan mulai, dan minta tenaga kesehatan memperjelas instruksi."
    }
  },
  {
    "id": "apologies-mistakes",
    "title": {
      "en": "Apologizing & Explaining Mistakes",
      "id": "Minta Maaf & Menjelaskan Kesalahan"
    },
    "subtitle": {
      "en": "Explain what happened, acknowledge a missed action, clarify your intention, and promise a specific repair.",
      "id": "Jelaskan kejadian, akui tindakan yang terlewat, perjelas maksud, dan janjikan perbaikan yang spesifik."
    }
  },
  {
    "id": "formal-emails",
    "title": {
      "en": "Formal Emails to Lecturers & Managers",
      "id": "Email Formal ke Dosen & Atasan"
    },
    "subtitle": {
      "en": "State your purpose, make a polite request, report progress, and describe formal procedures.",
      "id": "Sampaikan tujuan, ajukan permintaan sopan, laporkan perkembangan, dan jelaskan prosedur formal."
    }
  },
  {
    "id": "meetings-deadlines",
    "title": {
      "en": "Meetings, Negotiation & Deadlines",
      "id": "Meeting, Negosiasi & Deadline"
    },
    "subtitle": {
      "en": "Discuss realistic conditions, explore hypothetical options, negotiate politely, and express uncertainty.",
      "id": "Bahas syarat realistis, jelajahi pilihan hipotetis, bernegosiasi dengan sopan, dan sampaikan ketidakpastian."
    }
  },
  {
    "id": "presentations-discussions",
    "title": {
      "en": "Presentations & Class Discussions",
      "id": "Presentasi & Diskusi Kelas"
    },
    "subtitle": {
      "en": "Present findings, explain how information was collected, compare results, and connect contrasting ideas.",
      "id": "Sajikan temuan, jelaskan cara informasi dikumpulkan, bandingkan hasil, dan hubungkan gagasan yang berlawanan."
    }
  },
  {
    "id": "invitations-responses",
    "title": {
      "en": "Inviting, Accepting & Declining Politely",
      "id": "Mengundang, Menerima & Menolak dengan Sopan"
    },
    "subtitle": {
      "en": "Invite someone, accept warmly, decline courteously, and suggest an alternative time.",
      "id": "Undang seseorang, terima dengan hangat, tolak dengan sopan, dan usulkan waktu lain."
    }
  },
  {
    "id": "directions-transport",
    "title": {
      "en": "Asking for Directions & Transport",
      "id": "Tanya Arah & Transportasi"
    },
    "subtitle": {
      "en": "Ask for a route politely, follow short directions, describe locations, and clarify which service to take.",
      "id": "Tanyakan rute dengan sopan, ikuti petunjuk singkat, jelaskan lokasi, dan pastikan transportasi yang perlu dinaiki."
    }
  },
  {
    "id": "problems-handover",
    "title": {
      "en": "Reporting Problems & Handing Over Tasks",
      "id": "Melaporkan Masalah & Serah Terima Tugas"
    },
    "subtitle": {
      "en": "Report an incident, summarize completed work, explain earlier events, and clarify the next task.",
      "id": "Laporkan kejadian, ringkas pekerjaan yang selesai, jelaskan kejadian sebelumnya, dan perjelas tugas berikutnya."
    }
  },
  {
    "id": "wishes-regrets",
    "title": {
      "en": "Regrets, Wishes & Imagined Alternatives",
      "id": "Penyesalan, Harapan & Pengandaian"
    },
    "subtitle": {
      "en": "Express a wish about now, explore an imagined alternative, and reflect on a different past outcome.",
      "id": "Sampaikan harapan tentang sekarang, bahas alternatif pengandaian, dan renungkan hasil lampau yang berbeda."
    }
  },
  {
    "id": "introductions-childhood",
    "title": {
      "en": "Introducing Yourself & Childhood Stories",
      "id": "Perkenalan Diri & Cerita Masa Kecil"
    },
    "subtitle": {
      "en": "Introduce your life now, tell a childhood event, and describe past habits or states.",
      "id": "Perkenalkan kehidupan sekarang, ceritakan kejadian masa kecil, dan jelaskan kebiasaan atau keadaan masa lalu."
    }
  },
  {
    "id": "reported-messages",
    "title": {
      "en": "Passing On What Someone Said",
      "id": "Menyampaikan Ulang Pesan Orang Lain"
    },
    "subtitle": {
      "en": "Report statements, questions, and requests with clear pronouns and appropriate word order.",
      "id": "Sampaikan ulang pernyataan, pertanyaan, dan permintaan dengan kata ganti jelas serta urutan kata yang tepat."
    }
  },
  {
    "id": "shared-living",
    "title": {
      "en": "Shared Living & Household Chores",
      "id": "Hidup Bersama: Kos & Pembagian Tugas"
    },
    "subtitle": {
      "en": "Discuss required chores, distinguish optional tasks from prohibitions, and make considerate requests.",
      "id": "Bahas tugas wajib, bedakan tugas opsional dari larangan, dan ajukan permintaan dengan penuh perhatian."
    }
  },
  {
    "id": "services-repairs",
    "title": {
      "en": "Getting Things Fixed & Services",
      "id": "Servis, Bengkel & Layanan"
    },
    "subtitle": {
      "en": "Arrange repairs by a professional, explain what broke down, specify the exact part, and check cost and pickup details.",
      "id": "Atur jasa perbaikan profesional, jelaskan apa yang rusak, perjelas bagian yang bermasalah, dan pastikan biaya serta waktu pengambilan."
    }
  },
  {
    "id": "recommendations-reviews",
    "title": {
      "en": "Recommending Places, Movies & Products",
      "id": "Rekomendasi Tempat, Film & Produk"
    },
    "subtitle": {
      "en": "Describe standout places or shows, explain how they made you feel, use articles accurately, and recommend specific picks.",
      "id": "Jelaskan tempat atau tontonan favorit, ungkapkan kesanmu, gunakan artikel dengan tepat, dan beri rekomendasi yang pas."
    }
  },
  {
    "id": "opinions-disagreement",
    "title": {
      "en": "Sharing Opinions, Agreeing & Disagreeing Politely",
      "id": "Menyampaikan Opini, Setuju & Tidak Setuju Sopan"
    },
    "subtitle": {
      "en": "Express balanced views, soften disagreement, highlight your core point, and invite other perspectives respectfully.",
      "id": "Sampaikan pandangan yang seimbang, perhalus ketidaksetujuan, tekankan poin inti, dan ajak sudut pandang lain dengan sopan."
    }
  },
  {
    "id": "project-milestones",
    "title": {
      "en": "Project Milestones & Long-Term Planning",
      "id": "Target, Milestone & Proyek Jangka Panjang"
    },
    "subtitle": {
      "en": "Set completion deadlines, highlight duration up to a future date, explain effort before a past milestone, and confirm deliverables.",
      "id": "Tetapkan tenggat penyelesaian, soroti durasi menuju tanggal mendatang, jelaskan upaya sebelum milestone lampau, dan pastikan target."
    }
  },
  {
    "id": "sick-leave-wellness",
    "title": {
      "en": "Calling in Sick, Appointments & Daily Wellness",
      "id": "Izin Sakit, Janji Klinik & Kesehatan Harian"
    },
    "subtitle": {
      "en": "Notify your team when you are unwell, explain ongoing fatigue, book a clinic slot, and talk about daily self-care.",
      "id": "Kabari tim saat kurang sehat, jelaskan kelelahan yang berlangsung, buat janji klinik, dan ceritakan kebiasaan menjaga kesehatan."
    }
  }
];

export function getPlaybookMetaById(id: string): PlaybookMeta | undefined {
  return PLAYBOOK_META.find((item) => item.id === id);
}
