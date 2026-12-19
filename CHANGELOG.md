# Riwayat Perubahan Grammar Drill

Catatan terbaru menunggu rilis. Entri bertanggal merangkum riwayat pengembangan
berdasarkan tanggal commit Git.
Versi pada `package.json` saat ini adalah `0.1.0`.

## Belum dirilis

### Latihan grammar dalam satu tempat

- Menyatukan latihan Isian dan Susun kalimat di **Practice**, dengan 30 topik dalam
  delapan kategori, Latihan Tense, dan Campuran Topik.
- Menampilkan pilihan jenis latihan sesuai dukungan setiap topik, termasuk pintasan
  latihan passive voice dan pertanyaan dengan filter yang sesuai.
- Mempertahankan soal, draft jawaban, hasil pemeriksaan, dan pilihan latihan saat
  berpindah topik, jenis latihan, atau bahasa selama sesi aplikasi tetap terbuka.

### Kategori topik dan dua topik baru

- Menyusun ulang topik menjadi delapan kategori: Fondasi kalimat & pertanyaan, Kata
  benda & penentu, Kata kerja & pola verb, Kata sifat, keterangan & preposisi, Klausa &
  kalimat kompleks, Pengandaian & harapan, Struktur lanjutan & penekanan, serta Pola
  kosakata & ungkapan.
- Memindahkan Reported Speech dan Participles ke kategori klausa, dan menambahkan
  Questions ke level Dasar.
- Mengganti nama Determiners & Demonstratives menjadi **Demonstratives & Other
  Determiners**.
- Menambahkan topik **Linking Words & Transitions** (however, therefore, in addition,
  otherwise, titik koma) di level Menengah. Topik ini hanya memakai Susun kalimat dan
  memberi kalimat konteks sebelum kalimat yang harus disusun.
- Menambahkan topik **Dependent Prepositions** di level Menengah, juga hanya Susun
  kalimat: verb, adjective, dan noun + preposisi, preposisi + V-ing, verb + objek +
  preposisi, serta pasangan yang sering tertukar (good at / good for, arrive in / at).
  Preposisinya disembunyikan pada petunjuk soal.
- Memindahkan 12 pola pasangan kata dari latihan kalimat Prepositions ke topik baru.
  Prepositions kini berfokus pada waktu, tempat, gerak, dan fungsi preposisi. Filter
  tersimpan yang memakai pola lama kembali ke Semua pola.
- Alamat Isian untuk topik yang hanya Susun kalimat dialihkan ke halaman Susun
  kalimat.

### Materi yang saling terhubung

- Tautan **Pelajari** dari Reading Lab dan Playbooks langsung membuka materi terkait;
  tautan **Latihan** membuka soal yang sesuai.
- Tombol kembali mempertahankan bacaan dan kalimat terpilih di Reading Lab, serta
  pilihan Playbook asal.
- Memindahkan alamat topik ke `/sentences/.../fill-in` dan `/sentences/.../build`.
  Tautan Topics serta fokus lama tetap dapat dibuka.
- Mempertahankan filter dan pola pertanyaan melalui URL, termasuk saat reload,
  berganti bahasa, atau menggunakan tombol back/forward.

### Tampilan yang lebih ringkas

- Mengurutkan menu menjadi **Practice, Tenses, Playbooks, Reading Lab**.
- Mengganti nama Articles menjadi **Reading Lab** dan ikonnya menjadi dokumen dengan
  kaca pembesar. Materi grammar **Articles (a/an/the)** tetap tersedia di Practice.
- Menyembunyikan Chat dan Stories dari navigasi utama dan tautan roleplay Playbooks.
  Latihan inline **Coba pakai sendiri · AI** tetap tersedia setelah soal selesai.
- Menghapus tampilan hitungan **completed/streak** dan kontrol musik latar.

### Navigasi dan aksesibilitas

- Memperbaiki fokus keyboard pada panel: Tab/Shift+Tab tetap berada di dialog,
  Escape menutup panel, dan fokus kembali ke tombol pembuka.
