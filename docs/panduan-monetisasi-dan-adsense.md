# Panduan Monetisasi & Setup Google AdSense — Grammar Drill

Panduan ini merangkum strategi monetisasi untuk **Grammar Drill (`https://www.grammardrill.org`)**, mulai dari perbandingan opsi (AdSense, donasi, produk digital) hingga langkah teknis di kode aplikasi dan di dashboard Google AdSense.

---

## 1. Perbandingan Opsi Monetisasi

| Opsi | Kemudahan Setup | Potensi Pendapatan | Cocok Kapan? |
| --- | --- | --- | --- |
| **Google AdSense** | Sedang (perlu review & approval) | Sangat bergantung pada traffic & negara pengunjung. Traffic global (US/UK/EU) jauh lebih tinggi RPM-nya daripada lokal. | Saat traffic organik SEO sudah mulai stabil (puluhan–ratusan ribu kunjungan/bulan). |
| **Donasi (Saweria / Trakteer / Ko-fi)** | Sangat mudah (tinggal pasang link) | Kecil & tidak stabil, kecuali punya audiens/komunitas aktif (TikTok/YouTube/IG). | Bisa dipasang dari hari pertama untuk bantu biaya domain/hosting. |
| **Produk Digital / Affiliate** | Mudah (pakai Lynk.id / Mayar / Gumroad) | Lebih cepat terasa meski traffic masih kecil, karena nilai per transaksi lebih besar. | Sangat cocok untuk tahap awal–menengah (misal PDF Grammar Cheat Sheet, workbook TOEFL/IELTS, affiliate kursus). |

### Rekomendasi Bertahap
1. **Tahap Traffic Awal:** Pasang tombol donasi (Saweria/Trakteer untuk ID, Ko-fi untuk EN) + opsional CTA produk digital/affiliate di halaman bacaan.
2. **Tahap Siap Review AdSense:** Lengkapi halaman wajib (`Privacy Policy`, `Contact`), pasang script verifikasi, lalu ajukan approval AdSense.
3. **Tahap Traffic Mulai Naik:** Aktifkan slot iklan manual hanya di halaman konten bacaan (`articles`, `tenses`, `playbooks`) agar pengalaman kuis tetap nyaman.

---

## 2. Checklist Persiapan Sebelum Daftar Google AdSense

Secara teknis, **Grammar Drill** sudah punya fondasi SEO yang baik (`prerender-routes.mjs`, `generate-sitemap.mjs`, `seoSchema.ts`, custom domain `www.grammardrill.org`). Sebelum mendaftar, pastikan checklist ini terpenuhi:

- [ ] **Custom domain aktif & HTTPS normal** (`https://www.grammardrill.org/`).
- [ ] **Terindeks di Google Search Console** dan `sitemap.xml` sudah disubmit tanpa error.
- [ ] **Halaman wajib tersedia & mudah diakses dari footer/navigasi:**
  - `About` (sudah ada: `/about`)
  - `Privacy Policy` (belum ada — **wajib** untuk AdSense, harus menjelaskan penggunaan cookie & iklan pihak ketiga Google)
  - `Contact` (bisa berupa halaman `/contact` atau bagian kontak yang jelas di `/about` berisi email resmi)
  - `Terms of Service` (disarankan)
- [ ] **Konten teks cukup & orisinal:** Pastikan halaman `articles`, `tenses`, `playbooks`, dan `stories` sudah berisi konten yang padat dan bermanfaat (bukan halaman kosong/tipis), agar tidak ditolak dengan alasan *"Low value content"*.
- [ ] **Cek konsistensi copywriting:** Di `index.html` saat ini tertulis `"A non-profit learning project"`. Jika mulai memasang iklan/monetisasi, sebaiknya ubah kalimatnya (misal menjadi *"A free English learning project..."*) agar tidak menimbulkan kebingungan bagi pengguna maupun reviewer.

---

## 3. Setup di Code Aplikasi

Porsi perubahan di kode sebenarnya ringan. Berikut langkah-langkahnya:

### A. Pasang Script Utama AdSense di `index.html`
Setelah mendaftar di Google AdSense, kamu akan diberi Publisher ID dengan format `ca-pub-XXXXXXXXXXXXXXXX`.

Tambahkan tag `<script>` berikut di dalam `<head>` pada `index.html`:

```html
<script
  async
  src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"
  crossorigin="anonymous"
></script>
```

> **Catatan:** Jangan lupa ganti `ca-pub-XXXXXXXXXXXXXXXX` dengan ID Publisher milikmu sendiri.

### B. Tambahkan File `public/ads.txt`
Buat file baru di `public/ads.txt` agar Google mengenali kamu sebagai pemilik sah situs tersebut:

```txt
google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
```

Setelah deploy, pastikan file bisa diakses di:
`https://www.grammardrill.org/ads.txt`

### C. Tambahkan Halaman `Privacy Policy` (Wajib)
Buat rute baru (misal `/privacy` dan `/id/privacy`) di `src/routing.ts` dan daftarkan di prerender/footer. Isi minimal yang perlu ada:
- Data apa yang disimpan di browser pengguna (misal `localStorage` untuk progres belajar/tema).
- Informasi bahwa situs menggunakan **Google AdSense** dan cookie pihak ketiga (DoubleClick/Google) untuk menayangkan iklan berdasarkan kunjungan sebelumnya.
- Tautan bagi pengguna untuk mengelola preferensi iklan Google (`https://adssettings.google.com/`).
- Email kontak pemilik situs.

