import {
  AttendanceConfig,
  DailyAttendance,
  Employee,
  EmployeeMonthlySummary,
  PredikatType,
} from '../types/attendance';
import {
  calculateEmployeeSummary,
  evaluateLatenessStatus,
  formatRupiah,
  getMonthlyWorkingDaysCount,
  isDateNonWorkingDay,
} from './attendanceCalculations';

export type SkpBehaviorRating =
  | 'Di Atas Ekspektasi'
  | 'Sesuai Ekspektasi'
  | 'Butuh Peningkatan'
  | 'Di Bawah Ekspektasi';

export type KsActionTier = 'terbaik' | 'memadai' | 'perlu_pembinaan';

export interface KsRankedEmployee {
  rank: number;
  summary: EmployeeMonthlySummary;
  kehadiranEfektifHari: number;
  kehadiranEfektifPct: number;
  tepatWaktuHari: number;
  lateDaysCount: number;
  pelanggaranTotal: number;
  skpRating: SkpBehaviorRating;
  skpSikapLabel: string;
  skpNilaiAcuan: number;
  rekomendasiKS: string;
  actionTier: KsActionTier;
}

export interface KsStrategicPoint {
  title: string;
  metricLabel: string;
  detail: string;
  employeeNames: string[];
}

export interface KsPredikatSummaryItem {
  predikat: PredikatType;
  label: string;
  count: number;
  percentage: number;
  skpReference: SkpBehaviorRating;
}

export interface KsMonthlyAnalysisResult {
  month: number;
  year: number;
  monthName: string;
  totalEmployees: number;
  totalWorkingDays: number;
  avgAttendancePct: number;
  avgDisciplineScore: number;
  totalLateMinutes: number;
  totalTadTap: number;
  totalAlpha: number;
  totalPotonganRp: number;
  executiveNarrative: string;
  perluDipertahankan: KsStrategicPoint[];
  perluDitingkatkan: KsStrategicPoint[];
  perluDinaikkan: KsStrategicPoint[];
  predikatBreakdown: KsPredikatSummaryItem[];
  skpCounts: {
    diAtasEkspektasi: number;
    sesuaiEkspektasi: number;
    butuhPeningkatan: number;
    diBawahEkspektasi: number;
  };
  rankedEmployees: KsRankedEmployee[];
}

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function getShortDisplayName(nama: string): string {
  return nama.split(',')[0].trim();
}

function mapPredikatToSkp(predikat: PredikatType, skor: number): {
  skpRating: SkpBehaviorRating;
  skpSikapLabel: string;
  actionTier: KsActionTier;
} {
  switch (predikat) {
    case 'SANGAT_BAIK':
      return {
        skpRating: 'Di Atas Ekspektasi',
        skpSikapLabel: `BerAKHLAK Teladan (${skor.toFixed(1)})`,
        actionTier: 'terbaik',
      };
    case 'BAIK':
      return {
        skpRating: 'Sesuai Ekspektasi',
        skpSikapLabel: `BerAKHLAK Baik (${skor.toFixed(1)})`,
        actionTier: 'memadai',
      };
    case 'CUKUP':
      return {
        skpRating: 'Butuh Peningkatan',
        skpSikapLabel: `Pembinaan Ringan (${skor.toFixed(1)})`,
        actionTier: 'perlu_pembinaan',
      };
    case 'KURANG':
    case 'SANGAT_KURANG':
    default:
      return {
        skpRating: 'Di Bawah Ekspektasi',
        skpSikapLabel: `Pembinaan Disiplin (${skor.toFixed(1)})`,
        actionTier: 'perlu_pembinaan',
      };
  }
}

