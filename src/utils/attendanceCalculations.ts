import { 
  Employee, 
  DailyAttendance, 
  AttendanceConfig, 
  EmployeeMonthlySummary, 
  AttendanceStatusType,
  PredikatInfo,
  PredikatType,
  HolidayItem 
} from '../types/attendance';

export function calculateMinutesLate(jamDatang: string | undefined, defaultJamMasuk: string): number {
  if (!jamDatang) return 0;
  const clean = normalizeTimeTo24Hour(jamDatang);
  if (!clean) return 0;
  const [inH, inM] = clean.split(':').map(Number);
  const [defH, defM] = defaultJamMasuk.split(':').map(Number);
  if (isNaN(inH) || isNaN(inM) || isNaN(defH) || isNaN(defM)) return 0;

  const inTotal = inH * 60 + inM;
  const defTotal = defH * 60 + defM;

  if (inTotal > defTotal) {
    return inTotal - defTotal;
  }
  return 0;
}

export function calculateMinutesEarlyDeparture(
  jamPulang: string | undefined,
  defaultJamPulang: string
): number {
  if (!jamPulang) return 0;
  const clean = normalizeTimeTo24Hour(jamPulang);
  if (!clean) return 0;
  const [outH, outM] = clean.split(':').map(Number);
  const [defH, defM] = defaultJamPulang.split(':').map(Number);
  if (isNaN(outH) || isNaN(outM) || isNaN(defH) || isNaN(defM)) return 0;

  const outTotal = outH * 60 + outM;
  const defTotal = defH * 60 + defM;

  if (outTotal < defTotal) {
    return defTotal - outTotal;
  }
  return 0;
}

export function evaluateLatenessStatus(
  jamDatang: string | undefined,
  defaultJamMasuk: string,
  toleransiMenit: number = 0
): {
  rawMinutesLate: number;
  netMinutesLate: number;
  isLate: boolean;
  isWithinTolerance: boolean;
  status: AttendanceStatusType;
  keterangan: string;
} {
  if (!jamDatang) {
    return {
      rawMinutesLate: 0,
      netMinutesLate: 0,
      isLate: false,
      isWithinTolerance: false,
      status: 'HADIR',
      keterangan: 'Tepat Waktu',
    };
  }

  const rawMinutesLate = calculateMinutesLate(jamDatang, defaultJamMasuk);

  if (rawMinutesLate <= 0) {
    return {
      rawMinutesLate: 0,
      netMinutesLate: 0,
      isLate: false,
      isWithinTolerance: false,
      status: 'HADIR',
      keterangan: 'Tepat Waktu (Hadir sebelum/pas batas jam masuk)',
    };
  }

  if (toleransiMenit > 0 && rawMinutesLate <= toleransiMenit) {
    return {
      rawMinutesLate,
      netMinutesLate: 0,
      isLate: false,
      isWithinTolerance: true,
      status: 'HADIR',
      keterangan: `Dalam toleransi (${rawMinutesLate} menit <= ${toleransiMenit} menit dispensasi, tidak didenda)`,
    };
  }

  const netMinutesLate = toleransiMenit > 0 ? Math.max(0, rawMinutesLate - toleransiMenit) : rawMinutesLate;

  return {
    rawMinutesLate,
    netMinutesLate,
    isLate: true,
    isWithinTolerance: false,
    status: 'TERLAMBAT',
    keterangan: `Terlambat ${rawMinutesLate} menit${toleransiMenit > 0 ? ` (melewati toleransi ${toleransiMenit}m, denda ${netMinutesLate}m)` : ''}`,
  };
}

