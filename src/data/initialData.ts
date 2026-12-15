import { Employee, DailyAttendance, AttendanceConfig, KopSuratConfig, HolidayItem } from '../types/attendance';

export const DEFAULT_KOP_SURAT: KopSuratConfig = {
  baris1: 'PEMERINTAH PROVINSI JAWA TIMUR',
  baris2: 'DINAS PENDIDIKAN',
  baris3: 'CABANG DINAS PENDIDIKAN WILAYAH SURABAYA',
  namaSekolah: 'SMA NEGERI 9 SURABAYA',
  alamat: 'Jalan Kusuma Bangsa No. 9, Surabaya 60272',
  telepon: 'Telp. (031) 5342123 • Fax. (031) 5342124',
  emailWeb: 'Email: smanixsurabaya@gmail.com • Website: sman9surabaya.sch.id',
  kodeUnitKerja: '10531180295',
  nomorSurat: '800/421.3/SMAN9/IX/2026',
  namaKepalaSekolah: 'Dr. H. Bambang Sudarsono, M.Pd',
  nipKepalaSekolah: '196803151992031005',
  pangkatKepalaSekolah: 'Pembina Tingkat I (IV/b)',
  namaVerifikator: 'Supriyanto, S.Sos',
  nipVerifikator: '197608102006041014',
  jabatanVerifikator: 'Kepala Tata Usaha / Pengelola Kepegawaian',
  kotaSurat: 'Surabaya',
  tanggalSurat: '30 September 2026',
  logoPreset: 'jatim',
  logoKananPreset: 'sekolah',
};

export const DEFAULT_HOLIDAYS: HolidayItem[] = [
  {
    id: 'hol-nas-01',
    date: '2026-01-01',
    name: 'Tahun Baru 2026 Masehi',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Tahun Baru Masehi',
  },
  {
    id: 'hol-nas-02',
    date: '2026-01-16',
    name: 'Isra Mi\'raj Nabi Muhammad SAW',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Peringatan Isra Mi\'raj 1447 H',
  },
  {
    id: 'hol-nas-03',
    date: '2026-02-17',
    name: 'Tahun Baru Imlek 2577 Kongzili',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Tahun Baru Imlek',
  },
  {
    id: 'hol-nas-04',
    date: '2026-03-20',
    name: 'Hari Raya Idul Fitri 1447 H (Hari Ke-1)',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Idul Fitri 1 Syawal 1447 H',
  },
  {
    id: 'hol-nas-05',
    date: '2026-03-21',
    name: 'Hari Raya Idul Fitri 1447 H (Hari Ke-2)',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Idul Fitri 2 Syawal 1447 H',
  },
  {
    id: 'hol-nas-06',
    date: '2026-03-22',
    name: 'Hari Suci Nyepi Tahun Baru Saka 1948',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Hari Suci Nyepi',
  },
  {
    id: 'hol-nas-07',
    date: '2026-04-03',
    name: 'Wafat Yesus Kristus (Jumat Agung)',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Wafat Yesus Kristus',
  },
  {
    id: 'hol-nas-08',
    date: '2026-05-01',
    name: 'Hari Buruh Internasional',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Hari Buruh (May Day)',
  },
  {
    id: 'hol-nas-09',
    date: '2026-05-14',
    name: 'Kenaikan Yesus Kristus',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Peringatan Kenaikan Yesus Kristus',
  },
  {
    id: 'hol-nas-10',
    date: '2026-05-27',
    name: 'Hari Raya Idul Adha 1447 H',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Hari Raya Qurban 10 Dzulhijjah 1447 H',
  },
  {
    id: 'hol-nas-11',
    date: '2026-05-31',
    name: 'Hari Raya Waisak 2570 BE',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Hari Tri Suci Waisak',
  },
  {
    id: 'hol-nas-12',
    date: '2026-06-01',
    name: 'Hari Lahir Pancasila',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Peringatan Hari Lahir Pancasila',
  },
  {
    id: 'hol-nas-13',
    date: '2026-06-16',
    name: 'Tahun Baru Islam 1448 Hijriah',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional 1 Muharram 1448 H',
  },
  {
    id: 'hol-nas-14',
    date: '2026-08-17',
    name: 'Hari Kemerdekaan Republik Indonesia ke-81',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Proklamasi Kemerdekaan RI',
  },
  {
    id: 'hol-nas-15',
    date: '2026-09-04',
    name: 'Maulid Nabi Muhammad SAW (12 Rabiul Awal 1448 H)',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Kelahiran Nabi Muhammad SAW',
  },
  {
    id: 'hol-inst-01',
    date: '2026-09-18',
    name: 'HUT SMA Negeri 9 Surabaya ke-58',
    type: 'INSTITUSIONAL',
    description: 'Dispensasi Libur Peringatan Hari Jadi / Dies Natalis Sekolah',
  },
  {
    id: 'hol-inst-02',
    date: '2026-10-22',
    name: 'Hari Santri Nasional (Dispensasi Pembinaan)',
    type: 'INSTITUSIONAL',
    description: 'Peringatan Hari Santri Nasional Tingkat Cabang Dinas',
  },
  {
    id: 'hol-inst-03',
    date: '2026-11-10',
    name: 'Hari Pahlawan Surabaya (Dispensasi Khusus)',
    type: 'INSTITUSIONAL',
    description: 'Peringatan Hari Pahlawan Nasional di Kota Pahlawan Surabaya',
  },
  {
    id: 'hol-inst-04',
    date: '2026-11-25',
    name: 'Hari Guru Nasional / HUT PGRI ke-81',
    type: 'INSTITUSIONAL',
    description: 'Peringatan Hari Guru Nasional & Upacara Tingkat Provinsi',
  },
  {
    id: 'hol-nas-16',
    date: '2026-12-25',
    name: 'Hari Raya Natal',
    type: 'NASIONAL',
    description: 'Hari Libur Nasional Hari Raya Natal',
  },
];

