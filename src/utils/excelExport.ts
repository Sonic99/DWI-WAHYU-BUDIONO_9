import * as XLSX from 'xlsx';
import { 
  Employee, 
  DailyAttendance, 
  AttendanceConfig, 
  AttendanceStatusType,
  EmployeeStatus,
  BuktiIzinItem
} from '../types/attendance';
import { 
  calculateEmployeeSummary, 
  formatAttendanceCellText, 
  calculateMinutesLate,
  evaluateLatenessStatus,
  normalizeTimeTo24Hour,
  findHolidayForDate
} from './attendanceCalculations';
import { ATTENDANCE_LEGEND_ITEMS } from '../data/attendanceLegend';
import { INITIAL_EMPLOYEES } from '../data/initialData';

export function exportAttendanceToExcel(
  employees: Employee[],
  attendanceMap: Record<string, Record<string, DailyAttendance>>,
  config: AttendanceConfig,
  year: number,
  month: number
) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const shortYear = String(year).slice(-2);

  // Build header row exactly matching screenshot format
  const headers: string[] = [
    'No',
    'NIP',
    'Nama',
    'Status',
    'Unit Kerja',
    'Jam Kerja',
  ];

  // Add date columns: 1/9/26, 2/9/26 ...
  for (let day = 1; day <= daysInMonth; day++) {
    headers.push(`${day}/${month}/${shortYear}`);
  }

  // Add summary columns
  headers.push(
    'Total Di Kantor [Jam]',
    'Total Terlambat [Menit]',
    'Toleransi Ganti [Menit]',
    'Total Terlambat - Toleransi [Menit]',
    'Potongan/Menit [Rp]',
    'Potongan Keterlambatan / Pulang Awal [Rp]',
    'Total TAD',
    'Total TAP',
    'Total Alpha',
    'Potongan TAD [0.7%]',
    'Potongan TAP [0.7%]',
    'Potongan Alpha [2%]',
    'Potongan Senam',
    'Total Potongan'
  );

  // Build rows
  const rows: any[][] = [];

  employees.forEach((emp, index) => {
    const summary = calculateEmployeeSummary(
      emp,
      attendanceMap[emp.id],
      config,
      year,
      month
    );

    const row: any[] = [
      index + 1,
      emp.nip,
      emp.nama,
      emp.status,
      emp.unitKerja,
      emp.jamKerja,
    ];

    // Date cells
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const rec = attendanceMap[emp.id]?.[dateStr];
      const holiday = findHolidayForDate(dateStr, config.holidays);
      row.push(formatAttendanceCellText(rec, holiday));
    }

    // Summary cells
    row.push(
      summary.totalDiKantorJam,
      summary.totalTerlambatMenit,
      summary.toleransiGantiMenit,
      summary.totalTerlambatNettoMenit,
      summary.potonganPerMenitRp,
      summary.potonganKeterlambatanRp,
      summary.totalTAD,
      summary.totalTAP,
      summary.totalAlpha,
      `${summary.potonganTADPersen.toFixed(2)}%`,
      `${summary.potonganTAPPersen.toFixed(2)}%`,
      `${summary.potonganAlphaPersen.toFixed(2)}%`,
      summary.potonganSenamPersen > 0 ? `${summary.potonganSenamPersen.toFixed(2)}%` : '0',
      summary.totalPotonganPersen > 0 ? `${summary.totalPotonganPersen.toFixed(2)}%` : '0,00'
    );

    rows.push(row);
  });

  const worksheetData = [headers, ...rows];
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

  // Set column widths
  const colWidths: { wch: number }[] = [
    { wch: 5 },  // No
    { wch: 22 }, // NIP
    { wch: 28 }, // Nama
    { wch: 10 }, // Status
    { wch: 45 }, // Unit Kerja
    { wch: 24 }, // Jam Kerja
  ];

  for (let day = 1; day <= daysInMonth; day++) {
    colWidths.push({ wch: 32 }); // date column texts
  }

  colWidths.push(
    { wch: 20 },
    { wch: 22 },
    { wch: 22 },
    { wch: 30 },
    { wch: 18 },
    { wch: 35 },
    { wch: 12 },
    { wch: 12 },
    { wch: 14 },
    { wch: 18 },
    { wch: 18 },
    { wch: 18 },
    { wch: 16 },
    { wch: 16 }
  );

  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, `Presensi_${month}_${year}`);

  const fileName = `Database_Presensi_${config.kodeUnitKerja}_${month}_${year}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

/**
 * Buat Sheet Panduan Kode Singkatan (41 Singkatan Kedinasan)
 */
export function createLegendWorksheet(): XLSX.WorkSheet {
  const legendHeaders = [
    'No',
    'Kode Singkatan',
    'Nama Status / Keterangan',
    'Kategori',
    'Contoh Pengisian di Sel Excel',
    'Keterangan Potongan TPP / Denda',
  ];

  const legendRows = ATTENDANCE_LEGEND_ITEMS.map((item, idx) => [
    idx + 1,
    item.code,
    item.label,
    item.category,
    item.code === 'Y' ? 'Y atau datang: 06:01 pulang: 15:35' :
    item.code === 'T' ? '06:55 atau datang: 06:55 (Terlambat)' :
    item.code === 'PC' ? '12:30 (Pulang Cepat)' :
    item.code === 'DL' ? 'DL atau DL - Rapat Dinas Luar' :
    item.code === 'S' ? 'S (Sakit dengan Surat Dokter)' :
    item.code === 'LA' ? 'LA atau Lupa Absen [Ijin Tidak Absen Masuk]' :
    item.code === 'KFM-S' ? 'KFM-S (Force Majeur Setengah Hari)' :
    item.code === 'MJ' ? 'MJ (Force Majeur Penuh)' :
    item.code === 'TAD' ? 'TAD (Tidak Absen Datang)' :
    item.code === 'TAP' ? 'TAP (Tidak Absen Pulang)' :
    item.code === 'X' ? 'X (Alpha / Tanpa Keterangan)' :
    `${item.code} (${item.label})`,
    item.keteranganPotongan || (item.code === 'TAD' || item.code === 'TAP' ? 'Dipotong 0.7%' : item.code === 'X' ? 'Dipotong 2.0% per hari' : 'Sesuai regulasi'),
  ]);

  const ws = XLSX.utils.aoa_to_sheet([legendHeaders, ...legendRows]);
  ws['!cols'] = [
    { wch: 6 },
    { wch: 16 },
    { wch: 42 },
    { wch: 28 },
    { wch: 40 },
    { wch: 35 },
  ];
  return ws;
}

/**
 * Buat Sheet Petunjuk Pengisian Impor Excel
 */
export function createInstructionWorksheet(config: AttendanceConfig): XLSX.WorkSheet {
  const instructions = [
    ['PETUNJUK PENGISIAN TEMPLATE IMPOR E-PRESENSI'],
    ['Pemerintah Provinsi Jawa Timur - Dinas Pendidikan - Cabang Dinas Wilayah Surabaya'],
    ['Unit Kerja: ' + config.namaSubUnit + ' (Kode: ' + config.kodeUnitKerja + ')'],
    [''],
    ['1. STRUKTUR KOLOM WAJIB PADA SHEET DATA_PRESENSI:'],
    ['   • Kolom [No]       : Nomor urut baris (1, 2, 3...)'],
    ['   • Kolom [NIP]      : Nomor Induk Pegawai 18 digit (atau NIP resmi pegawai)'],
    ['   • Kolom [Nama]     : Nama lengkap pegawai beserta gelar dinas'],
    ['   • Kolom [Status]   : Status kepegawaian (PNS / PPPK / PPPK PW / GTT / PTT / Honorer)'],
    ['   • Kolom [Unit Kerja]: Nama unit kerja atau instansi penugasan'],
    ['   • Kolom [Jam Kerja]: Pola jam kerja dinas (default: SEKOLAH 5 HARI_DIKDIK)'],
    ['   • Kolom Tanggal    : Header tanggal (contoh: 1/9/26, 2/9/26 ... atau angka 1 s/d 31)'],
    [''],
    ['2. FORMAT INPUT DATA PADA SETIAP SEL TANGGAL:'],
    ['   a. Format Log Lengkap : datang: 06:01 pulang: 15:35 SEKOLAH 5 HARI_DIKDIK'],
    ['   b. Format Jam Saja    : 06:05 (otomatis dianggap hadir dengan jam masuk tersebut)'],
    ['   c. Format Rentang Jam : 06:00 - 15:35 (jam masuk dan jam pulang)'],
    ['   d. Format Kode Singkat: Langsung isi salah satu dari 41 kode resmi pada Sheet KODE_SINGKATAN_41'],
    ['      - [Y]      : Hadir ke kantor / hari libur akhir pekan'],
    ['      - [T]      : Terlambat masuk'],
    ['      - [PC]     : Pulang cepat'],
    ['      - [TAD]    : Tidak absen datang'],
    ['      - [TAP]    : Tidak absen pulang'],
    ['      - [S]      : Sakit dengan surat dokter'],
    ['      - [CT]     : Cuti tahunan'],
    ['      - [CAP]    : Cuti alasan penting'],
    ['      - [CM]     : Cuti melahirkan'],
    ['      - [DL]     : Perjalanan dinas luar kota / dinas resmi'],
    ['      - [LA]     : Lupa absen masuk+pulang (dengan SPTJM)'],
    ['      - [KFM-S]  : Force majeur setengah hari'],
    ['      - [MJ]     : Force majeur penuh'],
    ['      - [X]      : Tidak masuk kerja tanpa keterangan / Alpa'],
    [''],
    ['3. METODE PENERAPAN IMPOR DI APLIKASI:'],
    ['   • Gantikan Data Lama : Mengosongkan data presensi lama bulan ini dan mengganti dengan data file ini.'],
    ['   • Gabungkan (Merge)  : Menambah / memperbarui pegawai baru dan mengisi tanggal yang belum ada.'],
  ];

  const ws = XLSX.utils.aoa_to_sheet(instructions);
  ws['!cols'] = [{ wch: 100 }];
  return ws;
}

/**
 * Unduh Template Impor Lengkap dengan Contoh Nyata 11 Pegawai SMAN 9 Surabaya
 */
export function downloadComprehensiveSampleTemplate(
  config: AttendanceConfig,
  year: number,
  month: number,
  employees: Employee[] = INITIAL_EMPLOYEES,
  attendanceMap?: Record<string, Record<string, DailyAttendance>>
) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const shortYear = String(year).slice(-2);

  const headers: string[] = [
    'No',
    'NIP',
    'Nama',
    'Status',
    'Unit Kerja',
    'Jam Kerja',
  ];

  for (let day = 1; day <= daysInMonth; day++) {
    headers.push(`${day}/${month}/${shortYear}`);
  }

  const rows: any[][] = [];

  employees.forEach((emp, index) => {
    const row: any[] = [
      index + 1,
      emp.nip,
      emp.nama,
      emp.status,
      emp.unitKerja,
      emp.jamKerja,
    ];

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dt = new Date(year, month - 1, day);
      const isWeekend = dt.getDay() === 0 || dt.getDay() === 6;

      if (attendanceMap && attendanceMap[emp.id]?.[dateStr]) {
        row.push(formatAttendanceCellText(attendanceMap[emp.id][dateStr]));
      } else if (isWeekend) {
        row.push('Y');
      } else {
        // Sample realistic variety based on employee index
        if (day === 8 && index === 0) {
          row.push('KFM-S - Force Majeur Setengah Hari [Ijin Tidak Absen Masuk]');
        } else if (day === 9 && index === 1) {
          row.push('LA - Lupa Absen [Ijin Tidak Absen Masuk]');
        } else if (day === 10 && index === 2) {
          row.push('I - Tidak Masuk Kerja Dengan Keterangan');
        } else if (day === 11 && index === 3) {
          row.push('MJ - Force Majeur Penuh');
        } else if (day === 14 && index === 4) {
          row.push('datang: 06:10 pulang: 16:30 V - Lupa Absen [Ijin Tidak Absen Pulang]');
        } else if (day === 15 && index === 5) {
          row.push('KTL-S - Tugas Lapangan Setengah Hari');
        } else if (day === 16 && index === 6) {
          row.push('LA - Lupa Absen Masuk');
        } else if (day === 17 && index === 7) {
          row.push('datang: 06:15 V - Lupa Absen Pulang');
        } else if (day === 18 && index === 8) {
          row.push('LA - Lupa Absen Masuk');
        } else if (day === 21 && index === 9) {
          row.push('KFM-S - Force Majeur Setengah Hari');
        } else if (day === 22 && index === 10) {
          row.push('LA - Lupa Absen Masuk');
        } else if (day === 4 && index % 3 === 0) {
          row.push('datang: 06:55 pulang: 15:35'); // Terlambat
        } else if (day === 18 && index % 4 === 1) {
          row.push('DL - Perjalanan Dinas Luar Kota');
        } else if (day === 25 && index % 5 === 2) {
          row.push('S - Sakit');
        } else {
          row.push('datang: 06:05 pulang: 15:35'); // Hadir normal
        }
      }
    }
    rows.push(row);
  });

  const wsData = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  
  // Set column widths
  const colWidths: { wch: number }[] = [
    { wch: 5 },
    { wch: 22 },
    { wch: 32 },
    { wch: 10 },
    { wch: 45 },
    { wch: 24 },
  ];
  for (let day = 1; day <= daysInMonth; day++) {
    colWidths.push({ wch: 32 });
  }
  wsData['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, wsData, 'DATA_PRESENSI');
  XLSX.utils.book_append_sheet(workbook, createLegendWorksheet(), 'KODE_SINGKATAN_41');
  XLSX.utils.book_append_sheet(workbook, createInstructionWorksheet(config), 'PETUNJUK_PENGISIAN');

  const fileName = `Template_Import_Presensi_Contoh_11_Pegawai_SMAN9_${month}_${year}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

