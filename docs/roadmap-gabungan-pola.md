# Roadmap Gabungan Pola untuk Sentence Practice

Status per 15 Desember 2026. Tahap 1, 2, dan 3A tersedia di Sentence Practice melalui **Gabungan Pola**. Mode Otomatis menghasilkan 4.764 kalimat unik dari tujuh keluarga pola dengan menggabungkan subjek, predikat, dan kosakata yang sesuai. Bahan kata mengikuti urutan kalimat, termasuk modal atau kata bantu sebelum subjek pada pertanyaan. Satu sesi menghabiskan seluruh variasi sebelum mengulang kalimat. Siswa bisa membuka **Lihat pola** sebelum menjawab dan membaca penjelasan setelah memeriksa jawaban. Pengaturan tahap 2 tersedia melalui Atur pola & filter di desktop atau Ubah di ponsel. Tahap 3B masih dalam rencana.

Dalam **Gabungan Pola**, satu soal Susun Kalimat menguji sedikitnya dua pola grammar. Dua pola bisa berasal dari satu topik atau lintas topik. Contoh acuan adalah *You need to practice speaking English*. Kata *practice* menjalankan dua peran sekaligus. Bentuk dasarnya mengikuti *need to*, lalu kata kerja setelahnya berbentuk *speaking*.

## Posisi di menu

Usulan untuk bagian Latihan di dalam Sentence Practice:

| Pilihan | Pengalaman siswa |
| --- | --- |
| Latihan Tense | Menyusun kalimat berdasarkan tense dan bentuk. |
| Acak Topik | Nama usulan untuk Campuran Topik saat ini. Topik berganti antarsoal, dengan pilihan Susun Kalimat dan Isian. |
| Gabungan Pola | Menyusun satu kalimat yang memakai beberapa pola sekaligus. |

## Tahap 1 — Satu sesi yang bisa langsung dicoba

Siswa memilih **Gabungan Pola** dan langsung mendapat soal dengan pengaturan **Otomatis**. Cakupan awal yang diusulkan adalah lima topik, enam kombinasi, dan dua pola target per soal. Gerund & Infinitive dihitung sebagai satu topik. Setiap template menyimpan dua pola target, petunjuk kata, jawaban yang diterima, dan penjelasan tentang hubungan antarpola.

| Kombinasi awal yang diusulkan | Contoh | Target yang diperiksa |
| --- | --- | --- |
| Gerund & Infinitive dalam satu topik | You need to practice speaking English. | Urutan *need to → practice → speaking*. |
| Modal + Gerund | You should practice speaking English. | *Should* diikuti bentuk dasar, lalu *practice* diikuti gerund. |
| Modal + Passive | The form must be signed. | Urutan *must → be → signed*. |
| Questions + Modal | Where should we meet? | Modal mendahului subjek dalam pertanyaan langsung, lalu *meet* memakai bentuk dasar. |
| Questions + Passive | When was the bridge built? | *Was* mendahului subjek, sementara *built* tetap mengikuti subjek. |
| Habits + Gerund | I used to enjoy swimming. | *Used to* diikuti *enjoy*, lalu *enjoy* diikuti gerund. |

Di Build Sentence saat ini, siswa mengetik jawaban berdasarkan petunjuk kata. Dalam prototipe, petunjuk perlu memberi konteks yang cukup sambil menyisakan kedua pola untuk disusun siswa. Misalnya, petunjuk yang sudah memuat frasa utuh *practice speaking* mengurangi bagian gerund yang dapat diuji. Jika soal memiliki beberapa jawaban yang wajar, terima alternatif yang sesuai dengan petunjuk.

### Implikasi untuk generator dan pemeriksa jawaban

Dari 24 topik terdapat 276 pasangan lintas topik tanpa memperhitungkan urutan. Pasangan di menu cukup disimpan sekali sehingga memilih Modal lalu Passive menawarkan materi yang sama dengan memilih Passive lalu Modal. Urutan kata dan peran tiap pola tetap ditentukan oleh template. Dua pola dari topik yang sama dibedakan lewat identitas polanya.

Prioritaskan pasangan yang saling menentukan bentuk atau posisi kata. Pada *When was the bridge built?*, siswa perlu menyusun kata bantu pasif sebagai bagian dari pertanyaan. Pada *She can swim on Monday*, bagian *on Monday* bisa disusun terpisah dari *can swim*. Contoh kedua berprioritas lebih rendah.

Mulai uji teknis dari Modal + Passive. Generator di `src/grammar/passiveVoiceSentences.ts` sudah memiliki pola `modalPassive`. Periksa petunjuk bawaan karena instruksinya menyebut rumus lengkap. Untuk mode baru, rumus itu lebih cocok ditampilkan lewat **Lihat pola**. Pemeriksa di `src/grammar/check/index.ts` sudah membaca jawaban alternatif pada soal bertipe `focused`. Coba satu soal dari petunjuk hingga ulasan terlebih dahulu, lalu periksa apakah jawaban utama dan alternatif yang sah dinilai konsisten sebelum memperluas bank.

**Usulan label per soal.** Sebelum menjawab, siswa boleh membuka **Lihat pola**. Setelah menekan **Periksa**, siswa melihat pola spesifik dan bagian kalimat yang menggunakannya. Untuk dua pola dari satu topik, tampilkan *need to + kata kerja dasar* dan *practice + kata kerja -ing* agar perbedaan keduanya terbaca.

## Tahap 2 — Atur latihan

| Pilihan | Perilaku sesi |
| --- | --- |
| Fokus utama | Siswa dapat memilih topik seperti Gerund & Infinitive. Setiap soal memuat fokus itu. |
| Gabungkan dengan | Pilih otomatis, pola lain dalam topik yang sama, atau topik pasangan yang tersedia. Jika Modal dipilih sebagai pasangan Gerund, setiap soal memuat keduanya. |
| Tense atau fungsi modal | Tampilkan pilihan yang didukung template. Dua pola Gerund & Infinitive mendukung Present Simple dan Past Simple, misalnya *She needed to keep reading*. Untuk pasangan modal, pilih saran (*should*), kemampuan atau izin (*can*), atau keharusan (*must*). |

Pilihan pasangan dan filter mengikuti ketersediaan soal sehingga setiap konfigurasi yang ditawarkan menghasilkan sesi yang dapat dimainkan.

## Tahap 3A — Phrasal Verb + Pronoun

Mode Otomatis dan Atur latihan menyediakan pasangan Phrasal Verb + Pronoun dalam Present Simple. Delapan separable phrasal verbs dan 12 subjek menghasilkan 96 pasangan latihan (192 soal). Pada soal pertama, siswa bisa menulis *She turns off the light* atau *She turns the light off*. Soal berikutnya mempertahankan subjek dan tindakan, lalu meminta penggantian objek: *She turns it off*. Untuk objek jamak seperti *the forms*, siswa memakai *them*.

## Tahap 3B — Tiga pola dalam satu soal

Rencana selanjutnya adalah menguji kalimat seperti *Should we keep practicing?* yang menggabungkan Question, Modal, dan Gerund.

## Keputusan saat mencoba prototipe

- Apakah siswa memahami perbedaan Acak Topik dan Gabungan Pola dari nama dan deskripsi menu?
- Apakah petunjuk **Lihat pola** cukup mudah ditemukan, atau nama kedua pola perlu langsung terlihat untuk pemula?
- Apakah variasi soal cukup untuk mengunci pasangan tertentu selama satu sesi, atau pilihan fokus utama saja sudah lebih berguna pada rilis awal?