function buildEmployeeRecommendation(
  summary: EmployeeMonthlySummary,
  kehadiranPct: number,
  lateDaysCount: number,
  skpRating: SkpBehaviorRating
): string {
  const { totalTerlambatMenit, totalTAD, totalTAP, totalAlpha, predikatInfo } = summary;
  const issues: string[] = [];

  if (totalAlpha > 0) {
    issues.push(`${totalAlpha} hari Alpha/TK`);
  }
  if (totalTAD > 0 || totalTAP > 0) {
    issues.push(`${totalTAD} TAD / ${totalTAP} TAP`);
  }
  if (totalTerlambatMenit > 0) {
    issues.push(
      `akumulasi terlambat ${totalTerlambatMenit} mnt${lateDaysCount > 0 ? ` (${lateDaysCount} hr)` : ''}`
    );
  }

  if (predikatInfo.predikat === 'SANGAT_BAIK') {
    return `Pertahankan konsistensi kehadiran (${kehadiranPct.toFixed(1)}%) & ketepatan waktu. Layak dijadikan acuan nilai SKP "${skpRating}" dan teladan disiplin sekolah.`;
  }

  if (predikatInfo.predikat === 'BAIK') {
    if (issues.length === 0) {
      return `Disiplin baik (${kehadiranPct.toFixed(1)}%). Pertahankan kepatuhan jadwal masuk dan lengkapi administrasi kehadiran menuju predikat Sangat Baik.`;
    }
    return `Kinerja kehadiran memadai (${kehadiranPct.toFixed(1)}%), namun perlu menekan ${issues.join(', ')} agar naik ke predikat Sangat Baik (A+).`;
  }

  if (predikatInfo.predikat === 'CUKUP') {
    return `Perlu peningkatan disiplin (${issues.join(', ') || `kehadiran ${kehadiranPct.toFixed(1)}%`}). Disarankan teguran lisan/pembinaan langsung Kepala Sekolah untuk perbaikan SKP sikap.`;
  }

  return `Prioritas pembinaan disiplin khusus (${issues.join(', ') || `kehadiran ${kehadiranPct.toFixed(1)}%`}). Perlu klarifikasi tertulis, pemantauan ketat, dan evaluasi sikap kerja sesuai PP 94/2021.`;
}