export const DEFAULT_CONFIG: AttendanceConfig = {
  namaInstansi: 'DINAS PENDIDIKAN PROVINSI JAWA TIMUR',
  namaSubUnit: 'CABANG DINAS PENDIDIKAN WILAYAH SURABAYA - SMAN 9 SURABAYA',
  kodeUnitKerja: '10531180295',
  defaultJamMasuk: '06:45',
  defaultJamPulang: '15:30',
  defaultJamPulangJumat: '15:00',
  jamBukaMasuk: '05:30',
  jamTutupPulang: '18:00',
  zonaWaktu: 'WIB',
  toleransiKeterlambatanMenit: 0,
  tarifPotonganPerMenitRp: 1000,
  potonganTADPersen: 0.7, // 0.7% sesuai regulasi E-Presensi BKD
  potonganTAPPersen: 0.7, // 0.7%
  potonganAlphaPersen: 2.0, // 2.0% per hari
  potonganSenamPersen: 0.5,
  kopSurat: DEFAULT_KOP_SURAT,
  holidays: DEFAULT_HOLIDAYS,
};

// 11 Pegawai Resmi Sesuai Data Usulan Pengguna + Pimpinan
export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'emp-101',
    nip: '197903292025212000',
    nama: 'SUPRIHATIN',
    status: 'PPPK',
    unitKerja: '10531180295 DINAS PENDIDIKAN - CABANG DINAS PENDIDIKAN WILAYAH SURABAYA',
    jabatan: 'Guru Ahli Pertama - Matematika',
    golongan: 'IX',
    jamKerja: 'SEKOLAH 5 HARI_DIKDIK',
    tppNominal: 4200000,
    email: 'suprihatin@sman9sby.sch.id',
    telepon: '081234567801',
  },
  {
    id: 'emp-102',
    nip: '198912062024212000',
    nama: 'WIDIYANTI SIFUNITA SUFIA S.Pd',
    status: 'PPPK',
    unitKerja: '10531180295 DINAS PENDIDIKAN - CABANG DINAS PENDIDIKAN WILAYAH SURABAYA',
    jabatan: 'Guru Ahli Pertama - Bahasa Indonesia',
    golongan: 'IX',
    jamKerja: 'SEKOLAH 5 HARI_DIKDIK',
    tppNominal: 4200000,
    email: 'widiyanti.sifunita@sman9sby.sch.id',
    telepon: '081234567802',
  },
  {
    id: 'emp-103',
    nip: '197702172024211000',
    nama: 'MUHAMAD YUSUF S.T',
    status: 'PPPK',
    unitKerja: '10531180295 DINAS PENDIDIKAN - CABANG DINAS PENDIDIKAN WILAYAH SURABAYA',
    jabatan: 'Guru Ahli Pertama - Informatika / TIK',
    golongan: 'IX',
    jamKerja: 'SEKOLAH 5 HARI_DIKDIK',
    tppNominal: 4200000,
    email: 'muhamad.yusuf@sman9sby.sch.id',
    telepon: '081234567803',
  },
  {
    id: 'emp-1',
    nip: '197811022022212000',
    nama: 'SITTI RAMLAH S.Pd',
    status: 'PPPK',
    unitKerja: '10531180295 DINAS PENDIDIKAN - CABANG DINAS PENDIDIKAN WILAYAH SURABAYA',
    jabatan: 'Guru Ahli Pertama - Kimia',
    golongan: 'IX',
    jamKerja: 'SEKOLAH 5 HARI_DIKDIK',
    tppNominal: 4200000,
    email: 'sitti.ramlah@sman9sby.sch.id',
    telepon: '081234567804',
  },
  {
    id: 'emp-104',
    nip: '199011052024211000',
    nama: 'STEVAN RHAMA ADHITYA S. Pd.',
    status: 'PPPK',
    unitKerja: '10531180295 DINAS PENDIDIKAN - CABANG DINAS PENDIDIKAN WILAYAH SURABAYA',
    jabatan: 'Guru Ahli Pertama - Seni Budaya',
    golongan: 'IX',
    jamKerja: 'SEKOLAH 5 HARI_DIKDIK',
    tppNominal: 4200000,
    email: 'stevan.rhama@sman9sby.sch.id',
    telepon: '081234567805',
  },
  {
    id: 'emp-105',
    nip: '198612202024211000',
    nama: 'TRI SUSANTO SETIAWAN S.Pd.',
    status: 'PPPK',
    unitKerja: '10531180295 DINAS PENDIDIKAN - CABANG DINAS PENDIDIKAN WILAYAH SURABAYA',
    jabatan: 'Guru Ahli Pertama - PJOK',
    golongan: 'IX',
    jamKerja: 'SEKOLAH 5 HARI_DIKDIK',
    tppNominal: 4200000,
    email: 'tri.susanto@sman9sby.sch.id',
    telepon: '081234567806',
  },
  {
    id: 'emp-106',
    nip: '198609152024211000',
    nama: 'CANDRA SEPTIADI S.Sn',
    status: 'PPPK',
    unitKerja: '10531180295 DINAS PENDIDIKAN - CABANG DINAS PENDIDIKAN WILAYAH SURABAYA',
    jabatan: 'Guru Ahli Pertama - Seni Musik',
    golongan: 'IX',
    jamKerja: 'SEKOLAH 5 HARI_DIKDIK',
    tppNominal: 4200000,
    email: 'candra.septiadi@sman9sby.sch.id',
    telepon: '081234567807',
  },
  {
    id: 'emp-107',
    nip: '199605102025212000',
    nama: 'YUSTIN WAHYU AMELIAWATI S.Pd.',
    status: 'PPPK',
    unitKerja: '10531180295 DINAS PENDIDIKAN - CABANG DINAS PENDIDIKAN WILAYAH SURABAYA',
    jabatan: 'Guru Ahli Pertama - Biologi',
    golongan: 'IX',
    jamKerja: 'SEKOLAH 5 HARI_DIKDIK',
    tppNominal: 4200000,
    email: 'yustin.wahyu@sman9sby.sch.id',
    telepon: '081234567808',
  },
  {
    id: 'emp-108',
    nip: '196809302000122000',
    nama: 'TJATUR ROSE DIANY S.Pd.',
    status: 'PNS',
    unitKerja: '10531180295 DINAS PENDIDIKAN - CABANG DINAS PENDIDIKAN WILAYAH SURABAYA',
    jabatan: 'Guru Ahli Madya - Bahasa Inggris',
    golongan: 'IV/a',
    jamKerja: 'SEKOLAH 5 HARI_DIKDIK',
    tppNominal: 5200000,
    email: 'tjatur.rose@sman9sby.sch.id',
    telepon: '081234567809',
  },
  {
    id: 'emp-109',
    nip: '199206032025212000',
    nama: 'JUNIVA BUNGA WIDHO ARISTA S.Pd.',
    status: 'PPPK PW',
    unitKerja: '10531180295 DINAS PENDIDIKAN - CABANG DINAS PENDIDIKAN WILAYAH SURABAYA',
    jabatan: 'Guru Ahli Pertama (PW) - Sejarah',
    golongan: 'IX',
    jamKerja: 'SEKOLAH 5 HARI_DIKDIK',
    tppNominal: 2500000,
    email: 'juniva.bunga@sman9sby.sch.id',
    telepon: '081234567810',
  },
  {
    id: 'emp-110',
    nip: '199406082025211000',
    nama: 'M. ZAINAL ABIDIN S.Pd.',
    status: 'PPPK PW',
    unitKerja: '10531180295 DINAS PENDIDIKAN - CABANG DINAS PENDIDIKAN WILAYAH SURABAYA',
    jabatan: 'Guru Ahli Pertama (PW) - PAI',
    golongan: 'IX',
    jamKerja: 'SEKOLAH 5 HARI_DIKDIK',
    tppNominal: 2500000,
    email: 'zainal.abidin@sman9sby.sch.id',
    telepon: '081234567811',
  },
  {
    id: 'emp-2',
    nip: '196803151992031005',
    nama: 'Dr. H. Bambang Sudarsono, M.Pd',
    status: 'PNS',
    unitKerja: '10531180295 DINAS PENDIDIKAN - CABANG DINAS PENDIDIKAN WILAYAH SURABAYA',
    jabatan: 'Kepala Sekolah (Guru Utama)',
    golongan: 'IV/b',
    jamKerja: 'SEKOLAH 5 HARI_DIKDIK',
    tppNominal: 6500000,
    email: 'bambang.sudarsono@sman9sby.sch.id',
    telepon: '081134567801',
  },
];

