/**
 * Database Resmi Pangkat, Golongan/Ruang, dan Jabatan Pegawai Negeri Sipil (PNS) & PPPK
 * Berdasarkan PP No. 99 Tahun 2000 jo. PP No. 12 Tahun 2002 dan Regulasi BKN / Kemdikbudristek
 * Diurutkan secara sistematis dan hierarkis mulai dari:
 * TINGKAT BAWAH (Golongan I/a) hingga TINGKAT ATAS / TERTINGGI (Golongan IV/e)
 */

export interface PangkatPnsItem {
  golongan: string;     // e.g. 'I/a', 'IV/b'
  pangkat: string;      // e.g. 'Juru Muda', 'Pembina Tingkat I'
  label: string;        // e.g. 'Pembina Tingkat I (IV/b)'
  kategori: string;     // e.g. 'Golongan IV (Pembina) - Tingkat Atas'
  tingkatKualifikasi: string; // e.g. 'Lulusan SD / SMP / SMA / S-1 / S-2 / S-3 / Pejabat Tinggi'
  urutanTingkat: number; // 1 (terbawah) s.d 17 (teratas)
  tingkatKelompok: 'Tingkat Bawah' | 'Tingkat Menengah Bawah' | 'Tingkat Menengah Atas' | 'Tingkat Atas';
}