- Memperbaiki pembukaan tautan langsung dan reload pada hosting GitHub Pages,
  termasuk bahasa, filter, dan posisi tautan.
- Memperbaiki error 404 saat refresh atau membuka langsung halaman seperti
  `/tenses` pada hosting Vercel.
- Menambahkan halaman **Changelog** untuk membaca perubahan terbaru dan arsip
  pengembangan langsung dari aplikasi.

## 2026-11-28

### Panduan visual: enam topik terakhir

- Melengkapi Reported Speech, Participles & Reduced Clauses, Inversion & Emphasis,
  Collocations & Chunks, Phrasal Verbs & Everyday Expressions, dan Causative Verbs.
- Menambahkan contoh dengan konteks, sorotan ungkapan utuh, pola urutan objek,
  serta perbandingan bentuk langsung/laporan dan bentuk biasa/inversi.
- Memisahkan pertanyaan, permintaan, dan perubahan referen dalam Reported Speech;
  memperjelas penjelas participle dibandingkan predikat utama.
- Seluruh 24 panduan Grammar Topics kini memiliki panel visual pada setiap aturan.

### Panduan visual: bentuk kata dan kebiasaan

- Memperbarui Singular & Plural, Comparatives & Superlatives, Determiners &
  Demonstratives, serta Used to & Kebiasaan dengan panel rumus dan contoh pembanding.
- Memperjelas kata inti subjek, bentuk jamak, ejaan comparative/superlative,
  serta kesesuaian this/these, that/those, each/every, dan both/either/neither.
- Membedakan used to, be used to, dan get used to lewat konteks; menyertakan
  bentuk baku negatif dan pertanyaan dengan did + use to.

## 2026-11-27

### Panduan visual: kelompok pilihan kata

- Menerapkan panduan visual pada Articles, Prepositions, Quantifiers,
  Pronouns & Possessives, serta Adjectives & Adverbs.
- Menambahkan konteks per contoh dan judul panel yang sesuai, seperti pilihan
  berdasarkan bunyi, referen yang sudah jelas, jenis benda, atau maksud pembicara.
- Memperjelas a/an berdasarkan bunyi, keterangan waktu tanpa in/on/at,
  a few/a little vs few/little, its vs it’s, serta bored vs boring.
- Menambahkan sorotan kata benda, penentu/jumlah, dan kata sifat dengan legenda
  sesuai isi panduan; contoh yang sama-sama benar dibandingkan lewat konteksnya.

### Panduan visual: kelompok klausa

- Menerapkan rumus, sorotan, serta contoh benar–salah atau pembanding pada
  Relative Pronouns, Conjunctions, Conditionals, dan Noun Clauses.
- Menampilkan pasangan klausa dalam kelompok berlabel seperti Syarat–Hasil,
  Alasan–Hasil, dan Waktu–Kejadian utama; kelompok membungkus pada layar sempit.
- Memisahkan third dan mixed conditional serta memperjelas zero conditional
  untuk fakta dan kebiasaan, waktu tiap klausa, dan kedua urutan syarat–hasil.
- Melengkapi fungsi noun clause, that yang dapat dihilangkan dalam pola tertentu,
  urutan pertanyaan tidak langsung, serta perbedaan whether/if dan what.

### Panduan visual: kelompok struktur kalimat

- Menerapkan kotak rumus, sorotan bagian kalimat, dan contoh pembanding pada
  Sentence Structure & Word Order, There & It, Question Formation, dan Modals.
- Menyesuaikan legenda warna dengan unsur yang muncul pada tiap panduan,
  mengikuti warna bahan kalimat Sentence Practice untuk subjek, verb, objek,
  dan keterangan. Contoh tetap disertai label dan alasan, bukan warna saja.
- Memperjelas modal + V1, must not vs do not have to, serta must have + V3
  untuk kesimpulan dibandingkan had to untuk kewajiban lampau.
