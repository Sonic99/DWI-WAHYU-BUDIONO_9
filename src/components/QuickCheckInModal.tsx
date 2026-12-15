import React, { useState } from 'react';
import { 
  X, 
  Check, 
  Clock, 
  CheckCircle2, 
  Calendar, 
  Fingerprint, 
  Users, 
  Zap, 
  UserCheck
} from 'lucide-react';
import { Employee, DailyAttendance, AttendanceConfig } from '../types/attendance';
import { calculateMinutesLate, evaluateLatenessStatus, normalizeTimeTo24Hour } from '../utils/attendanceCalculations';

interface QuickCheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  selectedMonth: number;
  selectedYear: number;
  config: AttendanceConfig;
  onBulkUpdate: (records: { employeeId: string; dateStr: string; record: DailyAttendance }[]) => void;
}

export const QuickCheckInModal: React.FC<QuickCheckInModalProps> = ({
  isOpen,
  onClose,
  employees,
  selectedMonth,
  selectedYear,
  config,
  onBulkUpdate,
}) => {
  const [activeTab, setActiveTab] = useState<'bulk' | 'scanner'>('bulk');
  const [selectedDay, setSelectedDay] = useState(1);
  const [jamDatang, setJamDatang] = useState('06:05');
  const [jamPulang, setJamPulang] = useState('15:35');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(employees[0]?.id || '');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const dateStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;

  const cleanDatang = normalizeTimeTo24Hour(jamDatang) || '06:05';
  const cleanPulang = normalizeTimeTo24Hour(jamPulang) || '15:35';
  const evalLate = evaluateLatenessStatus(cleanDatang, config.defaultJamMasuk, config.toleransiKeterlambatanMenit);

  const handleBulkSubmit = () => {
    const records = employees.map((emp) => {
      const record: DailyAttendance = {
        date: dateStr,
        status: evalLate.isLate ? 'TERLAMBAT' : 'HADIR',
        jamDatang: cleanDatang,
        jamPulang: cleanPulang,
        polaKerja: emp.jamKerja,
        menitTerlambat: evalLate.isLate ? evalLate.rawMinutesLate : 0,
      };
      return {
        employeeId: emp.id,
        dateStr,
        record,
      };
    });

    onBulkUpdate(records);
    setSuccessMessage(`Berhasil mencatat presensi untuk ${employees.length} pegawai pada tanggal ${selectedDay}/${selectedMonth}/${selectedYear} (${evalLate.isLate ? `Terlambat ${evalLate.rawMinutesLate} menit` : 'Tepat Waktu'})!`);
    setTimeout(() => {
      setSuccessMessage(null);
      onClose();
    }, 1200);
  };

  const handleSingleSubmit = () => {
    const emp = employees.find(e => e.id === selectedEmployeeId);
    if (!emp) return;

    const record: DailyAttendance = {
      date: dateStr,
      status: evalLate.isLate ? 'TERLAMBAT' : 'HADIR',
      jamDatang: cleanDatang,
      jamPulang: cleanPulang,
      polaKerja: emp.jamKerja,
      menitTerlambat: evalLate.isLate ? evalLate.rawMinutesLate : 0,
    };

    onBulkUpdate([{ employeeId: emp.id, dateStr, record }]);
    setSuccessMessage(`Presensi berhasil dicatat untuk ${emp.nama} (NIP: ${emp.nip}) - Status: ${evalLate.isLate ? `Terlambat ${evalLate.rawMinutesLate} menit` : 'Tepat Waktu'}!`);
    setTimeout(() => {
      setSuccessMessage(null);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-800 text-white p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-semibold tracking-wider uppercase text-emerald-300">
              Presensi Cepat / Kios E-Presensi
            </span>
            <h3 className="text-base font-bold text-white flex items-center gap-2 mt-0.5">
              <Zap className="w-4 h-4 text-emerald-300" />
              Pencatatan Presensi Terintegrasi
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button
            onClick={() => setActiveTab('bulk')}
            className={`flex-1 py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'bulk'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Presensi Massal (Seluruh Pegawai)</span>
          </button>
          <button
            onClick={() => setActiveTab('scanner')}
            className={`flex-1 py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'scanner'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Fingerprint className="w-4 h-4" />
            <span>Kios Per Pegawai</span>
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 space-y-4">
          {successMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-800 flex items-center gap-2 font-medium animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Date Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" />
              Pilih Tanggal Presensi:
            </label>
            <div className="flex items-center gap-2">
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(Number(e.target.value))}
                className="w-full text-xs font-medium bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500"
              >
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => {
                  const dt = new Date(selectedYear, selectedMonth - 1, d);
                  const dayName = dt.toLocaleDateString('id-ID', { weekday: 'long' });
                  return (
                    <option key={d} value={d}>
                      Tanggal {d} ({dayName}) - {selectedMonth}/{selectedYear}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Scanner mode employee picker */}
          {activeTab === 'scanner' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pilih Pegawai (NIP & Nama):
              </label>
              <select
                value={selectedEmployeeId}
                onChange={(e) => setSelectedEmployeeId(e.target.value)}
                className="w-full text-xs font-medium bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.nama} ({emp.nip}) - {emp.status}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Time Picker */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                Atur Jam Presensi ({config.zonaWaktu})
              </span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono font-bold">
                Zona: {config.zonaWaktu}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Jam Datang ({config.zonaWaktu})
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="time"
                    value={jamDatang}
                    onChange={(e) => setJamDatang(e.target.value)}
                    className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-[11px] font-mono text-slate-500">{config.zonaWaktu}</span>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Jadwal Masuk: {config.defaultJamMasuk} {config.zonaWaktu}
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Jam Pulang ({config.zonaWaktu})
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="time"
                    value={jamPulang}
                    onChange={(e) => setJamPulang(e.target.value)}
                    className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-[11px] font-mono text-slate-500">{config.zonaWaktu}</span>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Jadwal Pulang: {config.defaultJamPulang} {config.zonaWaktu}
                </span>
              </div>
            </div>

            {/* Live status evaluation badge */}
            <div className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
              evalLate.isLate 
                ? 'bg-amber-50 border-amber-300 text-amber-900' 
                : evalLate.isWithinTolerance 
                ? 'bg-sky-50 border-sky-300 text-sky-900'
                : 'bg-emerald-50 border-emerald-300 text-emerald-900'
            }`}>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${evalLate.isLate ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                <span className="font-bold">
                  Status Hasil: {evalLate.isLate ? `TERLAMBAT (${evalLate.rawMinutesLate} Menit)` : 'HADIR (Tepat Waktu)'}
                </span>
              </div>
              <span className="text-[10px] font-mono font-medium">
                {evalLate.keterangan}
              </span>
            </div>

            {/* Quick buttons */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setJamDatang('06:01');
                  setJamPulang('15:35');
                }}
                className="px-2 py-0.5 text-[10px] bg-white border border-slate-300 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
              >
                Standar (06:01 - 15:35)
              </button>
              <button
                type="button"
                onClick={() => {
                  setJamDatang('06:00');
                  setJamPulang(config.defaultJamPulangJumat || '15:00');
                }}
                className="px-2 py-0.5 text-[10px] bg-white border border-slate-300 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
              >
                Hari Jumat ({config.defaultJamPulangJumat || '15:00'})
              </button>
              <button
                type="button"
                onClick={() => {
                  setJamDatang('06:55');
                  setJamPulang('15:35');
                }}
                className="px-2 py-0.5 text-[10px] bg-amber-50 border border-amber-300 rounded text-amber-800 cursor-pointer"
              >
                Terlambat 10m (06:55)
              </button>
            </div>
          </div>


          <div className="text-[11px] text-slate-500 bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100">
            💡 Sistem secara otomatis menghitung menit keterlambatan jika jam datang melewati batas {config.defaultJamMasuk} WIB dan mengaitkannya dengan pemotongan nominal TPP pegawai.
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Tutup
          </button>
          {activeTab === 'bulk' ? (
            <button
              onClick={handleBulkSubmit}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Simpan Hadir Semua ({employees.length} Pegawai)</span>
            </button>
          ) : (
            <button
              onClick={handleSingleSubmit}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Catat Absen Pegawai Ini</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
