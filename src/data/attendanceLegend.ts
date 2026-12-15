export interface AttendanceLegendItem {
  code: string;
  label: string;
  category: 'Kehadiran & Rekap' | 'Keterlambatan & Presensi' | 'Ketidakhadiran & Izin' | 'Cuti Pegawai' | 'Dinas Luar & Lapangan' | 'Diklat, Pelatihan & Rapat' | 'Keadaan Kahar & Khusus';
  description: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  keteranganPotongan?: string;
}

export const ATTENDANCE_LEGEND_CATEGORIES = [
  'Semua',
  'Kehadiran & Rekap',
  'Keterlambatan & Presensi',
  'Ketidakhadiran & Izin',
  'Cuti Pegawai',
  'Dinas Luar & Lapangan',
  'Diklat, Pelatihan & Rapat',
  'Keadaan Kahar & Khusus',
] as const;

export const ATTENDANCE_LEGEND_ITEMS: AttendanceLegendItem[] = [
  // 1. Kehadiran & Rekap
  {
    code: 'HK',
    label: 'Jumlah hari kerja',
    category: 'Kehadiran & Rekap',
    description: 'Total hari kerja efektif dalam 1 bulan kalender berjalan (dikurangi libur resmi & akhir pekan).',
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-800',
    badgeBorder: 'border-slate-300',
  },
  {
    code: 'Y',
    label: 'Hadir ke kantor',
    category: 'Kehadiran & Rekap',
    description: 'Pegawai hadir di kantor dan melakukan presensi datang serta pulang sesuai jam kerja kedinasan.',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700 font-bold',
    badgeBorder: 'border-emerald-300',
    keteranganPotongan: 'Tidak ada potongan (Hadir Penuh)',
  },
  {
    code: 'TOL5',
    label: 'Toleransi 5 Hari / Pengganti',
    category: 'Kehadiran & Rekap',
    description: 'Dispensasi toleransi presensi 5 hari kerja atau jam kerja pengganti sesuai ketentuan instansi.',
    badgeBg: 'bg-teal-50',
    badgeText: 'text-teal-700 font-semibold',
    badgeBorder: 'border-teal-300',
  },

  // 2. Keterlambatan & Presensi Khusus
  {
    code: 'T',
    label: 'Terlambat',
    category: 'Keterlambatan & Presensi',
    description: 'Pegawai datang melewati batas jam masuk dinas yang telah ditetapkan (dikenakan perhitungan denda per menit).',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-800 font-bold',
    badgeBorder: 'border-amber-300',
    keteranganPotongan: 'Dipotong sesuai tarif per menit keterlambatan',
  },
  {
    code: 'PC',
    label: 'Pulang Cepat',
    category: 'Keterlambatan & Presensi',
    description: 'Pegawai pulang sebelum jam kepulangan resmi tanpa surat izin yang sah.',
    badgeBg: 'bg-orange-50',
    badgeText: 'text-orange-800 font-bold',
    badgeBorder: 'border-orange-300',
    keteranganPotongan: 'Dipotong proporsional jam kepulangan',
  },
  {
    code: 'TAD',
    label: 'Tidak Absen Datang',
    category: 'Keterlambatan & Presensi',
    description: 'Pegawai tidak melakukan tap/presensi masuk pagi hari (hanya presensi pulang tercatat).',
    badgeBg: 'bg-rose-50',
    badgeText: 'text-rose-700 font-bold',
    badgeBorder: 'border-rose-300',
    keteranganPotongan: 'Dipotong 0,7% per kejadian',
  },
  {
    code: 'TAP',
    label: 'Tidak Absen Pulang',
    category: 'Keterlambatan & Presensi',
    description: 'Pegawai tidak melakukan tap/presensi kepulangan sore hari (hanya presensi datang tercatat).',
    badgeBg: 'bg-pink-50',
    badgeText: 'text-pink-700 font-bold',
    badgeBorder: 'border-pink-300',
    keteranganPotongan: 'Dipotong 0,7% per kejadian',
  },
  {
    code: 'ET',
    label: 'Jumlah Tidak Absen Datang dan Telat',
    category: 'Keterlambatan & Presensi',
    description: 'Akumulasi total pelanggaran gabungan antara Tidak Absen Datang (TAD) dan Terlambat Masuk (T).',
    badgeBg: 'bg-red-50',
    badgeText: 'text-red-700 font-bold',
    badgeBorder: 'border-red-300',
    keteranganPotongan: 'Akumulasi pemotongan gabungan',
  },
  {
    code: 'EPC',
    label: 'Jumlah Tidak Absen Pulang dan Pulang Cepat',
    category: 'Keterlambatan & Presensi',
    description: 'Akumulasi total pelanggaran gabungan antara Tidak Absen Pulang (TAP) dan Pulang Cepat (PC).',
    badgeBg: 'bg-rose-50',
    badgeText: 'text-rose-800 font-bold',
    badgeBorder: 'border-rose-300',
    keteranganPotongan: 'Akumulasi pemotongan gabungan',
  },
  {
    code: 'V',
    label: 'Lupa absen datang dan/atau pulang',
    category: 'Keterlambatan & Presensi',
    description: 'Pegawai hadir di kantor namun lupa melakukan tapping presensi mesin/sistem (disertai berita acara/SPTJM).',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700 font-semibold',
    badgeBorder: 'border-amber-300',
  },
  {
    code: 'LA',
    label: 'Lupa Absen Masuk+Pulang',
    category: 'Keterlambatan & Presensi',
    description: 'Pegawai hadir seharian penuh namun tidak melakukan presensi datang maupun pulang sama sekali.',
    badgeBg: 'bg-purple-50',
    badgeText: 'text-purple-700 font-semibold',
    badgeBorder: 'border-purple-300',
  },

  // 3. Ketidakhadiran & Izin
  {
    code: 'X',
    label: 'Tidak masuk kerja tanpa keterangan',
    category: 'Ketidakhadiran & Izin',
    description: 'Pegawai tidak hadir di kantor dan tidak memiliki surat izin, sakit, maupun cuti resmi (Alpa / Mangkir).',
    badgeBg: 'bg-red-100',
    badgeText: 'text-red-800 font-black',
    badgeBorder: 'border-red-400',
    keteranganPotongan: 'Dipotong 2,0% per hari tidak masuk kerja',
  },
  {
    code: 'I',
    label: 'Tidak Masuk Kerja Dengan Keterangan',
    category: 'Ketidakhadiran & Izin',
    description: 'Pegawai berhalangan hadir dengan surat permohonan izin resmi yang telah disetujui atasan langsung.',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-700 font-semibold',
    badgeBorder: 'border-blue-300',
  },
  {
    code: 'S',
    label: 'Sakit',
    category: 'Ketidakhadiran & Izin',
    description: 'Pegawai tidak dapat masuk kerja karena sakit dengan melampirkan Surat Keterangan Sakit dari Dokter/Faskes.',
    badgeBg: 'bg-cyan-50',
    badgeText: 'text-cyan-700 font-semibold',
    badgeBorder: 'border-cyan-300',
  },
  {
    code: 'P5',
    label: 'Izin Meninggalkan Kantor',
    category: 'Ketidakhadiran & Izin',
    description: 'Pegawai meninggalkan kantor selama jam dinas untuk urusan kedinasan mendesak/izin dinas per jam.',
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-700 font-medium',
    badgeBorder: 'border-sky-300',
  },
  {
    code: 'XL',
    label: 'Pegawai Shift tidak masuk dan potensi Libur',
    category: 'Ketidakhadiran & Izin',
    description: 'Pegawai dengan sistem jadwal kerja bergilir/shift yang off sesuai jadwal atau pergantian hari libur.',
    badgeBg: 'bg-slate-50',
    badgeText: 'text-slate-600',
    badgeBorder: 'border-slate-300',
  },
  {
    code: 'DSJ',
    label: 'Diberhentikan Sementara dari Jabatan',
    category: 'Ketidakhadiran & Izin',
    description: 'Status pegawai yang diberhentikan sementara dari jabatannya sesuai SK pejabat pembina kepegawaian.',
    badgeBg: 'bg-zinc-100',
    badgeText: 'text-zinc-800 font-semibold',
    badgeBorder: 'border-zinc-400',
  },

  // 4. Cuti Pegawai
  {
    code: 'CS',
    label: 'Cuti Sakit',
    category: 'Cuti Pegawai',
    description: 'Cuti yang diberikan kepada ASN/pegawai karena sakit lebih dari batas toleransi izin biasa.',
    badgeBg: 'bg-cyan-50',
    badgeText: 'text-cyan-800 font-semibold',
    badgeBorder: 'border-cyan-300',
  },
  {
    code: 'CT',
    label: 'Cuti Tahunan',
    category: 'Cuti Pegawai',
    description: 'Hak cuti tahunan pegawai ASN (maksimal 12 hari kerja per tahun sesuai peraturan BKN).',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-800 font-semibold',
    badgeBorder: 'border-emerald-300',
  },
  {
    code: 'CAP',
    label: 'Cuti Alasan Penting',
    category: 'Cuti Pegawai',
    description: 'Cuti karena keluarga inti sakit keras/meninggal, melangsungkan pernikahan, atau musibah berat.',
    badgeBg: 'bg-indigo-50',
    badgeText: 'text-indigo-700 font-semibold',
    badgeBorder: 'border-indigo-300',
  },
  {
    code: 'CM',
    label: 'Cuti Melahirkan',
    category: 'Cuti Pegawai',
    description: 'Cuti persalinan untuk kelahiran anak pertama s/d ketiga bagi pegawai wanita selama 3 bulan.',
    badgeBg: 'bg-fuchsia-50',
    badgeText: 'text-fuchsia-700 font-semibold',
    badgeBorder: 'border-fuchsia-300',
  },
  {
    code: 'CBSR',
    label: 'Cuti Besar',
    category: 'Cuti Pegawai',
    description: 'Cuti besar yang diberikan setelah masa kerja terus-menerus selama minimal 5 tahun (sampai 3 bulan).',
    badgeBg: 'bg-violet-50',
    badgeText: 'text-violet-700 font-semibold',
    badgeBorder: 'border-violet-300',
  },
  {
    code: 'CLTN',
    label: 'Cuti Diluar Tanggungan Negara',
    category: 'Cuti Pegawai',
    description: 'Cuti di luar tanggungan negara karena alasan pribadi mendesak tanpa menerima gaji/tunjangan negara.',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-800 font-medium',
    badgeBorder: 'border-amber-300',
  },
  {
    code: 'MPP',
    label: 'Masa Persiapan Pensiun',
    category: 'Cuti Pegawai',
    description: 'Bebas tugas kedinasan maksimal 1 tahun sebelum mencapai batas usia pensiun (BUP) ASN.',
    badgeBg: 'bg-stone-100',
    badgeText: 'text-stone-700 font-semibold',
    badgeBorder: 'border-stone-400',
  },

  // 5. Dinas Luar & Lapangan
  {
    code: 'DL',
    label: 'Dinas Luar',
    category: 'Dinas Luar & Lapangan',
    description: 'Pelaksanaan tugas kedinasan di luar kantor berdasarkan Surat Perintah Tugas (SPT) resmi.',
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-800 font-bold',
    badgeBorder: 'border-sky-300',
  },
  {
    code: 'DLDK-P',
    label: 'Perjalanan Dinas Dalam Kota',
    category: 'Dinas Luar & Lapangan',
    description: 'Tugas dinas penuh waktu sehari penuh di wilayah dalam kota/kabupaten unit kerja.',
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-700 font-semibold',
    badgeBorder: 'border-sky-300',
  },
  {
    code: 'DLDK-S',
    label: 'Perjalanan Dinas Dalam Kota Setengah Hari',
    category: 'Dinas Luar & Lapangan',
    description: 'Perjalanan dinas dalam kota berdurasi setengah hari kerja (wajib presensi datang atau pulang).',
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-700 font-semibold',
    badgeBorder: 'border-sky-300',
  },
  {
    code: 'DLLK',
    label: 'Perjalanan Dinas Luar Kota Penuh',
    category: 'Dinas Luar & Lapangan',
    description: 'Perjalanan dinas ke luar wilayah kota/kabupaten dengan surat tugas resmi dan SPPD kedinasan.',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-800 font-bold',
    badgeBorder: 'border-blue-300',
  },
  {
    code: 'DLLK-S',
    label: 'Perjalanan Dinas Luar Kota Setengah Hari',
    category: 'Dinas Luar & Lapangan',
    description: 'Perjalanan dinas luar kota singkat berdurasi setengah hari kerja.',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-700 font-medium',
    badgeBorder: 'border-blue-300',
  },
  {
    code: 'DLLN',
    label: 'Perjalanan Dinas Luar Negeri',
    category: 'Dinas Luar & Lapangan',
    description: 'Penugasan resmi mewakili instansi/pemerintah ke luar negeri dengan izin kementerian/gubernur.',
    badgeBg: 'bg-indigo-50',
    badgeText: 'text-indigo-800 font-bold',
    badgeBorder: 'border-indigo-300',
  },
  {
    code: 'DLP',
    label: 'Tugas Lapangan',
    category: 'Dinas Luar & Lapangan',
    description: 'Penugasan monitoring, supervisi, verifikasi fisik, atau pendampingan di lapangan luar kantor.',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700 font-semibold',
    badgeBorder: 'border-emerald-300',
  },
  {
    code: 'KTL',
    label: 'Tugas Lapangan',
    category: 'Dinas Luar & Lapangan',
    description: 'Kegiatan tugas lapangan kedinasan resmi sesuai surat perintah tugas unit pembina.',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700 font-semibold',
    badgeBorder: 'border-emerald-300',
  },
  {
    code: 'KTL-S',
    label: 'Tugas Lapangan Setengah Hari',
    category: 'Dinas Luar & Lapangan',
    description: 'Kegiatan penugasan tugas lapangan berdurasi setengah hari kerja.',
    badgeBg: 'bg-teal-50',
    badgeText: 'text-teal-700 font-semibold',
    badgeBorder: 'border-teal-300',
  },

  // 6. Diklat, Pelatihan & Rapat
  {
    code: 'Tubel',
    label: 'Tugas Belajar',
    category: 'Diklat, Pelatihan & Rapat',
    description: 'Penugasan belajar jenjang diploma/sarjana/pascasarjana yang dibiayai beasiswa atau mandiri resmi.',
    badgeBg: 'bg-purple-50',
    badgeText: 'text-purple-800 font-semibold',
    badgeBorder: 'border-purple-300',
  },
  {
    code: 'TUBEL',
    label: 'Tugas Belajar',
    category: 'Diklat, Pelatihan & Rapat',
    description: 'Status kedinasan Tugas Belajar berdasarkan SK Gubernur / Kepala BKD / Kemendikbud.',
    badgeBg: 'bg-purple-50',
    badgeText: 'text-purple-800 font-semibold',
    badgeBorder: 'border-purple-300',
  },
  {
    code: 'DK',
    label: 'Diklat',
    category: 'Diklat, Pelatihan & Rapat',
    description: 'Pendidikan dan Pelatihan formal kedinasan (Latsar, PIM, Diklat Teknis/Fungsional BPSDM).',
    badgeBg: 'bg-violet-50',
    badgeText: 'text-violet-800 font-semibold',
    badgeBorder: 'border-violet-300',
  },
  {
    code: 'BT',
    label: 'Bimbingan Teknis',
    category: 'Diklat, Pelatihan & Rapat',
    description: 'Bimbingan teknis peningkatan kompetensi pendidik, tenaga kependidikan, atau administrasi sekolah.',
    badgeBg: 'bg-indigo-50',
    badgeText: 'text-indigo-800 font-medium',
    badgeBorder: 'border-indigo-300',
  },
  {
    code: 'TR',
    label: 'Training / Pelatihan',
    category: 'Diklat, Pelatihan & Rapat',
    description: 'Program workshop, kursus singkat, atau pelatihan keahlian vokasional/profesi.',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-700 font-medium',
    badgeBorder: 'border-blue-300',
  },
  {
    code: 'R',
    label: 'Rapat / Seminar / Konferensi',
    category: 'Diklat, Pelatihan & Rapat',
    description: 'Menghadiri rapat kedinasan lintas instansi, seminar nasional/internasional, atau konferensi ilmiah.',
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-800 font-medium',
    badgeBorder: 'border-slate-300',
  },

  // 7. Keadaan Kahar & Khusus
  {
    code: 'KFM-S',
    label: 'Force Majeur Setengah Hari',
    category: 'Keadaan Kahar & Khusus',
    description: 'Kondisi keadaan kahar darurat (bencana alam, banjir, huru-hara, pemadaman listrik total) setengah hari.',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-900 font-semibold',
    badgeBorder: 'border-amber-400',
  },
  {
    code: 'MJ',
    label: 'Force Majeur Penuh',
    category: 'Keadaan Kahar & Khusus',
    description: 'Keadaan kahar sehari penuh yang ditetapkan secara resmi oleh instansi berwenang/pemerintah daerah.',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-900 font-bold',
    badgeBorder: 'border-amber-400',
  },
];

export function getLegendItemByCode(code: string): AttendanceLegendItem | undefined {
  if (!code) return undefined;
  const clean = code.trim().toUpperCase();
  return ATTENDANCE_LEGEND_ITEMS.find((item) => item.code.toUpperCase() === clean);
}

export function searchLegendItems(query: string, category = 'Semua'): AttendanceLegendItem[] {
  const q = query.trim().toLowerCase();
  return ATTENDANCE_LEGEND_ITEMS.filter((item) => {
    const matchesCategory = category === 'Semua' || item.category === category;
    if (!matchesCategory) return false;
    if (!q) return true;
    return (
      item.code.toLowerCase().includes(q) ||
      item.label.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      (item.keteranganPotongan && item.keteranganPotongan.toLowerCase().includes(q))
    );
  });
}