- Menyediakan bagian buka–tutup untuk question tags, indirect questions,
  dan past modals. Materi struktur di Sentence Practice memakai komponen
  panduan yang sama dengan Grammar Topics.

### Panduan Gerund & Infinitive

- Memperjelas fungsi gerund, perbedaannya dari continuous, pola preposition +
  V-ing, dan dua fungsi to, termasuk contoh for improving customer engagement.
- Melengkapi pola verb + orang + to V1, infinitive untuk tujuan, serta verb
  yang menerima gerund dan infinitive. Memisahkan penjelasan stop, remember,
  dan try dengan contoh pembanding dan memperjelas batasan tiap aturan.

### Struktur kalimat dan variasi susunan

- Menambahkan topik **Sentence Structure & Word Order** dan **There & It** di
  Grammar Topics, beserta panduan dan 22 soal isian.
- Menambahkan dua fokus tersebut di mode Susun Sentence Practice: pola S–V,
  S–V–C, S–V–O, dua objek, pelengkap objek, posisi keterangan, dan there/it.
- Memperluas Relative clause dengan defining clause: pronoun sebagai subjek
  wajib ditulis; pronoun sebagai objek boleh dihilangkan.
- Memperluas latihan sebab/alasan menjadi pilihan penghubung antarklausa:
  because, when, before, after, dan although, dengan kedua urutan klausa.
- Menambahkan enam soal dan penjelasan pada Relative Pronouns dan Conjunctions.
- Menampilkan bahan sebagai frasa bermakna dan kelompok klausa berlabel.
  Filter hanya menghasilkan kombinasi tense, jenis, bentuk, dan pola yang didukung.
- Menambahkan akses materi serta anatomi jawaban untuk fokus baru, termasuk
  analisis sesuai alternatif jawaban yang diterima.

## 2026-11-22

### Latihan dan materi

- Memperluas Grammar Basics menjadi 371 soal isian pada 13 topik dan 78 situasi menulis.
- Menghubungkan soal terkait ke latihan **Pakai dalam kalimat**.
- Memperbarui 60 situasi menulis agar pengguna menerapkan pola dalam kalimat baru.
- Memisahkan pembahasan soal isian dan pembahasan situasi menulis.
- Menambah subjek hingga 32, termasuk Emma, James, Olivia, Daniel, pasangan nama,
  dan subjek dengan keterangan.
- Memperluas penggunaan **it** dan subjek benda dengan kata kerja yang sesuai.
- Menjelaskan kata inti yang menentukan agreement pada subjek panjang.

### Sentence Practice

- Menjadikan Sentence Practice halaman awal saat aplikasi dibuka.
- Menyediakan mode **Susun**, **Konteks**, dan **Terjemahkan** melalui tombol mode
  serta filter. Pilihan terakhir disimpan di perangkat.
- Menambah soal terjemahan Indonesia dengan konteks waktu dan petunjuk kata.
- Mendukung pemilihan beberapa tense, jenis, dan bentuk kalimat sekaligus.
- Menerapkan filter setelah pengguna menekan **Terapkan Filter**.
- Mengatur giliran kombinasi yang didukung dalam satu siklus latihan.
- Menampilkan pesan saat pilihan kosong atau seluruh kombinasi belum didukung.

### Tenses Explorer dan tampilan

- Memindahkan Tenses Explorer ke halaman tersendiri, diakses dari menu atau label tense.
- Membawa subjek, tense, jenis, dan bentuk kalimat dari soal aktif.
- Mempertahankan soal serta draft jawaban saat pengguna kembali dari Explorer.
- Menambah contoh **write, eat, take, go, work** beserta perubahan bentuknya.
- Mendukung kalimat verbal/nominal dan empat bentuk kalimat. Konteks soal passive
  juga dapat dibawa ke Explorer.
- Membatasi pilihan nominal sesuai pelengkap dan penggunaan yang didukung.
- Menempatkan garis waktu dan perbandingan tense dalam bagian yang dapat dibuka.
- Menyatukan textarea, Dikte, dan Periksa jawaban pada Sentence Practice serta
  latihan menulis. Textarea menyesuaikan panjang isi.