### D. Komponen Slot Iklan Manual (Disarankan untuk Web Kuis)
Karena Grammar Drill adalah React SPA + prerender, sebaiknya gunakan **Manual Ad Units** (bukan hanya Auto Ads) supaya iklan tidak muncul di tengah-tengah tombol kuis.

Contoh komponen `src/ui/AdSlot.tsx`:

```tsx
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type AdSlotProps = {
  slot: string;
  format?: "auto" | "fluid" | "rectangle";
  className?: string;
};

export function AdSlot({ slot, format = "auto", className }: AdSlotProps) {
  const pushedRef = useRef(false);

  useEffect(() => {
    if (pushedRef.current) return;
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Abaikan jika script AdSense diblokir adblocker atau belum siap
    }
  }, [slot]);

  return (
    <div className={className} aria-label="Advertisement">
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
```

**Tempat yang aman untuk memasang `<AdSlot />`:**
- Di bagian bawah artikel (`articles`) atau di antara section panjang.
- Di bagian bawah panduan tense (`tenses`) dan `playbooks`.
- Di halaman hasil/ringkasan setelah sesi latihan selesai (dengan jarak/margin yang jelas dari tombol *Next/Retry*).

**Tempat yang HARUS dihindari:**
- Dekat tombol pilihan jawaban kuis (`sentences`, `topics`, `chat`).
- Di dalam modal/popup atau menempel dengan tombol navigasi utama.

---

## 4. Setup di Dashboard Google AdSense

Setelah kode di atas di-deploy ke `https://www.grammardrill.org`:

1. **Daftar akun** di [Google AdSense](https://www.google.com/adsense/start/).
2. **Tambahkan situs** `grammardrill.org` di menu **Sites -> Add site**.
3. **Verifikasi kepemilikan** (AdSense akan mengecek tag `<script>` di `index.html` dan `ads.txt`).
4. **Ajukan Review (Request review):**
   - Proses review biasanya memakan waktu beberapa hari hingga 2–4 minggu.
   - Tidak ada syarat minimum traffic resmi, namun konten dan struktur halaman harus lengkap.
5. **Atur Mode Iklan (setelah Approved):**
   - **Manual Ads (disarankan):** Buka **Ads -> By ad unit -> Display ads**, buat unit iklan baru, lalu salin angka `data-ad-slot` ke komponen `<AdSlot slot="..." />`.
   - **Auto Ads (opsional):** Buka **Ads -> By site -> Edit**, jika dipakai pastikan matikan penempatan di halaman kuis melalui fitur *Page exclusions* (kecualikan `/sentences`, `/topics`, `/chat`).
6. **Consent / GDPR (penting jika ada pengunjung Eropa/UK):**
   - Aktifkan pesan persetujuan cookie bawaan Google di menu **Privacy & messaging -> European regulations** (gratis, langsung dari dashboard AdSense).
7. **Verifikasi Pembayaran & Pencairan:**
   - Saat saldo mencapai ambang verifikasi (~$10), Google akan meminta verifikasi identitas & mengirim surat PIN ke alamat rumah.
   - Pencairan dana dilakukan otomatis setelah saldo mencapai minimal **$100** (± Rp1,5–1,6 juta).

---

## 5. Aturan Penting Agar Akun Aman (Anti *Ad Limit* / Banned)

- **Jangan pernah klik iklan di situs sendiri**, termasuk untuk sekadar "tes apakah link iklannya jalan".
- **Jangan minta teman/keluarga mengklik iklan** untuk membantu penghasilan.
- **Jangan letakkan label menyesatkan** di atas iklan (seperti *"Klik di sini untuk mendukung kami"*). Jika ingin memberi label, gunakan *"Advertisement"* atau *"Sponsored"*.
- **Waspadai lonjakan traffic tidak wajar** saat traffic dasar masih kecil (misal spam link di banyak grup sekaligus), karena bisa memicu pembatasan iklan sementara (*ad serving limit*).

---

## 6. Setup Cepat untuk Donasi & Produk Digital (Pelengkap)

Jika ingin mulai menghasilkan sebelum traffic AdSense besar:

- **Donasi:**
  - Buat akun **Saweria / Trakteer** (untuk pengunjung Indonesia) dan/atau **Ko-fi** (untuk pengunjung global).
  - Pasang tombol halus di halaman `About` dan footer (misal: *"Support Grammar Drill"*).
- **Produk Digital (tanpa perlu bikin backend/login):**
  - Buat 1–2 produk bernilai tinggi: misal *12 Tenses Visual Cheat Sheet (PDF)* atau *Workbook Latihan Grammar + Kunci Jawaban*.
  - Upload ke **Lynk.id / Mayar** (ID) atau **Gumroad / Lemon Squeezy** (Global).
  - Tampilkan banner CTA kecil yang relevan di bawah halaman `tenses` dan `playbooks`.