export const DAFTAR_PANGKAT_PNS: PangkatPnsItem[] = [
  // ==========================================
  // GOLONGAN I (JURU) - TINGKAT BAWAH (1 s.d 4)
  // ==========================================
  {
    golongan: 'I/a',
    pangkat: 'Juru Muda',
    label: 'Juru Muda (I/a)',
    kategori: 'Golongan I (Juru) - Tingkat Bawah',
    tingkatKualifikasi: 'Lulusan SD / Paket A',
    urutanTingkat: 1,
    tingkatKelompok: 'Tingkat Bawah',
  },
  {
    golongan: 'I/b',
    pangkat: 'Juru Muda Tingkat I',
    label: 'Juru Muda Tingkat I (I/b)',
    kategori: 'Golongan I (Juru) - Tingkat Bawah',
    tingkatKualifikasi: 'Lulusan SD / Paket A (Masa Kerja)',
    urutanTingkat: 2,
    tingkatKelompok: 'Tingkat Bawah',
  },
  {
    golongan: 'I/c',
    pangkat: 'Juru',
    label: 'Juru (I/c)',
    kategori: 'Golongan I (Juru) - Tingkat Bawah',
    tingkatKualifikasi: 'Lulusan SMP / MTs / Paket B',
    urutanTingkat: 3,
    tingkatKelompok: 'Tingkat Bawah',
  },
  {
    golongan: 'I/d',
    pangkat: 'Juru Tingkat I',
    label: 'Juru Tingkat I (I/d)',
    kategori: 'Golongan I (Juru) - Tingkat Bawah',
    tingkatKualifikasi: 'Lulusan SMP / MTs (Masa Kerja)',
    urutanTingkat: 4,
    tingkatKelompok: 'Tingkat Bawah',
  },

  // ==========================================
  // GOLONGAN II (PENGATUR) - TINGKAT MENENGAH BAWAH (5 s.d 8)
  // ==========================================
  {
    golongan: 'II/a',
    pangkat: 'Pengatur Muda',
    label: 'Pengatur Muda (II/a)',
    kategori: 'Golongan II (Pengatur) - Tingkat Menengah Bawah',
    tingkatKualifikasi: 'Lulusan SMA / SMK / Madrasah Aliyah / D-I',
    urutanTingkat: 5,
    tingkatKelompok: 'Tingkat Menengah Bawah',
  },
  {
    golongan: 'II/b',
    pangkat: 'Pengatur Muda Tingkat I',
    label: 'Pengatur Muda Tingkat I (II/b)',
    kategori: 'Golongan II (Pengatur) - Tingkat Menengah Bawah',
    tingkatKualifikasi: 'Lulusan Diploma II (D-II)',
    urutanTingkat: 6,
    tingkatKelompok: 'Tingkat Menengah Bawah',
  },
  {
    golongan: 'II/c',
    pangkat: 'Pengatur',
    label: 'Pengatur (II/c)',
    kategori: 'Golongan II (Pengatur) - Tingkat Menengah Bawah',
    tingkatKualifikasi: 'Lulusan Diploma III (D-III) / Sarjana Muda',
    urutanTingkat: 7,
    tingkatKelompok: 'Tingkat Menengah Bawah',
  },
  {
    golongan: 'II/d',
    pangkat: 'Pengatur Tingkat I',
    label: 'Pengatur Tingkat I (II/d)',
    kategori: 'Golongan II (Pengatur) - Tingkat Menengah Bawah',
    tingkatKualifikasi: 'Pengatur Lanjutan / Staf Senior Tingkat Terampil',
    urutanTingkat: 8,
    tingkatKelompok: 'Tingkat Menengah Bawah',
  },

  // ==========================================
  // GOLONGAN III (PENATA) - TINGKAT MENENGAH ATAS / AHLI (9 s.d 12)
  // ==========================================
  {
    golongan: 'III/a',
    pangkat: 'Penata Muda',
    label: 'Penata Muda (III/a)',
    kategori: 'Golongan III (Penata) - Tingkat Pertama / Sarjana S-1',
    tingkatKualifikasi: 'Lulusan Sarjana (S-1) / Diploma IV (D-IV) - Guru Ahli Pertama',
    urutanTingkat: 9,
    tingkatKelompok: 'Tingkat Menengah Atas',
  },
  {
    golongan: 'III/b',
    pangkat: 'Penata Muda Tingkat I',
    label: 'Penata Muda Tingkat I (III/b)',
    kategori: 'Golongan III (Penata) - Tingkat Pertama / Magister S-2',
    tingkatKualifikasi: 'Lulusan Magister (S-2) / Profesi / Guru Ahli Pertama',
    urutanTingkat: 10,
    tingkatKelompok: 'Tingkat Menengah Atas',
  },
  {
    golongan: 'III/c',
    pangkat: 'Penata',
    label: 'Penata (III/c)',
    kategori: 'Golongan III (Penata) - Tingkat Muda / Lanjutan',
    tingkatKualifikasi: 'Lulusan Doktor (S-3) / Guru Ahli Muda',
    urutanTingkat: 11,
    tingkatKelompok: 'Tingkat Menengah Atas',
  },
  {
    golongan: 'III/d',
    pangkat: 'Penata Tingkat I',
    label: 'Penata Tingkat I (III/d)',
    kategori: 'Golongan III (Penata) - Tingkat Muda Senior',
    tingkatKualifikasi: 'Guru Ahli Muda Senior / Penata Senior',
    urutanTingkat: 12,
    tingkatKelompok: 'Tingkat Menengah Atas',
  },

  // ==========================================
  // GOLONGAN IV (PEMBINA) - TINGKAT ATAS / PANGKAT TERTINGGI (13 s.d 17)
  // ==========================================
  {
    golongan: 'IV/a',
    pangkat: 'Pembina',
    label: 'Pembina (IV/a)',
    kategori: 'Golongan IV (Pembina) - Tingkat Atas',
    tingkatKualifikasi: 'Guru Ahli Madya / Kepala Sekolah',
    urutanTingkat: 13,
    tingkatKelompok: 'Tingkat Atas',
  },
  {
    golongan: 'IV/b',
    pangkat: 'Pembina Tingkat I',
    label: 'Pembina Tingkat I (IV/b)',
    kategori: 'Golongan IV (Pembina) - Tingkat Atas',
    tingkatKualifikasi: 'Guru Ahli Madya Senior / Kepala Sekolah Senior',
    urutanTingkat: 14,
    tingkatKelompok: 'Tingkat Atas',
  },
  {
    golongan: 'IV/c',
    pangkat: 'Pembina Utama Muda',
    label: 'Pembina Utama Muda (IV/c)',
    kategori: 'Golongan IV (Pembina) - Tingkat Atas',
    tingkatKualifikasi: 'Guru Ahli Madya Utama / Pengawas Sekolah',
    urutanTingkat: 15,
    tingkatKelompok: 'Tingkat Atas',
  },
  {
    golongan: 'IV/d',
    pangkat: 'Pembina Utama Madya',
    label: 'Pembina Utama Madya (IV/d)',
    kategori: 'Golongan IV (Pembina) - Tingkat Atas / Pimpinan Tinggi',
    tingkatKualifikasi: 'Guru Ahli Utama / Pejabat Pimpinan Tinggi',
    urutanTingkat: 16,
    tingkatKelompok: 'Tingkat Atas',
  },
  {
    golongan: 'IV/e',
    pangkat: 'Pembina Utama',
    label: 'Pembina Utama (IV/e)',
    kategori: 'Golongan IV (Pembina) - Tingkat Tertinggi PNS Nasional',
    tingkatKualifikasi: 'Guru Ahli Utama Senior / Pangkat Tertinggi ASN',
    urutanTingkat: 17,
    tingkatKelompok: 'Tingkat Atas',
  },
];