- Menyatukan textbox pendek dan tombol Periksa pada Grammar Basics.
- Menampilkan petunjuk dan akses contoh jawaban setelah percobaan yang belum tepat.
- Merapikan jarak label, kotak jawaban, umpan balik, dan tombol bantuan.

## 2026-11-21

- Menambahkan tutor Gemini untuk Story Challenge dan memperluas integrasi roleplay.
- Menambahkan latihan menulis **for/since**, **interested in + -ing**, dan **a/an/the**.
- Menambahkan pencatatan percobaan, penggunaan bantuan, dan latihan ulang terjadwal.
- Menambahkan panduan cara baca serta pemutaran audio pada latihan kalimat.
- Memperluas penjelasan bahasa Indonesia, pembagian fungsi kata, dan petunjuk grammar.
- Memperbaiki penutupan modal pembahasan agar guliran di HP tetap mempertahankan modal.

## 2026-11-20

- Mengintegrasikan tutor Gemini pada Q&A roleplay.
- Mengembangkan dialog berdasarkan jawaban dan konteks percakapan pengguna.
- Merapikan antarmuka percakapan serta skenario roleplay.

## 2026-11-17

- Menambahkan roleplay bercabang pada Question & Answer.
- Menambahkan dukungan pencocokan intent opsional untuk memilih respons lanjutan.

## 2026-11-16

- Mengembangkan pemeriksaan Story Challenge dengan estimasi relevansi MiniLM.
- Memisahkan pemeriksaan aturan eksplisit, kesesuaian topik, dan saran pengembangan.
- Menambahkan tes parafrasa dan contoh penilaian relevansi.

## 2026-11-15

- Menambahkan materi Conditionals, Collocations, dan perluasan Prepositions.
- Menambahkan Mode Konteks untuk berlatih memilih tense melalui situasi.
- Menambahkan input suara dengan transkrip langsung dan penyambungan teks.
- Menambahkan panduan topik Grammar Basics yang dapat dibuka dari badge.
- Mengurangi petunjuk konteks yang membocorkan jawaban soal.
- Memperkenalkan Tenses Explorer interaktif di dalam modal pembahasan.

## 2026-11-14

- Mengembangkan tampilan kartu dengan warna, garis tegas, dan navigasi mobile.
- Menambahkan ikon aplikasi dan proses pembuatan aset PWA.
- Memperluas mesin Grammar Basics dan tesnya.
- Menambahkan Article Lab, materi artikel kustom, dan perintah pengelolaan artikel.
- Menambahkan Story Challenge dengan penulisan cerita dan validasi misi grammar.

## 2026-11-12

- Menambahkan Grammar Basics dan Question & Answer.
- Menambahkan penjelasan grammar dalam bahasa Indonesia.
- Mengembangkan dukungan PWA dan penggunaan offline.
- Memperluas topik Grammar Basics dan latihan Q&A.
- Memperbaiki fokus input saat keyboard mobile digunakan.
- Menambahkan navigasi bawah, bottom sheet, dan gestur geser kartu.

## 2026-11-01

- Memperbaiki passive voice, WH-question, dan subject–verb agreement.
- Menambahkan pemeriksaan jawaban, perbandingan kata, dan petunjuk kesalahan.
- Mengubah identitas tampilan menjadi **Grammar Drill** dengan tema warna kertas.
- Menambahkan filter yang dapat dilipat pada mobile.
- Memperbaiki posisi kata keterangan di tengah kalimat dan aturan waktu pada pertanyaan.
- Mengonfigurasi deployment GitHub Pages melalui branch `master` serta deployment Vercel.

## 2026-10-31

- Mencatat versi awal proyek dengan nama **Grammar App Quiz**.
- Menyediakan generator latihan tense, data subjek/kata kerja/pelengkap, dan mesin
  pembentukan kalimat bahasa Inggris.
- Menyiapkan aplikasi React, TypeScript, Vite, dan workflow deployment awal.