// Helper to generate September 2026 attendances with the 11 verified Bukti Izin
export function generateInitialAttendanceMap(): Record<string, Record<string, DailyAttendance>> {
  const map: Record<string, Record<string, DailyAttendance>> = {};

  const year = 2026;
  const month = 9; // September
  const daysInMonth = 30;

  for (const emp of INITIAL_EMPLOYEES) {
    map[emp.id] = {};

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dateObj = new Date(year, month - 1, day);
      const dayOfWeek = dateObj.getDay();

      // Weekend (Sabtu & Minggu)
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        map[emp.id][dateStr] = {
          date: dateStr,
          status: 'LIBUR',
          keterangan: dayOfWeek === 0 ? 'Libur Hari Minggu' : 'Libur Hari Sabtu (5 Hari Kerja)',
        };
        continue;
      }

      // Hari Libur Nasional & Institusional (Non-Working Days)
      const holiday = DEFAULT_HOLIDAYS.find(h => h.date === dateStr);
      if (holiday) {
        map[emp.id][dateStr] = {
          date: dateStr,
          status: 'LIBUR',
          keterangan: `${holiday.type === 'NASIONAL' ? 'Libur Nasional' : 'Libur Institusional'}: ${holiday.name}`,
        };
        continue;
      }

      // 1. SUPRIHATIN (Force Majeur Setengah Hari [Ijin Tidak Absen Masuk] - 8 September)
      if (emp.id === 'emp-101' && day === 8) {
        map[emp.id][dateStr] = {
          date: dateStr,
          status: 'DL_SETENGAH',
          jamDatang: '07:30',
          jamPulang: '15:35',
          polaKerja: emp.jamKerja,
          keterangan: 'Force Majeur Setengah Hari [Ijin Tidak Absen Masuk] - Kendala banjir jalan akses',
          nomorSuratTugas: '800/SPTJM-FM-01/SMAN9/IX/2026',
          hasBukti: true,
          jenisIjin: 'Force Majeur Setengah Hari [Ijin Tidak Absen Masuk]',
          nomorSuratBukti: '800/SPTJM-FM-01/SMAN9/IX/2026',
          statusVerifikasiBukti: 'TERVERIFIKASI',
        };
        continue;
      }

      // 2. WIDIYANTI SIFUNITA SUFIA (Lupa Absen [Ijin Tidak Absen Masuk] - 9 September)
      if (emp.id === 'emp-102' && day === 9) {
        map[emp.id][dateStr] = {
          date: dateStr,
          status: 'HADIR',
          jamDatang: '06:15',
          jamPulang: '15:35',
          polaKerja: emp.jamKerja,
          keterangan: 'Lupa Absen [Ijin Tidak Absen Masuk] - Hadir literasi pagi di kelas',
          nomorSuratTugas: '800/SPTJM-LA-02/SMAN9/IX/2026',
          hasBukti: true,
          jenisIjin: 'Lupa Absen [Ijin Tidak Absen Masuk]',
          nomorSuratBukti: '800/SPTJM-LA-02/SMAN9/IX/2026',
          statusVerifikasiBukti: 'TERVERIFIKASI',
        };
        continue;
      }

      // 3. MUHAMAD YUSUF (Tidak Masuk Kerja Dengan Keterangan - 10 September)
      if (emp.id === 'emp-103' && day === 10) {
        map[emp.id][dateStr] = {
          date: dateStr,
          status: 'IZIN',
          polaKerja: emp.jamKerja,
          keterangan: 'Tidak Masuk Kerja Dengan Keterangan - Izin resmi urusan keluarga di luar kota',
          nomorSuratTugas: '800/IZN-03/SMAN9/IX/2026',
          hasBukti: true,
          jenisIjin: 'Tidak Masuk Kerja Dengan Keterangan',
          nomorSuratBukti: '800/IZN-03/SMAN9/IX/2026',
          statusVerifikasiBukti: 'TERVERIFIKASI',
        };
        continue;
      }

      // 4. SITTI RAMLAH (Force Majeur Penuh - 11 September)
      if (emp.id === 'emp-1' && day === 11) {
        map[emp.id][dateStr] = {
          date: dateStr,
          status: 'IZIN',
          polaKerja: emp.jamKerja,
          keterangan: 'Force Majeur Penuh - Bencana alam lingkungan domisili',
          nomorSuratTugas: '800/SPTJM-FM-04/SMAN9/IX/2026',
          hasBukti: true,
          jenisIjin: 'Force Majeur Penuh',
          nomorSuratBukti: '800/SPTJM-FM-04/SMAN9/IX/2026',
          statusVerifikasiBukti: 'TERVERIFIKASI',
        };
        continue;
      }

      // 5. STEVAN RHAMA ADHITYA (Lupa Absen [Ijin Tidak Absen Pulang] - 14 September)
      if (emp.id === 'emp-104' && day === 14) {
        map[emp.id][dateStr] = {
          date: dateStr,
          status: 'HADIR',
          jamDatang: '06:10',
          jamPulang: '16:30',
          polaKerja: emp.jamKerja,
          keterangan: 'Lupa Absen [Ijin Tidak Absen Pulang] - Pembinaan ekstrakurikuler teater',
          nomorSuratTugas: '800/SPTJM-LA-05/SMAN9/IX/2026',
          hasBukti: true,
          jenisIjin: 'Lupa Absen [Ijin Tidak Absen Pulang]',
          nomorSuratBukti: '800/SPTJM-LA-05/SMAN9/IX/2026',
          statusVerifikasiBukti: 'TERVERIFIKASI',
        };
        continue;
      }

      // 6. TRI SUSANTO SETIAWAN (Tugas Lapangan Setengah Hari [Ijin Tidak Absen Pulang] - 15 September)
      if (emp.id === 'emp-105' && day === 15) {
        map[emp.id][dateStr] = {
          date: dateStr,
          status: 'DL_SETENGAH',
          jamDatang: '06:20',
          jamPulang: '12:30',
          polaKerja: emp.jamKerja,
          keterangan: 'Tugas Lapangan Setengah Hari [Ijin Tidak Absen Pulang] - Pendampingan Atlet O2SN GOR Pancasila',
          nomorSuratTugas: '090/ST-KTL-06/SMAN9/IX/2026',
          hasBukti: true,
          jenisIjin: 'Tugas Lapangan Setengah Hari [Ijin Tidak Absen Pulang]',
          nomorSuratBukti: '090/ST-KTL-06/SMAN9/IX/2026',
          statusVerifikasiBukti: 'TERVERIFIKASI',
        };
        continue;
      }

      // 7. CANDRA SEPTIADI (Lupa Absen [Ijin Tidak Absen Masuk] - 16 September)
      if (emp.id === 'emp-106' && day === 16) {
        map[emp.id][dateStr] = {
          date: dateStr,
          status: 'HADIR',
          jamDatang: '06:20',
          jamPulang: '15:35',
          polaKerja: emp.jamKerja,
          keterangan: 'Lupa Absen [Ijin Tidak Absen Masuk] - Gladi bersih paduan suara sekolah',
          nomorSuratTugas: '800/SPTJM-LA-07/SMAN9/IX/2026',
          hasBukti: true,
          jenisIjin: 'Lupa Absen [Ijin Tidak Absen Masuk]',
          nomorSuratBukti: '800/SPTJM-LA-07/SMAN9/IX/2026',
          statusVerifikasiBukti: 'TERVERIFIKASI',
        };
        continue;
      }

      // 8. YUSTIN WAHYU AMELIAWATI (Lupa Absen [Ijin Tidak Absen Pulang] - 17 September)
      if (emp.id === 'emp-107' && day === 17) {
        map[emp.id][dateStr] = {
          date: dateStr,
          status: 'HADIR',
          jamDatang: '06:15',
          jamPulang: '16:00',
          polaKerja: emp.jamKerja,
          keterangan: 'Lupa Absen [Ijin Tidak Absen Pulang] - Praktikum laboratorium biologi',
          nomorSuratTugas: '800/SPTJM-LA-08/SMAN9/IX/2026',
          hasBukti: true,
          jenisIjin: 'Lupa Absen [Ijin Tidak Absen Pulang]',
          nomorSuratBukti: '800/SPTJM-LA-08/SMAN9/IX/2026',
          statusVerifikasiBukti: 'TERVERIFIKASI',
        };
        continue;
      }

      // 9. TJATUR ROSE DIANY (Lupa Absen [Ijin Tidak Absen Masuk] - 18 September)
      if (emp.id === 'emp-108' && day === 18) {
        map[emp.id][dateStr] = {
          date: dateStr,
          status: 'HADIR',
          jamDatang: '06:10',
          jamPulang: '15:05',
          polaKerja: emp.jamKerja,
          keterangan: 'Lupa Absen [Ijin Tidak Absen Masuk] - Piket gerbang sekolah menyambut siswa',
          nomorSuratTugas: '800/SPTJM-LA-09/SMAN9/IX/2026',
          hasBukti: true,
          jenisIjin: 'Lupa Absen [Ijin Tidak Absen Masuk]',
          nomorSuratBukti: '800/SPTJM-LA-09/SMAN9/IX/2026',
          statusVerifikasiBukti: 'TERVERIFIKASI',
        };
        continue;
      }

      // 10. JUNIVA BUNGA WIDHO ARISTA (Force Majeur Setengah Hari [Ijin Tidak Absen Masuk] - 21 September)
      if (emp.id === 'emp-109' && day === 21) {
        map[emp.id][dateStr] = {
          date: dateStr,
          status: 'DL_SETENGAH',
          jamDatang: '07:45',
          jamPulang: '15:35',
          polaKerja: emp.jamKerja,
          keterangan: 'Force Majeur Setengah Hari [Ijin Tidak Absen Masuk] - Akses jalan tertutup pohon tumbang',
          nomorSuratTugas: '800/SPTJM-FM-10/SMAN9/IX/2026',
          hasBukti: true,
          jenisIjin: 'Force Majeur Setengah Hari [Ijin Tidak Absen Masuk]',
          nomorSuratBukti: '800/SPTJM-FM-10/SMAN9/IX/2026',
          statusVerifikasiBukti: 'TERVERIFIKASI',
        };
        continue;
      }

      // 11. M. ZAINAL ABIDIN (Lupa Absen [Ijin Tidak Absen Masuk] - 22 September)
      if (emp.id === 'emp-110' && day === 22) {
        map[emp.id][dateStr] = {
          date: dateStr,
          status: 'HADIR',
          jamDatang: '06:15',
          jamPulang: '15:35',
          polaKerja: emp.jamKerja,
          keterangan: 'Lupa Absen [Ijin Tidak Absen Masuk] - Pembinaan sholat dhuha di masjid sekolah',
          nomorSuratTugas: '800/SPTJM-LA-11/SMAN9/IX/2026',
          hasBukti: true,
          jenisIjin: 'Lupa Absen [Ijin Tidak Absen Masuk]',
          nomorSuratBukti: '800/SPTJM-LA-11/SMAN9/IX/2026',
          statusVerifikasiBukti: 'TERVERIFIKASI',
        };
        continue;
      }

      // Regular presence
      let minuteStr = String(10 + (day % 15)).padStart(2, '0');
      map[emp.id][dateStr] = {
        date: dateStr,
        status: 'HADIR',
        jamDatang: `06:${minuteStr}`,
        jamPulang: dayOfWeek === 5 ? '15:00' : '15:35',
        polaKerja: emp.jamKerja,
        menitTerlambat: 0,
        menitPulangAwal: 0,
      };
    }
  }

  return map;
}
