# AGENTS.md — Trainer AI Assistant Project Rules

## 1. Prinsip Utama

Proyek ini sudah memiliki frontend dan backend yang saling sinkron. Setiap perubahan harus dilakukan hati-hati, bertahap, dan tidak boleh merusak alur yang sudah berjalan.

Jangan melakukan refactor besar tanpa perintah eksplisit. Prioritaskan patch kecil, aman, mudah dicek, dan bisa diuji dengan `npm run build`.

## 2. Larangan Keras

Jangan mengubah hal-hal berikut tanpa instruksi eksplisit:

* API endpoint
* service function
* request/response payload
* token/localStorage key
* route utama aplikasi
* struktur state yang sudah dipakai halaman lain
* tipe data penting
* nama field backend
* logic autentikasi
* logic sinkronisasi data session, member, report, progress, dan AI summary
* behavior tombol yang sudah berjalan
* alur PDF preview dan download
* alur login/logout

Jangan menghapus kode hanya karena terlihat tidak dipakai, kecuali sudah diaudit dan dikonfirmasi aman.

## 3. Aturan Patch Frontend

Untuk perubahan UI/UX, hanya boleh mengubah:

* copywriting
* className Tailwind
* spacing
* layout responsive
* visual hierarchy
* button style
* card style
* empty state
* form label/help text
* tampilan mobile

Tidak boleh mengubah business logic, API call, data mapping, atau struktur state kecuali diminta.

## 4. Aturan Copywriting

Gunakan bahasa Indonesia yang profesional, humble, jelas, dan mudah dipahami personal trainer.

Hindari kalimat yang terlalu teknis, terlalu keras, atau terlalu seperti sistem internal.

Contoh arah bahasa:

* "AI Session Summary final dibuat dari backend" boleh diganti menjadi "Ringkasan sesi telah dibuat dan siap digunakan."
* "Reset Simulasi AI" boleh diganti menjadi "Buat Ulang Ringkasan"
* "Belum ada AI Summary" boleh diganti menjadi "Ringkasan sesi belum dibuat."

## 5. Aturan UI/UX

Tampilan harus terasa premium, bersih, modern, dan tetap mudah digunakan di mobile.

Prioritas:

* mobile friendly
* tombol utama jelas
* teks pendek dan mudah dipahami
* spacing rapi
* card tidak terlalu ramai
* empty state membantu user mengambil aksi berikutnya
* tabel tetap terbaca di layar kecil
* form tidak membuat user bingung

## 6. Aturan Testing

Setelah setiap patch wajib jalankan:

```bash
npm run build
```

Jika relevan, jalankan audit pencarian teks legacy:

```bash
grep -R "Simulasi Lokal\|Reset simulasi\|Generate Simulasi Progress\|Reset Simulasi Progress\|Mock Loaded\|Dummy Auto\|Reset ke Mock AI" -n src/pages src/components src/services src/App.tsx \
  --exclude-dir=node_modules \
  --exclude-dir=dist || true
```

Kemudian cek:

```bash
git status --short
```

## 7. Cara Kerja AI Assistant

Sebelum mengedit, baca file terkait terlebih dahulu.

Jika task berupa audit, jangan edit code.

Jika task berupa patch, jelaskan file yang diubah dan alasan singkatnya.

Jangan berspekulasi. Jangan membuat fitur baru di luar instruksi. Jangan mengubah desain secara ekstrem tanpa arahan.

## 8. Tahap Saat Ini

Aplikasi sedang berada di fase final regression, UI polish, copywriting cleanup, dan mobile readiness.

Target utama:

* mempertahankan integrasi yang sudah berjalan
* merapikan bahasa UI
* membuat tampilan lebih premium
* menjaga build tetap lulus
* menghindari perubahan berisiko tinggi