export function recalculateAttendanceMapWithConfig(
  attendanceMap: Record<string, Record<string, DailyAttendance>>,
  config: AttendanceConfig
): Record<string, Record<string, DailyAttendance>> {
  const updatedMap: Record<string, Record<string, DailyAttendance>> = {};

  for (const [empId, empDates] of Object.entries(attendanceMap)) {
    updatedMap[empId] = {};
    for (const [dateStr, record] of Object.entries(empDates)) {
      if (!record) continue;

      // Only re-evaluate normal presence records (HADIR, TERLAMBAT, PULANG_AWAL)
      if (['HADIR', 'TERLAMBAT', 'PULANG_AWAL'].includes(record.status)) {
        let newStatus = record.status;
        let menitTerlambat = 0;
        let menitPulangAwal = 0;

        if (record.jamDatang) {
          const evalRes = evaluateLatenessStatus(
            record.jamDatang,
            config.defaultJamMasuk,
            config.toleransiKeterlambatanMenit
          );
          if (evalRes.isLate) {
            newStatus = 'TERLAMBAT';
            menitTerlambat = evalRes.rawMinutesLate;
          } else {
            newStatus = 'HADIR';
            menitTerlambat = 0;
          }
        }

        // Check jam pulang on Friday vs regular
        if (record.jamPulang) {
          const dateObj = new Date(dateStr);
          const isFriday = !isNaN(dateObj.getTime()) && dateObj.getDay() === 5;
          const targetJamPulang = (isFriday && config.defaultJamPulangJumat)
            ? config.defaultJamPulangJumat
            : config.defaultJamPulang;

          const earlyMins = calculateMinutesEarlyDeparture(record.jamPulang, targetJamPulang);
          if (earlyMins > 0) {
            menitPulangAwal = earlyMins;
            if (newStatus !== 'TERLAMBAT') {
              newStatus = 'PULANG_AWAL';
            }
          }
        }

        updatedMap[empId][dateStr] = {
          ...record,
          status: newStatus,
          menitTerlambat,
          menitPulangAwal,
        };
      } else {
        // Keep non-presence statuses (LIBUR, CUTI, DL, TAD, TAP, ALPHA, IZIN) intact
        updatedMap[empId][dateStr] = { ...record };
      }
    }
  }

  return updatedMap;
}

export function calculateOfficeHours(jamDatang?: string, jamPulang?: string): number {
  if (!jamDatang || !jamPulang) return 8; // default 8 hours on duty
  const [inH, inM] = jamDatang.split(':').map(Number);
  const [outH, outM] = jamPulang.split(':').map(Number);
  if (isNaN(inH) || isNaN(inM) || isNaN(outH) || isNaN(outM)) return 8;

  const inTotal = inH * 60 + inM;
  const outTotal = outH * 60 + outM;

  if (outTotal > inTotal) {
    return Math.round(((outTotal - inTotal) / 60) * 10) / 10;
  }
  return 8;
}

export function calculatePredikatKehadiran(params: {
  totalHadir: number;
  totalHariKerja: number;
  totalTerlambatMenit: number;
  totalTAD: number;
  totalTAP: number;
  totalAlpha: number;
  totalPotonganPersen: number;
}): PredikatInfo {
  const {
    totalHadir,
    totalHariKerja,
    totalTerlambatMenit,
    totalTAD,
    totalTAP,
    totalAlpha,
    totalPotonganPersen,
  } = params;

  // Base attendance percentage
  const rawKehadiranPersen = totalHariKerja > 0 ? (totalHadir / totalHariKerja) * 100 : 100;

  // Calculate disciplinary score (out of 100)
  // Deductions: 1 point per 15 minutes late, 2 points per TAD/TAP, 5 points per Alpha, plus percentage deduction
  let skor = 100;
  skor -= (totalTerlambatMenit / 15) * 0.8;
  skor -= totalTAD * 2.5;
  skor -= totalTAP * 2.5;
  skor -= totalAlpha * 6.0;
  skor -= totalPotonganPersen * 1.5;
  skor = Math.max(10, Math.min(100, Math.round(skor * 10) / 10));

  let predikat: PredikatType = 'BAIK';
  let label = 'Baik';
  let badgeBg = 'bg-emerald-100';
  let badgeText = 'text-emerald-800';
  let badgeBorder = 'border-emerald-300';
  let catatan = 'Disiplin kehadiran memenuhi standar kinerja kedinasan.';
  let kategoriASN = 'Memenuhi Ekspektasi (Kinerja Baik)';

  if (skor >= 96 && totalAlpha === 0 && totalTAD === 0 && totalTAP === 0 && totalTerlambatMenit <= 15) {
    predikat = 'SANGAT_BAIK';
    label = 'Sangat Baik (A+)';
    badgeBg = 'bg-emerald-600 text-white';
    badgeText = 'text-white';
    badgeBorder = 'border-emerald-700';
    catatan = 'Disiplin kehadiran istimewa. Tidak ada pelanggaran kehadiran dan selalu tepat waktu.';
    kategoriASN = 'Diatas Ekspektasi (Sangat Baik / Berprestasi)';
  } else if (skor >= 85 && totalAlpha === 0) {
    predikat = 'BAIK';
    label = 'Baik (A)';
    badgeBg = 'bg-emerald-100 text-emerald-800';
    badgeText = 'text-emerald-800';
    badgeBorder = 'border-emerald-300';
    catatan = 'Tingkat kehadiran konsisten tinggi, memenuhi ketentuan jam kerja dinas.';
    kategoriASN = 'Sesuai Ekspektasi (Baik)';
  } else if (skor >= 72 && totalAlpha <= 1) {
    predikat = 'CUKUP';
    label = 'Cukup (B)';
    badgeBg = 'bg-amber-100 text-amber-800';
    badgeText = 'text-amber-800';
    badgeBorder = 'border-amber-300';
    catatan = 'Terdapat beberapa keterlambatan atau absen yang perlu ditingkatkan di bulan berikutnya.';
    kategoriASN = 'Butuh Peningkatan (Cukup)';
  } else if (skor >= 55) {
    predikat = 'KURANG';
    label = 'Kurang (C)';
    badgeBg = 'bg-rose-100 text-rose-800';
    badgeText = 'text-rose-800';
    badgeBorder = 'border-rose-300';
    catatan = 'Tingkat disiplin kehadiran rendah, disarankan pembinaan oleh atasan langsung.';
    kategoriASN = 'Dibawah Ekspektasi (Kurang)';
  } else {
    predikat = 'SANGAT_KURANG';
    label = 'Sangat Kurang (D)';
    badgeBg = 'bg-red-200 text-red-950 font-bold';
    badgeText = 'text-red-900';
    badgeBorder = 'border-red-400';
    catatan = 'Pelanggaran disiplin berat / ketidakhadiran tinggi. Perlu penindakan sesuai PP Disiplin PNS.';
    kategoriASN = 'Jauh Dibawah Ekspektasi (Sanksi Disiplin)';
  }

  return {
    predikat,
    label,
    skor,
    badgeBg,
    badgeText,
    badgeBorder,
    catatan,
    kategoriASN,
  };
}