/**
 * Daftar Golongan PPPK (Pegawai Pemerintah dengan Perjanjian Kerja)
 * Mulai dari jenjang kualifikasi terendah s/d jenjang tertinggi
 */
export interface GolonganPppkItem {
  golongan: string;
  label: string;
  kualifikasiPendidikan: string;
}

export const DAFTAR_GOLONGAN_PPPK: GolonganPppkItem[] = [
  { golongan: 'I', label: 'Golongan I (SD)', kualifikasiPendidikan: 'Pendidikan SD' },
  { golongan: 'IV', label: 'Golongan IV (SMP)', kualifikasiPendidikan: 'Pendidikan SMP' },
  { golongan: 'V', label: 'Golongan V (SMA/SMK)', kualifikasiPendidikan: 'Pendidikan SLTA / SMA / SMK' },
  { golongan: 'VII', label: 'Golongan VII (D-III)', kualifikasiPendidikan: 'Pendidikan Diploma III' },
  { golongan: 'IX', label: 'Golongan IX (S-1 / D-IV - Standar Guru PPPK)', kualifikasiPendidikan: 'Sarjana S-1 / Diploma IV' },
  { golongan: 'X', label: 'Golongan X (Magister S-2 / Profesi)', kualifikasiPendidikan: 'Magister S-2 / Profesi' },
  { golongan: 'XI', label: 'Golongan XI (Doktor S-3)', kualifikasiPendidikan: 'Doktor S-3' },
];

/**
 * Jenjang Jabatan PNS & ASN Lengkap
 * Diurutkan secara hierarkis dari TINGKAT BAWAH (Pelaksana) s/d TINGKAT ATAS (Madya/Utama/Pimpinan)
 */
export interface JabatanAsnItem {
  namaJabatan: string;
  kelompok: string;
  tingkat: string;
  standarGolongan: string;
  urutan: number; // 1 (terbawah) s.d 20+ (teratas)
}