/**
 * Unduh Template Impor Excel Kosong (Siap Diisi Petugas)
 */
export function downloadBlankExcelTemplate(
  config: AttendanceConfig,
  year: number,
  month: number
) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const shortYear = String(year).slice(-2);

  const headers: string[] = [
    'No',
    'NIP',
    'Nama',
    'Status',
    'Unit Kerja',
    'Jam Kerja',
  ];

  for (let day = 1; day <= daysInMonth; day++) {
    headers.push(`${day}/${month}/${shortYear}`);
  }

  // 5 baris template kosong siap diisi
  const emptyRows: any[][] = [];
  for (let i = 1; i <= 5; i++) {
    const row: any[] = [
      i,
      `19800101202521100${i}`,
      `[Nama Pegawai ${i}]`,
      i % 3 === 0 ? 'PNS' : i % 3 === 1 ? 'PPPK' : 'PPPK PW',
      `${config.kodeUnitKerja} ${config.namaInstansi} - ${config.namaSubUnit}`,
      'SEKOLAH 5 HARI_DIKDIK',
    ];
    for (let day = 1; day <= daysInMonth; day++) {
      const dt = new Date(year, month - 1, day);
      const isWeekend = dt.getDay() === 0 || dt.getDay() === 6;
      row.push(isWeekend ? 'Y' : '');
    }
    emptyRows.push(row);
  }

  const wsData = XLSX.utils.aoa_to_sheet([headers, ...emptyRows]);
  const colWidths: { wch: number }[] = [
    { wch: 5 },
    { wch: 22 },
    { wch: 28 },
    { wch: 10 },
    { wch: 45 },
    { wch: 24 },
  ];
  for (let day = 1; day <= daysInMonth; day++) {
    colWidths.push({ wch: 20 });
  }
  wsData['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, wsData, 'DATA_PRESENSI');
  XLSX.utils.book_append_sheet(workbook, createLegendWorksheet(), 'KODE_SINGKATAN_41');
  XLSX.utils.book_append_sheet(workbook, createInstructionWorksheet(config), 'PETUNJUK_PENGISIAN');

  const fileName = `Template_Import_Presensi_Kosong_Siap_Isi_${month}_${year}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

/**
 * Unduh Template Impor Format CSV (.csv)
 */
export function downloadCsvTemplate(
  config: AttendanceConfig,
  year: number,
  month: number
) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const shortYear = String(year).slice(-2);

  const headers = ['No', 'NIP', 'Nama', 'Status', 'Unit Kerja', 'Jam Kerja'];
  for (let day = 1; day <= daysInMonth; day++) {
    headers.push(`${day}/${month}/${shortYear}`);
  }

  const escapeCSV = (val: any) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const sampleRows = [
    [
      1,
      '197903292025212000',
      'SUPRIHATIN',
      'PPPK',
      `${config.kodeUnitKerja} ${config.namaInstansi} - ${config.namaSubUnit}`,
      'SEKOLAH 5 HARI_DIKDIK',
    ],
    [
      2,
      '198912062024212000',
      'WIDIYANTI SIFUNITA SUFIA S.Pd',
      'PPPK',
      `${config.kodeUnitKerja} ${config.namaInstansi} - ${config.namaSubUnit}`,
      'SEKOLAH 5 HARI_DIKDIK',
    ],
  ];

  sampleRows.forEach((r, idx) => {
    for (let day = 1; day <= daysInMonth; day++) {
      const dt = new Date(year, month - 1, day);
      const isWeekend = dt.getDay() === 0 || dt.getDay() === 6;
      if (isWeekend) {
        r.push('Y');
      } else if (day === 8 && idx === 0) {
        r.push('KFM-S - Force Majeur Setengah Hari');
      } else if (day === 9 && idx === 1) {
        r.push('LA - Lupa Absen');
      } else {
        r.push('datang: 06:05 pulang: 15:35');
      }
    }
  });

  const csvContent = [
    headers.map(escapeCSV).join(','),
    ...sampleRows.map(row => row.map(escapeCSV).join(',')),
  ].join('\r\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Template_Import_Presensi_${month}_${year}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Unduh Template Impor Master Data Pegawai
 */
export function downloadMasterEmployeeTemplate(config: AttendanceConfig) {
  const headers = [
    'No',
    'NIP',
    'Nama Lengkap',
    'Status (PNS/PPPK/PPPK PW/GTT/PTT)',
    'Jabatan',
    'Golongan',
    'Unit Kerja',
    'Jam Kerja',
    'TPP Nominal (Rp)',
    'Email Dinas',
    'No. WhatsApp / HP',
  ];

  const sampleRows = INITIAL_EMPLOYEES.map((emp, idx) => [
    idx + 1,
    emp.nip,
    emp.nama,
    emp.status,
    emp.jabatan,
    emp.golongan,
    emp.unitKerja,
    emp.jamKerja,
    emp.tppNominal,
    emp.email || `${emp.nip}@sman9sby.sch.id`,
    emp.telepon || '081234567890',
  ]);

  const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleRows]);
  ws['!cols'] = [
    { wch: 5 },
    { wch: 22 },
    { wch: 32 },
    { wch: 25 },
    { wch: 35 },
    { wch: 12 },
    { wch: 45 },
    { wch: 24 },
    { wch: 18 },
    { wch: 28 },
    { wch: 18 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'MASTER_PEGAWAI');
  XLSX.writeFile(wb, `Template_Import_Master_Pegawai_${config.kodeUnitKerja}.xlsx`);
}

/**
 * Ekspor Format Matriks Presensi Bersih (Hanya Baris Pegawai & Kolom Tanggal)
 */
export function exportAttendanceMatrixOnlyExcel(
  employees: Employee[],
  attendanceMap: Record<string, Record<string, DailyAttendance>>,
  config: AttendanceConfig,
  year: number,
  month: number
) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const shortYear = String(year).slice(-2);

  const headers: string[] = [
    'No',
    'NIP',
    'Nama',
    'Status',
    'Unit Kerja',
    'Jam Kerja',
  ];

  for (let day = 1; day <= daysInMonth; day++) {
    headers.push(`${day}/${month}/${shortYear}`);
  }

  const rows: any[][] = [];

  employees.forEach((emp, index) => {
    const row: any[] = [
      index + 1,
      emp.nip,
      emp.nama,
      emp.status,
      emp.unitKerja,
      emp.jamKerja,
    ];

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const rec = attendanceMap[emp.id]?.[dateStr];
      row.push(formatAttendanceCellText(rec));
    }

    rows.push(row);
  });

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  const colWidths: { wch: number }[] = [
    { wch: 5 },
    { wch: 22 },
    { wch: 32 },
    { wch: 10 },
    { wch: 45 },
    { wch: 24 },
  ];
  for (let day = 1; day <= daysInMonth; day++) {
    colWidths.push({ wch: 30 });
  }
  ws['!cols'] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, `Matriks_${month}_${year}`);
  XLSX.utils.book_append_sheet(wb, createLegendWorksheet(), 'KODE_SINGKATAN_41');

  const fileName = `Matriks_Presensi_Ringkas_${config.kodeUnitKerja}_${month}_${year}.xlsx`;
  XLSX.writeFile(wb, fileName);
}

/**
 * Ekspor Rekap Bukti Izin, Cuti & SPTJM Resmi ke Excel
 */
export function exportBuktiIzinExcel(
  buktiList: BuktiIzinItem[],
  config: AttendanceConfig
) {
  const headers = [
    'No',
    'NIP',
    'Nama Pegawai',
    'Kategori Izin',
    'Jenis Izin Resmi',
    'Tanggal Kejadian',
    'Nomor Dokumen / SPTJM',
    'Keterangan Rinci',
    'Status Verifikasi',
    'Nama Pejabat Verifikator',
    'Nama File Lampiran',
  ];

  const rows = buktiList.map((item, idx) => [
    idx + 1,
    item.nip,
    item.nama,
    item.kategoriIjin,
    item.ijin,
    item.tanggal,
    item.nomorSuratBukti,
    item.keteranganRinci,
    item.statusVerifikasi,
    item.verifikator || config.kopSurat.namaKepalaSekolah,
    item.lampiranFile || '-',
  ]);

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  ws['!cols'] = [
    { wch: 5 },
    { wch: 22 },
    { wch: 32 },
    { wch: 22 },
    { wch: 40 },
    { wch: 14 },
    { wch: 35 },
    { wch: 60 },
    { wch: 18 },
    { wch: 35 },
    { wch: 35 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'BUKTI_IZIN_SPTJM');
  XLSX.utils.book_append_sheet(wb, createLegendWorksheet(), 'KODE_SINGKATAN_41');

  XLSX.writeFile(wb, `Rekapitulasi_Bukti_Izin_dan_Dispensasi_${config.kodeUnitKerja}.xlsx`);
}

/**
 * Ekspor Master Data Pegawai ke Excel
 */
export function exportMasterEmployeesExcel(
  employees: Employee[],
  config: AttendanceConfig
) {
  const headers = [
    'No',
    'NIP',
    'Nama Lengkap',
    'Status',
    'Jabatan',
    'Golongan',
    'Unit Kerja',
    'Jam Kerja',
    'TPP Nominal (Rp)',
    'Email',
    'Telepon',
  ];

  const rows = employees.map((emp, idx) => [
    idx + 1,
    emp.nip,
    emp.nama,
    emp.status,
    emp.jabatan,
    emp.golongan,
    emp.unitKerja,
    emp.jamKerja,
    emp.tppNominal,
    emp.email || '-',
    emp.telepon || '-',
  ]);

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  ws['!cols'] = [
    { wch: 5 },
    { wch: 22 },
    { wch: 32 },
    { wch: 10 },
    { wch: 35 },
    { wch: 12 },
    { wch: 45 },
    { wch: 24 },
    { wch: 18 },
    { wch: 28 },
    { wch: 18 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'DATA_PEGAWAI');
  XLSX.writeFile(wb, `Master_Data_Pegawai_${config.kodeUnitKerja}.xlsx`);
}

/**
 * Default downloadExcelTemplate mempertahankan kompatibilitas namun memberikan template multi-sheet super lengkap
 */
export function downloadExcelTemplate(
  config: AttendanceConfig,
  year: number,
  month: number
) {
  downloadComprehensiveSampleTemplate(config, year, month);
}

export function parseAttendanceCellString(
  rawText: any,
  defaultJamMasuk: string,
  defaultJamPulang: string,
  polaKerja: string,
  toleransiMenit: number = 0
): DailyAttendance | null {
  if (rawText === undefined || rawText === null) return null;
  let str = String(rawText).trim();

  // Handle Excel numeric times or fractional serial date-times
  if (typeof rawText === 'number') {
    let num = rawText;
    if (num >= 1) {
      num = num - Math.floor(num);
    }
    if (num > 0) {
      const totalMinutes = Math.round(num * 24 * 60);
      const h = Math.floor(totalMinutes / 60);
      const m = totalMinutes % 60;
      str = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
  }

  if (!str || str === '-' || str === '' || str === 'null' || str === 'undefined') return null;

  const upper = str.toUpperCase();

  // 1. Libur resmi / akhir pekan / shift libur
  if (upper === 'XL' || upper === 'LIBUR' || upper === 'L') {
    return {
      date: '',
      status: 'LIBUR',
      keterangan: upper === 'XL' ? 'Pegawai Shift Libur (XL)' : 'Hari Libur / Akhir Pekan',
    };
  }

  // 2. Alpha / Mangkir
  if (upper === 'X' || upper === 'ALPHA' || upper === 'TK' || upper === 'A' || upper.startsWith('ALPHA')) {
    return {
      date: '',
      status: 'ALPHA',
      keterangan: 'Tidak masuk kerja tanpa keterangan (X)',
    };
  }

  // 3. PRIORITAS 1: TIME-BASED PARSING
  // Ekstrak jam datang dan jam pulang jika sel mengandung waktu (format 06:56, 06.56, datang: 06:56, dsb.)
  const timeRegex = /(\d{1,2}[:.]\d{2}(?::\d{2})?(?:\s*(?:AM|PM))?)/gi;
  const timeMatches = str.match(timeRegex);

  if (timeMatches && timeMatches.length >= 1) {
    const jamDatang = normalizeTimeTo24Hour(timeMatches[0]).padStart(5, '0');
    let jamPulang = defaultJamPulang;
    if (timeMatches.length >= 2) {
      jamPulang = normalizeTimeTo24Hour(timeMatches[1]).padStart(5, '0');
    }

    // Cek jika ada status eksplisit khusus bersamaan dengan jam
    if (upper.includes('TAD') || upper.includes('TIDAK ADA DATANG') || upper.includes('TANPA ABSEN DATANG')) {
      return {
        date: '',
        status: 'TAD',
        jamPulang,
        polaKerja,
        keterangan: 'Tidak Absen Datang (TAD)',
      };
    }

    if (upper.includes('TAP') || upper.includes('TIDAK ADA PULANG') || upper.includes('TANPA ABSEN PULANG')) {
      return {
        date: '',
        status: 'TAP',
        jamDatang,
        polaKerja,
        keterangan: 'Tidak Absen Pulang (TAP)',
      };
    }

    if (upper.includes('DL') || upper.includes('DINAS LUAR')) {
      return {
        date: '',
        status: upper.includes('SETENGAH') ? 'DL_SETENGAH' : 'DL_PENUH',
        jamDatang,
        jamPulang,
        polaKerja,
        keterangan: 'Perjalanan Dinas Luar (DL)',
      };
    }

    if (upper === 'PC' || upper.includes('PULANG CEPAT') || upper.includes('PULANG AWAL')) {
      return {
        date: '',
        status: 'PULANG_AWAL',
        jamDatang,
        jamPulang,
        polaKerja,
        menitPulangAwal: 60,
        keterangan: 'Pulang Cepat (PC)',
      };
    }

    const evalRes = evaluateLatenessStatus(jamDatang, defaultJamMasuk, toleransiMenit);
    const status: AttendanceStatusType = evalRes.isLate ? 'TERLAMBAT' : 'HADIR';
    // KONSISTENSI TOTAL: Jika status HADIR (tepat waktu / dalam toleransi), menitTerlambat = 0
    const menitTerlambat = evalRes.isLate ? (evalRes.netMinutesLate || evalRes.rawMinutesLate) : 0;

    return {
      date: '',
      status,
      jamDatang,
      jamPulang,
      polaKerja,
      menitTerlambat,
      keterangan: evalRes.isLate ? `Terlambat ${menitTerlambat} menit` : '',
    };
  }

  // 4. PRIORITAS 2: KODE SINGKATAN RESMI TANPA JAM
  // Tanda Centang / Hadir normal: V, v, √, ✔, ✓, Y, H, HADIR, MASUK
  if (
    upper === 'V' ||
    upper === 'Y' ||
    upper === 'H' ||
    upper === 'HADIR' ||
    upper === 'MASUK' ||
    str === '√' ||
    str === '✔' ||
    str === '✓'
  ) {
    return {
      date: '',
      status: 'HADIR',
      jamDatang: defaultJamMasuk,
      jamPulang: defaultJamPulang,
      polaKerja,
      menitTerlambat: 0,
      keterangan: '',
    };
  }

  // Toleransi 5 Hari / Pengganti (TOL5)
  if (upper === 'TOL5') {
    return {
      date: '',
      status: 'HADIR',
      jamDatang: defaultJamMasuk,
      jamPulang: defaultJamPulang,
      polaKerja,
      menitTerlambat: 0,
      keterangan: 'Toleransi 5 Hari / Pengganti (TOL5)',
    };
  }

  // Hanya jika benar-benar eksplisit bertuliskan Lupa Absen / SPTJM
  if (upper === 'LA' || upper.includes('LUPA ABSEN') || upper.includes('IJIN TIDAK ABSEN')) {
    return {
      date: '',
      status: 'HADIR',
      jamDatang: defaultJamMasuk,
      jamPulang: defaultJamPulang,
      polaKerja,
      menitTerlambat: 0,
      keterangan: 'Dispensasi Lupa Absen (SPTJM)',
      hasBukti: true,
      jenisIjin: 'Lupa Absen',
    };
  }

  // Terlambat tanpa jam spesifik (T / TELAT)
  if (upper === 'T' || upper.includes('TERLAMBAT') || upper.includes('TELAT')) {
    return {
      date: '',
      status: 'TERLAMBAT',
      jamDatang: '07:00',
      jamPulang: defaultJamPulang,
      polaKerja,
      menitTerlambat: 15,
      keterangan: 'Terlambat Masuk (T)',
    };
  }

  // Pulang Cepat (PC)
  if (upper === 'PC' || upper.includes('PULANG CEPAT')) {
    return {
      date: '',
      status: 'PULANG_AWAL',
      jamDatang: defaultJamMasuk,
      jamPulang: '12:00',
      polaKerja,
      menitPulangAwal: 60,
      keterangan: 'Pulang Cepat (PC)',
    };
  }

  // TAD (Tidak Absen Datang) / ET
  if (upper === 'ET' || upper.includes('TAD') || upper.includes('TIDAK ADA DATANG') || upper.includes('TANPA ABSEN DATANG')) {
    return {
      date: '',
      status: 'TAD',
      jamPulang: defaultJamPulang,
      polaKerja,
      keterangan: upper === 'ET' ? 'Jumlah Tidak Absen Datang dan Telat (ET)' : 'Tidak Absen Datang (TAD)',
    };
  }

  // TAP (Tidak Absen Pulang) / EPC
  if (upper === 'EPC' || upper.includes('TAP') || upper.includes('TIDAK ADA PULANG') || upper.includes('TANPA ABSEN PULANG')) {
    return {
      date: '',
      status: 'TAP',
      jamDatang: defaultJamMasuk,
      polaKerja,
      keterangan: upper === 'EPC' ? 'Jumlah Tidak Absen Pulang dan Pulang Cepat (EPC)' : 'Tidak Absen Pulang (TAP)',
    };
  }

  // Cuti Sakit & Sakit (S / CS)
  if (upper === 'S' || upper === 'CS' || upper.includes('SAKIT')) {
    return {
      date: '',
      status: 'CUTI_SAKIT',
      keterangan: upper === 'S' ? 'Sakit (S)' : 'Cuti Sakit (CS)',
    };
  }

  // Cuti Melahirkan (CM)
  if (upper === 'CM' || upper.includes('MELAHIRKAN')) {
    return {
      date: '',
      status: 'CUTI_MELAHIRKAN',
      keterangan: 'Cuti Melahirkan (CM)',
    };
  }

  // Cuti Alasan Penting (CAP)
  if (upper === 'CAP' || upper.includes('ALASAN PENTING')) {
    return {
      date: '',
      status: 'CUTI_ALASAN_PENTING',
      keterangan: 'Cuti Alasan Penting (CAP)',
    };
  }

  // Cuti Tahunan & Cuti Lainnya (CT, CBSR, CLTN, MPP)
  if (upper === 'CT' || upper === 'CBSR' || upper === 'CLTN' || upper === 'MPP' || upper.includes('CUTI')) {
    const ket = upper === 'CBSR' 
      ? 'Cuti Besar (CBSR)' 
      : upper === 'CLTN' 
        ? 'Cuti Diluar Tanggungan Negara (CLTN)' 
        : upper === 'MPP' 
          ? 'Masa Persiapan Pensiun (MPP)' 
          : 'Cuti Tahunan (CT)';
    return {
      date: '',
      status: 'CUTI_TAHUNAN',
      keterangan: ket,
    };
  }

  // Izin & Sanksi (I, P5, DSJ)
  if (upper === 'I' || upper === 'P5' || upper === 'DSJ' || upper.includes('IZIN')) {
    return {
      date: '',
      status: 'IZIN',
      keterangan: upper === 'P5' 
        ? 'Izin Meninggalkan Kantor (P5)' 
        : upper === 'DSJ' 
          ? 'Diberhentikan Sementara dari Jabatan (DSJ)' 
          : 'Tidak Masuk Kerja Dengan Keterangan (I)',
    };
  }

  // Dinas Luar Setengah Hari & Force Majeur Setengah Hari
  if (
    upper === 'DLDK-S' ||
    upper === 'DLLK-S' ||
    upper === 'KTL-S' ||
    upper === 'KFM-S'
  ) {
    return {
      date: '',
      status: 'DL_SETENGAH',
      jamDatang: defaultJamMasuk,
      jamPulang: '12:00',
      polaKerja,
      keterangan: upper === 'DLDK-S' 
        ? 'Perjalanan Dinas Dalam Kota Setengah Hari (DLDK-S)' 
        : upper === 'DLLK-S' 
          ? 'Perjalanan Dinas Luar Kota Setengah Hari (DLLK-S)' 
          : upper === 'KTL-S' 
            ? 'Tugas Lapangan Setengah Hari (KTL-S)' 
            : 'Force Majeur Setengah Hari (KFM-S)',
    };
  }

  // Dinas Luar Penuh, Diklat, Tugas Belajar & Pelatihan
  if (
    upper === 'DL' ||
    upper === 'DLDK-P' ||
    upper === 'DLLK' ||
    upper === 'DLLN' ||
    upper === 'DLP' ||
    upper === 'KTL' ||
    upper === 'BT' ||
    upper === 'DK' ||
    upper === 'TR' ||
    upper === 'R' ||
    upper === 'TUBEL' ||
    upper.includes('DINAS') ||
    upper.includes('TUGAS')
  ) {
    return {
      date: '',
      status: 'DL_PENUH',
      jamDatang: defaultJamMasuk,
      jamPulang: defaultJamPulang,
      polaKerja,
      keterangan: upper === 'DLDK-P' 
        ? 'Perjalanan Dinas Dalam Kota (DLDK-P)' 
        : upper === 'DLLK' 
          ? 'Perjalanan Dinas Luar Kota Penuh (DLLK)' 
          : upper === 'DLLN' 
            ? 'Perjalanan Dinas Luar Negeri (DLLN)' 
            : upper === 'DLP' || upper === 'KTL' 
              ? 'Tugas Lapangan (DLP/KTL)' 
              : upper === 'BT' 
                ? 'Bimbingan Teknis (BT)' 
                : upper === 'DK' 
                  ? 'Diklat (DK)' 
                  : upper === 'TR' 
                    ? 'Training / Pelatihan (TR)' 
                    : upper === 'R' 
                      ? 'Rapat / Seminar / Konferensi (R)' 
                      : upper === 'TUBEL' 
                        ? 'Tugas Belajar (TUBEL)' 
                        : str,
    };
  }

  // Force Majeur Penuh (MJ)
  if (upper === 'MJ') {
    return {
      date: '',
      status: 'IZIN',
      keterangan: 'Force Majeur Penuh (MJ)',
    };
  }

  // Default fallback: Hadir normal tanpa teks denda/keterangan yang salah
  return {
    date: '',
    status: 'HADIR',
    jamDatang: defaultJamMasuk,
    jamPulang: defaultJamPulang,
    polaKerja,
    menitTerlambat: 0,
    keterangan: '',
  };
}

export async function parseExcelOrCsvFile(
  file: File,
  year: number,
  month: number,
  config: AttendanceConfig,
  existingEmployees: Employee[] = []
): Promise<{
  employees: Employee[];
  attendanceMap: Record<string, Record<string, DailyAttendance>>;
  countEmployees: number;
  countRecords: number;
}> {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];

  // Convert to 2D array
  const rawRows: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  if (!rawRows || rawRows.length < 2) {
    throw new Error('File Excel tidak memiliki data atau baris judul tidak ditemukan.');
  }

  // Find header row (the row that contains 'NIP' or 'Nama')
  let headerRowIndex = 0;
  for (let i = 0; i < Math.min(10, rawRows.length); i++) {
    const row = rawRows[i];
    if (row && row.some((cell: any) => String(cell).toUpperCase().includes('NIP') || String(cell).toUpperCase().includes('NAMA'))) {
      headerRowIndex = i;
      break;
    }
  }

  const headerRow = rawRows[headerRowIndex].map((h: any) => String(h || '').trim());
  const nipColIdx = headerRow.findIndex((h) => h.toUpperCase().includes('NIP'));
  const namaColIdx = headerRow.findIndex((h) => h.toUpperCase() === 'NAMA' || h.toUpperCase().includes('NAMA'));
  const statusColIdx = headerRow.findIndex((h) => h.toUpperCase() === 'STATUS');
  const unitColIdx = headerRow.findIndex((h) => h.toUpperCase().includes('UNIT'));
  const jamColIdx = headerRow.findIndex((h) => h.toUpperCase().includes('JAM KERJA') || h.toUpperCase().includes('POLA'));

  if (nipColIdx === -1 && namaColIdx === -1) {
    throw new Error('Kolom NIP atau Nama tidak ditemukan pada file Excel.');
  }

  // Identify date columns
  // Date columns can look like: "1/9/26", "01/09/2026", "1", "2", "3", "Tgl 1", "Tanggal 01", "2026-09-01", etc.
  const dateColumns: { colIdx: number; day: number }[] = [];
  const daysInMonth = new Date(year, month, 0).getDate();

  headerRow.forEach((colHeader, idx) => {
    // e.g. "2026-09-15" or "2026/09/15"
    const isoMatch = colHeader.match(/^\d{4}[-/]\d{1,2}[-/](\d{1,2})/);
    if (isoMatch) {
      const d = parseInt(isoMatch[1], 10);
      if (d >= 1 && d <= daysInMonth) {
        dateColumns.push({ colIdx: idx, day: d });
        return;
      }
    }

    // e.g. "1/9/26", "01/09/2026", "1-9-2026"
    const slashMatch = colHeader.match(/^(\d{1,2})[-/](\d{1,2})/);
    if (slashMatch) {
      const d = parseInt(slashMatch[1], 10);
      if (d >= 1 && d <= daysInMonth) {
        dateColumns.push({ colIdx: idx, day: d });
        return;
      }
    }

    // e.g. "Tgl 1", "Tanggal 5", "TGL. 12"
    const tglPrefixMatch = colHeader.match(/^(?:tgl|tanggal)[.\s]*(\d{1,2})$/i);
    if (tglPrefixMatch) {
      const d = parseInt(tglPrefixMatch[1], 10);
      if (d >= 1 && d <= daysInMonth) {
        dateColumns.push({ colIdx: idx, day: d });
        return;
      }
    }

    // e.g. "1", "02", "31"
    const numMatch = colHeader.match(/^(\d{1,2})$/);
    if (numMatch) {
      const d = parseInt(numMatch[1], 10);
      if (d >= 1 && d <= daysInMonth) {
        dateColumns.push({ colIdx: idx, day: d });
        return;
      }
    }
  });

  const importedEmployees: Employee[] = [];
  const importedAttendanceMap: Record<string, Record<string, DailyAttendance>> = {};
  let totalRecords = 0;

  for (let r = headerRowIndex + 1; r < rawRows.length; r++) {
    const row = rawRows[r];
    if (!row || row.length === 0) continue;

    const nip = nipColIdx !== -1 && row[nipColIdx] ? String(row[nipColIdx]).trim() : `PEG-${r}`;
    const nama = namaColIdx !== -1 && row[namaColIdx] ? String(row[namaColIdx]).trim() : '';

    if (!nama && !nip) continue; // skip blank row

    let statusRaw = statusColIdx !== -1 && row[statusColIdx] ? String(row[statusColIdx]).trim().toUpperCase() : 'PPPK';
    let status: EmployeeStatus = 'PPPK';
    if (statusRaw.includes('PNS')) status = 'PNS';
    else if (statusRaw.includes('PPPK PW') || statusRaw.includes('PARUH WAKTU') || statusRaw.includes(' PW') || statusRaw === 'PW') status = 'PPPK PW';
    else if (statusRaw.includes('PPPK')) status = 'PPPK';
    else if (statusRaw.includes('GTT')) status = 'GTT';
    else if (statusRaw.includes('PTT')) status = 'PTT';
    else if (statusRaw.includes('HONORER')) status = 'Honorer';

    const unitKerja = unitColIdx !== -1 && row[unitColIdx] 
      ? String(row[unitColIdx]).trim() 
      : `${config.kodeUnitKerja} ${config.namaInstansi} - ${config.namaSubUnit}`;

    const jamKerja = jamColIdx !== -1 && row[jamColIdx]
      ? String(row[jamColIdx]).trim()
      : 'SEKOLAH 5 HARI_DIKDIK';

    // Check if matched with existing employee
    const existing = existingEmployees.find(
      (e) => (nip && e.nip === nip) || (nama && e.nama.toLowerCase() === nama.toLowerCase())
    );

    const empId = existing ? existing.id : `emp-${nip.replace(/[^a-zA-Z0-9]/g, '') || r}`;

    const emp: Employee = {
      id: empId,
      nip: nip || existing?.nip || `PEG-${r}`,
      nama: nama || existing?.nama || `Pegawai ${nip}`,
      status: status || existing?.status || 'PPPK',
      unitKerja: unitKerja || existing?.unitKerja || config.namaSubUnit,
      jabatan: existing?.jabatan || (status === 'PNS' ? 'Guru Ahli Madya' : status === 'PPPK PW' ? 'Guru Ahli Pertama (PW)' : 'Guru Ahli Pertama'),
      golongan: existing?.golongan || (status === 'PNS' ? 'III/d' : 'IX'),
      jamKerja: jamKerja || existing?.jamKerja || 'SEKOLAH 5 HARI_DIKDIK',
      tppNominal: existing?.tppNominal || (status === 'PNS' ? 5000000 : status === 'PPPK PW' ? 2500000 : 4200000),
    };

    importedEmployees.push(emp);
    importedAttendanceMap[emp.id] = {};

    // Process dates for this employee
    dateColumns.forEach(({ colIdx, day }) => {
      const cellVal = row[colIdx];
      const parsed = parseAttendanceCellString(
        cellVal,
        config.defaultJamMasuk,
        config.defaultJamPulang,
        jamKerja,
        config.toleransiKeterlambatanMenit
      );

      if (parsed) {
        const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        parsed.date = dateStr;
        importedAttendanceMap[emp.id][dateStr] = parsed;
        totalRecords++;
      }
    });
  }

  return {
    employees: importedEmployees,
    attendanceMap: importedAttendanceMap,
    countEmployees: importedEmployees.length,
    countRecords: totalRecords,
  };
}

export function exportAttendanceToCSV(
  employees: Employee[],
  attendanceMap: Record<string, Record<string, DailyAttendance>>,
  config: AttendanceConfig,
  year: number,
  month: number
) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const shortYear = String(year).slice(-2);

  const headers = [
    'No',
    'NIP',
    'Nama',
    'Status',
    'Unit Kerja',
    'Jam Kerja',
  ];

  for (let day = 1; day <= daysInMonth; day++) {
    headers.push(`${day}/${month}/${shortYear}`);
  }

  headers.push(
    'Total Di Kantor [Jam]',
    'Total Terlambat [Menit]',
    'Toleransi Ganti [Menit]',
    'Total Terlambat - Toleransi [Menit]',
    'Potongan/Menit [Rp]',
    'Potongan Keterlambatan / Pulang Awal [Rp]',
    'Total TAD',
    'Total TAP',
    'Total Alpha',
    'Potongan TAD [0.7%]',
    'Potongan TAP [0.7%]',
    'Potongan Alpha [2%]',
    'Potongan Senam',
    'Total Potongan'
  );

  const escapeCSV = (val: any) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvRows = [headers.map(escapeCSV).join(',')];

  employees.forEach((emp, index) => {
    const summary = calculateEmployeeSummary(
      emp,
      attendanceMap[emp.id],
      config,
      year,
      month
    );

    const row: any[] = [
      index + 1,
      emp.nip,
      emp.nama,
      emp.status,
      emp.unitKerja,
      emp.jamKerja,
    ];

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const rec = attendanceMap[emp.id]?.[dateStr];
      row.push(formatAttendanceCellText(rec));
    }

    row.push(
      summary.totalDiKantorJam,
      summary.totalTerlambatMenit,
      summary.toleransiGantiMenit,
      summary.totalTerlambatNettoMenit,
      summary.potonganPerMenitRp,
      summary.potonganKeterlambatanRp,
      summary.totalTAD,
      summary.totalTAP,
      summary.totalAlpha,
      `${summary.potonganTADPersen.toFixed(2)}%`,
      `${summary.potonganTAPPersen.toFixed(2)}%`,
      `${summary.potonganAlphaPersen.toFixed(2)}%`,
      '0',
      `${summary.totalPotonganPersen.toFixed(2)}%`
    );

    csvRows.push(row.map(escapeCSV).join(','));
  });

  const blob = new Blob(['\uFEFF' + csvRows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Database_Presensi_${month}_${year}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
