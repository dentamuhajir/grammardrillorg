import type { LocalizedText } from "../i18n";
import type { Playbook } from "./playbooks";

const l = (en: string, id: string): LocalizedText => ({ en, id });

/** Stage 5: five expansion playbooks filling key grammar and category gaps. */
export const EXPANSION_PLAYBOOKS: readonly Playbook[] = [
  {
    id: "services-repairs",
    category: "service",
    icon: "🛠️",
    badge: l("Services & Repairs", "Servis & Perbaikan"),
    title: l("Getting Things Fixed & Services", "Servis, Bengkel & Layanan"),
    subtitle: l(
      "Arrange repairs by a professional, explain what broke down, specify the exact part, and check cost and pickup details.",
      "Atur jasa perbaikan profesional, jelaskan apa yang rusak, perjelas bagian yang bermasalah, dan pastikan biaya serta waktu pengambilan.",
    ),
    situations: [
      {
        id: "repairs-causative",
        mainLayer: "structure",
        title: l("Arrange a Professional Service", "Mengatur Jasa Perbaikan Profesional"),
        mainTense: "Causatives (have / get something done)",
        mainFormula: "have/get + object + V3",
        purpose: l(
          "Explain that a professional fixes, cleans, or checks something for you rather than doing it yourself.",
          "Menjelaskan bahwa orang lain atau teknisi yang memperbaiki, membersihkan, atau mengecek barangmu.",
        ),
        supporting: [
          {
            tense: "Present Continuous causative",
            formula: "am/is/are getting + object + V3",
            use: l(
              "Talk about a repair or service that is already scheduled or in progress.",
              "Menyebut perbaikan atau layanan yang sudah dijadwalkan atau sedang berlangsung.",
            ),
          },
        ],
        exampleSegments: [
          { text: "I need to " },
          { text: "have my laptop screen replaced", tone: "primary", grammarLabel: "have + object + V3" },
          { text: ", so " },
          { text: "I'm getting it checked", tone: "secondary", grammarLabel: "get + object + V3" },
          { text: " at the service center this afternoon." },
        ],
        exampleTranslation:
          "Saya perlu mengganti layar laptop saya di tempat servis, jadi saya akan memeriksakannya di pusat servis sore ini.",
        cheatLabel: l("Ask someone to fix an item", "Minta barang diperbaiki teknisi"),
        cheatSupport: l("have/get + object + past participle (V3)", "have/get + objek + kata kerja V3"),
        commonMistake: {
          wrong: "I need to have my laptop repair.",
          right: "I need to have my laptop repaired.",
          note: l(
            "Use the past participle (repaired) after have/get + object when someone else does the work.",
            "Gunakan bentuk V3 (repaired) setelah have/get + objek ketika pekerjaan dilakukan orang lain.",
          ),
        },
        links: [
          { kind: "topic", id: "causatives" },
          { kind: "sentence", id: "causatives" },
          { kind: "topic", id: "passiveVoice" },
        ],
      },
      {
        id: "repairs-phrasal",
        mainLayer: "structure",
        title: l("Explain What Broke Down & Drop-Off", "Menjelaskan Kerusakan & Pengantaran"),
        mainTense: "Phrasal Verbs (break down / drop off / pick up)",
        mainFormula: "verb + particle  /  verb + pronoun + particle",
        purpose: l(
          "Use everyday phrasal verbs naturally to report breakdowns and talk about dropping off or picking up items.",
          "Memakai phrasal verb sehari-hari secara natural untuk melaporkan kerusakan serta mengantar atau mengambil barang.",
        ),
        supporting: [
          {
            tense: "Past Simple",
            formula: "V2",
            use: l(
              "Describe when the breakdown or drop-off happened.",
              "Menjelaskan kapan kerusakan atau pengantaran terjadi.",
            ),
          },
        ],
        exampleSegments: [
          { text: "My scooter " },
          { text: "broke down", tone: "primary", grammarLabel: "inseparable phrasal verb" },
          { text: " on the way to work, so I " },
          { text: "dropped it off", tone: "secondary", grammarLabel: "separable + pronoun" },
          { text: " at the garage and they are " },
          { text: "looking into", tone: "tertiary", grammarLabel: "phrasal verb" },
          { text: " the battery now." },
        ],
        exampleTranslation:
          "Motor saya mogok di jalan menuju kantor, jadi saya menitipkannya di bengkel dan mereka sedang memeriksa akinya sekarang.",
        cheatLabel: l("Report a breakdown or drop-off", "Lapor rusak atau titip barang"),
        cheatSupport: l("Put object pronouns (it/them) between verb and particle", "Letakkan pronoun objek (it/them) di tengah phrasal verb"),
        commonMistake: {
          wrong: "I dropped off it at the repair shop.",
          right: "I dropped it off at the repair shop.",
          note: l(
            "With separable phrasal verbs like drop off or pick up, a pronoun (it/them) must go in the middle.",
            "Pada separable phrasal verb seperti drop off atau pick up, kata ganti (it/them) harus diletakkan di tengah.",
          ),
        },
        links: [
          { kind: "topic", id: "phrasalVerbs" },
          { kind: "sentence", id: "phrasalVerbs" },
          { kind: "tense", id: "pastSimple" },
        ],
      },
      {
        id: "repairs-relative",
        mainLayer: "structure",
        title: l("Pinpoint the Exact Part That Failed", "Menunjuk Bagian Spesifik yang Bermasalah"),
        mainTense: "Relative Clauses (that / which)",
        mainFormula: "the + part + that/which + verb",
        purpose: l(
          "Identify the exact part or component causing trouble so the technician knows what to inspect.",
          "Menjelaskan bagian atau komponen tertentu yang bermasalah agar teknisi tahu titik yang harus diperiksa.",
        ),
        supporting: [
          {
            tense: "Present Simple",
            formula: "feels / makes / stops",
            use: l(
              "Describe a recurring symptom or fault you notice.",
              "Menggambarkan gejala atau gangguan yang terus muncul.",
            ),
          },
        ],
        exampleSegments: [
          { text: "It's " },
          { text: "the charging port that feels loose", tone: "primary", grammarLabel: "relative clause" },
          { text: ", not " },
          { text: "the cable which came with the phone", tone: "secondary", grammarLabel: "relative clause" },
          { text: "." },
        ],
        exampleTranslation:
          "Bagian yang terasa longgar adalah port pengisi dayanya, bukan kabel bawaan ponselnya.",
        cheatLabel: l("Specify which part is faulty", "Tunjuk bagian yang rusak"),
        cheatSupport: l("Use that/which for things, not who", "Gunakan that/which untuk benda, bukan who"),
        commonMistake: {
          wrong: "It's the charging port who feels loose.",
          right: "It's the charging port that feels loose.",
          note: l(
            "Use that or which for objects and parts; who is used for people.",
            "Gunakan that atau which untuk benda dan komponen; who dipakai untuk orang.",
          ),
        },
        links: [
          { kind: "topic", id: "relatives" },
          { kind: "sentence", id: "relativeClause" },
        ],
      },
      {
        id: "repairs-estimate-pickup",
        mainLayer: "question",
        title: l("Ask About Estimates & Pickup Time", "Menanyakan Estimasi Biaya & Waktu Ambil"),
        mainTense: "Indirect & Direct Service Questions",
        mainFormula: "Could you tell me how much + subject + will + V1?",
        purpose: l(
          "Ask politely for a price estimate, repair duration, and when you can come back to pick up the item.",
          "Menanyakan perkiraan biaya, lama pengerjaan, dan waktu pengambilan dengan sopan.",
        ),
        supporting: [
          {
            tense: "Modal question",
            formula: "When can I pick it up?",
            use: l(
              "Confirm the pickup time clearly.",
              "Memastikan jadwal pengambilan barang dengan jelas.",
            ),
          },
        ],
        exampleSegments: [
          { text: "Could you tell me " },
          { text: "how much the repair will cost", tone: "primary", grammarLabel: "indirect statement order" },
          { text: ", and " },
          { text: "when I can pick it up", tone: "secondary", grammarLabel: "indirect question" },
          { text: "?" },
        ],
        exampleTranslation:
          "Bisakah Anda beri tahu berapa perkiraan biaya perbaikannya, dan kapan saya bisa mengambilnya?",
        cheatLabel: l("Check price and pickup time", "Tanya biaya dan waktu ambil"),
        cheatSupport: l("Keep subject before verb inside Could you tell me...?", "Pertahankan urutan subjek sebelum kata kerja di dalam Could you tell me...?"),
        commonMistake: {
          wrong: "Could you tell me how much will the repair cost?",
          right: "Could you tell me how much the repair will cost?",
          note: l(
            "Inside an indirect question, keep statement word order: the repair will cost.",
            "Di dalam pertanyaan tidak langsung, gunakan urutan pernyataan: the repair will cost.",
          ),
        },
        links: [
          { kind: "topic", id: "questions" },
          { kind: "topic", id: "modals" },
          { kind: "topic", id: "phrasalVerbs" },
        ],
      },
    ],
    mentalModel: [
      { cue: l("Someone else fixes it for you", "Diperbaiki oleh teknisi"), pattern: "have/get + object + V3" },
      { cue: l("Breakdown & drop-off actions", "Mogok, titip & ambil"), pattern: "broke down / drop it off / pick it up" },
      { cue: l("Point out the exact faulty part", "Tunjuk bagian yang rusak"), pattern: "the part that/which + verb" },
      { cue: l("Polite price or pickup question", "Tanya biaya/waktu ambil sopan"), pattern: "Could you tell me how much + S + will...?" },
    ],
    tips: [
      {
        title: l("Don't say 'I repaired my car' if the mechanic did it", "Bedakan 'memperbaiki sendiri' vs 'memperbaikkan'"),
        detail: l(
          "Use 'I had my car repaired' or 'I got my screen fixed' so listeners know a professional handled the work.",
          "Pakai 'I had my car repaired' atau 'I got my screen fixed' agar lawan bicara tahu teknisi yang mengerjakannya, bukan kamu sendiri.",
        ),
      },
      {
        title: l("Keep a short checklist of repair phrasal verbs", "Kuasai 4 phrasal verb andalan untuk servis"),
        detail: l(
          "Break down (stop working), drop off (leave an item), look into (inspect), and pick up (collect) cover most repair conversations.",
          "Break down (mogok/rusak), drop off (titip), look into (cek masalah), dan pick up (ambil kembali) sudah mencakup sebagian besar percakapan servis.",
        ),
      },
    ],
    quiz: [
      {
        id: "repairs-q1",
        kind: "response",
        prompt: "Welcome to the repair counter! What are you bringing in today, and what would you like us to fix?",
        promptTranslation: "Selamat datang di konter servis! Barang apa yang Anda bawa hari ini, dan apa yang ingin diperbaiki?",
        situationCue: l("Arrange a professional repair naturally", "Minta jasa perbaikan secara natural"),
        options: [
          "I'd like to have my laptop battery replaced because it drains too fast.",
          "I'd like to have my laptop battery replace yesterday.",
          "My laptop battery is who draining too fast.",
        ],
        answer: "I'd like to have my laptop battery replaced because it drains too fast.",
        explanation: l(
          "Have + object + past participle (replaced) clearly requests a professional repair.",
          "Have + objek + V3 (replaced) menyampaikan permintaan jasa perbaikan dengan tepat.",
        ),
      },
      {
        id: "repairs-q2",
        kind: "pattern",
        prompt: "My car ___ on the highway, so I needed a tow truck.",
        promptTranslation: "Mobil saya ___ di jalan tol, jadi saya butuh mobil derek.",
        situationCue: l("Report a vehicle or machine stopping", "Melaporkan kendaraan atau mesin mogok"),
        options: ["broke down", "dropped off", "picked up"],
        answer: "broke down",
        explanation: l(
          "Break down (past: broke down) means a vehicle or machine suddenly stops working.",
          "Break down (lampau: broke down) berarti kendaraan atau mesin tiba-tiba rusak atau mogok.",
        ),
      },
      {
        id: "repairs-q3",
        kind: "pattern",
        prompt: "The jacket is ready at the tailor. Can you ___ on your way home?",
        promptTranslation: "Jaketnya sudah siap di penjahit. Bisakah kamu ___ sekalian pulang?",
        situationCue: l("Pronoun placement in a separable phrasal verb", "Posisi pronoun pada separable phrasal verb"),
        options: ["pick it up", "pick up it", "it pick up"],
        answer: "pick it up",
        explanation: l(
          "With a pronoun object like it, place it between pick and up: pick it up.",
          "Jika objeknya pronoun seperti it, letakkan di antara pick dan up: pick it up.",
        ),
      },
      {
        id: "repairs-q4",
        kind: "pattern",
        prompt: "It's the hinge ___ makes a clicking sound whenever I open the laptop.",
        promptTranslation: "Engselnya ___ mengeluarkan bunyi klik setiap kali saya membuka laptop.",
        situationCue: l("Relative pronoun for a faulty part", "Kata hubung relatif untuk komponen benda"),
        options: ["that", "who", "where"],
        answer: "that",
        explanation: l(
          "Use that (or which) to refer to a thing such as a hinge.",
          "Gunakan that (atau which) untuk merujuk pada benda seperti engsel.",
        ),
      },
      {
        id: "repairs-q5",
        kind: "response",
        prompt: "You want to ask politely about the repair cost before agreeing.",
        promptTranslation: "Anda ingin menanyakan estimasi biaya perbaikan dengan sopan sebelum setuju.",
        situationCue: l("Polite indirect question for an estimate", "Pertanyaan tidak langsung sopan untuk estimasi biaya"),
        options: [
          "Could you tell me roughly how much the repair will cost?",
          "Could you tell me roughly how much will the repair cost?",
          "Tell me how much does the repair cost right now.",
        ],
        answer: "Could you tell me roughly how much the repair will cost?",
        explanation: l(
          "Could you tell me... is followed by statement word order: how much the repair will cost.",
          "Could you tell me... diikuti urutan pernyataan: how much the repair will cost.",
        ),
      },
    ],
  },
  {
    id: "recommendations-reviews",
    category: "daily",
    icon: "⭐",
    badge: l("Reviews & Picks", "Rekomendasi"),
    title: l("Recommending Places, Movies & Products", "Rekomendasi Tempat, Film & Produk"),
    subtitle: l(
      "Describe standout places or shows, explain how they made you feel, use articles accurately, and recommend specific picks.",
      "Jelaskan tempat atau tontonan favorit, ungkapkan kesanmu, gunakan artikel dengan tepat, dan beri rekomendasi yang pas.",
    ),
    situations: [
      {
        id: "reviews-relative",
        mainLayer: "structure",
        title: l("Describe a Standout Place or Creator", "Menggambarkan Tempat atau Kreator Menarik"),
        mainTense: "Relative Clauses (who / which / where)",
        mainFormula: "place + where + S + V  /  person + who + V",
        purpose: l(
          "Add memorable details about a café, movie, or brand in one smooth sentence instead of choppy short sentences.",
          "Menambahkan detail menarik tentang kafe, film, atau produk dalam satu kalimat yang mengalir.",
        ),
        supporting: [
          {
            tense: "Present Simple",
            formula: "roast / serves / makes",
            use: l(
              "Describe what the place or product regularly offers.",
              "Menjelaskan hal yang rutin ditawarkan tempat atau produk tersebut.",
            ),
          },
        ],
        exampleSegments: [
          { text: "There's a quiet café near the station " },
          { text: "where they roast their own beans", tone: "primary", grammarLabel: "relative clause (place)" },
          { text: ", and " },
          { text: "the barista who works mornings", tone: "secondary", grammarLabel: "relative clause (person)" },
          { text: " makes amazing iced lattes." },
        ],
        exampleTranslation:
          "Ada kafe tenang dekat stasiun tempat mereka menyangrai biji kopi sendiri, dan barista yang kerja pagi membuat es latte yang enak sekali.",
        cheatLabel: l("Describe what makes a place special", "Jelaskan keistimewaan tempat"),
        cheatSupport: l("where for places, who for people, that/which for things", "where untuk tempat, who untuk orang, that/which untuk benda"),
        commonMistake: {
          wrong: "That's the café which I tried the best matcha.",
          right: "That's the café where I tried the best matcha.",
          note: l(
            "Use where (or in which) when talking about an action happening inside a place.",
            "Gunakan where (atau in which) saat menceritakan aktivitas yang terjadi di tempat tersebut.",
          ),
        },
        links: [
          { kind: "topic", id: "relatives" },
          { kind: "sentence", id: "relativeClause" },
          { kind: "topic", id: "thereIt" },
        ],
      },
      {
        id: "reviews-adjectives",
        mainLayer: "structure",
        title: l("Express Impressions & Product Qualities", "Mengungkapkan Kesan & Kualitas Produk"),
        mainTense: "Adjectives (-ing vs -ed & Order)",
        mainFormula: "-ing (describes the thing)  /  -ed (describes your feeling)",
        purpose: l(
          "Distinguish what a movie or product is like (-ing) from how it made you feel (-ed), and stack adjectives naturally.",
          "Membedakan sifat benda/film (-ing) dari perasaanmu sendiri (-ed), serta menyusun kata sifat secara natural.",
        ),
        supporting: [
          {
            tense: "Adjective order",
            formula: "opinion + size/age + material + noun",
            use: l(
              "Put opinion words (great, cozy) before factual traits (small, wooden).",
              "Letakkan kata sifat opini (great, cozy) sebelum ciri faktual (small, wooden).",
            ),
          },
        ],
        exampleSegments: [
          { text: "The documentary was genuinely " },
          { text: "inspiring", tone: "primary", grammarLabel: "-ing (quality)" },
          { text: ", so I felt completely " },
          { text: "hooked", tone: "secondary", grammarLabel: "-ed (feeling)" },
          { text: ". We watched it at a " },
          { text: "cozy little neighborhood cinema", tone: "tertiary", grammarLabel: "adjective order" },
          { text: "." },
        ],
        exampleTranslation:
          "Film dokumenter itu benar-benar menginspirasi, jadi saya merasa sangat terpikat. Kami menontonnya di bioskop lingkungan yang kecil dan nyaman.",
        cheatLabel: l("Share your reaction & details", "Ungkapkan kesan & ciri"),
        cheatSupport: l("boring/interesting (thing) vs bored/interested (person)", "boring/interesting (benda) vs bored/interested (orang)"),
        commonMistake: {
          wrong: "The series was very bored, so I stopped after episode one.",
          right: "The series was very boring, so I stopped after episode one.",
          note: l(
            "Use boring for the thing that causes the feeling; use bored for the person experiencing it.",
            "Gunakan boring untuk hal yang menyebabkan bosan; gunakan bored untuk orang yang merasakannya.",
          ),
        },
        links: [
          { kind: "topic", id: "adjectives" },
          { kind: "topic", id: "comparatives" },
        ],
      },
      {
        id: "reviews-articles",
        mainLayer: "structure",
        title: l("Introduce a Pick & Refer Back to It", "Memperkenalkan Pilihan & Merujuknya Kembali"),
        mainTense: "Articles (a / an / the / zero article)",
        mainFormula: "a/an + new singular noun  →  the + known noun",
        purpose: l(
          "Introduce an item or place for the first time with a/an, switch to the when referring back, and omit articles for general plural tastes.",
          "Memperkenalkan benda/tempat baru dengan a/an, beralih ke the saat menyebut ulang, dan tanpa artikel untuk selera umum jamak.",
        ),
        supporting: [
          {
            tense: "Zero article",
            formula: "plural / uncountable in general",
            use: l(
              "Talk about general preferences like coffee, mystery novels, or travel gear.",
              "Membicarakan selera umum seperti kopi, novel misteri, atau perlengkapan jalan-jalan.",
            ),
          },
        ],
        exampleSegments: [
          { text: "I bought " },
          { text: "a lightweight travel backpack", tone: "primary", grammarLabel: "a (first mention)" },
          { text: " last month. " },
          { text: "The backpack", tone: "secondary", grammarLabel: "the (known item)" },
          { text: " fits under any plane seat and protects " },
          { text: "electronics", tone: "tertiary", grammarLabel: "zero article (general)" },
          { text: " in the rain." },
        ],
        exampleTranslation:
          "Saya membeli ransel perjalanan yang ringan bulan lalu. Ransel itu muat di bawah kursi pesawat mana pun dan melindungi barang elektronik saat hujan.",
        cheatLabel: l("Introduce vs refer back", "Kenalkan vs rujuk ulang"),
        cheatSupport: l("Singular countable nouns need a/an or the", "Kata benda tunggal dapat dihitung butuh a/an atau the"),
        commonMistake: {
          wrong: "I bought lightweight travel backpack last month.",
          right: "I bought a lightweight travel backpack last month.",
          note: l(
            "A singular countable noun like backpack cannot stand alone without a determiner such as a or the.",
            "Kata benda tunggal yang bisa dihitung seperti backpack tidak bisa berdiri sendiri tanpa a atau the.",
          ),
        },
        links: [
          { kind: "topic", id: "articles" },
          { kind: "sentence", id: "articles" },
          { kind: "topic", id: "plurals" },
        ],
      },
      {
        id: "reviews-recommend",
        mainLayer: "modal",
        title: l("Give a Tailored Recommendation", "Memberi Rekomendasi yang Tepat Sasaran"),
        mainTense: "Recommendation Patterns (should / worth + V-ing)",
        mainFormula: "You should try...  /  It's worth + V-ing",
        purpose: l(
          "Recommend something enthusiastically without sounding pushy, matching it to the listener's taste.",
          "Merekomendasikan sesuatu dengan antusias namun tetap santai sesuai selera lawan bicara.",
        ),
        supporting: [
          {
            tense: "Gerund after worth",
            formula: "worth + V-ing",
            use: l(
              "Say that a movie, place, or product deserves the listener's time or money.",
              "Menyatakan bahwa film, tempat, atau produk layak dicoba atau ditonton.",
            ),
          },
        ],
        exampleSegments: [
          { text: "If you like slow-burn mysteries, " },
          { text: "you should definitely watch this series", tone: "primary", grammarLabel: "should + V1" },
          { text: "—it's well " },
          { text: "worth streaming", tone: "secondary", grammarLabel: "worth + V-ing" },
          { text: " over the weekend." },
        ],
        exampleTranslation:
          "Kalau kamu suka misteri bertempo perlahan, kamu wajib nonton serial ini—sangat layak ditonton saat akhir pekan.",
        cheatLabel: l("Recommend to a friend", "Rekomendasikan ke teman"),
        cheatSupport: l("Use V-ing after worth, never to + V1", "Gunakan V-ing setelah worth, bukan to + V1"),
        commonMistake: {
          wrong: "This café is really worth to visit.",
          right: "This café is really worth visiting.",
          note: l(
            "Always follow worth with a gerund (V-ing), not a to-infinitive.",
            "Selalu ikuti worth dengan gerund (V-ing), bukan to-infinitive.",
          ),
        },
        links: [
          { kind: "topic", id: "modals" },
          { kind: "topic", id: "gerunds" },
          { kind: "sentence", id: "gerundInfinitive" },
        ],
      },
    ],
    mentalModel: [
      { cue: l("Add details about a place/person", "Tambah detail tempat/orang"), pattern: "where / who / that + clause" },
      { cue: l("Thing's quality vs your feeling", "Sifat benda vs perasaanmu"), pattern: "interesting / boring vs interested / bored" },
      { cue: l("First mention vs same item again", "Sebutan pertama vs rujuk ulang"), pattern: "a/an + noun → the + noun" },
      { cue: l("Strong friendly recommendation", "Rekomendasi hangat"), pattern: "You should try... / worth + V-ing" },
    ],
    tips: [
      {
        title: l("Pair one fact with one personal reaction", "Gabungkan satu fakta dengan satu reaksi pribadi"),
        detail: l(
          "Saying what it is ('a thriller set in Tokyo') plus how it felt ('I was hooked') makes your recommendation immediately persuasive.",
          "Menyebut jenisnya ('thriller berlatar Tokyo') ditambah perasaanmu ('saya langsung terpikat') membuat rekomendasi terasa jauh lebih meyakinkan.",
        ),
      },
      {
        title: l("Watch -ed vs -ing endings", "Hati-hati akhiran -ed vs -ing"),
        detail: l(
          "If you say 'I'm boring', you mean you bore other people! Use 'I was bored' for your feeling and 'It was boring' for the movie.",
          "Kalau bilang 'I'm boring', artinya kamu orang yang membosankan! Pakai 'I was bored' untuk perasaanmu dan 'It was boring' untuk filmnya.",
        ),
      },
    ],
    quiz: [
      {
        id: "reviews-q1",
        kind: "response",
        prompt: "I'm looking for a great movie, café, or gadget to try this weekend. What's something you've loved recently, and why?",
        promptTranslation: "Saya lagi cari film, kafe, atau gadget bagus untuk dicoba akhir pekan ini. Ada rekomendasi yang baru kamu suka, dan kenapa?",
        situationCue: l("Recommend a favorite pick naturally", "Beri rekomendasi favorit secara natural"),
        options: [
          "There's a cozy ramen spot where they make fresh noodles—it's definitely worth visiting.",
          "There's cozy ramen spot who they make fresh noodles—it's worth to visit.",
          "The ramen spot was very interested because I went yesterday.",
        ],
        answer: "There's a cozy ramen spot where they make fresh noodles—it's definitely worth visiting.",
        explanation: l(
          "It uses 'a' for a first mention, 'where' for the place, and 'worth + V-ing' accurately.",
          "Kalimat ini memakai 'a' untuk sebutan pertama, 'where' untuk tempat, dan 'worth + V-ing' dengan tepat.",
        ),
      },
      {
        id: "reviews-q2",
        kind: "pattern",
        prompt: "The plot twist at the end was so ___ that everyone in the theater gasped.",
        promptTranslation: "Plot twist di akhir sangat ___ sampai semua orang di bioskop kaget.",
        situationCue: l("Describe the quality of a movie moment", "Menggambarkan sifat momen film"),
        options: ["surprising", "surprised", "surprise"],
        answer: "surprising",
        explanation: l(
          "Use -ing (surprising) to describe the plot twist that caused the reaction.",
          "Gunakan -ing (surprising) untuk menggambarkan plot twist yang memicu reaksi tersebut.",
        ),
      },
      {
        id: "reviews-q3",
        kind: "pattern",
        prompt: "I found ___ independent bookstore downtown. ___ bookstore stays open until midnight.",
        promptTranslation: "Saya menemukan ___ toko buku independen di pusat kota. ___ toko buku itu buka sampai tengah malam.",
        situationCue: l("First mention followed by a specific reference", "Sebutan pertama lalu rujukan spesifik"),
        options: ["an / The", "the / A", "a / An"],
        answer: "an / The",
        explanation: l(
          "Use 'an' before the vowel sound in independent on first mention, then 'The' when referring back to it.",
          "Gunakan 'an' sebelum bunyi vokal independent pada sebutan pertama, lalu 'The' saat merujuk ulang.",
        ),
      },
      {
        id: "reviews-q4",
        kind: "pattern",
        prompt: "She's the designer ___ created that minimalist lamp.",
        promptTranslation: "Dia adalah desainer ___ menciptakan lampu minimalis itu.",
        situationCue: l("Relative pronoun for a person", "Kata hubung relatif untuk orang"),
        options: ["who", "where", "which"],
        answer: "who",
        explanation: l(
          "Use who (or that) to refer to a person such as a designer.",
          "Gunakan who (atau that) untuk merujuk pada orang seperti desainer.",
        ),
      },
      {
        id: "reviews-q5",
        kind: "response",
        prompt: "Your friend asks if a long documentary is worth their Sunday evening.",
        promptTranslation: "Temanmu bertanya apakah film dokumenter panjang itu layak ditonton Minggu malam.",
        situationCue: l("Recommend using worth + V-ing", "Rekomendasikan dengan pola worth + V-ing"),
        options: [
          "Yes, it's a bit long, but it's totally worth watching.",
          "Yes, it's a bit long, but it's totally worth to watch.",
          "Yes, it's a bit long, and I was very interesting.",
        ],
        answer: "Yes, it's a bit long, but it's totally worth watching.",
        explanation: l(
          "Worth takes a gerund (watching), making this the natural recommendation.",
          "Worth diikuti gerund (watching), sehingga respons ini paling natural.",
        ),
      },
    ],
  },
  {
    id: "opinions-disagreement",
    category: "academic",
    icon: "⚖️",
    badge: l("Discussions", "Diskusi & Opini"),
    title: l("Sharing Opinions, Agreeing & Disagreeing Politely", "Menyampaikan Opini, Setuju & Tidak Setuju Sopan"),
    subtitle: l(
      "Express balanced views, soften disagreement, highlight your core point, and invite other perspectives respectfully.",
      "Sampaikan pandangan yang seimbang, perhalus ketidaksetujuan, tekankan poin inti, dan ajak sudut pandang lain dengan sopan.",
    ),
    situations: [
      {
        id: "opinions-hedging",
        mainLayer: "modal",
        title: l("State a Balanced View Without Sounding Blunt", "Menyampaikan Pandangan Seimbang"),
        mainTense: "Hedging & Opinion Modals (would say / tend to / might)",
        mainFormula: "I'd say (that)...  /  tend to + V1  /  might + V1",
        purpose: l(
          "Share your opinion thoughtfully in meetings or classes without sounding overly absolute or rigid.",
          "Menyampaikan opini secara matang di rapat atau kelas tanpa terdengar terlalu kaku atau memaksa.",
        ),
        supporting: [
          {
            tense: "Present Simple (opinion verbs)",
            formula: "agree / think / feel that...",
            use: l(
              "Remember that agree is a verb—never put am/is/are before agree.",
              "Ingat bahwa agree adalah kata kerja—jangan pakai am/is/are sebelum agree.",
            ),
          },
        ],
        exampleSegments: [
          { text: "" },
          { text: "I'd say remote work tends to boost deep focus", tone: "primary", grammarLabel: "would say + tend to" },
          { text: ", though it " },
          { text: "might make quick collaboration harder", tone: "secondary", grammarLabel: "might (hedging)" },
          { text: " for new hires." },
        ],
        exampleTranslation:
          "Menurut saya, kerja jarak jauh cenderung meningkatkan fokus mendalam, meski mungkin membuat kolaborasi cepat sedikit lebih sulit bagi karyawan baru.",
        cheatLabel: l("Give a nuanced opinion", "Beri opini yang terukur"),
        cheatSupport: l("I'd say, tend to, and might soften strong claims", "I'd say, tend to, dan might memperhalus klaim"),
        commonMistake: {
          wrong: "I am agree that flexible hours improve focus.",
          right: "I agree that flexible hours improve focus.",
          note: l(
            "Agree is already a main verb, so do not add am/is/are before it.",
            "Agree sudah merupakan kata kerja utama, jadi jangan tambahkan am/is/are di depannya.",
          ),
        },
        links: [
          { kind: "topic", id: "modals" },
          { kind: "topic", id: "nounClauses" },
        ],
      },
      {
        id: "opinions-disagree",
        mainLayer: "structure",
        title: l("Acknowledge First, Then Disagree Politely", "Hargai Dulu, Lalu Sampaikan Beda Pendapat"),
        mainTense: "Concession & Contrast (While / Although / However)",
        mainFormula: "While + clause A, clause B  /  I see your point; however, ...",
        purpose: l(
          "Show you listened to the other person before introducing a contrasting argument.",
          "Menunjukkan bahwa kamu menyimak lawan bicara sebelum menyampaikan argumen yang berbeda.",
        ),
        supporting: [
          {
            tense: "Soft opener",
            formula: "I see where you're coming from, ...",
            use: l(
              "Keep disagreement constructive and collaborative.",
              "Menjaga perbedaan pendapat tetap konstruktif dan saling menghargai.",
            ),
          },
        ],
        exampleSegments: [
          { text: "I see where you're coming from. " },
          { text: "While shorter meetings save time", tone: "primary", grammarLabel: "While (concession)" },
          { text: ", " },
          { text: "skipping weekly check-ins can cause missed details", tone: "secondary", grammarLabel: "contrasting point" },
          { text: "." },
        ],
        exampleTranslation:
          "Saya paham sudut pandangmu. Meskipun rapat yang lebih singkat menghemat waktu, melewatkan cek mingguan bisa membuat detail penting terlewat.",
        cheatLabel: l("Disagree without friction", "Tidak setuju dengan sopan"),
        cheatSupport: l("Never pair although/while with but in the same sentence", "Jangan gabungkan although/while dengan but dalam satu kalimat"),
        commonMistake: {
          wrong: "Although I like the idea, but the schedule is too tight.",
          right: "Although I like the idea, the schedule is too tight.",
          note: l(
            "Use either although/while OR but—never both together in one sentence.",
            "Pilih salah satu: although/while ATAU but—jangan pakai keduanya bersamaan.",
          ),
        },
        links: [
          { kind: "topic", id: "conjunctions" },
          { kind: "sentence", id: "reasonClause" },
        ],
      },
      {
        id: "opinions-emphasis",
        mainLayer: "structure",
        title: l("Spotlight Your Core Point Clearly", "Menyorot Poin Utama dengan Jelas"),
        mainTense: "Cleft Sentences (What ... is / It is ... that)",
        mainFormula: "What + S + verb + is + focus  /  It's + focus + that...",
        purpose: l(
          "Draw attention directly to the issue that matters most when a discussion gets complicated.",
          "Mengarahkan perhatian langsung ke inti persoalan ketika diskusi mulai melebar.",
        ),
        supporting: [
          {
            tense: "Noun clause link",
            formula: "What concerns me is that + S + V",
            use: l(
              "Use that + full clause when your main point is a whole sentence.",
              "Gunakan that + klausa lengkap jika poin utamamu berupa kalimat utuh.",
            ),
          },
        ],
        exampleSegments: [
          { text: "" },
          { text: "What concerns me most is the timeline", tone: "primary", grammarLabel: "What-cleft" },
          { text: ", not the budget. " },
          { text: "It's the testing phase that usually takes the longest", tone: "secondary", grammarLabel: "It-cleft" },
          { text: "." },
        ],
        exampleTranslation:
          "Yang paling mengkhawatirkan saya adalah jadwalnya, bukan anggarannya. Justru tahap pengujianlah yang biasanya memakan waktu paling lama.",
        cheatLabel: l("Emphasize the real issue", "Tekankan inti masalah"),
        cheatSupport: l("What-cleft and It-cleft spotlight one key factor", "What-cleft dan It-cleft menyorot satu faktor kunci"),
        commonMistake: {
          wrong: "What I mean is the deadline too short.",
          right: "What I mean is that the deadline is too short.",
          note: l(
            "When a What-cleft introduces a full clause, keep the verb (is) inside that clause: that the deadline is too short.",
            "Jika What-cleft diikuti klausa lengkap, tetap sertakan kata kerjanya (is): that the deadline is too short.",
          ),
        },
        links: [
          { kind: "topic", id: "inversion" },
          { kind: "sentence", id: "inversion" },
          { kind: "topic", id: "nounClauses" },
        ],
      },
      {
        id: "opinions-invite",
        mainLayer: "question",
        title: l("Ask for Another Perspective", "Mengundang Sudut Pandang Lain"),
        mainTense: "Opinion & Embedded Questions",
        mainFormula: "What's your take on...?  /  Do you think + S + V...?",
        purpose: l(
          "Keep a discussion balanced by asking teammates or classmates what they think before deciding.",
          "Menjaga diskusi tetap seimbang dengan menanyakan pendapat rekan atau teman sebelum mengambil keputusan.",
        ),
        supporting: [
          {
            tense: "Gerund after on",
            formula: "What's your take on + V-ing?",
            use: l(
              "Use V-ing after the preposition on when referring to an action.",
              "Gunakan V-ing setelah preposisi on saat membahas suatu tindakan.",
            ),
          },
        ],
        exampleSegments: [
          { text: "" },
          { text: "What's your take on extending the pilot", tone: "primary", grammarLabel: "opinion question + V-ing" },
          { text: " by two weeks, and " },
          { text: "do you think the client would support it", tone: "secondary", grammarLabel: "embedded question" },
          { text: "?" },
        ],
        exampleTranslation:
          "Bagaimana pendapatmu soal memperpanjang uji coba selama dua minggu, dan menurutmu apakah klien akan mendukungnya?",
        cheatLabel: l("Invite someone's opinion", "Minta pendapat orang lain"),
        cheatSupport: l("Use statement order after Do you think...?", "Pakai urutan pernyataan setelah Do you think...?"),
        commonMistake: {
          wrong: "Do you think would the client support this plan?",
          right: "Do you think the client would support this plan?",
          note: l(
            "After Do you think, keep statement order: subject (the client) before modal (would).",
            "Setelah Do you think, pertahankan urutan pernyataan: subjek (the client) sebelum modal (would).",
          ),
        },
        links: [
          { kind: "topic", id: "questions" },
          { kind: "topic", id: "nounClauses" },
          { kind: "sentence", id: "nounClauses" },
        ],
      },
    ],
    mentalModel: [
      { cue: l("Soften a strong opinion", "Perhalus opini agar tak kaku"), pattern: "I'd say... / tend to / might" },
      { cue: l("Acknowledge then contrast", "Hargai dulu lalu bedakan"), pattern: "While / Although + A, B" },
      { cue: l("Highlight your core concern", "Sorot inti kekhawatiran"), pattern: "What matters is... / It's X that..." },
      { cue: l("Bring others into the debate", "Ajak orang lain berpendapat"), pattern: "What's your take on + V-ing?" },
    ],
    tips: [
      {
        title: l("Validate before you disagree", "Validasi dulu sebelum menyanggah"),
        detail: l(
          "Starting with 'That's a fair point, though...' lowers defensiveness and makes people more open to your alternative.",
          "Memulai dengan 'That's a fair point, though...' mengurangi kesan konfrontatif dan membuat lawan bicara lebih terbuka pada alternatifmu.",
        ),
      },
      {
        title: l("Use cleft sentences sparingly for impact", "Pakai cleft sentence seperlunya agar tajam"),
        detail: l(
          "One well-placed 'What matters most is...' or 'It's the rollout that worries me' quickly centers a long discussion.",
          "Satu kalimat 'What matters most is...' atau 'It's the rollout that worries me' cukup untuk memusatkan diskusi yang mulai melebar.",
        ),
      },
    ],
    quiz: [
      {
        id: "opinions-q1",
        kind: "response",
        prompt: "Some people on our team think we should stop daily standups and switch to written updates only. What's your take on that?",
        promptTranslation: "Sebagian tim berpendapat kita sebaiknya menghentikan standup harian dan beralih ke update tertulis saja. Bagaimana pendapatmu?",
        situationCue: l("Give a balanced, polite opinion", "Sampaikan opini yang seimbang dan sopan"),
        options: [
          "I see the benefit of written updates, though I'd say a short live check-in still helps us catch blockers faster.",
          "I am agree completely, although but live check-ins are useless.",
          "You are wrong because daily standups must never stopping.",
        ],
        answer: "I see the benefit of written updates, though I'd say a short live check-in still helps us catch blockers faster.",
        explanation: l(
          "It acknowledges the other view first and uses hedging ('I'd say') to present a clear, constructive counterpoint.",
          "Respons ini menghargai sudut pandang lain lebih dulu dan memakai hedging ('I'd say') untuk menyampaikan argumen konstruktif.",
        ),
      },
      {
        id: "opinions-q2",
        kind: "pattern",
        prompt: "___ the proposal looks affordable, the maintenance cost could rise later.",
        promptTranslation: "___ proposalnya tampak terjangkau, biaya perawatannya bisa naik nanti.",
        situationCue: l("Connect a concession and a contrast in one sentence", "Hubungkan pengakuan dan kontras dalam satu kalimat"),
        options: ["While", "Because", "However"],
        answer: "While",
        explanation: l(
          "While introduces a subordinate contrasting clause before a comma; however starts a separate sentence or clause after a semicolon.",
          "While membuka klausa kontras sebelum koma; however dipakai di awal kalimat terpisah atau setelah titik koma.",
        ),
      },
      {
        id: "opinions-q3",
        kind: "pattern",
        prompt: "___ worries me most is the lack of user testing before launch.",
        promptTranslation: "___ paling mengkhawatirkan saya adalah kurangnya uji pengguna sebelum peluncuran.",
        situationCue: l("Cleft sentence to spotlight a key concern", "Kalimat cleft untuk menyorot kekhawatiran utama"),
        options: ["What", "That", "Which"],
        answer: "What",
        explanation: l(
          "A What-cleft ('What worries me most is...') puts strong focus on the main concern.",
          "What-cleft ('What worries me most is...') menempatkan fokus kuat pada kekhawatiran utama.",
        ),
      },
      {
        id: "opinions-q4",
        kind: "pattern",
        prompt: "Do you think ___ ready to present the final numbers tomorrow?",
        promptTranslation: "Menurutmu apakah ___ siap mempresentasikan angka final besok?",
        situationCue: l("Word order inside an embedded opinion question", "Urutan kata dalam pertanyaan opini sisipan"),
        options: ["the team is", "is the team", "does the team"],
        answer: "the team is",
        explanation: l(
          "After Do you think, keep statement order: subject (the team) before verb (is).",
          "Setelah Do you think, gunakan urutan pernyataan: subjek (the team) sebelum kata kerja (is).",
        ),
      },
      {
        id: "opinions-q5",
        kind: "response",
        prompt: "You agree with your classmate's main point, but want to add one caution.",
        promptTranslation: "Kamu setuju dengan poin utama teman kelasmu, tapi ingin menambahkan satu catatan kehati-hatian.",
        situationCue: l("Agree accurately without 'am agree'", "Setuju dengan tepat tanpa 'am agree'"),
        options: [
          "I agree with your main point, though we might need more recent data.",
          "I am agree with your main point, although but we need more data.",
          "I agreeing with your point, so we must no change anything.",
        ],
        answer: "I agree with your main point, though we might need more recent data.",
        explanation: l(
          "Agree is used directly as a verb, and 'though ... might' adds a polite, hedged caution.",
          "Agree dipakai langsung sebagai kata kerja, dan 'though ... might' menambahkan catatan secara sopan.",
        ),
      },
    ],
  },
  {
    id: "project-milestones",
    category: "work",
    icon: "🎯",
    badge: l("Milestones", "Target Proyek"),
    title: l("Project Milestones & Long-Term Planning", "Target, Milestone & Proyek Jangka Panjang"),
    subtitle: l(
      "Set completion deadlines, highlight duration up to a future date, explain effort before a past milestone, and confirm deliverables.",
      "Tetapkan tenggat penyelesaian, soroti durasi menuju tanggal mendatang, jelaskan upaya sebelum milestone lampau, dan pastikan target.",
    ),
    situations: [
      {
        id: "milestones-future-perfect",
        mainLayer: "tense",
        title: l("Commit to What Will Be Done by a Deadline", "Menetapkan Target Selesai Sebelum Tenggat"),
        mainTense: "Future Perfect",
        mainFormula: "will have + V3 + by + future deadline",
        purpose: l(
          "State clearly that a deliverable or milestone will already be complete before a specific future date or time.",
          "Menyatakan dengan tegas bahwa suatu target akan sudah selesai sebelum tanggal atau waktu tertentu di masa depan.",
        ),
        supporting: [
          {
            tense: "Deadline marker",
            formula: "by Friday / by the end of Q2",
            use: l(
              "Anchor the future point by which the work will be finished.",
              "Menjadi batas waktu patokan saat pekerjaan sudah selesai.",
            ),
          },
        ],
        exampleSegments: [
          { text: "By Friday afternoon, " },
          { text: "we will have finished user testing", tone: "primary", grammarLabel: "Future Perfect" },
          { text: " and " },
          { text: "sent the final summary", tone: "secondary", grammarLabel: "shared will have + V3" },
          { text: " to the client." },
        ],
        exampleTranslation:
          "Menjelang Jumat sore, kami akan sudah menyelesaikan uji pengguna dan mengirimkan ringkasan akhirnya kepada klien.",
        cheatLabel: l("Finished before a future date", "Selesai sebelum tenggat nanti"),
        cheatSupport: l("Pair will have + V3 with by + deadline", "Pasangkan will have + V3 dengan by + tenggat"),
        commonMistake: {
          wrong: "By Friday, we will have finish the final report.",
          right: "By Friday, we will have finished the final report.",
          note: l(
            "Future Perfect always requires the past participle (finished) after will have.",
            "Future Perfect selalu membutuhkan V3 (finished) setelah will have.",
          ),
        },
        links: [
          { kind: "tense", id: "futurePerfect" },
          { kind: "sentence", id: "timePrepositions" },
        ],
      },
      {
        id: "milestones-future-perf-cont",
        mainLayer: "tense",
        title: l("Highlight Duration up to a Future Milestone", "Menyorot Durasi hingga Milestone Mendatang"),
        mainTense: "Future Perfect Continuous",
        mainFormula: "will have been + V-ing + for + duration",
        purpose: l(
          "Emphasize how long an ongoing project, partnership, or role will have lasted by a future date.",
          "Menekankan sudah berapa lama sebuah proyek, kerja sama, atau peran berjalan pada suatu titik di masa depan.",
        ),
        supporting: [
          {
            tense: "Future Continuous",
            formula: "will be + V-ing",
            use: l(
              "Describe what the team will actively be doing at that moment.",
              "Menggambarkan aktivitas yang sedang dikerjakan tim pada momen itu.",
            ),
          },
        ],
        exampleSegments: [
          { text: "By the end of next month, " },
          { text: "our team will have been building this platform for a full year", tone: "primary", grammarLabel: "Future Perfect Continuous" },
          { text: ", and " },
          { text: "we'll be preparing for the public rollout", tone: "secondary", grammarLabel: "Future Continuous" },
          { text: "." },
        ],
        exampleTranslation:
          "Menjelang akhir bulan depan, tim kami akan sudah membangun platform ini selama satu tahun penuh, dan kami akan sedang mempersiapkan peluncuran publik.",
        cheatLabel: l("Duration up to a future point", "Durasi sampai titik masa depan"),
        cheatSupport: l("Use for + length of time with will have been + V-ing", "Gunakan for + lama waktu bersama will have been + V-ing"),
        commonMistake: {
          wrong: "By next month, we will working on this project for a year.",
          right: "By next month, we will have been working on this project for a year.",
          note: l(
            "Include have been before V-ing when stating the duration up to a future date.",
            "Sertakan have been sebelum V-ing ketika menyebut durasi hingga tanggal di masa depan.",
          ),
        },
        links: [
          { kind: "tense", id: "futurePerfectContinuous" },
          { kind: "tense", id: "futureContinuous" },
        ],
      },
      {
        id: "milestones-past-perf-cont",
        mainLayer: "tense",
        title: l("Explain Ongoing Effort Before a Past Breakthrough", "Menjelaskan Upaya Sebelum Terobosan Lampau"),
        mainTense: "Past Perfect Continuous",
        mainFormula: "had been + V-ing + for + duration + before + V2",
        purpose: l(
          "Show how long a team had been investigating or working on something right up until a past milestone or breakthrough.",
          "Menunjukkan berapa lama tim sudah menelusuri atau mengerjakan sesuatu tepat sebelum titik balik di masa lalu.",
        ),
        supporting: [
          {
            tense: "Past Simple",
            formula: "before / when + V2",
            use: l(
              "Mark the past moment when the breakthrough or change happened.",
              "Menandai momen lampau saat terobosan atau perubahan terjadi.",
            ),
          },
        ],
        exampleSegments: [
          { text: "We " },
          { text: "had been troubleshooting the checkout bug for three hours", tone: "primary", grammarLabel: "Past Perfect Continuous" },
          { text: " before " },
          { text: "we finally spotted the missing permission", tone: "secondary", grammarLabel: "Past Simple" },
          { text: "." },
        ],
        exampleTranslation:
          "Kami sudah melacak bug pembayaran itu selama tiga jam sebelum akhirnya menemukan izin yang terlewat.",
        cheatLabel: l("Effort before a past turning point", "Durasi usaha sebelum momen lampau"),
        cheatSupport: l("had been + V-ing shows duration up to a Past Simple event", "had been + V-ing menunjukkan durasi hingga kejadian Past Simple"),
        commonMistake: {
          wrong: "We had troubleshooting the bug for three hours before we found it.",
          right: "We had been troubleshooting the bug for three hours before we found it.",
          note: l(
            "Past Perfect Continuous requires been between had and the V-ing verb.",
            "Past Perfect Continuous membutuhkan been di antara had dan kata kerja V-ing.",
          ),
        },
        links: [
          { kind: "tense", id: "pastPerfectContinuous" },
          { kind: "tense", id: "pastSimple" },
        ],
      },
      {
        id: "milestones-check-scope",
        mainLayer: "question",
        title: l("Confirm Readiness & Contingency Plans", "Memastikan Kesiapan & Rencana Cadangan"),
        mainTense: "Future Perfect & Modal Questions",
        mainFormula: "Will + subject + have + V3 + by...?  /  Should we...?",
        purpose: l(
          "Check whether another team's deliverable will be ready in time and discuss backup options early.",
          "Memastikan apakah hasil kerja tim lain akan siap tepat waktu dan membahas opsi cadangan sejak awal.",
        ),
        supporting: [
          {
            tense: "Modal option",
            formula: "or should we + V1...?",
            use: l(
              "Offer a practical contingency choice right away.",
              "Langsung menawarkan pilihan cadangan yang realistis.",
            ),
          },
        ],
        exampleSegments: [
          { text: "" },
          { text: "Will the design team have approved the screens by Wednesday", tone: "primary", grammarLabel: "Future Perfect question" },
          { text: ", or " },
          { text: "should we push the launch back a day", tone: "secondary", grammarLabel: "should + phrasal verb" },
          { text: "?" },
        ],
        exampleTranslation:
          "Apakah tim desain akan sudah menyetujui tampilannya pada hari Rabu, atau sebaiknya kita undur peluncurannya satu hari?",
        cheatLabel: l("Verify readiness by a deadline", "Pastikan kesiapan sebelum tenggat"),
        cheatSupport: l("Put the subject between Will and have + V3", "Letakkan subjek di antara Will dan have + V3"),
        commonMistake: {
          wrong: "Will have the design team approved the screens by Wednesday?",
          right: "Will the design team have approved the screens by Wednesday?",
          note: l(
            "In a Future Perfect question, only Will moves before the subject; have stays before V3.",
            "Dalam pertanyaan Future Perfect, hanya Will yang maju sebelum subjek; have tetap sebelum V3.",
          ),
        },
        links: [
          { kind: "tense", id: "futurePerfect" },
          { kind: "topic", id: "questions" },
          { kind: "topic", id: "modals" },
        ],
      },
    ],
    mentalModel: [
      { cue: l("Already finished before a future date", "Sudah selesai sebelum tenggat nanti"), pattern: "will have + V3 + by ..." },
      { cue: l("How long by a future date", "Sudah berapa lama saat tanggal nanti"), pattern: "will have been + V-ing + for ..." },
      { cue: l("How long before a past event", "Sudah berapa lama sebelum momen lampau"), pattern: "had been + V-ing + before + V2" },
      { cue: l("Check if a deliverable will be ready", "Cek kesiapan sebelum tenggat"), pattern: "Will + S + have + V3 by...?" },
    ],
    tips: [
      {
        title: l("Use 'by' for deadlines, not 'until'", "Pakai 'by' untuk tenggat selesai, bukan 'until'"),
        detail: l(
          "'By Friday' means on or before Friday (completion). 'Until Friday' means continuing up to Friday.",
          "'By Friday' berarti selesai paling lambat Jumat. 'Until Friday' berarti berlangsung terus sampai Jumat.",
        ),
      },
      {
        title: l("Match the helper chain to the timeline", "Sesuaikan urutan kata bantu dengan garis waktunya"),
        detail: l(
          "Completion before a point uses have + V3; ongoing duration up to a point adds been + V-ing.",
          "Selesai sebelum titik waktu memakai have + V3; durasi yang berlangsung sampai titik waktu menambah been + V-ing.",
        ),
      },
    ],
    quiz: [
      {
        id: "milestones-q1",
        kind: "response",
        prompt: "We have a big product launch next Friday. What will your team have completed by Wednesday, and is anything putting the timeline at risk?",
        promptTranslation: "Kita ada peluncuran produk besar Jumat depan. Apa yang akan sudah diselesaikan tim Anda pada hari Rabu, dan adakah risiko pada jadwal?",
        situationCue: l("Commit to a deliverable before a future deadline", "Sampaikan target selesai sebelum tenggat mendatang"),
        options: [
          "By Wednesday, we will have finalized QA testing and updated the help docs, though the payment review might need one extra day.",
          "By Wednesday, we will have finalize QA testing and we updating the docs.",
          "Until Wednesday, we had been finalizing QA testing next week.",
        ],
        answer: "By Wednesday, we will have finalized QA testing and updated the help docs, though the payment review might need one extra day.",
        explanation: l(
          "By Wednesday + will have finalized accurately states what will be completed before the future checkpoint.",
          "By Wednesday + will have finalized menyatakan secara tepat pekerjaan yang akan sudah selesai sebelum tenggat tersebut.",
        ),
      },
      {
        id: "milestones-q2",
        kind: "pattern",
        prompt: "By December, Maya ___ with our overseas clients for five years.",
        promptTranslation: "Menjelang Desember, Maya ___ bekerja dengan klien luar negeri kami selama lima tahun.",
        situationCue: l("Duration continuing up to a future date", "Durasi yang berlanjut sampai waktu mendatang"),
        options: ["will have been working", "had been working", "will be worked"],
        answer: "will have been working",
        explanation: l(
          "Future Perfect Continuous (will have been + V-ing) shows how long an activity will have lasted by a future time.",
          "Future Perfect Continuous (will have been + V-ing) menunjukkan durasi kegiatan hingga titik waktu di masa depan.",
        ),
      },
      {
        id: "milestones-q3",
        kind: "pattern",
        prompt: "They ___ the server logs for two hours before they noticed the spike.",
        promptTranslation: "Mereka ___ memeriksa log server selama dua jam sebelum melihat lonjakannya.",
        situationCue: l("Ongoing effort before a past event", "Upaya berlangsung sebelum kejadian lampau"),
        options: ["had been checking", "will have been checking", "have checked"],
        answer: "had been checking",
        explanation: l(
          "Past Perfect Continuous (had been + V-ing) highlights continuous duration before the Past Simple event noticed.",
          "Past Perfect Continuous (had been + V-ing) menyoroti durasi berkelanjutan sebelum kejadian lampau noticed.",
        ),
      },
      {
        id: "milestones-q4",
        kind: "pattern",
        prompt: "___ the legal team ___ the contract by tomorrow noon?",
        promptTranslation: "Apakah tim legal ___ meninjau kontraknya menjelang besok siang?",
        situationCue: l("Future Perfect question word order", "Urutan kata pertanyaan Future Perfect"),
        options: ["Will / have reviewed", "Will have / reviewed", "Have / will reviewed"],
        answer: "Will / have reviewed",
        explanation: l(
          "Place the subject between Will and have + V3: Will the legal team have reviewed...?",
          "Letakkan subjek di antara Will dan have + V3: Will the legal team have reviewed...?",
        ),
      },
      {
        id: "milestones-q5",
        kind: "response",
        prompt: "Your manager asks when the quarterly deck will be completely ready.",
        promptTranslation: "Atasanmu bertanya kapan materi presentasi kuartalan akan benar-benar siap.",
        situationCue: l("Use by + Future Perfect for a firm deadline", "Pakai by + Future Perfect untuk tenggat pasti"),
        options: [
          "I will have sent the finished deck by 4 p.m. tomorrow.",
          "I will send have the finished deck until 4 p.m. tomorrow.",
          "I had sent the finished deck by 4 p.m. tomorrow.",
        ],
        answer: "I will have sent the finished deck by 4 p.m. tomorrow.",
        explanation: l(
          "Will have sent + by 4 p.m. clearly guarantees completion on or before that deadline.",
          "Will have sent + by 4 p.m. memastikan penyelesaian paling lambat pada waktu tersebut.",
        ),
      },
    ],
  },
  {
    id: "sick-leave-wellness",
    category: "health",
    icon: "🩺",
    badge: l("Wellness & Care", "Kesehatan Harian"),
    title: l("Calling in Sick, Appointments & Daily Wellness", "Izin Sakit, Janji Klinik & Kesehatan Harian"),
    subtitle: l(
      "Notify your team when you are unwell, explain ongoing fatigue, book a clinic slot, and talk about daily self-care.",
      "Kabari tim saat kurang sehat, jelaskan kelelahan yang berlangsung, buat janji klinik, dan ceritakan kebiasaan menjaga kesehatan.",
    ),
    situations: [
      {
        id: "wellness-sick-leave",
        mainLayer: "modal",
        title: l("Call in Sick & Arrange Coverage Politely", "Izin Sakit & Mengatur Pengganti dengan Sopan"),
        mainTense: "Modals of Ability & Future Promises (won't be able to / will)",
        mainFormula: "I won't be able to + V1  /  I'll + V1",
        purpose: l(
          "Inform your manager or classmate clearly that you cannot attend today and explain how urgent tasks are covered.",
          "Memberi tahu atasan atau teman kelas bahwa kamu tidak bisa hadir hari ini beserta rencana penanganan tugas mendesak.",
        ),
        supporting: [
          {
            tense: "Phrasal verb (illness)",
            formula: "come down with + illness",
            use: l(
              "Say naturally that you started getting sick with a cold, flu, or fever.",
              "Menyebut secara natural bahwa kamu mulai terserang flu atau demam.",
            ),
          },
        ],
        exampleSegments: [
          { text: "I " },
          { text: "came down with a fever", tone: "primary", grammarLabel: "Past Simple phrasal verb" },
          { text: " overnight, so " },
          { text: "I won't be able to make it in today", tone: "secondary", grammarLabel: "won't be able to + V1" },
          { text: ". " },
          { text: "I'll check messages", tone: "tertiary", grammarLabel: "Future Simple (promise)" },
          { text: " if anything urgent comes up." },
        ],
        exampleTranslation:
          "Saya terserang demam semalam, jadi saya tidak akan bisa masuk hari ini. Saya akan mengecek pesan jika ada hal mendesak.",
        cheatLabel: l("Notify absence & handover", "Kabari izin sakit & backup"),
        cheatSupport: l("won't be able to sounds softer than can't in work messages", "won't be able to terdengar lebih halus daripada can't di pesan kerja"),
        commonMistake: {
          wrong: "I cannot to come to work today because I sick.",
          right: "I can't come to work today because I'm sick.",
          note: l(
            "Do not use to after can/cannot, and include be (I'm) before the adjective sick.",
            "Jangan pakai to setelah can/cannot, dan sertakan to be (I'm) sebelum kata sifat sick.",
          ),
        },
        links: [
          { kind: "topic", id: "modals" },
          { kind: "tense", id: "futureSimple" },
          { kind: "topic", id: "phrasalVerbs" },
        ],
      },
      {
        id: "wellness-ongoing",
        mainLayer: "tense",
        title: l("Describe Ongoing Fatigue or Recovery", "Menjelaskan Kelelahan atau Pemulihan"),
        mainTense: "Present Perfect Continuous",
        mainFormula: "have/has been + V-ing + lately / since / all week",
        purpose: l(
          "Explain a health state, lack of sleep, or recovery trend that started recently and is still affecting you now.",
          "Menjelaskan kondisi kelelahan, kurang tidur, atau pemulihan yang dimulai belakangan ini dan masih terasa sekarang.",
        ),
        supporting: [
          {
            tense: "Present Perfect",
            formula: "have/has + V3",
            use: l(
              "Mention steps you have already taken (taken medicine, seen a doctor).",
              "Menyebut langkah yang sudah dilakukan (minum obat, periksa dokter).",
            ),
          },
        ],
        exampleSegments: [
          { text: "" },
          { text: "I've been feeling pretty run-down all week", tone: "primary", grammarLabel: "Present Perfect Continuous" },
          { text: " because " },
          { text: "I haven't been sleeping well", tone: "secondary", grammarLabel: "negative continuous" },
          { text: " since the project crunch started." },
        ],
        exampleTranslation:
          "Saya merasa cukup lelah sepanjang minggu ini karena belum bisa tidur nyenyak sejak fase sibuk proyek dimulai.",
        cheatLabel: l("Ongoing fatigue or sleep issue", "Lelah atau kurang tidur berhari-hari"),
        cheatSupport: l("Use have/has been + V-ing with since/for/all week", "Gunakan have/has been + V-ing dengan since/for/all week"),
        commonMistake: {
          wrong: "I am feeling exhausted since Monday.",
          right: "I have been feeling exhausted since Monday.",
          note: l(
            "Use Present Perfect Continuous (have been feeling), not Present Continuous, when pairing with since or for.",
            "Gunakan Present Perfect Continuous (have been feeling), bukan Present Continuous, saat dipasangkan dengan since atau for.",
          ),
        },
        links: [
          { kind: "tense", id: "presentPerfectContinuous" },
          { kind: "tense", id: "presentPerfect" },
        ],
      },
      {
        id: "wellness-appointment",
        mainLayer: "question",
        title: l("Book or Reschedule a Clinic Visit", "Membuat atau Menggeser Janji Klinik"),
        mainTense: "Polite Appointment Questions & Causative Checkups",
        mainFormula: "Do you have any openings on...?  /  Could I reschedule...?",
        purpose: l(
          "Ask a clinic or dentist about available slots, checkups, or moving an existing appointment politely.",
          "Menanyakan slot kosong di klinik atau dokter gigi, pemeriksaan kesehatan, atau mengubah jadwal dengan sopan.",
        ),
        supporting: [
          {
            tense: "Causative checkup",
            formula: "have my eyes / teeth / blood pressure checked",
            use: l(
              "Describe getting a routine checkup done by a specialist.",
              "Menyebut pemeriksaan rutin oleh tenaga medis.",
            ),
          },
        ],
        exampleSegments: [
          { text: "Hi, I'd like to " },
          { text: "have my eyes checked", tone: "primary", grammarLabel: "causative checkup" },
          { text: " this week. " },
          { text: "Do you have any openings on Thursday morning", tone: "secondary", grammarLabel: "availability question" },
          { text: ", or " },
          { text: "could I book the earliest slot on Friday", tone: "tertiary", grammarLabel: "polite modal question" },
          { text: "?" },
        ],
        exampleTranslation:
          "Halo, saya ingin memeriksakan mata minggu ini. Apakah ada jadwal kosong Kamis pagi, atau bisakah saya memesan slot paling pagi hari Jumat?",
        cheatLabel: l("Book a clinic or dental slot", "Pesan jadwal klinik atau dokter gigi"),
        cheatSupport: l("Use on + day (on Thursday) and at + exact time (at 9 a.m.)", "Pakai on + hari (on Thursday) dan at + jam tepat (at 9 a.m.)"),
        commonMistake: {
          wrong: "I want check my eyes in Thursday morning.",
          right: "I'd like to have my eyes checked on Thursday morning.",
          note: l(
            "Use would like to + have + object + V3 for a polite checkup request, and on before days of the week.",
            "Gunakan would like to + have + objek + V3 untuk permintaan pemeriksaan sopan, serta on sebelum nama hari.",
          ),
        },
        links: [
          { kind: "topic", id: "questions" },
          { kind: "topic", id: "causatives" },
          { kind: "sentence", id: "timePrepositions" },
        ],
      },
      {
        id: "wellness-habits",
        mainLayer: "structure",
        title: l("Talk About Daily Self-Care & Healthy Habits", "Bercerita tentang Perawatan Diri & Kebiasaan Sehat"),
        mainTense: "Reflexive Pronouns & Gerunds (myself / by + V-ing)",
        mainFormula: "take care of myself  /  by + V-ing  /  avoid + V-ing",
        purpose: l(
          "Describe practical ways you look after your health, manage stress, or build healthier habits.",
          "Menjelaskan cara praktis kamu menjaga kesehatan, mengelola stres, atau membangun kebiasaan lebih sehat.",
        ),
        supporting: [
          {
            tense: "Gerund after prepositions & avoid",
            formula: "by walking / avoid staying up late",
            use: l(
              "Use V-ing after by, without, and verbs like avoid or keep.",
              "Gunakan V-ing setelah by, without, dan kata kerja seperti avoid atau keep.",
            ),
          },
        ],
        exampleSegments: [
          { text: "I'm trying to " },
          { text: "take better care of myself", tone: "primary", grammarLabel: "reflexive pronoun" },
          { text: " " },
          { text: "by going for a short walk", tone: "secondary", grammarLabel: "by + gerund" },
          { text: " after lunch and " },
          { text: "avoiding late-night screen time", tone: "tertiary", grammarLabel: "avoid + V-ing" },
          { text: "." },
        ],
        exampleTranslation:
          "Saya sedang berusaha menjaga diri lebih baik dengan berjalan kaki sebentar setelah makan siang dan menghindari menatap layar larut malam.",
        cheatLabel: l("Self-care routines & habits", "Rutinitas jaga kesehatan"),
        cheatSupport: l("Use myself when subject and object are the same person", "Pakai myself saat subjek dan objek adalah orang yang sama"),
        commonMistake: {
          wrong: "I'm trying to take better care of me by avoid late-night coffee.",
          right: "I'm trying to take better care of myself by avoiding late-night coffee.",
          note: l(
            "Use the reflexive pronoun myself (not me) and a gerund (avoiding) after the preposition by.",
            "Gunakan reflexive pronoun myself (bukan me) dan gerund (avoiding) setelah preposisi by.",
          ),
        },
        links: [
          { kind: "topic", id: "pronouns" },
          { kind: "topic", id: "gerunds" },
          { kind: "sentence", id: "gerundInfinitive" },
        ],
      },
    ],
    mentalModel: [
      { cue: l("Call in sick politely", "Izin sakit dengan sopan"), pattern: "I won't be able to + V1 today" },
      { cue: l("Fatigue lasting days/weeks", "Lelah berlangsung berhari-hari"), pattern: "I've been + V-ing since/for..." },
      { cue: l("Ask for a clinic slot", "Tanya slot kosong di klinik"), pattern: "Do you have any openings on...?" },
      { cue: l("Describe self-care habits", "Ceritakan kebiasaan jaga diri"), pattern: "take care of myself by + V-ing" },
    ],
    tips: [
      {
        title: l("Keep sick-leave messages short and clear", "Buat pesan izin sakit singkat dan jelas"),
        detail: l(
          "You don't need detailed medical explanations at work—state you're unwell, confirm you're taking the day off, and note who can help if urgent.",
          "Di tempat kerja kamu tidak perlu menjelaskan detail medis—cukup kabari sedang kurang sehat, tidak masuk hari ini, dan sebutkan siapa yang bisa dihubungi jika darurat.",
        ),
      },
      {
        title: l("Remember 'have + body part + checked'", "Ingat pola 'have + bagian tubuh + checked'"),
        detail: l(
          "Expressions like 'have my eyes checked' or 'get my blood pressure checked' sound much more natural than 'check my eyes' at a clinic.",
          "Ungkapan 'have my eyes checked' atau 'get my blood pressure checked' terdengar jauh lebih natural di klinik daripada 'check my eyes'.",
        ),
      },
    ],
    quiz: [
      {
        id: "wellness-q1",
        kind: "response",
        prompt: "Hey, I heard you weren't feeling well this morning. How are you doing, and do you need someone to cover anything for you today?",
        promptTranslation: "Halo, saya dengar kamu kurang enak badan pagi ini. Bagaimana kondisimu, dan apakah ada tugas hari ini yang perlu dibantu cover?",
        situationCue: l("Explain feeling unwell and arrange polite coverage", "Jelaskan kondisi kurang sehat dan atur backup dengan sopan"),
        options: [
          "Thanks for checking in—I came down with a fever, so I won't be able to join the client call. Could you take notes for me?",
          "Thanks—I cannot to join today because I sick since yesterday.",
          "I am feeling fever since last night, so you must doing my work.",
        ],
        answer: "Thanks for checking in—I came down with a fever, so I won't be able to join the client call. Could you take notes for me?",
        explanation: l(
          "Came down with + won't be able to + Could you...? communicates the illness clearly and asks for help politely.",
          "Came down with + won't be able to + Could you...? menyampaikan kondisi dengan jelas dan meminta bantuan secara sopan.",
        ),
      },
      {
        id: "wellness-q2",
        kind: "pattern",
        prompt: "I ___ really tired lately because I've been working late every night.",
        promptTranslation: "Saya ___ sangat lelah akhir-akhir ini karena lembur setiap malam.",
        situationCue: l("Ongoing feeling up to the present", "Perasaan yang berlangsung hingga sekarang"),
        options: ["have been feeling", "am feeling", "had feel"],
        answer: "have been feeling",
        explanation: l(
          "Present Perfect Continuous (have been feeling) fits an ongoing state paired with lately.",
          "Present Perfect Continuous (have been feeling) cocok untuk kondisi berlangsung bersama kata lately.",
        ),
      },
      {
        id: "wellness-q3",
        kind: "pattern",
        prompt: "Do you have any openings ___ Tuesday afternoon to have my teeth cleaned?",
        promptTranslation: "Apakah ada jadwal kosong ___ Selasa siang untuk pembersihan gigi saya?",
        situationCue: l("Preposition before a day of the week", "Preposisi sebelum nama hari"),
        options: ["on", "in", "at"],
        answer: "on",
        explanation: l(
          "Use on before days and specific day parts like Tuesday afternoon.",
          "Gunakan on sebelum nama hari dan bagian hari tertentu seperti Tuesday afternoon.",
        ),
      },
      {
        id: "wellness-q4",
        kind: "pattern",
        prompt: "I'm learning to pace ___ better and avoid ___ emails after 8 p.m.",
        promptTranslation: "Saya sedang belajar mengatur ritme ___ lebih baik dan menghindari ___ email setelah jam 8 malam.",
        situationCue: l("Reflexive pronoun and gerund after avoid", "Reflexive pronoun dan gerund setelah avoid"),
        options: ["myself / checking", "me / to check", "myself / check"],
        answer: "myself / checking",
        explanation: l(
          "Use myself when the action refers back to I, and use a gerund (checking) after avoid.",
          "Gunakan myself ketika tindakan kembali ke subjek I, dan gunakan gerund (checking) setelah avoid.",
        ),
      },
      {
        id: "wellness-q5",
        kind: "response",
        prompt: "You call the eye clinic to book a routine vision checkup.",
        promptTranslation: "Anda menelepon klinik mata untuk memesan pemeriksaan mata rutin.",
        situationCue: l("Polite clinic appointment request", "Permintaan janji pemeriksaan klinik yang sopan"),
        options: [
          "Hi, I'd like to have my eyes checked this week. Do you have any morning slots open?",
          "Hi, I want check my eyes this week. Give me morning slot.",
          "Hi, I'd like to have my eyes check in Friday morning.",
        ],
        answer: "Hi, I'd like to have my eyes checked this week. Do you have any morning slots open?",
        explanation: l(
          "I'd like to have my eyes checked uses the polite modal and correct causative form (have + object + V3).",
          "I'd like to have my eyes checked memakai modal sopan dan bentuk kausatif yang tepat (have + objek + V3).",
        ),
      },
    ],
  },
];