export const DAFTAR_JABATAN_GURU_ASN: JabatanAsnItem[] = [
  // 1. TINGKAT BAWAH / PELAKSANA & ADMINISTRASI (Golongan I - II)
  {
    namaJabatan: 'Pengadministrasi Umum',
    kelompok: '1. Tingkat Bawah (Pelaksana Administrasi)',
    tingkat: 'Tingkat Bawah / Pelaksana',
    standarGolongan: 'I/a - II/a',
    urutan: 1,
  },
  {
    namaJabatan: 'Petugas Layanan Khusus / Pramubakti',
    kelompok: '1. Tingkat Bawah (Pelaksana Administrasi)',
    tingkat: 'Tingkat Bawah / Pelaksana',
    standarGolongan: 'I/a - I/d',
    urutan: 2,
  },
  {
    namaJabatan: 'Pengadministrasi Perkantoran / Layanan',
    kelompok: '1. Tingkat Bawah (Pelaksana Administrasi)',
    tingkat: 'Tingkat Pelaksana Administrasi',
    standarGolongan: 'II/a - II/d',
    urutan: 3,
  },
  {
    namaJabatan: 'Pengadministrasi Kepegawaian',
    kelompok: '1. Tingkat Bawah (Pelaksana Administrasi)',
    tingkat: 'Tingkat Pelaksana Kepegawaian',
    standarGolongan: 'II/a - II/d',
    urutan: 4,
  },
  {
    namaJabatan: 'Pengadministrasi Sarana dan Prasarana',
    kelompok: '1. Tingkat Bawah (Pelaksana Administrasi)',
    tingkat: 'Tingkat Pelaksana Sarpras',
    standarGolongan: 'II/a - II/d',
    urutan: 5,
  },
  {
    namaJabatan: 'Bendahara Pengeluaran Pembantu',
    kelompok: '1. Tingkat Bawah (Pelaksana Administrasi)',
    tingkat: 'Tingkat Pelaksana Keuangan',
    standarGolongan: 'II/c - III/b',
    urutan: 6,
  },
  {
    namaJabatan: 'Pranata Laboratorium Pendidikan Terampil',
    kelompok: '1. Tingkat Bawah (Pelaksana Administrasi)',
    tingkat: 'Tingkat Pelaksana Terampil',
    standarGolongan: 'II/c - II/d',
    urutan: 7,
  },
  {
    namaJabatan: 'Pustakawan Terampil',
    kelompok: '1. Tingkat Bawah (Pelaksana Administrasi)',
    tingkat: 'Tingkat Pelaksana Terampil',
    standarGolongan: 'II/c - II/d',
    urutan: 8,
  },
  {
    namaJabatan: 'Pranata Komputer Terampil',
    kelompok: '1. Tingkat Bawah (Pelaksana Administrasi)',
    tingkat: 'Tingkat Pelaksana Terampil TIK',
    standarGolongan: 'II/c - II/d',
    urutan: 9,
  },

  // 2. TINGKAT MENENGAH: FUNGSIONAL AHLI PERTAMA (Golongan III/a - III/b / PPPK IX)
  {
    namaJabatan: 'Guru Ahli Pertama',
    kelompok: '2. Tingkat Menengah (Ahli Pertama - Gol. III/a-III/b)',
    tingkat: 'Tingkat Pertama (Gol. III/a - III/b / PPPK IX)',
    standarGolongan: 'III/a, III/b, PPPK IX',
    urutan: 10,
  },
  {
    namaJabatan: 'Guru Ahli Pertama - Bimbingan Konseling (BK)',
    kelompok: '2. Tingkat Menengah (Ahli Pertama - Gol. III/a-III/b)',
    tingkat: 'Tingkat Pertama (Gol. III/a - III/b / PPPK IX)',
    standarGolongan: 'III/a, III/b, PPPK IX',
    urutan: 11,
  },
  {
    namaJabatan: 'Pranata Komputer Ahli Pertama',
    kelompok: '2. Tingkat Menengah (Ahli Pertama - Gol. III/a-III/b)',
    tingkat: 'Tingkat Pertama',
    standarGolongan: 'III/a - III/b',
    urutan: 12,
  },
  {
    namaJabatan: 'Pustakawan Ahli Pertama',
    kelompok: '2. Tingkat Menengah (Ahli Pertama - Gol. III/a-III/b)',
    tingkat: 'Tingkat Pertama',
    standarGolongan: 'III/a - III/b',
    urutan: 13,
  },

  // 3. TINGKAT LANJUTAN: FUNGSIONAL AHLI MUDA (Golongan III/c - III/d / PPPK X)
  {
    namaJabatan: 'Guru Ahli Muda',
    kelompok: '3. Tingkat Lanjutan (Ahli Muda - Gol. III/c-III/d)',
    tingkat: 'Tingkat Muda (Gol. III/c - III/d / PPPK X)',
    standarGolongan: 'III/c, III/d, PPPK X',
    urutan: 14,
  },
  {
    namaJabatan: 'Guru Ahli Muda - Bimbingan Konseling (BK)',
    kelompok: '3. Tingkat Lanjutan (Ahli Muda - Gol. III/c-III/d)',
    tingkat: 'Tingkat Muda',
    standarGolongan: 'III/c, III/d',
    urutan: 15,
  },
  {
    namaJabatan: 'Kepala Subbagian Tata Usaha (KTU)',
    kelompok: '3. Tingkat Lanjutan (Ahli Muda - Gol. III/c-III/d)',
    tingkat: 'Struktural / Manajerial TU',
    standarGolongan: 'III/c - III/d',
    urutan: 16,
  },

  // 4. TINGKAT ATAS: FUNGSIONAL AHLI MADYA & TUGAS TAMBAHAN (Golongan IV/a - IV/c)
  {
    namaJabatan: 'Guru Ahli Madya',
    kelompok: '4. Tingkat Atas (Ahli Madya & Pimpinan - Gol. IV/a-IV/c)',
    tingkat: 'Tingkat Madya (Gol. IV/a - IV/c)',
    standarGolongan: 'IV/a, IV/b, IV/c',
    urutan: 17,
  },
  {
    namaJabatan: 'Kepala Sekolah (Guru dengan Tugas Tambahan)',
    kelompok: '4. Tingkat Atas (Ahli Madya & Pimpinan - Gol. IV/a-IV/c)',
    tingkat: 'Pimpinan Satuan Pendidikan',
    standarGolongan: 'IV/a, IV/b, IV/c',
    urutan: 18,
  },
  {
    namaJabatan: 'Wakil Kepala Sekolah Bidang Kurikulum',
    kelompok: '4. Tingkat Atas (Ahli Madya & Pimpinan - Gol. IV/a-IV/c)',
    tingkat: 'Manajerial Sekolah',
    standarGolongan: 'III/c - IV/b',
    urutan: 19,
  },
  {
    namaJabatan: 'Wakil Kepala Sekolah Bidang Kesiswaan',
    kelompok: '4. Tingkat Atas (Ahli Madya & Pimpinan - Gol. IV/a-IV/c)',
    tingkat: 'Manajerial Sekolah',
    standarGolongan: 'III/c - IV/b',
    urutan: 20,
  },
  {
    namaJabatan: 'Wakil Kepala Sekolah Bidang Sarana & Prasarana',
    kelompok: '4. Tingkat Atas (Ahli Madya & Pimpinan - Gol. IV/a-IV/c)',
    tingkat: 'Manajerial Sekolah',
    standarGolongan: 'III/c - IV/b',
    urutan: 21,
  },
  {
    namaJabatan: 'Wakil Kepala Sekolah Bidang Humas',
    kelompok: '4. Tingkat Atas (Ahli Madya & Pimpinan - Gol. IV/a-IV/c)',
    tingkat: 'Manajerial Sekolah',
    standarGolongan: 'III/c - IV/b',
    urutan: 22,
  },
  {
    namaJabatan: 'Pengawas Sekolah Ahli Madya',
    kelompok: '4. Tingkat Atas (Ahli Madya & Pimpinan - Gol. IV/a-IV/c)',
    tingkat: 'Fungsional Pengawas',
    standarGolongan: 'IV/a - IV/c',
    urutan: 23,
  },

  // 5. TINGKAT TERTINGGI: FUNGSIONAL AHLI UTAMA (Golongan IV/d - IV/e)
  {
    namaJabatan: 'Guru Ahli Utama',
    kelompok: '5. Tingkat Tertinggi (Ahli Utama - Gol. IV/d-IV/e)',
    tingkat: 'Tingkat Utama (Gol. IV/d - IV/e)',
    standarGolongan: 'IV/d, IV/e',
    urutan: 24,
  },
  {
    namaJabatan: 'Pengawas Sekolah Ahli Utama',
    kelompok: '5. Tingkat Tertinggi (Ahli Utama - Gol. IV/d-IV/e)',
    tingkat: 'Fungsional Pengawas Utama',
    standarGolongan: 'IV/d, IV/e',
    urutan: 25,
  },
];

