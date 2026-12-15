import React, { useState, useEffect } from 'react';
import { 
  X, 
  Check, 
  Clock, 
  Calendar, 
  FileText, 
  User, 
  AlertCircle, 
  Trash2,
  Building,
  Briefcase,
  Paperclip,
  ShieldCheck
} from 'lucide-react';
import { 
  Employee, 
  DailyAttendance, 
  AttendanceStatusType, 
  AttendanceConfig 
} from '../types/attendance';
import { calculateMinutesLate, evaluateLatenessStatus, normalizeTimeTo24Hour, findHolidayForDate } from '../utils/attendanceCalculations';
import { JENIS_IJIN_OPTIONS } from '../data/buktiIzinData';

interface CellEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee | null;
  dateStr: string;
  currentRecord?: DailyAttendance;
  config: AttendanceConfig;
  onSave: (employeeId: string, dateStr: string, updatedRecord: DailyAttendance | null) => void;
  onSaveToAll?: (dateStr: string, updatedRecord: DailyAttendance | null) => void;
  totalEmployeesCount?: number;
}

export const CellEditModal: React.FC<CellEditModalProps> = ({
  isOpen,
  onClose,
  employee,
  dateStr,
  currentRecord,
  config,
  onSave,
  onSaveToAll,
  totalEmployeesCount,
}) => {
  const [applyToAll, setApplyToAll] = useState(false);
  const [status, setStatus] = useState<AttendanceStatusType>('HADIR');
  const [jamDatang, setJamDatang] = useState('06:01');
  const [jamPulang, setJamPulang] = useState('15:35');
  const [menitTerlambat, setMenitTerlambat] = useState<number>(0);
  const [menitPulangAwal, setMenitPulangAwal] = useState<number>(0);
  const [keterangan, setKeterangan] = useState('');
  const [nomorSuratTugas, setNomorSuratTugas] = useState('');
  const [polaKerja, setPolaKerja] = useState('');

  // Bukti Izin & Dispensasi State
  const [hasBukti, setHasBukti] = useState(false);
  const [jenisIjin, setJenisIjin] = useState('Force Majeur Setengah Hari [Ijin Tidak Absen Masuk]');
  const [nomorSuratBukti, setNomorSuratBukti] = useState('');
  const [statusVerifikasiBukti, setStatusVerifikasiBukti] = useState<'TERVERIFIKASI' | 'MENUNGGU' | 'DITOLAK'>('TERVERIFIKASI');

  useEffect(() => {
    if (currentRecord) {
      setStatus(currentRecord.status);
      setJamDatang(currentRecord.jamDatang || '06:01');
      setJamPulang(currentRecord.jamPulang || '15:35');
      setMenitTerlambat(currentRecord.menitTerlambat || 0);
      setMenitPulangAwal(currentRecord.menitPulangAwal || 0);
      setKeterangan(currentRecord.keterangan || '');
      setNomorSuratTugas(currentRecord.nomorSuratTugas || '');
      setPolaKerja(currentRecord.polaKerja || employee?.jamKerja || 'SEKOLAH 5 HARI_DIKDIK');
      setHasBukti(Boolean(currentRecord.hasBukti || currentRecord.jenisIjin));
      setJenisIjin(currentRecord.jenisIjin || 'Lupa Absen [Ijin Tidak Absen Masuk]');
      setNomorSuratBukti(currentRecord.nomorSuratBukti || currentRecord.nomorSuratTugas || '');
      setStatusVerifikasiBukti(currentRecord.statusVerifikasiBukti || 'TERVERIFIKASI');
    } else {
      // New default
      setStatus('HADIR');
      setJamDatang('06:01');
      setJamPulang('15:35');
      setMenitTerlambat(0);
      setMenitPulangAwal(0);
      setKeterangan('');
      setNomorSuratTugas('');
      setPolaKerja(employee?.jamKerja || 'SEKOLAH 5 HARI_DIKDIK');
      setHasBukti(false);
      setJenisIjin('Lupa Absen [Ijin Tidak Absen Masuk]');
      setNomorSuratBukti('');
      setStatusVerifikasiBukti('TERVERIFIKASI');
    }
  }, [currentRecord, employee, dateStr, isOpen]);

  // Auto calculate late minutes when jamDatang changes
  const handleJamDatangChange = (time: string) => {
    const cleanTime = normalizeTimeTo24Hour(time);
    setJamDatang(cleanTime);
    const evalRes = evaluateLatenessStatus(cleanTime, config.defaultJamMasuk, config.toleransiKeterlambatanMenit);
    setMenitTerlambat(evalRes.rawMinutesLate);
    if (evalRes.isLate && status === 'HADIR') {
      setStatus('TERLAMBAT');
    } else if (!evalRes.isLate && status === 'TERLAMBAT') {
      setStatus('HADIR');
    }
  };

  if (!isOpen || !employee) return null;

  const currentEval = evaluateLatenessStatus(jamDatang, config.defaultJamMasuk, config.toleransiKeterlambatanMenit);

  const handleSave = () => {
    const cleanDatang = normalizeTimeTo24Hour(jamDatang);
    const cleanPulang = normalizeTimeTo24Hour(jamPulang);

    const record: DailyAttendance = {
      date: dateStr,
      status,
      jamDatang: (status === 'ALPHA' || status === 'LIBUR' || status === 'TAD' || status === 'CUTI_SAKIT' || status === 'CUTI_TAHUNAN') ? '' : cleanDatang,
      jamPulang: (status === 'ALPHA' || status === 'LIBUR' || status === 'TAP' || status === 'CUTI_SAKIT' || status === 'CUTI_TAHUNAN') ? '' : cleanPulang,
      polaKerja,
      menitTerlambat: status === 'TERLAMBAT' ? menitTerlambat : 0,
      menitPulangAwal: status === 'PULANG_AWAL' ? menitPulangAwal : 0,
      keterangan: keterangan.trim(),
      nomorSuratTugas: (hasBukti ? nomorSuratBukti : nomorSuratTugas).trim(),
      hasBukti,
      jenisIjin: hasBukti ? jenisIjin : undefined,
      nomorSuratBukti: hasBukti ? nomorSuratBukti.trim() : undefined,
      statusVerifikasiBukti: hasBukti ? statusVerifikasiBukti : undefined,
    };

    if (applyToAll && onSaveToAll) {
      onSaveToAll(dateStr, record);
    } else {
      onSave(employee.id, dateStr, record);
    }
    onClose();
  };

  const handleDelete = () => {
    if (applyToAll && onSaveToAll) {
      onSaveToAll(dateStr, null);
    } else {
      onSave(employee.id, dateStr, null);
    }
    onClose();
  };

  const formattedDate = new Date(dateStr).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const holiday = findHolidayForDate(dateStr, config.holidays);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-800 text-white p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-semibold tracking-wider uppercase text-emerald-300">
              Ubah Data Kehadiran Harian
            </span>
            <h3 className="text-base font-bold text-white flex items-center gap-1.5 mt-0.5">
              <Calendar className="w-4 h-4 text-emerald-300" />
              {formattedDate}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pegawai Info Box */}
        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-800">{employee.nama}</div>
            <div className="text-[11px] text-slate-500 font-mono">NIP. {employee.nip} • {employee.status}</div>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
            {employee.jamKerja}
          </span>
        </div>

        {/* Holiday Notification Banner */}
        {holiday && (
          <div className={`p-3 mx-5 mt-4 rounded-xl border flex items-start gap-2.5 ${
            holiday.type === 'NASIONAL'
              ? 'bg-rose-50 border-rose-200 text-rose-950'
              : 'bg-indigo-50 border-indigo-200 text-indigo-950'
          }`}>
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs ${
              holiday.type === 'NASIONAL' ? 'bg-rose-600 text-white' : 'bg-indigo-600 text-white'
            }`}>
              {holiday.type === 'NASIONAL' ? 'NAS' : 'INST'}
            </div>
            <div className="flex-1 text-xs">
              <div className="font-bold flex items-center gap-1.5 flex-wrap">
                <span>Hari Libur {holiday.type === 'NASIONAL' ? 'Nasional' : 'Institusional'}:</span>
                <span className="underline">{holiday.name}</span>
              </div>
              <p className="text-[11px] mt-0.5 text-slate-600 leading-relaxed">
                Tanggal ini secara otomatis ditetapkan sebagai hari non-kerja resmi (tidak memotong TPP dan tidak dihitung sebagai Alpha).
              </p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setStatus('LIBUR');
                    setJamDatang('');
                    setJamPulang('');
                    setKeterangan(`Libur Resmi: ${holiday.name}`);
                  }}
                  className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-white border border-slate-300 shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer text-slate-800"
                >
                  Setel Status Menjadi [LIBUR] (Pegawai Ini)
                </button>
                {onSaveToAll && (
                  <button
                    type="button"
                    onClick={() => {
                      const liburRecord: DailyAttendance = {
                        date: dateStr,
                        status: 'LIBUR',
                        keterangan: `Libur Resmi: ${holiday.name}`,
                        menitTerlambat: 0,
                        menitPulangAwal: 0,
                      };
                      onSaveToAll(dateStr, liburRecord);
                      onClose();
                    }}
                    className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white shadow-2xs transition-colors cursor-pointer"
                  >
                    🧹 Hapus Jam & Setel LIBUR ke SEMUA Pegawai ({totalEmployeesCount || 'Semua'})
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Form Body */}
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Status Kehadiran Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Status Presensi / Keterangan
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as AttendanceStatusType)}
              className="w-full text-xs font-medium bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            >
              <optgroup label="Kehadiran Reguler">
                <option value="HADIR">[Y] Hadir ke Kantor Tepat Waktu</option>
                <option value="TERLAMBAT">[T] Terlambat Datang</option>
                <option value="PULANG_AWAL">[PC] Pulang Cepat</option>
              </optgroup>
              <optgroup label="Tugas Kedinasan (Dinas Luar)">
                <option value="DL_SETENGAH">[DLDK-S] Dinas Dalam Kota Setengah Hari</option>
                <option value="DL_PENUH">[DL / DLDK-P / DLLK] Dinas Luar Penuh</option>
              </optgroup>
              <optgroup label="Cuti & Izin Resmi">
                <option value="CUTI_SAKIT">[S / CS] Sakit / Cuti Sakit</option>
                <option value="CUTI_TAHUNAN">[CT] Cuti Tahunan</option>
                <option value="CUTI_MELAHIRKAN">[CM] Cuti Melahirkan</option>
                <option value="CUTI_ALASAN_PENTING">[CAP] Cuti Alasan Penting</option>
                <option value="IZIN">[I / P5] Izin Resmi / Meninggalkan Kantor</option>
              </optgroup>
              <optgroup label="Pelanggaran Presensi & Sanksi Disiplin">
                <option value="TAD">[TAD] Tidak Absen Datang (Denda 0,7%)</option>
                <option value="TAP">[TAP] Tidak Absen Pulang (Denda 0,7%)</option>
                <option value="ALPHA">[X] Tidak Masuk Tanpa Keterangan / Alpa (Denda 2,0%)</option>
              </optgroup>
              <optgroup label="Hari Libur & Shift">
                <option value="LIBUR">[XL / Libur] Hari Libur Akhir Pekan / Libur Nasional / Shift Off</option>
              </optgroup>
            </select>

            {/* Quick Abbreviation Buttons */}
            <div className="flex items-center gap-1 mt-2 flex-wrap text-[10px]">
              <span className="text-slate-500 font-semibold mr-0.5">Pilih Cepat:</span>
              {[
                { code: 'Y', st: 'HADIR' as const, label: 'Hadir' },
                { code: 'T', st: 'TERLAMBAT' as const, label: 'Telat' },
                { code: 'PC', st: 'PULANG_AWAL' as const, label: 'Pulang Cepat' },
                { code: 'TAD', st: 'TAD' as const, label: 'TAD' },
                { code: 'TAP', st: 'TAP' as const, label: 'TAP' },
                { code: 'S', st: 'CUTI_SAKIT' as const, label: 'Sakit' },
                { code: 'CT', st: 'CUTI_TAHUNAN' as const, label: 'Cuti' },
                { code: 'DL', st: 'DL_PENUH' as const, label: 'Dinas' },
                { code: 'X', st: 'ALPHA' as const, label: 'Alpa' },
              ].map((btn) => (
                <button
                  key={btn.code}
                  type="button"
                  onClick={() => setStatus(btn.st)}
                  className={`px-1.5 py-0.5 rounded font-mono font-bold border transition-colors cursor-pointer ${
                    status === btn.st
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                  }`}
                  title={`Ganti status ke [${btn.code}] ${btn.label}`}
                >
                  [{btn.code}] {btn.label}
                </button>
              ))}
            </div>
          </div>

          {/* Clock In & Clock Out Inputs (if applicable) */}
          {status !== 'ALPHA' && status !== 'LIBUR' && status !== 'TAD' && status !== 'CUTI_SAKIT' && status !== 'CUTI_TAHUNAN' && (
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div>
                <label className="block text-[11px] font-bold text-slate-800 mb-1">
                  Jam Datang ({config.zonaWaktu}) - Format 24 Jam
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="time"
                    step="60"
                    value={jamDatang}
                    onChange={(e) => handleJamDatangChange(e.target.value)}
                    className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-300">{config.zonaWaktu}</span>
                </div>
                <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                  {['06:00', '06:30', '06:45', '07:00'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleJamDatangChange(t)}
                      className="px-1.5 py-0.5 rounded text-[10px] bg-white hover:bg-emerald-100 text-slate-700 border border-slate-200 cursor-pointer font-mono font-medium"
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="text-[10px] text-slate-600 mt-1 flex items-center justify-between">
                  <span>Batas: {config.defaultJamMasuk} {config.zonaWaktu}</span>
                  <span className={`font-semibold ${currentEval.isLate ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {currentEval.isLate ? `Terlambat ${currentEval.rawMinutesLate}m` : currentEval.isWithinTolerance ? 'Dalam Toleransi' : 'Tepat Waktu'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-800 mb-1">
                  Jam Pulang ({config.zonaWaktu}) - Format 24 Jam
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="time"
                    step="60"
                    value={jamPulang}
                    onChange={(e) => setJamPulang(normalizeTimeTo24Hour(e.target.value))}
                    className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-300">{config.zonaWaktu}</span>
                </div>
                <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                  {['15:00', '15:30', '15:45', '16:00'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setJamPulang(t)}
                      className="px-1.5 py-0.5 rounded text-[10px] bg-white hover:bg-emerald-100 text-slate-700 border border-slate-200 cursor-pointer font-mono font-medium"
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <span className="text-[9px] text-slate-500 mt-1 block">
                  Batas Pulang: {config.defaultJamPulang} {config.zonaWaktu}
                </span>
              </div>
            </div>
          )}


          {/* Menit Keterlambatan */}
          {status === 'TERLAMBAT' && (
            <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
              <label className="block text-[11px] font-bold text-amber-900 mb-1">
                Keterlambatan (Menit)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="480"
                  value={menitTerlambat}
                  onChange={(e) => setMenitTerlambat(Number(e.target.value))}
                  className="w-24 text-xs font-bold bg-white border border-amber-300 rounded-lg px-2.5 py-1.5 text-amber-900"
                />
                <span className="text-xs text-amber-800">
                  Potongan: Rp {(menitTerlambat * config.tarifPotonganPerMenitRp).toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          )}

          {/* Dinas Luar Info */}
          {(status === 'DL_SETENGAH' || status === 'DL_PENUH') && (
            <div className="bg-sky-50 p-3 rounded-xl border border-sky-200 space-y-2">
              <div className="text-xs font-bold text-sky-900 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-sky-700" />
                Dokumen Surat Tugas Perjalanan Dinas (SPT)
              </div>
              <div>
                <label className="block text-[10px] font-medium text-sky-800 mb-0.5">
                  Nomor Surat Tugas:
                </label>
                <input
                  type="text"
                  placeholder="Contoh: 090/421.3/SMAN9/IX/2026"
                  value={nomorSuratTugas}
                  onChange={(e) => setNomorSuratTugas(e.target.value)}
                  className="w-full text-xs bg-white border border-sky-300 rounded-lg px-2.5 py-1.5 text-slate-800"
                />
              </div>
            </div>
          )}

          {/* Bukti Dokumen Izin / Surat Dispensasi (SPTJM) */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-300 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hasBukti}
                  onChange={(e) => setHasBukti(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Paperclip className="w-3.5 h-3.5 text-emerald-700" />
                  Lampirkan Bukti Dokumen Izin / Dispensasi (SPTJM)
                </span>
              </label>

              {hasBukti && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                  Ada Bukti Dukung
                </span>
              )}
            </div>

            {hasBukti && (
              <div className="space-y-2.5 pt-1 border-t border-slate-200">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Jenis Izin / Keterangan Dispensasi Resmi:
                  </label>
                  <select
                    value={jenisIjin}
                    onChange={(e) => {
                      setJenisIjin(e.target.value);
                      if (!keterangan) setKeterangan(e.target.value);
                    }}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500"
                  >
                    {JENIS_IJIN_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-medium text-slate-600 mb-0.5">
                      Nomor Dokumen / SPTJM:
                    </label>
                    <input
                      type="text"
                      placeholder="800/SPTJM-01/SMAN9/IX/2026"
                      value={nomorSuratBukti}
                      onChange={(e) => setNomorSuratBukti(e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2 py-1 text-slate-800 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-medium text-slate-600 mb-0.5">
                      Status Verifikasi:
                    </label>
                    <select
                      value={statusVerifikasiBukti}
                      onChange={(e) => setStatusVerifikasiBukti(e.target.value as any)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2 py-1 text-slate-800 font-semibold"
                    >
                      <option value="TERVERIFIKASI">Terverifikasi (Disetujui)</option>
                      <option value="MENUNGGU">Menunggu Persetujuan</option>
                      <option value="DITOLAK">Ditolak</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Keterangan / Catatan Tambahan */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Catatan / Alasan Khusus
            </label>
            <textarea
              rows={2}
              placeholder="Contoh: Rapat koordinasi dinas, izin keperluan keluarga, atau catatan lainnya..."
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          {/* Quick Preset Buttons */}
          <div className="pt-1">
            <span className="text-[10px] font-semibold text-slate-500 block mb-1.5 uppercase">
              Preset Cepat:
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setStatus('HADIR');
                  setJamDatang('06:01');
                  setJamPulang('15:35');
                  setMenitTerlambat(0);
                  setKeterangan('');
                }}
                className="px-2 py-1 text-[11px] rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-medium transition-colors cursor-pointer"
              >
                Hadir Normal (06:01 - 15:35)
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatus('DL_SETENGAH');
                  setJamDatang('06:15');
                  setJamPulang('11:45');
                  setKeterangan('Perjalanan Dinas Dalam Kota Setengah Hari');
                }}
                className="px-2 py-1 text-[11px] rounded bg-sky-100 hover:bg-sky-200 text-sky-800 font-medium transition-colors cursor-pointer"
              >
                DL Setengah Hari
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatus('TAD');
                  setKeterangan('Tanpa Absen Datang');
                }}
                className="px-2 py-1 text-[11px] rounded bg-rose-100 hover:bg-rose-200 text-rose-800 font-medium transition-colors cursor-pointer"
              >
                TAD (-0.7%)
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatus('TAP');
                  setKeterangan('Tanpa Absen Pulang');
                }}
                className="px-2 py-1 text-[11px] rounded bg-rose-100 hover:bg-rose-200 text-rose-800 font-medium transition-colors cursor-pointer"
              >
                TAP (-0.7%)
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatus('LIBUR');
                  setKeterangan('Hari Libur Akhir Pekan');
                }}
                className="px-2 py-1 text-[11px] rounded bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium transition-colors cursor-pointer"
              >
                Y (Libur)
              </button>
            </div>
          </div>

          {/* Opsi Terapkan ke Seluruh Pegawai */}
          {onSaveToAll && (
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3 flex items-center justify-between">
              <label className="flex items-center gap-2.5 cursor-pointer text-xs font-bold text-slate-800 select-none">
                <input
                  type="checkbox"
                  checked={applyToAll}
                  onChange={(e) => setApplyToAll(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                />
                <span>Terapkan perubahan jam kerja/status ini ke SEMUA Pegawai ({totalEmployeesCount || 'Semua'} Orang)</span>
              </label>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer font-medium"
            title="Kosongkan data presensi tanggal ini"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset Data</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
