export const SURAH_LIST = [
  "1. Al-Fatihah", "2. Al-Baqarah", "3. Ali 'Imran", "4. An-Nisa'", "5. Al-Ma'idah",
  "6. Al-An'am", "7. Al-A'raf", "8. Al-Anfal", "9. At-Taubah", "10. Yunus",
  "11. Hud", "12. Yusuf", "13. Ar-Ra'd", "14. Ibrahim", "15. Al-Hijr",
  "16. An-Nahl", "17. Al-Isra'", "18. Al-Kahf", "19. Maryam", "20. Ta-Ha",
  "21. Al-Anbiya'", "22. Al-Hajj", "23. Al-Mu'minun", "24. An-Nur", "25. Al-Furqan",
  "26. Asy-Syu'ara'", "27. An-Naml", "28. Al-Qasas", "29. Al-'Ankabut", "30. Ar-Rum",
  "31. Luqman", "32. As-Sajdah", "33. Al-Ahzab", "34. Saba'", "35. Fatir",
  "36. Ya-Sin", "37. As-Saffat", "38. Sad", "39. Az-Zumar", "40. Ghafir",
  "41. Fussilat", "42. Asy-Syura", "43. Az-Zukhruf", "44. Ad-Dukhan", "45. Al-Jasiyah",
  "46. Al-Ahqaf", "47. Muhammad", "48. Al-Fath", "49. Al-Hujurat", "50. Qaf",
  "51. Az-Zariyat", "52. At-Tur", "53. An-Najm", "54. Al-Qamar", "55. Ar-Rahman",
  "56. Al-Waqi'ah", "57. Al-Hadid", "58. Al-Mujadilah", "59. Al-Hasyr", "60. Al-Mumtahanah",
  "61. As-Saff", "62. Al-Jumu'ah", "63. Al-Munafiqun", "64. At-Tagabun", "65. At-Talaq",
  "66. At-Tahrim", "67. Al-Mulk", "68. Al-Qalam", "69. Al-Haqqah", "70. Al-Ma'arij",
  "71. Nuh", "72. Al-Jinn", "73. Al-Muzzammil", "74. Al-Muddassir", "75. Al-Qiyamah",
  "76. Al-Insan", "77. Al-Mursalat", "78. An-Naba'", "79. An-Nazi'at", "80. 'Abasa",
  "81. At-Takwir", "82. Al-Infitar", "83. Al-Mutaffifin", "84. Al-Insyiqaq", "85. Al-Buruj",
  "86. At-Tariq", "87. Al-A'la", "88. Al-Gasyiyah", "89. Al-Fajr", "90. Al-Balad",
  "91. Asy-Syams", "92. Al-Lail", "93. Ad-Duha", "94. Asy-Syarh", "95. At-Tin",
  "96. Al-'Alaq", "97. Al-Qadr", "98. Al-Bayyinah", "99. Az-Zalzalah", "100. Al-'Adiyat",
  "101. Al-Qari'ah", "102. At-Takasur", "103. Al-'Asr", "104. Al-Humazah", "105. Al-Fil",
  "106. Quraisy", "107. Al-Ma'un", "108. Al-Kausar", "109. Al-Kafirun", "110. An-Nasr",
  "111. Al-Lahab", "112. Al-Ikhlas", "113. Al-Falaq", "114. An-Nas"
];

export const DEMO_USERS = {
  guru: {
    uid: "guru-ahmad",
    name: "Ustadz Ahmad Fauzi, S.Pd.I",
    role: "guru",
    scopeLabel: "Halaqah Abu Bakar (Ust. Ahmad)",
    email: "ahmad.tahfidz@alwahdah-yogya.sch.id"
  },
  musyrif: {
    uid: "musyrif-bilal",
    name: "Ustadz Bilal Hasan",
    role: "musyrif",
    scopeLabel: "Kamar Al-Fatih (Ust. Bilal)",
    email: "bilal.asrama@alwahdah-yogya.sch.id"
  },
  ortu: {
    uid: "ortu-hendra",
    name: "Bapak Hendra Wijaya",
    role: "ortu",
    scopeLabel: "Wali dari Ananda Rayyan Al-Fatih",
    email: "hendra.wali@gmail.com"
  },
  admin: {
    uid: "admin-wahdah",
    name: "Admin Tahfidz Al-Wahdah",
    role: "admin",
    scopeLabel: "SMP Qur'an Al Wahdah Yogyakarta",
    email: "admin@alwahdah-yogya.sch.id"
  }
};