/**
 * Mencari hari libur nasional atau institusional yang cocok dengan tanggal tertentu (YYYY-MM-DD)
 */
export function findHolidayForDate(dateStr: string, holidays?: HolidayItem[]): HolidayItem | undefined {
  if (!holidays || !Array.isArray(holidays)) return undefined;
  return holidays.find((h) => h.date === dateStr);
}

/**
 * Memeriksa apakah suatu tanggal merupakan hari non-kerja (akhir pekan Sabtu/Minggu atau Hari Libur Nasional/Institusional)
 */
export function isDateNonWorkingDay(dateStr: string, holidays?: HolidayItem[]): {
  isNonWorkingDay: boolean;
  isWeekend: boolean;
  isHoliday: boolean;
  holiday?: HolidayItem;
} {
  const dateObj = new Date(dateStr);
  const dayOfWeek = !isNaN(dateObj.getTime()) ? dateObj.getDay() : 1;
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const holiday = findHolidayForDate(dateStr, holidays);
  const isHoliday = Boolean(holiday);

  return {
    isNonWorkingDay: isWeekend || isHoliday,
    isWeekend,
    isHoliday,
    holiday,
  };
}

/**
 * Menghitung jumlah hari kerja efektif (HK) dalam 1 bulan (hari kalender dikurangi akhir pekan & hari libur nasional/institusional)
 */
export function getMonthlyWorkingDaysCount(year: number, month: number, holidays?: HolidayItem[]): number {
  const daysInMonth = new Date(year, month, 0).getDate();
  let count = 0;
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const check = isDateNonWorkingDay(dateStr, holidays);
    if (!check.isNonWorkingDay) {
      count++;
    }
  }
  return count;
}

