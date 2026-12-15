import React, { useState, useEffect } from 'react';
import { 
  X, 
  Check, 
  Clock, 
  ShieldAlert, 
  RotateCcw, 
  Sparkles, 
  Calendar, 
  HelpCircle, 
  AlertTriangle,
  Sliders,
  CheckCircle2,
  Building2
} from 'lucide-react';
import { AttendanceConfig } from '../types/attendance';
import { 
  getCurrentIndonesianTime, 
  normalizeTimeTo24Hour, 
  evaluateLatenessStatus, 
  formatRupiah 
} from '../utils/attendanceCalculations';

interface AdminScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AttendanceConfig;
  onSaveConfig: (newConfig: AttendanceConfig, recalculateAttendance: boolean) => void;
  employeeCount: number;
}

export const AdminScheduleModal: React.FC<AdminScheduleModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
  employeeCount,
}) => {
  const [formData, setFormData] = useState<AttendanceConfig>({ ...config });
  const [currentTime, setCurrentTime] = useState<string>('');
  const [recalculate, setRecalculate] = useState<boolean>(true);
  
  // Test simulation state
  const [testJamDatang, setTestJamDatang] = useState<string>('06:55');

  // Live real-time 24-hour Indonesian clock
  useEffect(() => {
    const update = () => {
      const res = getCurrentIndonesianTime(formData.zonaWaktu || 'WIB');
      setCurrentTime(`${res.dateStr} • ${res.timeStr} ${formData.zonaWaktu || 'WIB'}`);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [formData.zonaWaktu]);

  useEffect(() => {
    setFormData({ ...config });
  }, [config, isOpen]);

  if (!isOpen) return null;

  // Presets Kedinasan & Sekolah
  const applyPreset = (type: 'sekolah5' | 'sekolah6' | 'dinas5' | 'kemenag') => {
    if (type === 'sekolah5') {
      setFormData(prev => ({
        ...prev,
        defaultJamMasuk: '06:45',
        defaultJamPulang: '15:30',
        defaultJamPulangJumat: '15:00',
        jamBukaMasuk: '05:30',
        jamTutupPulang: '18:30',
        toleransiKeterlambatanMenit: 0,
        zonaWaktu: 'WIB',
      }));
    } else if (type === 'sekolah6') {
      setFormData(prev => ({
        ...prev,
        defaultJamMasuk: '07:00',
        defaultJamPulang: '13:30',
        defaultJamPulangJumat: '11:30',
        jamBukaMasuk: '06:00',
        jamTutupPulang: '17:00',
        toleransiKeterlambatanMenit: 0,
        zonaWaktu: 'WIB',
      }));
    } else if (type === 'dinas5') {
      setFormData(prev => ({
        ...prev,
        defaultJamMasuk: '07:30',
        defaultJamPulang: '16:00',
        defaultJamPulangJumat: '15:30',
        jamBukaMasuk: '06:00',
        jamTutupPulang: '19:00',
        toleransiKeterlambatanMenit: 15,
        zonaWaktu: 'WIB',
      }));
    } else if (type === 'kemenag') {
      setFormData(prev => ({
        ...prev,
        defaultJamMasuk: '07:00',
        defaultJamPulang: '15:30',
        defaultJamPulangJumat: '14:30',
        jamBukaMasuk: '06:00',
        jamTutupPulang: '18:00',
        toleransiKeterlambatanMenit: 10,
        zonaWaktu: 'WIB',
      }));
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(formData, recalculate);
    onClose();
  };

  // Simulation test evaluation
  const simulationEval = evaluateLatenessStatus(
    normalizeTimeTo24Hour(testJamDatang),
    formData.defaultJamMasuk,
    formData.toleransiKeterlambatanMenit
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[95vh] flex flex-col">
        {/* Header Admin */}
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-950 text-white p-4 sm:p-5 flex items-center justify-between shrink-0 border-b border-emerald-800/40">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-emerald-500 text-slate-950 shadow-2xs">
                Panel Administrator
              </span>
              <span className="text-xs text-emerald-300 font-semibold flex items-center gap-1 font-mono">
                <Clock className="w-3.5 h-3.5" />
                Format 24 Jam ({formData.zonaWaktu || 'WIB'})
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2 mt-1">
              <Sliders className="w-5 h-5 text-emerald-400" />
              Pengaturan Jam Masuk, Jam Pulang & Toleransi Disiplin
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Keterlambatan seluruh pegawai dihitung secara otomatis berdasarkan aturan yang ditetapkan di sini.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Real-time 24h Clock Banner */}
          <div className="bg-emerald-50/80 border border-emerald-300 rounded-xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Clock className="w-5 h-5 text-emerald-300" />
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-900">
                  Waktu Sistem Presensi Indonesia (24 Jam):
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 font-mono">
                  {currentTime || 'Memuat waktu...'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              <span className="text-xs font-bold text-slate-700">Zona Waktu:</span>
              <select
                value={formData.zonaWaktu || 'WIB'}
                onChange={(e) => setFormData({ ...formData, zonaWaktu: e.target.value as any })}
                className="bg-white border-2 border-emerald-500 rounded-lg px-2.5 py-1 text-xs font-bold text-emerald-950 shadow-2xs focus:ring-2 focus:ring-emerald-500"
              >
                <option value="WIB">WIB (Waktu Indonesia Barat / UTC+7 - Standar)</option>
                <option value="WITA">WITA (Waktu Indonesia Tengah / UTC+8)</option>
                <option value="WIT">WIT (Waktu Indonesia Timur / UTC+9)</option>
              </select>
            </div>
          </div>

          {/* Quick Presets */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Pilih Preset Jam Kerja Resmi Cepat:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => applyPreset('sekolah5')}
                className="p-2 text-left rounded-lg border border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100 transition-colors cursor-pointer group"
              >
                <div className="text-xs font-bold text-emerald-900 group-hover:text-emerald-950">Sekolah 5 Hari</div>
                <div className="text-[10px] text-emerald-700 font-mono">06:45 - 15:30 WIB</div>
                <div className="text-[9px] text-slate-500">Toleransi: 0 menit</div>
              </button>

              <button
                type="button"
                onClick={() => applyPreset('sekolah6')}
                className="p-2 text-left rounded-lg border border-amber-300 bg-amber-50/70 hover:bg-amber-100 transition-colors cursor-pointer group"
              >
                <div className="text-xs font-bold text-amber-900 group-hover:text-amber-950">Sekolah 6 Hari</div>
                <div className="text-[10px] text-amber-700 font-mono">07:00 - 13:30 WIB</div>
                <div className="text-[9px] text-slate-500">Toleransi: 0 menit</div>
              </button>

              <button
                type="button"
                onClick={() => applyPreset('dinas5')}
                className="p-2 text-left rounded-lg border border-sky-300 bg-sky-50/70 hover:bg-sky-100 transition-colors cursor-pointer group"
              >
                <div className="text-xs font-bold text-sky-900 group-hover:text-sky-950">Kantor Dinas / BKD</div>
                <div className="text-[10px] text-sky-700 font-mono">07:30 - 16:00 WIB</div>
                <div className="text-[9px] text-slate-500">Toleransi: 15 menit</div>
              </button>

              <button
                type="button"
                onClick={() => applyPreset('kemenag')}
                className="p-2 text-left rounded-lg border border-indigo-300 bg-indigo-50/70 hover:bg-indigo-100 transition-colors cursor-pointer group"
              >
                <div className="text-xs font-bold text-indigo-900 group-hover:text-indigo-950">Kemenag / Madrasah</div>
                <div className="text-[10px] text-indigo-700 font-mono">07:00 - 15:30 WIB</div>
                <div className="text-[9px] text-slate-500">Toleransi: 10 menit</div>
              </button>
            </div>
          </div>

          {/* Pengaturan Jam Datang & Pulang (Format 24 Jam) */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3.5">
            <div className="text-xs font-bold text-slate-900 flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="flex items-center gap-1.5 text-emerald-950">
                <Clock className="w-4 h-4 text-emerald-700" />
                Aturan Jam Kedatangan & Kepulangan ({formData.zonaWaktu || 'WIB'}) - Format 24 Jam
              </span>
              <span className="text-[10px] font-mono font-bold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-300">
                00:00 - 23:59 (Tanpa AM/PM)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* Jam Masuk */}
              <div className="bg-white p-3 rounded-lg border border-slate-300 shadow-2xs">
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Batas Jam Masuk (Tepat Waktu) *
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="time"
                    step="60"
                    value={formData.defaultJamMasuk}
                    onChange={(e) => setFormData({ ...formData, defaultJamMasuk: normalizeTimeTo24Hour(e.target.value) })}
                    className="w-full text-sm font-mono font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-1.5 rounded border border-emerald-300 font-mono">
                    {formData.zonaWaktu}
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                  {['06:30', '06:45', '07:00', '07:15', '07:30'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFormData({ ...formData, defaultJamMasuk: t })}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                        formData.defaultJamMasuk === t
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Datang setelah jam ini akan dievaluasi keterlambatannya.
                </span>
              </div>

              {/* Jam Pulang Senin-Kamis */}
              <div className="bg-white p-3 rounded-lg border border-slate-300 shadow-2xs">
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Batas Jam Pulang (Senin - Kamis) *
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="time"
                    step="60"
                    value={formData.defaultJamPulang}
                    onChange={(e) => setFormData({ ...formData, defaultJamPulang: normalizeTimeTo24Hour(e.target.value) })}
                    className="w-full text-sm font-mono font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-1.5 rounded border border-emerald-300 font-mono">
                    {formData.zonaWaktu}
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                  {['13:30', '15:30', '16:00', '16:30'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFormData({ ...formData, defaultJamPulang: t })}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                        formData.defaultJamPulang === t
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Pulang sebelum jam ini dihitung Pulang Sebelum Waktunya (PSA).
                </span>
              </div>

              {/* Jam Pulang Jumat */}
              <div className="bg-white p-3 rounded-lg border border-slate-300 shadow-2xs">
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Batas Jam Pulang Khusus Hari Jumat
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="time"
                    step="60"
                    value={formData.defaultJamPulangJumat || '15:00'}
                    onChange={(e) => setFormData({ ...formData, defaultJamPulangJumat: normalizeTimeTo24Hour(e.target.value) })}
                    className="w-full text-sm font-mono font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-1.5 rounded border border-emerald-300 font-mono">
                    {formData.zonaWaktu}
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                  {['11:30', '14:30', '15:00', '15:30'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFormData({ ...formData, defaultJamPulangJumat: t })}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                        formData.defaultJamPulangJumat === t
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Penyesuaian jam kepulangan ibadah sholat Jumat.
                </span>
              </div>
            </div>

            {/* Toleransi & Tarif Denda Keterlambatan */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-slate-200">
              <div className="bg-white p-3 rounded-lg border border-slate-300 shadow-2xs">
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Toleransi Keterlambatan Datang (Dispensasi)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={formData.toleransiKeterlambatanMenit}
                    onChange={(e) => setFormData({ ...formData, toleransiKeterlambatanMenit: Math.max(0, Number(e.target.value)) })}
                    className="w-full text-sm font-mono font-bold bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-900 focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1.5 rounded border border-slate-300 whitespace-nowrap">
                    Menit
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-1.5">
                  {[0, 5, 10, 15, 30].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setFormData({ ...formData, toleransiKeterlambatanMenit: m })}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
                        formData.toleransiKeterlambatanMenit === m
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {m} Menit
                    </button>
                  ))}
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  {formData.toleransiKeterlambatanMenit > 0 
                    ? `Pegawai yang datang terlambat hingga ${formData.toleransiKeterlambatanMenit} menit tidak akan dikenakan denda keterlambatan.` 
                    : 'Tidak ada toleransi: setiap menit lewat langsung dihitung denda keterlambatan.'}
                </span>
              </div>

              <div className="bg-white p-3 rounded-lg border border-slate-300 shadow-2xs">
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Tarif Denda Pemotongan per Menit Keterlambatan
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1.5 rounded border border-slate-300">
                    Rp
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={formData.tarifPotonganPerMenitRp}
                    onChange={(e) => setFormData({ ...formData, tarifPotonganPerMenitRp: Math.max(0, Number(e.target.value)) })}
                    className="w-full text-sm font-mono font-bold bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-900 focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-xs text-slate-500 font-mono whitespace-nowrap">/ menit</span>
                </div>
                <div className="flex items-center gap-1 mt-1.5">
                  {[0, 1000, 1500, 2000, 2500].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setFormData({ ...formData, tarifPotonganPerMenitRp: val })}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
                        formData.tarifPotonganPerMenitRp === val
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {val === 0 ? 'Rp 0' : `Rp ${val.toLocaleString('id-ID')}`}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Sesuai Pergub Jatim / Standar Kedinasan: Rp 1.000 s/d Rp 2.500 per menit keterlambatan.
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Simulation Widget */}
          <div className="bg-gradient-to-r from-emerald-950 to-slate-900 text-white p-4 rounded-xl border border-emerald-800/50 shadow-md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Simulasi Evaluasi Keterlambatan Langsung:
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono border border-emerald-400/30">
                Uji Aturan
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="block text-[11px] text-slate-300 font-medium mb-1">
                  Masukkan Jam Datang Pegawai untuk Diuji ({formData.zonaWaktu || 'WIB'} 24 Jam):
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    step="60"
                    value={testJamDatang}
                    onChange={(e) => setTestJamDatang(normalizeTimeTo24Hour(e.target.value))}
                    className="w-full text-xs font-mono font-bold bg-white text-slate-950 rounded-lg px-2.5 py-1.5"
                  />
                  <div className="flex gap-1">
                    {['06:40', '06:50', '07:05', '07:30'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTestJamDatang(t)}
                        className="px-1.5 py-1 rounded text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-mono"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Simulation Result Box */}
              <div className={`p-2.5 rounded-lg border text-xs ${
                simulationEval.isLate
                  ? 'bg-amber-950/80 border-amber-600/60 text-amber-200'
                  : simulationEval.isWithinTolerance
                  ? 'bg-sky-950/80 border-sky-600/60 text-sky-200'
                  : 'bg-emerald-950/80 border-emerald-600/60 text-emerald-200'
              }`}>
                <div className="font-bold flex items-center justify-between">
                  <span>Hasil: {simulationEval.isLate ? 'TERLAMBAT' : 'HADIR (Tepat Waktu)'}</span>
                  <span className="font-mono text-[11px]">
                    {simulationEval.isLate ? `+${simulationEval.rawMinutesLate} Menit` : '0 Menit'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  {simulationEval.keterangan}
                </div>
                {simulationEval.isLate && (
                  <div className="text-[11px] font-bold text-amber-300 mt-1">
                    Estimasi Denda: {formatRupiah(simulationEval.netMinutesLate * formData.tarifPotonganPerMenitRp)}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Option: Recalculate all attendance */}
          <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 flex items-start gap-3 shadow-2xs">
            <input
              type="checkbox"
              id="recalculate-toggle"
              checked={recalculate}
              onChange={(e) => setRecalculate(e.target.checked)}
              className="mt-0.5 w-4 h-4 text-emerald-600 rounded border-slate-400 focus:ring-emerald-500 cursor-pointer"
            />
            <label htmlFor="recalculate-toggle" className="text-xs text-slate-800 cursor-pointer select-none">
              <span className="font-bold text-amber-950 block">
                🔄 Hitung ulang & sesuaikan status keterlambatan ke seluruh data pegawai bulan ini ({employeeCount} Pegawai)
              </span>
              <span className="text-[11px] text-slate-600 block mt-0.5">
                Jika dicentang, seluruh jam kedatangan pegawai yang telah ada akan dihitung ulang secara otomatis berdasarkan jam masuk ({formData.defaultJamMasuk} WIB) dan toleransi ({formData.toleransiKeterlambatanMenit} menit) yang baru.
              </span>
            </label>
          </div>
        </form>

        {/* Footer Actions */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-slate-500 hidden sm:block">
            * Perubahan akan tersimpan secara permanen ke memori sistem e-presensi.
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Simpan & Terapkan Aturan ({formData.zonaWaktu || 'WIB'})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
