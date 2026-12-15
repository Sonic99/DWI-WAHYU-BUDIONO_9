import React, { useState, useEffect } from 'react';
import { 
  X, 
  Check, 
  Calendar, 
  Clock, 
  Trash2, 
  Users, 
  Sparkles, 
  AlertTriangle, 
  Building2, 
  ShieldCheck, 
  Info,
  CalendarCheck,
  CheckCircle2,
  CalendarOff
} from 'lucide-react';
import { Employee, AttendanceConfig, AttendanceStatusType, DailyAttendance, HolidayItem, HolidayType } from '../types/attendance';
import { isDateNonWorkingDay, normalizeTimeTo24Hour } from '../utils/attendanceCalculations';

interface DateScheduleManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  dateStr: string; // YYYY-MM-DD
  config: AttendanceConfig;
  employees: Employee[];
  attendanceMap: Record<string, Record<string, DailyAttendance>>;
  onBatchUpdateDate: (
    dateStr: string, 
    update: { 
      status: AttendanceStatusType; 
      jamDatang?: string; 
      jamPulang?: string; 
      polaKerja?: string; 
      keterangan?: string; 
      clearHours?: boolean; 
      employeeIds?: string[] 
    }
  ) => void;
  onAddOrUpdateHoliday: (holiday: HolidayItem) => void;
  onRemoveHoliday?: (holidayId: string) => void;
}