/**
 * Pilihan Standar Jabatan Verifikator Kehadiran / Kepegawaian
 */
export const DAFTAR_JABATAN_VERIFIKATOR = [
  'Kepala Tata Usaha / Pengelola Kepegawaian',
  'Kepala Subbagian Tata Usaha',
  'Pengelola Kepegawaian Satuan Pendidikan',
  'Petugas Verifikator Presensi & Disiplin ASN',
  'Wakil Kepala Sekolah Bidang Kurikulum',
  'Wakil Kepala Sekolah Bidang Kesiswaan',
  'Penata Administrasi Kepegawaian',
  'Pengadministrasi Perkantoran / Layanan',
];

/**
 * Mencari Pangkat PNS berdasarkan kode golongan (e.g. 'IV/b' -> 'Pembina Tingkat I (IV/b)')
 */
export function findPangkatPnsByGolongan(golongan: string): PangkatPnsItem | undefined {
  if (!golongan) return undefined;
  const clean = golongan.trim().toUpperCase();
  return DAFTAR_PANGKAT_PNS.find(item => item.golongan.toUpperCase() === clean);
}

/**
 * Mendapatkan saran jabatan PNS berdasarkan kode golongan
 */
export function suggestJabatanByGolongan(golongan: string): string {
  if (!golongan) return 'Guru Ahli Pertama';
  const clean = golongan.trim().toUpperCase();
  if (clean === 'IV/E' || clean === 'IV/D') {
    return 'Guru Ahli Utama';
  }
  if (clean.startsWith('IV/')) {
    return 'Guru Ahli Madya';
  }
  if (clean === 'III/C' || clean === 'III/D') {
    return 'Guru Ahli Muda';
  }
  if (clean === 'III/A' || clean === 'III/B' || clean === 'IX') {
    return 'Guru Ahli Pertama';
  }
  if (clean.startsWith('II/')) {
    return 'Pengadministrasi Perkantoran / Layanan';
  }
  if (clean.startsWith('I/')) {
    return 'Pengadministrasi Umum';
  }
  return 'Guru Mata Pelajaran';
}

/**
 * Format string label lengkap dari pangkat dan golongan
 */
export function formatPangkatDanGolongan(pangkat: string, golongan: string): string {
  if (!pangkat) return golongan || '';
  if (!golongan) return pangkat || '';
  if (pangkat.includes(golongan)) return pangkat;
  return `${pangkat} (${golongan})`;
}
