# HalaqahQu Al-Wahdah
> **"Satu Mutabaah, Menjaga Istiqamah"** — SMP Qur'an Al Wahdah Yogyakarta

Sistem mutabaah digital SMP Qur'an Al Wahdah Yogyakarta yang menghubungkan guru tahfidz, musyrif asrama, dan orang tua untuk memantau capaian hafalan baru (*ziyadah*) serta pengulangan hafalan (*murojaah*) santri secara *real-time*.

## Langkah Setup Firebase
1. Buka [Firebase Console](https://console.firebase.google.com/) dan buat proyek baru bernama `halaqahqu-alwahdah`.
2. Aktifkan **Authentication** -> pilih metode **Email/Password**.
3. Aktifkan **Cloud Firestore** -> buat database dalam mode produksi, lalu salin isi `firestore.rules` ke tab **Rules**.
4. Masuk ke **Project Settings** -> tambahkan aplikasi Web (`</>`) -> salin objek `firebaseConfig` ke dalam `js/firebase-config.js`.
5. Pada koleksi Firestore `users`, buat dokumen dengan ID sesuai `UID` pengguna dari Authentication, berisi field:
   - `name`: `"Ustadz Ahmad Fauzi"`
   - `role`: `"guru"` (`"guru"` | `"musyrif"` | `"ortu"` | `"admin"`)
   - `scopeLabel`: `"Halaqah Abu Bakar (Ust. Ahmad)"`

## Langkah Upload ke GitHub Pages
1. Buat repositori baru di GitHub bernama `halaqahqu-alwahdah`.
2. Unggah seluruh struktur folder (`index.html`, `css/`, `js/`, `firestore.rules`, `README.md`) ke branch `main`.
3. Buka menu **Settings** -> **Pages** pada repositori GitHub Anda.
4. Pada bagian **Build and deployment**, pilih **Deploy from a branch**, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
5. Aplikasi siap diakses melalui `https://<username-github>.github.io/halaqahqu-alwahdah/`.