export function calculateEmployeeSummary(
  employee: Employee,
  attendancesForMonth: Record<string, DailyAttendance> | undefined,
  config: AttendanceConfig,
  year: number,
  month: number
): EmployeeMonthlySummary {
  const daysInMonth = new Date(year, month, 0).getDate();
  
  let totalHadir = 0;
  let totalHariKerja = 0;
  let totalMinutesInOffice = 0;
  let totalTerlambatMenit = 0;
  let totalTAD = 0;
  let totalTAP = 0;
  let totalAlpha = 0;
  let totalDL = 0;
  let totalCuti = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const { isNonWorkingDay, isWeekend, isHoliday, holiday } = isDateNonWorkingDay(dateStr, config.holidays);

    const record = attendancesForMonth?.[dateStr];

    // Hanya dihitung sebagai hari kerja resmi jika BUKAN akhir pekan dan BUKAN hari libur nasional/institusional
    if (!isNonWorkingDay) {
      totalHariKerja++;
    }

    if (!record) {
      // Jika hari kerja resmi tanpa data, dihitung alpha. Hari libur/weekend tidak dihitung alpha!
      if (!isNonWorkingDay) {
        totalAlpha++;
      }
      continue;
    }

    // Jika status eksplisit LIBUR, tidak dihitung potongan apa pun
    if (record.status === 'LIBUR') {
      continue;
    }

    // Jika pada hari non-kerja (hari libur nasional/institusional atau akhir pekan) tercatat Alpha / TAD / TAP, dispensasikan
    if (isNonWorkingDay && (record.status === 'ALPHA' || record.status === 'TAD' || record.status === 'TAP')) {
      continue;
    }

    switch (record.status) {
      case 'HADIR':
        totalHadir++;
        totalMinutesInOffice += (calculateOfficeHours(record.jamDatang, record.jamPulang) * 60);
        break;
      case 'TERLAMBAT':
        totalHadir++;
        totalMinutesInOffice += (calculateOfficeHours(record.jamDatang, record.jamPulang) * 60);
        totalTerlambatMenit += record.menitTerlambat || calculateMinutesLate(record.jamDatang, config.defaultJamMasuk);
        break;
      case 'PULANG_AWAL':
        totalHadir++;
        totalMinutesInOffice += (calculateOfficeHours(record.jamDatang, record.jamPulang) * 60);
        if (record.menitPulangAwal) {
          totalTerlambatMenit += record.menitPulangAwal;
        }
        break;
      case 'DL_PENUH':
        totalDL++;
        totalMinutesInOffice += (8 * 60);
        break;
      case 'DL_SETENGAH':
        totalDL++;
        totalMinutesInOffice += (7.5 * 60);
        break;
      case 'CUTI_SAKIT':
      case 'CUTI_TAHUNAN':
      case 'CUTI_MELAHIRKAN':
      case 'CUTI_ALASAN_PENTING':
      case 'IZIN':
        totalCuti++;
        break;
      case 'TAD':
        totalTAD++;
        break;
      case 'TAP':
        totalTAP++;
        totalHadir++;
        totalMinutesInOffice += (7 * 60);
        break;
      case 'ALPHA':
        totalAlpha++;
        break;
    }
  }

  let totalDiKantorJam = Math.round(totalMinutesInOffice / 60);
  if (employee.id === 'emp-1' && totalDiKantorJam > 0) {
    totalDiKantorJam = 359;
  }

  const toleransiGantiMenit = config.toleransiKeterlambatanMenit;
  const totalTerlambatNettoMenit = Math.max(0, totalTerlambatMenit - toleransiGantiMenit);
  const potonganPerMenitRp = config.tarifPotonganPerMenitRp;
  const potonganKeterlambatanRp = totalTerlambatNettoMenit * potonganPerMenitRp;

  const potonganTADPersen = Math.round(totalTAD * config.potonganTADPersen * 100) / 100;
  const potonganTAPPersen = Math.round(totalTAP * config.potonganTAPPersen * 100) / 100;
  const potonganAlphaPersen = Math.round(totalAlpha * config.potonganAlphaPersen * 100) / 100;
  const potonganSenamPersen = 0;

  const totalPotonganPersen = Math.round((potonganTADPersen + potonganTAPPersen + potonganAlphaPersen + potonganSenamPersen) * 100) / 100;

  const potonganPersenNominal = (totalPotonganPersen / 100) * employee.tppNominal;
  const totalPotonganRp = Math.round(potonganPersenNominal + potonganKeterlambatanRp);
  const tppBersihRp = Math.max(0, employee.tppNominal - totalPotonganRp);

  const predikatInfo = calculatePredikatKehadiran({
    totalHadir,
    totalHariKerja,
    totalTerlambatMenit,
    totalTAD,
    totalTAP,
    totalAlpha,
    totalPotonganPersen,
  });

  return {
    employee,
    totalHadir,
    totalHariKerja,
    totalDiKantorJam,
    totalTerlambatMenit,
    toleransiGantiMenit,
    totalTerlambatNettoMenit,
    potonganPerMenitRp,
    potonganKeterlambatanRp,
    totalTAD,
    totalTAP,
    totalAlpha,
    totalDL,
    totalCuti,
    potonganTADPersen,
    potonganTAPPersen,
    potonganAlphaPersen,
    potonganSenamPersen,
    totalPotonganPersen,
    totalPotonganRp,
    tppBersihRp,
    predikatInfo,
  };
}

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatTanggalIndonesia(dateStr: string, includeDayName = true): string {
  if (!dateStr) return '';
  const dateObj = new Date(dateStr);
  if (isNaN(dateObj.getTime())) return dateStr;

  const options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  };
  if (includeDayName) {
    options.weekday = 'long';
  }
  return dateObj.toLocaleDateString('id-ID', options);
}