export const DateScheduleManagementModal: React.FC<DateScheduleManagementModalProps> = ({
  isOpen,
  onClose,
  dateStr,
  config,
  employees,
  attendanceMap,
  onBatchUpdateDate,
  onAddOrUpdateHoliday,
  onRemoveHoliday,
}) => {
  if (!isOpen || !dateStr) return null;

  const [datePart] = dateStr.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  const dayName = dateObj.toLocaleDateString('id-ID', { weekday: 'long' });
  const formattedDate = dateObj.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const { isNonWorkingDay, isWeekend, isHoliday, holiday } = isDateNonWorkingDay(dateStr, config.holidays);

  // Periksa apakah ada pegawai yang memiliki jam datang/pulang pada tanggal ini
  const employeesWithHours = employees.filter((emp) => {
    const rec = attendanceMap[emp.id]?.[dateStr];
    return rec && (Boolean(rec.jamDatang) || Boolean(rec.jamPulang) || rec.status === 'HADIR');
  });

  // State form pengaturan jam kerja masal
  const [selectedStatus, setSelectedStatus] = useState<AttendanceStatusType>(isHoliday ? 'LIBUR' : 'HADIR');
  const [jamDatang, setJamDatang] = useState<string>(config.defaultJamMasuk || '06:45');
  const [jamPulang, setJamPulang] = useState<string>(config.defaultJamPulang || '15:35');
  const [polaKerja, setPolaKerja] = useState<string>('SEKOLAH 5 HARI_DIKDIK');
  const [keterangan, setKeterangan] = useState<string>('');
  const [applyToAll, setApplyToAll] = useState<boolean>(true);

  // State tambah hari libur baru
  const [newHolidayName, setNewHolidayName] = useState<string>(holiday ? holiday.name : '');
  const [newHolidayType, setNewHolidayType] = useState<HolidayType>(holiday ? holiday.type : 'INSTITUSIONAL');
  const [newHolidayDesc, setNewHolidayDesc] = useState<string>(holiday?.description || '');

  useEffect(() => {
    if (holiday) {
      setSelectedStatus('LIBUR');
      setNewHolidayName(holiday.name);
      setNewHolidayType(holiday.type);
      setNewHolidayDesc(holiday.description || '');
      setKeterangan(`Libur Resmi: ${holiday.name}`);
    } else {
      setSelectedStatus(isWeekend ? 'LIBUR' : 'HADIR');
      setNewHolidayName('');
      setKeterangan(isWeekend ? 'Akhir Pekan' : '');
    }
  }, [dateStr, holiday, isWeekend]);

  // Aksi 1: Hapus jam kerja & jadikan LIBUR untuk semua pegawai
  const handleClearHoursAndSetHoliday = () => {
    onBatchUpdateDate(dateStr, {
      status: 'LIBUR',
      clearHours: true,
      keterangan: holiday ? `Libur Resmi: ${holiday.name}` : 'Hari Libur / Non-Kerja',
      employeeIds: applyToAll ? undefined : employees.map(e => e.id),
    });

    // Jika belum terdaftar sebagai hari libur dan user mengisi nama libur, daftarkan
    if (!holiday && newHolidayName.trim()) {
      onAddOrUpdateHoliday({
        id: `hol-custom-${Date.now()}`,
        date: dateStr,
        name: newHolidayName.trim(),
        type: newHolidayType,
        description: newHolidayDesc.trim() || `Libur ${formattedDate}`,
      });
    }

    onClose();
  };

  // Aksi 2: Kosongkan jam masuk & pulang saja (tanpa mengubah status lain)
  const handleClearHoursOnly = () => {
    onBatchUpdateDate(dateStr, {
      status: isHoliday ? 'LIBUR' : selectedStatus,
      clearHours: true,
      keterangan: keterangan || (isHoliday ? `Libur: ${holiday?.name}` : undefined),
      employeeIds: applyToAll ? undefined : employees.map(e => e.id),
    });
    onClose();
  };

  // Aksi 3: Simpan / Terapkan jam kerja masal
  const handleApplyWorkingHours = () => {
    onBatchUpdateDate(dateStr, {
      status: selectedStatus,
      jamDatang: selectedStatus === 'LIBUR' ? undefined : normalizeTimeTo24Hour(jamDatang),
      jamPulang: selectedStatus === 'LIBUR' ? undefined : normalizeTimeTo24Hour(jamPulang),
      polaKerja: polaKerja,
      keterangan: keterangan,
      clearHours: selectedStatus === 'LIBUR',
      employeeIds: applyToAll ? undefined : employees.map(e => e.id),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]">
        
        {/* Header Modal */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
              <Calendar className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Fasilitas Pengaturan Jam Kerja & Hari Libur
              </span>
              <h3 className="text-base font-bold text-white flex items-center gap-2 mt-0.5">
                <span>{dayName}, {formattedDate}</span>
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          
          {/* Status Kalender Saat Ini */}
          <div className={`p-3.5 rounded-xl border flex items-start gap-3 ${
            isHoliday
              ? holiday?.type === 'NASIONAL'
                ? 'bg-rose-50 border-rose-200 text-rose-950'
                : 'bg-indigo-50 border-indigo-200 text-indigo-950'
              : isWeekend
              ? 'bg-slate-100 border-slate-300 text-slate-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-950'
          }`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs ${
              isHoliday
                ? holiday?.type === 'NASIONAL'
                  ? 'bg-rose-600 text-white'
                  : 'bg-indigo-600 text-white'
                : isWeekend
                ? 'bg-slate-600 text-white'
                : 'bg-emerald-600 text-white'
            }`}>
              {isHoliday ? (holiday?.type === 'NASIONAL' ? 'NAS' : 'INST') : isWeekend ? 'WKD' : 'KERJA'}
            </div>

            <div className="flex-1 text-xs">
              <div className="font-bold flex items-center gap-1.5 flex-wrap">
                {isHoliday ? (
                  <>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-black uppercase tracking-wider bg-white border border-current">
                      {holiday?.type === 'NASIONAL' ? 'Hari Libur Nasional' : 'Hari Libur Institusional'}
                    </span>
                    <span className="font-bold underline">{holiday?.name}</span>
                  </>
                ) : isWeekend ? (
                  <span className="font-bold">Akhir Pekan (Sabtu/Minggu - Non-Kerja)</span>
                ) : (
                  <span className="font-bold">Hari Kerja Dinas Aktif</span>
                )}
              </div>

              {holiday?.description && (
                <p className="text-[11px] mt-0.5 opacity-90">{holiday.description}</p>
              )}

              {/* Status Jam Kerja Tercatat */}
              <div className="mt-2 pt-2 border-t border-black/10 flex items-center justify-between text-[11px]">
                <span>Status data pegawai saat ini:</span>
                {employeesWithHours.length > 0 ? (
                  <span className="font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                    ⚠️ {employeesWithHours.length} dari {employees.length} pegawai masih mencatat jam kerja
                  </span>
                ) : (
                  <span className="font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                    ✓ Bersih (Semua pegawai berstatus Libur / Tanpa Jam)
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* AKSI 1: HAPUS JAM KERJA & SESUAIKAN HARI LIBUR UNTUK SEMUA PEGAWAI */}
          <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs text-rose-950 flex items-center gap-1.5">
                <Trash2 className="w-4 h-4 text-rose-600" />
                <span>Hapus Jam Kerja & Jadikan Libur untuk Semua Pegawai</span>
              </h4>
              <span className="text-[10px] bg-rose-200 text-rose-900 font-extrabold px-1.5 py-0.5 rounded">
                Rekomendasi
              </span>
            </div>
            
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Tindakan ini akan <strong>menghapus seluruh jam kedatangan & kepulangan</strong> dan menetapkan status 
              <strong> [LIBUR]</strong> resmi untuk seluruh <strong>{employees.length} pegawai</strong> pada tanggal {formattedDate}.
            </p>

            {!isHoliday && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                    Nama Hari Libur (Opsional):
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Maulid Nabi / HUT Sekolah"
                    value={newHolidayName}
                    onChange={(e) => setNewHolidayName(e.target.value)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                    Kategori Libur:
                  </label>
                  <select
                    value={newHolidayType}
                    onChange={(e) => setNewHolidayType(e.target.value as HolidayType)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2 py-1 text-slate-800 font-medium"
                  >
                    <option value="NASIONAL">Hari Libur Nasional</option>
                    <option value="INSTITUSIONAL">Hari Libur Institusional / Sekolah</option>
                  </select>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 pt-1 flex-wrap">
              <button
                type="button"
                onClick={handleClearHoursAndSetHoliday}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Jam Kerja & Setel Status LIBUR ({employees.length} Pegawai)</span>
              </button>

              {employeesWithHours.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearHoursOnly}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold text-xs transition-colors cursor-pointer"
                >
                  <span>Kosongkan Jam Saja</span>
                </button>
              )}
            </div>
          </div>

          {/* AKSI 2: EDIT / ATUR JAM KERJA MASAL PADA TANGGAL INI */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>Atur / Edit Jam Kerja Tanggal Ini ({formattedDate})</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Status Presensi
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as AttendanceStatusType)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold"
                >
                  <option value="HADIR">[Y] Hadir Kerja</option>
                  <option value="LIBUR">[LIBUR] Hari Libur Resmi</option>
                  <option value="DL_PENUH">[DL] Dinas Luar Penuh</option>
                  <option value="DL_SETENGAH">[DLDK-S] Dinas Setengah Hari</option>
                  <option value="IZIN">[I] Izin Kedinasan</option>
                  <option value="ALPHA">[X] Alpha / Alpa</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Jam Datang ({config.zonaWaktu})
                </label>
                <input
                  type="time"
                  disabled={selectedStatus === 'LIBUR'}
                  value={jamDatang}
                  onChange={(e) => setJamDatang(e.target.value)}
                  className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 disabled:opacity-40"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Jam Pulang ({config.zonaWaktu})
                </label>
                <input
                  type="time"
                  disabled={selectedStatus === 'LIBUR'}
                  value={jamPulang}
                  onChange={(e) => setJamPulang(e.target.value)}
                  className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 disabled:opacity-40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Pola Jam Kerja
                </label>
                <input
                  type="text"
                  value={polaKerja}
                  onChange={(e) => setPolaKerja(e.target.value)}
                  className="w-full text-xs font-mono bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Keterangan Khusus
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Pembinaan Dinas / KBM Khusus"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
                />
              </div>
            </div>

            {/* Opsi Target Pegawai */}
            <div className="pt-1 flex items-center justify-between flex-wrap gap-2 text-xs">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={applyToAll}
                  onChange={(e) => setApplyToAll(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span>Terapkan ke SEMUA Pegawai ({employees.length} Orang)</span>
              </label>

              <button
                type="button"
                onClick={handleApplyWorkingHours}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Simpan & Terapkan Jam Kerja</span>
              </button>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs shrink-0">
          <span className="text-slate-500 text-[11px]">
            Perubahan tanggal akan otomatis disimpan ke database dan memperbarui rekapitulasi.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