export const INITIAL_SEED_DATA = {
  santri: [
    {
      id: "s-01",
      nama: "Rayyan Al-Fatih",
      kelas: "7A",
      juz: 4.5,
      halaqah: "Halaqah Abu Bakar (Ust. Ahmad)",
      kamar: "Kamar Al-Fatih (Ust. Bilal)",
      wali: "Bapak Hendra Wijaya",
      targetMurojaah: "Juz 29 (Al-Mulk - Al-Qalam) 3x ba'da Maghrib"
    },
    {
      id: "s-02",
      nama: "Zayd bin Haritsah",
      kelas: "7A",
      juz: 3.0,
      halaqah: "Halaqah Abu Bakar (Ust. Ahmad)",
      kamar: "Kamar Al-Fatih (Ust. Bilal)",
      wali: "Bapak Ridwan Kamil",
      targetMurojaah: "An-Naba' ayat 1-40 lancar tanpa jeda"
    },
    {
      id: "s-03",
      nama: "Naufal Azzam",
      kelas: "8B",
      juz: 6.0,
      halaqah: "Halaqah Abu Bakar (Ust. Ahmad)",
      kamar: "Kamar Al-Fatih (Ust. Bilal)",
      wali: "Ibu Siti Aminah",
      targetMurojaah: "Juz 28 (Al-Mujadilah - Al-Mumtahanah)"
    },
    {
      id: "s-04",
      nama: "Faris Abdurrahman",
      kelas: "8A",
      juz: 5.5,
      halaqah: "Halaqah Umar bin Khattab (Ust. Yusuf)",
      kamar: "Kamar Salahuddin (Ust. Salman)",
      wali: "Bapak Taufiq Hidayat",
      targetMurojaah: "Surah Al-Waqi'ah ayat 1-50"
    }
  ],
  logs: [
    {
      id: "log-101",
      santriId: "s-01",
      santriNama: "Rayyan Al-Fatih",
      tipe: "sekolah",
      tanggal: "2026-12-09",
      surah: "67. Al-Mulk",
      ayat: "1 - 15",
      predikat: "Lancar",
      catatan: "Makhraj huruf halqiyah jelas, mad thabi'i konsisten.",
      targetMurojaah: "Juz 29 (Al-Mulk - Al-Qalam) 3x ba'da Maghrib",
      aktor: "Ustadz Ahmad Fauzi"
    },
    {
      id: "log-102",
      santriId: "s-01",
      santriNama: "Rayyan Al-Fatih",
      tipe: "asrama",
      tanggal: "2026-12-08",
      sesi: "Ba'da Maghrib",
      status: "Tuntas",
      catatan: "Hadir tepat waktu di masjid asrama, hafalan mutqin.",
      aktor: "Ustadz Bilal Hasan"
    },
    {
      id: "log-103",
      santriId: "s-01",
      santriNama: "Rayyan Al-Fatih",
      tipe: "rumah",
      tanggal: "2026-12-06",
      durasi: "30 Menit",
      materi: "Juz 30 (An-Naba' - 'Abasa)",
      catatan: "Disimak Ayah setelah shalat Subuh saat pulang akhir pekan.",
      aktor: "Bapak Hendra Wijaya"
    },
    {
      id: "log-104",
      santriId: "s-02",
      santriNama: "Zayd bin Haritsah",
      tipe: "sekolah",
      tanggal: "2026-12-09",
      surah: "78. An-Naba'",
      ayat: "21 - 40",
      predikat: "Kurang Lancar",
      catatan: "Masih ragu pada perpindahan ayat 31-35, perlu pengulangan di asrama.",
      targetMurojaah: "An-Naba' ayat 1-40 lancar tanpa jeda",
      aktor: "Ustadz Ahmad Fauzi"
    }
  ]
};