export function generateKsMonthlyAnalysis(
  employees: Employee[],
  attendanceMap: Record<string, Record<string, DailyAttendance>>,
  config: AttendanceConfig,
  year: number,
  month: number
): KsMonthlyAnalysisResult {
  const monthName = MONTH_NAMES[month - 1] || `Bulan ${month}`;
  const daysInMonth = new Date(year, month, 0).getDate();
  const totalWorkingDays = getMonthlyWorkingDaysCount(year, month, config.holidays);

  const rawEntries = employees.map((emp) => {
    const empRecords = attendanceMap[emp.id];
    const summary = calculateEmployeeSummary(emp, empRecords, config, year, month);

    let lateDaysCount = 0;
    let tepatWaktuHari = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const { isNonWorkingDay } = isDateNonWorkingDay(dateStr, config.holidays);
      if (isNonWorkingDay) continue;

      const rec = empRecords?.[dateStr];
      if (!rec || rec.status === 'LIBUR') continue;

      const isLate =
        rec.status === 'TERLAMBAT' ||
        rec.status === 'PULANG_AWAL' ||
        (rec.status === 'HADIR' &&
          ((rec.menitTerlambat !== undefined && rec.menitTerlambat > 0) ||
            (rec.jamDatang
              ? evaluateLatenessStatus(
                  rec.jamDatang,
                  config.defaultJamMasuk,
                  config.toleransiKeterlambatanMenit
                ).isLate
              : false)));

      if (isLate) {
        lateDaysCount++;
      } else if (rec.status === 'HADIR') {
        tepatWaktuHari++;
      }
    }

    const effectivePresentDays = Math.min(
      summary.totalHariKerja,
      summary.totalHadir + summary.totalDL
    );
    const kehadiranEfektifPct =
      summary.totalHariKerja > 0
        ? Math.round((effectivePresentDays / summary.totalHariKerja) * 1000) / 10
        : 100;

    const pelanggaranTotal = summary.totalTAD + summary.totalTAP + summary.totalAlpha;
    const { skpRating, skpSikapLabel, actionTier } = mapPredikatToSkp(
      summary.predikatInfo.predikat,
      summary.predikatInfo.skor
    );

    const rekomendasiKS = buildEmployeeRecommendation(
      summary,
      kehadiranEfektifPct,
      lateDaysCount,
      skpRating
    );

    return {
      summary,
      kehadiranEfektifHari: effectivePresentDays,
      kehadiranEfektifPct,
      tepatWaktuHari,
      lateDaysCount,
      pelanggaranTotal,
      skpRating,
      skpSikapLabel,
      skpNilaiAcuan: summary.predikatInfo.skor,
      rekomendasiKS,
      actionTier,
    };
  });

  // Sort strictly from best (#1) to worst (#N)
  const sortedEntries = [...rawEntries].sort((a, b) => {
    if (b.summary.predikatInfo.skor !== a.summary.predikatInfo.skor) {
      return b.summary.predikatInfo.skor - a.summary.predikatInfo.skor;
    }
    if (b.kehadiranEfektifPct !== a.kehadiranEfektifPct) {
      return b.kehadiranEfektifPct - a.kehadiranEfektifPct;
    }
    if (a.pelanggaranTotal !== b.pelanggaranTotal) {
      return a.pelanggaranTotal - b.pelanggaranTotal;
    }
    if (a.summary.totalTerlambatMenit !== b.summary.totalTerlambatMenit) {
      return a.summary.totalTerlambatMenit - b.summary.totalTerlambatMenit;
    }
    return a.summary.employee.nama.localeCompare(b.summary.employee.nama, 'id');
  });

  const rankedEmployees: KsRankedEmployee[] = sortedEntries.map((entry, idx) => ({
    rank: idx + 1,
    ...entry,
  }));

  const totalEmployees = rankedEmployees.length;
  const totalLateMinutes = rankedEmployees.reduce(
    (acc, r) => acc + r.summary.totalTerlambatMenit,
    0
  );
  const totalTadTap = rankedEmployees.reduce(
    (acc, r) => acc + r.summary.totalTAD + r.summary.totalTAP,
    0
  );
  const totalAlpha = rankedEmployees.reduce((acc, r) => acc + r.summary.totalAlpha, 0);
  const totalPotonganRp = rankedEmployees.reduce(
    (acc, r) => acc + r.summary.totalPotonganRp,
    0
  );

  const avgAttendancePct =
    totalEmployees > 0
      ? Math.round(
          (rankedEmployees.reduce((acc, r) => acc + r.kehadiranEfektifPct, 0) /
            totalEmployees) *
            10
        ) / 10
      : 0;

  const avgDisciplineScore =
    totalEmployees > 0
      ? Math.round(
          (rankedEmployees.reduce((acc, r) => acc + r.summary.predikatInfo.skor, 0) /
            totalEmployees) *
            10
        ) / 10
      : 0;

  // Predikat counts
  const countByPredikat = (p: PredikatType) =>
    rankedEmployees.filter((r) => r.summary.predikatInfo.predikat === p).length;
  const pctEmp = (count: number) =>
    totalEmployees > 0 ? Math.round((count / totalEmployees) * 1000) / 10 : 0;

  const cSangatBaik = countByPredikat('SANGAT_BAIK');
  const cBaik = countByPredikat('BAIK');
  const cCukup = countByPredikat('CUKUP');
  const cKurang = countByPredikat('KURANG');
  const cSangatKurang = countByPredikat('SANGAT_KURANG');

  const predikatBreakdown: KsPredikatSummaryItem[] = [
    {
      predikat: 'SANGAT_BAIK',
      label: 'Sangat Baik (A+)',
      count: cSangatBaik,
      percentage: pctEmp(cSangatBaik),
      skpReference: 'Di Atas Ekspektasi',
    },
    {
      predikat: 'BAIK',
      label: 'Baik (A)',
      count: cBaik,
      percentage: pctEmp(cBaik),
      skpReference: 'Sesuai Ekspektasi',
    },
    {
      predikat: 'CUKUP',
      label: 'Cukup (B)',
      count: cCukup,
      percentage: pctEmp(cCukup),
      skpReference: 'Butuh Peningkatan',
    },
    {
      predikat: 'KURANG',
      label: 'Kurang (C)',
      count: cKurang,
      percentage: pctEmp(cKurang),
      skpReference: 'Di Bawah Ekspektasi',
    },
    {
      predikat: 'SANGAT_KURANG',
      label: 'Sangat Kurang (D)',
      count: cSangatKurang,
      percentage: pctEmp(cSangatKurang),
      skpReference: 'Di Bawah Ekspektasi',
    },
  ];

  const skpCounts = {
    diAtasEkspektasi: cSangatBaik,
    sesuaiEkspektasi: cBaik,
    butuhPeningkatan: cCukup,
    diBawahEkspektasi: cKurang + cSangatKurang,
  };

  // 1. Hal yang Perlu Dipertahankan
  const sangatBaikList = rankedEmployees.filter(
    (r) => r.summary.predikatInfo.predikat === 'SANGAT_BAIK'
  );
  const zeroAlphaList = rankedEmployees.filter((r) => r.summary.totalAlpha === 0);
  const zeroLateList = rankedEmployees.filter(
    (r) => r.summary.totalTerlambatMenit === 0 && r.summary.totalTAD === 0 && r.summary.totalTAP === 0
  );

  const perluDipertahankan: KsStrategicPoint[] = [
    {
      title: 'Pegawai Berpredikat Sangat Baik (A+) & Layak SKP Di Atas Ekspektasi',
      metricLabel: `${sangatBaikList.length} dari ${totalEmployees} pegawai (${pctEmp(sangatBaikList.length)}%)`,
      detail:
        sangatBaikList.length > 0
          ? `Mempertahankan konsistensi kehadiran tinggi tanpa Alpha maupun pelanggaran absen. Dapat diberikan apresiasi resmi dan nilai sikap kerja "Di Atas Ekspektasi".`
          : `Belum ada pegawai yang memenuhi ambang Sangat Baik (skor >= 96, 0 TAD/TAP/Alpha, telat <= 15 mnt); fokus pertahankan pegawai pada kategori Baik (A).`,
      employeeNames: sangatBaikList.slice(0, 6).map((r) => getShortDisplayName(r.summary.employee.nama)),
    },
    {
      title: 'Kepatuhan Kehadiran Tanpa Alpha (Nihil Mangkir)',
      metricLabel: `${zeroAlphaList.length} dari ${totalEmployees} pegawai (${pctEmp(zeroAlphaList.length)}%)`,
      detail: `Pegawai hadir atau melampirkan izin/dinas luar/cuti resmi pada seluruh hari kerja efektif (${totalWorkingDays} HK), menjaga kelancaran layanan pembelajaran.`,
      employeeNames: zeroAlphaList.slice(0, 5).map((r) => getShortDisplayName(r.summary.employee.nama)),
    },
    {
      title: 'Ketertiban Rekam Presensi Datang & Pulang Tepat Waktu',
      metricLabel: `${zeroLateList.length} pegawai tanpa terlambat & tanpa TAD/TAP`,
      detail: `Rekam masuk sebelum batas ${config.defaultJamMasuk} ${config.zonaWaktu} serta absen pulang tertib hingga batas ${config.defaultJamPulang} ${config.zonaWaktu}.`,
      employeeNames: zeroLateList.slice(0, 5).map((r) => getShortDisplayName(r.summary.employee.nama)),
    },
  ];

  // 2. Hal yang Perlu Ditingkatkan
  const lateEmployees = rankedEmployees
    .filter((r) => r.summary.totalTerlambatMenit > 0)
    .sort((a, b) => b.summary.totalTerlambatMenit - a.summary.totalTerlambatMenit);
  const tadTapEmployees = rankedEmployees
    .filter((r) => r.summary.totalTAD > 0 || r.summary.totalTAP > 0)
    .sort((a, b) => b.summary.totalTAD + b.summary.totalTAP - (a.summary.totalTAD + a.summary.totalTAP));
  const baikCategory = rankedEmployees.filter((r) => r.summary.predikatInfo.predikat === 'BAIK');

  const perluDitingkatkan: KsStrategicPoint[] = [
    {
      title: 'Ketepatan Jam Kedatangan Pagi (Pengurangan Menit Terlambat)',
      metricLabel:
        lateEmployees.length > 0
          ? `${totalLateMinutes} menit akumulasi pada ${lateEmployees.length} pegawai`
          : 'Nihil keterlambatan (0 menit)',
      detail:
        lateEmployees.length > 0
          ? `Perlu evaluasi kedatangan pagi terhadap batas masuk ${config.defaultJamMasuk} ${config.zonaWaktu} (toleransi ${config.toleransiKeterlambatanMenit} mnt) agar skor perilaku SKP meningkat.`
          : `Seluruh pegawai tercatat tiba tepat waktu atau dalam batas toleransi resmi.`,
      employeeNames: lateEmployees
        .slice(0, 5)
        .map(
          (r) =>
            `${getShortDisplayName(r.summary.employee.nama)} (${r.summary.totalTerlambatMenit}m)`
        ),
    },
    {
      title: 'Kelengkapan Rekam Finger/Presensi (Kasus TAD & TAP)',
      metricLabel:
        totalTadTap > 0
          ? `${totalTadTap} kasus TAD/TAP pada ${tadTapEmployees.length} pegawai`
          : 'Tertib lengkap (0 TAD / 0 TAP)',
      detail:
        totalTadTap > 0
          ? `Diperlukan pengingat rekam absen datang/pulang dan verifikasi Bukti Izin/SPTJM agar tidak memicu potongan tunjangan & penurunan poin sikap.`
          : `Seluruh rekam absen datang dan pulang pegawai lengkap pada hari masuk kerja.`,
      employeeNames: tadTapEmployees
        .slice(0, 5)
        .map(
          (r) =>
            `${getShortDisplayName(r.summary.employee.nama)} (${r.summary.totalTAD} TAD, ${r.summary.totalTAP} TAP)`
        ),
    },
    {
      title: 'Dorongan Pegawai Predikat Baik (A) Menuju Sangat Baik (A+)',
      metricLabel: `${baikCategory.length} pegawai berada di level Baik (A)`,
      detail: `Kelompok pegawai dengan kinerja stabil yang hanya membutuhkan perbaikan minor (mengurangi keterlambatan kecil atau menjaga konsistensi absen) untuk meraih predikat A+.`,
      employeeNames: baikCategory.slice(0, 5).map((r) => getShortDisplayName(r.summary.employee.nama)),
    },
  ];

  // 3. Hal yang Perlu Dinaikkan / Pembinaan Prioritas
  const alphaEmployees = rankedEmployees
    .filter((r) => r.summary.totalAlpha > 0)
    .sort((a, b) => b.summary.totalAlpha - a.summary.totalAlpha);
  const coachingEmployees = rankedEmployees
    .filter((r) => r.actionTier === 'perlu_pembinaan')
    .sort((a, b) => a.summary.predikatInfo.skor - b.summary.predikatInfo.skor);

  const targetAttendance = Math.max(95, Math.min(100, Math.ceil(avgAttendancePct + 2)));
  const perluDinaikkan: KsStrategicPoint[] = [
    {
      title: 'Eliminasi Ketidakhadiran Tanpa Keterangan (Alpha / TK)',
      metricLabel:
        totalAlpha > 0
          ? `${totalAlpha} hari Alpha pada ${alphaEmployees.length} pegawai`
          : '0 Alpha (Target terjaga)',
      detail:
        totalAlpha > 0
          ? `Wajib dilakukan pemanggilan/klarifikasi langsung oleh Kepala Sekolah dan penegakan disiplin pegawai sebelum pengisian nilai perilaku SKP.`
          : `Tidak terdapat pegawai dengan status Alpha pada bulan ini; pertahankan kontrol pelaporan izin/cuti.`,
      employeeNames: alphaEmployees
        .slice(0, 5)
        .map((r) => `${getShortDisplayName(r.summary.employee.nama)} (${r.summary.totalAlpha} hr)`),
    },
    {
      title: 'Pembinaan Pegawai dengan Predikat Cukup, Kurang & Sangat Kurang',
      metricLabel:
        coachingEmployees.length > 0
          ? `${coachingEmployees.length} pegawai perlu pembinaan khusus`
          : '0 pegawai di zona pembinaan berat',
      detail:
        coachingEmployees.length > 0
          ? `Skor disiplin < 85 atau memiliki Alpha. Memerlukan rencana perbaikan kehadiran bulan depan sebagai syarat kenaikan penilaian sikap SKP.`
          : `Seluruh pegawai sudah berada pada zona minimal Baik (A); targetkan peningkatan merata ke Sangat Baik (A+).`,
      employeeNames: coachingEmployees
        .slice(0, 5)
        .map(
          (r) =>
            `${getShortDisplayName(r.summary.employee.nama)} (${r.summary.predikatInfo.skor})`
        ),
    },
    {
      title: 'Kenaikan Rata-Rata Kehadiran & Efisiensi Pengurangan Potongan TPP',
      metricLabel: `Saat ini ${avgAttendancePct.toFixed(1)}% · Target >= ${targetAttendance}%`,
      detail:
        totalPotonganRp > 0
          ? `Total sanksi potongan disiplin bulan ini sebesar ${formatRupiah(totalPotonganRp)}. Peningkatan ketertiban absen akan menaikkan rata-rata skor unit (${avgDisciplineScore}/100) sekaligus menekan potongan TPP.`
          : `Tingkat kepatuhan mencapai ${avgAttendancePct.toFixed(1)}% tanpa potongan sanksi; naikkan kualitas ketepatan waktu dan kelengkapan dokumentasi dinas.`,
      employeeNames:
        rankedEmployees.length > 0
          ? rankedEmployees
              .slice(-Math.min(3, rankedEmployees.length))
              .reverse()
              .map(
                (r) =>
                  `${getShortDisplayName(r.summary.employee.nama)} (${r.kehadiranEfektifPct}%)`
              )
          : [],
    },
  ];

  // Executive Narrative
  const bestEmp = rankedEmployees[0];
  const worstEmp = rankedEmployees[rankedEmployees.length - 1];
  let executiveNarrative = `Berdasarkan rekapitulasi presensi bulan ${monthName} ${year} (${totalWorkingDays} hari kerja efektif) untuk ${totalEmployees} pegawai, tingkat kehadiran efektif rata-rata mencapai ${avgAttendancePct.toFixed(1)}% dengan rata-rata skor disiplin ${avgDisciplineScore.toFixed(1)}/100.`;

  if (bestEmp) {
    executiveNarrative += ` Peringkat terbaik dicapai oleh ${getShortDisplayName(bestEmp.summary.employee.nama)} (Skor ${bestEmp.summary.predikatInfo.skor}, ${bestEmp.summary.predikatInfo.label}).`;
  }
  if (coachingEmployees.length > 0 && worstEmp) {
    executiveNarrative += ` Terdapat ${coachingEmployees.length} pegawai dengan kategori Butuh Peningkatan / Di Bawah Ekspektasi (terendah: ${getShortDisplayName(worstEmp.summary.employee.nama)}, Skor ${worstEmp.summary.predikatInfo.skor}) yang perlu menjadi perhatian pembinaan Kepala Sekolah sebelum penetapan nilai sikap SKP.`;
  } else {
    executiveNarrative += ` Seluruh pegawai telah memenuhi standar minimal perilaku kerja Sesuai/Di Atas Ekspektasi untuk acuan penilaian SKP.`;
  }

  return {
    month,
    year,
    monthName,
    totalEmployees,
    totalWorkingDays,
    avgAttendancePct,
    avgDisciplineScore,
    totalLateMinutes,
    totalTadTap,
    totalAlpha,
    totalPotonganRp,
    executiveNarrative,
    perluDipertahankan,
    perluDitingkatkan,
    perluDinaikkan,
    predikatBreakdown,
    skpCounts,
    rankedEmployees,
  };
}