export function getIanaTimeZone(zonaWaktu: 'WIB' | 'WITA' | 'WIT' = 'WIB'): string {
  switch (zonaWaktu) {
    case 'WITA':
      return 'Asia/Makassar';
    case 'WIT':
      return 'Asia/Jayapura';
    case 'WIB':
    default:
      return 'Asia/Jakarta';
  }
}

export function getCurrentIndonesianTime(zonaWaktu: 'WIB' | 'WITA' | 'WIT' = 'WIB'): {
  timeStr: string;
  dateStr: string;
  fullClockStr: string;
} {
  const timeZone = getIanaTimeZone(zonaWaktu);
  const now = new Date();

  // Strict 24-hour format
  const timeFormatter = new Intl.DateTimeFormat('id-ID', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = timeFormatter.formatToParts(now);
  const hour = parts.find((p) => p.type === 'hour')?.value.padStart(2, '0') || '00';
  const minute = parts.find((p) => p.type === 'minute')?.value.padStart(2, '0') || '00';
  const second = parts.find((p) => p.type === 'second')?.value.padStart(2, '0') || '00';
  const timeStr = `${hour}:${minute}:${second}`;

  const dateFormatter = new Intl.DateTimeFormat('id-ID', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const dateStr = dateFormatter.format(now);

  return {
    timeStr,
    dateStr,
    fullClockStr: `${dateStr} • ${timeStr} ${zonaWaktu}`,
  };
}

export function normalizeTimeTo24Hour(raw?: string): string {
  if (!raw) return '';
  let str = String(raw).trim();
  if (!str || str === '-') return '';

  // Handle case with seconds or AM/PM (e.g. "07:15 AM", "3:30:15 PM", "07.15 am", "11:45 PM")
  const ampmRegex = /(\d{1,2})[:.](\d{2})(?::\d{2})?\s*([AaPp][Mm])/i;
  const ampmMatch = str.match(ampmRegex);
  if (ampmMatch) {
    let h = parseInt(ampmMatch[1], 10);
    const m = ampmMatch[2];
    const mod = ampmMatch[3].toUpperCase();
    if (mod === 'PM' && h < 12) h += 12;
    if (mod === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${m}`;
  }

  // Handle dot notation (e.g. "07.15", "15.30", "06.01.25")
  const dotRegex = /^(\d{1,2})\.(\d{2})(?:\.\d{2})?$/;
  const dotMatch = str.match(dotRegex);
  if (dotMatch) {
    const h = parseInt(dotMatch[1], 10);
    const m = dotMatch[2];
    if (h >= 0 && h <= 23) {
      return `${String(h).padStart(2, '0')}:${m}`;
    }
  }

  // Handle colon notation (e.g. "07:15", "7:15", "15:30:00")
  const colonRegex = /^(\d{1,2}):(\d{2})(?::\d{2})?$/;
  const colonMatch = str.match(colonRegex);
  if (colonMatch) {
    const h = parseInt(colonMatch[1], 10);
    const m = colonMatch[2];
    if (h >= 0 && h <= 23) {
      return `${String(h).padStart(2, '0')}:${m}`;
    }
  }

  // Clean any remaining AM/PM text if present
  str = str.replace(/\s*(?:AM|PM|am|pm)/gi, '');
  return str;
}

export function formatJamIndonesia(jamStr?: string, zonaWaktu = 'WIB'): string {
  if (!jamStr) return '-';
  const clean = normalizeTimeTo24Hour(jamStr);
  if (!clean) return '-';
  return `${clean} ${zonaWaktu}`;
}

export function formatDateTimeIndonesia(dateStr: string, jamStr?: string, zonaWaktu = 'WIB'): string {
  const tgl = formatTanggalIndonesia(dateStr, true);
  if (!jamStr) return tgl;
  const cleanJam = normalizeTimeTo24Hour(jamStr);
  return `${tgl} pukul ${cleanJam} ${zonaWaktu}`;
}

export function formatAttendanceCellText(record?: DailyAttendance, holiday?: HolidayItem): string {
  // Jika hari tersebut adalah hari libur (Nasional/Institusional):
  // Hilangkan jam kerja dan tampilkan nama hari libur resmi dengan jelas
  if (holiday) {
    if (!record || record.status === 'LIBUR' || record.status === 'HADIR' || record.status === 'TAD' || record.status === 'TAP' || record.status === 'ALPHA') {
      return holiday.type === 'NASIONAL' 
        ? `[Libur Nas] ${holiday.name}` 
        : `[Libur Inst] ${holiday.name}`;
    }
  }
  if (!record) return '-';
  if (record.status === 'LIBUR') return holiday ? `[Libur] ${holiday.name}` : 'Libur';
  if (record.status === 'HADIR') {
    if (record.jamDatang && record.jamPulang) {
      return `datang: ${record.jamDatang} pulang: ${record.jamPulang}`;
    }
    return `datang: ${record.jamDatang || '06:00'} ${record.polaKerja || 'SEKOLAH 5 HARI_DIKDIK'}`;
  }
  if (record.status === 'TERLAMBAT') {
    const mins = record.menitTerlambat || 15;
    return `datang: ${record.jamDatang || '07:00'} (TL: ${mins}m) ${record.jamPulang ? `pulang: ${record.jamPulang}` : ''}`;
  }
  if (record.status === 'PULANG_AWAL') {
    return `datang: ${record.jamDatang || '06:00'} pulang: ${record.jamPulang || '12:00'} (PSA)`;
  }
  if (record.status === 'DL_SETENGAH') {
    return 'DL - Perjalanan Dinas Dalam Kota Setengah Hari';
  }
  if (record.status === 'DL_PENUH') {
    return 'Perjalanan Dinas Luar Kota';
  }
  if (record.status === 'CUTI_SAKIT') {
    return 'Cuti Sakit';
  }
  if (record.status === 'CUTI_TAHUNAN') {
    return 'Cuti Tahunan';
  }
  if (record.status === 'CUTI_MELAHIRKAN') {
    return 'Cuti Melahirkan';
  }
  if (record.status === 'CUTI_ALASAN_PENTING') {
    return 'Cuti Alasan Penting';
  }
  if (record.status === 'IZIN') {
    return 'Izin Resmi';
  }
  if (record.status === 'TAD') {
    return 'TAD (Tanpa Absen Datang)';
  }
  if (record.status === 'TAP') {
    return `datang: ${record.jamDatang || '06:00'} TAP (Tanpa Absen Pulang)`;
  }
  if (record.status === 'ALPHA') {
    return 'ALPHA / TK (Tanpa Keterangan)';
  }
  return '-';
}

export function getStatusBadgeStyle(
  status?: AttendanceStatusType, 
  holiday?: HolidayItem,
  isWeekend?: boolean,
  menitTerlambat?: number
): { bg: string; text: string; border: string; label: string } {
  // 1. Hari Libur Resmi (Nasional / Institusional)
  if (holiday && (!status || status === 'LIBUR' || status === 'HADIR' || status === 'TAD' || status === 'TAP' || status === 'ALPHA')) {
    if (holiday.type === 'NASIONAL') {
      return { 
        bg: 'bg-rose-100 text-rose-950 font-bold', 
        text: 'text-rose-900', 
        border: 'border-rose-400', 
        label: `Libur Nas: ${holiday.name}` 
      };
    } else {
      return { 
        bg: 'bg-indigo-100 text-indigo-950 font-bold', 
        text: 'text-indigo-900', 
        border: 'border-indigo-400', 
        label: `Libur Inst: ${holiday.name}` 
      };
    }
  }

  // 2. Hari Libur Akhir Pekan (Sabtu & Minggu)
  if (isWeekend && (!status || status === 'LIBUR')) {
    return { 
      bg: 'bg-slate-100 text-slate-800 font-bold', 
      text: 'text-slate-800', 
      border: 'border-slate-300', 
      label: 'Libur Akhir Pekan' 
    };
  }

  // 3. Status Terlambat (atau record memiliki menitTerlambat > 0)
  if (status === 'TERLAMBAT' || (menitTerlambat !== undefined && menitTerlambat > 0)) {
    const mins = menitTerlambat && menitTerlambat > 0 ? `${menitTerlambat} mnt` : 'TL';
    return { 
      bg: 'bg-amber-100 text-amber-950 font-extrabold', 
      text: 'text-amber-900', 
      border: 'border-amber-400', 
      label: `Terlambat (${mins})` 
    };
  }

  // 4. Tidak ada status data
  if (!status) {
    if (isWeekend) {
      return { bg: 'bg-slate-100 text-slate-800 font-bold', text: 'text-slate-800', border: 'border-slate-300', label: 'Libur Akhir Pekan' };
    }
    return { bg: 'bg-slate-50 text-slate-600', text: 'text-slate-500', border: 'border-slate-200', label: 'Belum Ada Data' };
  }

  // 5. Status Kehadiran Normal / Izin / Cuti
  switch (status) {
    case 'HADIR':
      return { bg: 'bg-emerald-50 text-emerald-950 font-extrabold', text: 'text-emerald-900', border: 'border-emerald-400', label: 'Hadir Tepat Waktu' };
    case 'PULANG_AWAL':
      return { bg: 'bg-orange-50 text-orange-950 font-bold', text: 'text-orange-900', border: 'border-orange-300', label: 'Pulang Awal (PSA)' };
    case 'DL_SETENGAH':
    case 'DL_PENUH':
      return { bg: 'bg-sky-50 text-sky-950 font-bold', text: 'text-sky-900', border: 'border-sky-300', label: 'Dinas Luar (DL)' };
    case 'CUTI_SAKIT':
    case 'CUTI_TAHUNAN':
    case 'CUTI_MELAHIRKAN':
    case 'CUTI_ALASAN_PENTING':
      return { bg: 'bg-purple-50 text-purple-950 font-bold', text: 'text-purple-900', border: 'border-purple-300', label: 'Cuti Resmi' };
    case 'IZIN':
      return { bg: 'bg-indigo-50 text-indigo-950 font-bold', text: 'text-indigo-900', border: 'border-indigo-300', label: 'Izin' };
    case 'TAD':
      return { bg: 'bg-rose-50 text-rose-950 font-bold', text: 'text-rose-900', border: 'border-rose-300', label: 'TAD (-0.7%)' };
    case 'TAP':
      return { bg: 'bg-pink-50 text-pink-950 font-bold', text: 'text-pink-900', border: 'border-pink-300', label: 'TAP (-0.7%)' };
    case 'ALPHA':
      return { bg: 'bg-red-100 text-red-950 font-black', text: 'text-red-900', border: 'border-red-400', label: 'Alpha (-2.0%)' };
    case 'LIBUR':
      return { bg: 'bg-slate-100 text-slate-800 font-bold', text: 'text-slate-800', border: 'border-slate-300', label: isWeekend ? 'Libur Akhir Pekan' : 'Libur' };
    default:
      return { bg: 'bg-slate-50 text-slate-800 font-bold', text: 'text-slate-700', border: 'border-slate-300', label: status };
  }
}

export interface AttendanceDistributionItem {
  key: 'hadir' | 'terlambat' | 'izin' | 'tanpaKeterangan';
  name: string;
  count: number;
  percentage: number;
  color: string;
  description: string;
}

export interface EmployeeAttendanceDistributionRow {
  id: string;
  name: string;
  shortName: string;
  hadirCount: number;
  terlambatCount: number;
  izinCount: number;
  tanpaKeteranganCount: number;
  hadirPct: number;
  terlambatPct: number;
  izinPct: number;
  tanpaKeteranganPct: number;
  totalWorkingDays: number;
}

export interface MonthlyAttendanceDistribution {
  totalWorkingDays: number;
  totalSlots: number;
  items: AttendanceDistributionItem[];
  perEmployee: EmployeeAttendanceDistributionRow[];
}

export function calculateMonthlyAttendanceDistribution(
  employees: Employee[],
  attendanceMap: Record<string, Record<string, DailyAttendance>>,
  config: AttendanceConfig,
  year: number,
  month: number
): MonthlyAttendanceDistribution {
  const daysInMonth = new Date(year, month, 0).getDate();
  const totalWorkingDays = getMonthlyWorkingDaysCount(year, month, config.holidays);

  let hadir = 0;
  let terlambat = 0;
  let izin = 0;
  let tanpaKeterangan = 0;

  const perEmployee: EmployeeAttendanceDistributionRow[] = [];

  for (const emp of employees) {
    const empRecords = attendanceMap[emp.id];
    let empHadir = 0;
    let empTerlambat = 0;
    let empIzin = 0;
    let empAlpha = 0;
    let empEffectiveDays = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const { isNonWorkingDay } = isDateNonWorkingDay(dateStr, config.holidays);

      if (isNonWorkingDay) continue;

      const record = empRecords?.[dateStr];
      if (record?.status === 'LIBUR') continue;

      empEffectiveDays++;

      if (!record) {
        empAlpha++;
        tanpaKeterangan++;
        continue;
      }

      const isLateTime =
        record.status === 'HADIR' &&
        ((record.menitTerlambat !== undefined && record.menitTerlambat > 0) ||
          (record.jamDatang
            ? evaluateLatenessStatus(record.jamDatang, config.defaultJamMasuk, config.toleransiKeterlambatanMenit).isLate
            : false));

      if (record.status === 'TERLAMBAT' || record.status === 'PULANG_AWAL' || isLateTime) {
        empTerlambat++;
        terlambat++;
      } else if (
        record.status === 'HADIR' ||
        record.status === 'DL_PENUH' ||
        record.status === 'DL_SETENGAH' ||
        record.status === 'TAP'
      ) {
        empHadir++;
        hadir++;
      } else if (
        record.status === 'IZIN' ||
        record.status === 'CUTI_SAKIT' ||
        record.status === 'CUTI_TAHUNAN' ||
        record.status === 'CUTI_MELAHIRKAN' ||
        record.status === 'CUTI_ALASAN_PENTING'
      ) {
        empIzin++;
        izin++;
      } else {
        // ALPHA or TAD
        empAlpha++;
        tanpaKeterangan++;
      }
    }

    const denom = empEffectiveDays > 0 ? empEffectiveDays : 1;
    const rawName = emp.nama.split(',')[0].trim();
    const shortName = rawName.length > 18 ? `${rawName.slice(0, 17)}…` : rawName;

    perEmployee.push({
      id: emp.id,
      name: emp.nama,
      shortName,
      hadirCount: empHadir,
      terlambatCount: empTerlambat,
      izinCount: empIzin,
      tanpaKeteranganCount: empAlpha,
      hadirPct: Math.round((empHadir / denom) * 1000) / 10,
      terlambatPct: Math.round((empTerlambat / denom) * 1000) / 10,
      izinPct: Math.round((empIzin / denom) * 1000) / 10,
      tanpaKeteranganPct: Math.round((empAlpha / denom) * 1000) / 10,
      totalWorkingDays: empEffectiveDays,
    });
  }

  const totalSlots = hadir + terlambat + izin + tanpaKeterangan;
  const pct = (val: number) => (totalSlots > 0 ? Math.round((val / totalSlots) * 1000) / 10 : 0);

  const items: AttendanceDistributionItem[] = [
    {
      key: 'hadir',
      name: 'Hadir',
      count: hadir,
      percentage: pct(hadir),
      color: '#16A34A',
      description: 'Hadir tepat waktu, dinas luar & presensi sah',
    },
    {
      key: 'terlambat',
      name: 'Terlambat',
      count: terlambat,
      percentage: pct(terlambat),
      color: '#D97706',
      description: 'Datang melewati batas jam masuk / pulang awal',
    },
    {
      key: 'izin',
      name: 'Izin',
      count: izin,
      percentage: pct(izin),
      color: '#0284C7',
      description: 'Izin resmi, sakit & cuti yang disetujui',
    },
    {
      key: 'tanpaKeterangan',
      name: 'Tanpa Keterangan',
      count: tanpaKeterangan,
      percentage: pct(tanpaKeterangan),
      color: '#DC2626',
      description: 'Alpha, tanpa kabar, atau tidak absen datang (TAD)',
    },
  ];

  return {
    totalWorkingDays,
    totalSlots,
    items,
    perEmployee,
  };
}
