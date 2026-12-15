import React, { useState } from 'react';
import { 
  Users, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  DollarSign, 
  Award, 
  TrendingDown,
  ChevronDown,
  ChevronUp,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  Globe,
  Copy,
  Check,
  ExternalLink,
  Smartphone,
  Laptop,
  QrCode,
  Share2,
  FileBarChart2
} from 'lucide-react';
import {
  AttendanceConfig,
  DailyAttendance,
  Employee,
  EmployeeMonthlySummary,
} from '../types/attendance';
import { formatRupiah } from '../utils/attendanceCalculations';
import { AttendanceRecapCharts } from './AttendanceRecapCharts';

interface DashboardStatsProps {
  summaries: EmployeeMonthlySummary[];
  employees?: Employee[];
  attendanceMap?: Record<string, Record<string, DailyAttendance>>;
  config?: AttendanceConfig;
  selectedMonth?: number;
  selectedYear?: number;
  totalEmployees: number;
  isOpen: boolean;
  onToggle: () => void;
  onOpenShare?: () => void;
  onOpenKsAnalysis?: () => void;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({
  summaries,
  employees = [],
  attendanceMap = {},
  config,
  selectedMonth = 9,
  selectedYear = 2026,
  totalEmployees,
  isOpen,
  onToggle,
  onOpenShare,
  onOpenKsAnalysis,
}) => {
  const [copied, setCopied] = useState(false);

  // Link Web Resmi dari environment metadata (Shared App URL)
  const sharedUrl = 'https://ais-pre-h2rl5z54zep2xkogwv5cmt-924155175107.asia-east1.run.app';
  
  // Deteksi URL aktif jika berjalan di browser (atau fallback ke sharedUrl)
  const currentUrl = typeof window !== 'undefined' && window.location.origin.includes('run.app') 
    ? window.location.origin 
    : sharedUrl;

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(currentUrl);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Aggregate calculations
  const totalHadirSemua = summaries.reduce((acc, curr) => acc + curr.totalHadir, 0);
  const totalHariKerjaSemua = summaries.reduce((acc, curr) => acc + curr.totalHariKerja, 0);
  const avgAttendancePercent = totalHariKerjaSemua > 0
    ? Math.round((totalHadirSemua / totalHariKerjaSemua) * 100 * 10) / 10
    : 100;

  const totalLateMinutes = summaries.reduce((acc, curr) => acc + curr.totalTerlambatMenit, 0);
  const totalTAD = summaries.reduce((acc, curr) => acc + curr.totalTAD, 0);
  const totalTAP = summaries.reduce((acc, curr) => acc + curr.totalTAP, 0);
  const totalAlpha = summaries.reduce((acc, curr) => acc + curr.totalAlpha, 0);
  const totalPotonganSemuaRp = summaries.reduce((acc, curr) => acc + curr.totalPotonganRp, 0);

  const pnsCount = summaries.filter(s => s.employee.status === 'PNS').length;
  const pppkCount = summaries.filter(s => s.employee.status === 'PPPK').length;
  const pppkPwCount = summaries.filter(s => s.employee.status === 'PPPK PW').length;
  const honorerCount = summaries.filter(s => s.employee.status === 'GTT' || s.employee.status === 'PTT' || s.employee.status === 'Honorer').length;

  // Determine overall disciplinary score
  const avgScore = summaries.length > 0
    ? Math.round(summaries.reduce((acc, curr) => acc + curr.predikatInfo.skor, 0) / summaries.length * 10) / 10
    : 100;

  return (
    <div className="mb-5 transition-all">
      {/* Dashboard Toggle Header Bar */}
      <div className="bg-white rounded-xl border border-slate-300 shadow-2xs px-4 py-2.5 mb-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <LayoutDashboard className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-900 tracking-tight">
            Ringkasan Statistik & Disiplin Kehadiran Pegawai
          </span>

          {/* Quick Summary Badges when Collapsed or Open */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="bg-slate-100 text-slate-700 text-[11px] font-semibold px-2 py-0.5 rounded-md border border-slate-200">
              {totalEmployees} Pegawai
            </span>
            <span className="bg-emerald-50 text-emerald-800 text-[11px] font-semibold px-2 py-0.5 rounded-md border border-emerald-200">
              {avgAttendancePercent}% Kehadiran
            </span>
            {totalLateMinutes > 0 ? (
              <span className="bg-amber-50 text-amber-800 text-[11px] font-semibold px-2 py-0.5 rounded-md border border-amber-200">
                {totalLateMinutes} Menit Terlambat
              </span>
            ) : (
              <span className="bg-emerald-50 text-emerald-700 text-[11px] font-semibold px-2 py-0.5 rounded-md border border-emerald-200">
                0 Terlambat
              </span>
            )}
            {totalPotonganSemuaRp > 0 && (
              <span className="bg-rose-50 text-rose-800 text-[11px] font-semibold px-2 py-0.5 rounded-md border border-rose-200">
                Potongan: {formatRupiah(totalPotonganSemuaRp)}
              </span>
            )}
          </div>
        </div>

        {/* Right Actions: Direct Link Badge & Toggle Button */}
        <div className="flex items-center gap-2 flex-wrap self-end md:self-auto">
          {/* Quick Link Badge in Header Bar (Always visible) */}
          <div className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-300 rounded-lg px-2.5 py-1 text-[11px] text-emerald-950 shadow-2xs">
            <Globe className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span className="font-bold text-emerald-900 hidden sm:inline">Link Web:</span>
            <span className="font-mono text-[10px] text-emerald-800 truncate max-w-[150px] sm:max-w-[220px]" title={currentUrl}>
              {currentUrl}
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="ml-0.5 px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] flex items-center gap-1 transition-colors cursor-pointer"
              title="Salin alamat link web ke clipboard"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-white" />
                  <span>Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-white" />
                  <span>Salin</span>
                </>
              )}
            </button>
          </div>

          {onOpenKsAnalysis && (
            <button
              type="button"
              onClick={onOpenKsAnalysis}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer border bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-700 whitespace-nowrap shrink-0"
              title="Buka Analisis Kehadiran Bulanan untuk Pertimbangan Kepala Sekolah & Acuan SKP"
            >
              <FileBarChart2 className="w-3.5 h-3.5 text-indigo-100" />
              <span>Analisis KS &amp; SKP</span>
            </button>
          )}

          {/* Toggle Button */}
          <button
            onClick={onToggle}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border shadow-2xs bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300"
            title={isOpen ? 'Tutup panel dashboard agar tabel lebih luas' : 'Buka panel rincian statistik dashboard'}
          >
            {isOpen ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-slate-600" />
                <span>Tutup Dashboard</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-emerald-700" />
                <span className="text-emerald-800 font-bold">Buka Dashboard ▾</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Content Area */}
      {isOpen && (
        <div className="space-y-3 animate-in fade-in duration-150">
          {/* BANNER ALAMAT LINK WEB PADA DASHBOARD */}
          <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-4 rounded-2xl shadow-md border border-emerald-700/60 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/30 text-emerald-200 text-[10px] font-extrabold uppercase tracking-wider border border-emerald-400/30 flex items-center gap-1">
                  <Globe className="w-3 h-3 text-emerald-300" />
                  Alamat Link Web Telusur Resmi
                </span>
                <span className="text-[11px] text-emerald-300/90 font-medium flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Bisa di-set & dibuka di Desktop (PC/Laptop) ataupun di HP (Android/iOS)
                </span>
              </div>

              {/* URL Address Box with Monospace font */}
              <div className="flex items-center gap-2 bg-slate-950/80 border border-emerald-500/40 rounded-xl px-3 py-2 shadow-inner group">
                <span className="text-emerald-400 font-mono text-xs select-all break-all font-semibold">
                  {currentUrl}
                </span>
              </div>

              <p className="text-[11px] text-slate-300 leading-relaxed">
                Gunakan tautan di atas untuk mengakses langsung database presensi tanpa instalasi rumit. Bisa disimpan ke Layar Utama (*Home Screen*) HP sebagai aplikasi PWA atau dijadikan bookmark di browser desktop (Chrome, Edge, Safari).
              </p>
            </div>

            {/* Action Buttons for Link */}
            <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto shrink-0 justify-start lg:justify-end">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-sm transition-all cursor-pointer"
                title="Salin alamat link web ke papan klip (clipboard)"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-slate-950" />
                    <span>Link Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-950" />
                    <span>Salin Alamat Link</span>
                  </>
                )}
              </button>

              <a
                href={currentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20 transition-colors cursor-pointer"
                title="Buka link halaman ini di tab browser baru"
              >
                <ExternalLink className="w-3.5 h-3.5 text-emerald-300" />
                <span>Buka di Tab Baru</span>
              </a>

              {onOpenShare && (
                <button
                  type="button"
                  onClick={onOpenShare}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 text-teal-200 hover:text-white text-xs font-semibold border border-teal-400/40 transition-colors cursor-pointer"
                  title="Pindai QR Code untuk buka langsung di HP atau lihat petunjuk pasang di Android & iPhone"
                >
                  <QrCode className="w-3.5 h-3.5 text-teal-300" />
                  <span>QR Code & Pasang di HP</span>
                </button>
              )}
            </div>
          </div>

          {/* 6 KARTU STATISTIK PRESTASI & DISIPLIN */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {/* 1. Total Pegawai */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-300 shadow-xs hover:border-emerald-300 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Total Pegawai</span>
                <Users className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-xl font-extrabold text-slate-900">
                {totalEmployees} <span className="text-xs font-normal text-slate-500">Orang</span>
              </div>
              <div className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-600 flex-wrap">
                <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-semibold">{pnsCount} PNS</span>
                <span className="bg-sky-100 text-sky-800 px-1.5 py-0.2 rounded font-semibold">{pppkCount} PPPK</span>
                <span className="bg-cyan-100 text-cyan-900 border border-cyan-400 px-1.5 py-0.2 rounded font-semibold">{pppkPwCount} PPPK PW</span>
                <span className="bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-semibold">{honorerCount} Non-ASN</span>
              </div>
            </div>

            {/* 2. Rata-rata Kehadiran */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-300 shadow-xs hover:border-emerald-300 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Tingkat Kehadiran</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-xl font-extrabold text-emerald-700">
                {avgAttendancePercent}%
              </div>
              <div className="mt-1.5 text-[10px] text-emerald-800 font-semibold flex items-center gap-1">
                <span>{avgAttendancePercent >= 90 ? 'Kepatuhan Sangat Tinggi' : 'Perlu Evaluasi'}</span>
              </div>
            </div>

            {/* 3. Total Keterlambatan */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-300 shadow-xs hover:border-amber-300 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Total Terlambat</span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-xl font-extrabold text-slate-900">
                {totalLateMinutes} <span className="text-xs font-normal text-slate-500">Menit</span>
              </div>
              <div className="mt-1.5 text-[10px] text-slate-500">
                Akumulasi kedatangan dinas
              </div>
            </div>

            {/* 4. TAD / TAP / Alpha */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-300 shadow-xs hover:border-rose-300 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">TAD & TAP</span>
                <AlertTriangle className="w-4 h-4 text-rose-500" />
              </div>
              <div className="text-xl font-extrabold text-slate-900 flex items-baseline gap-1.5">
                <span>{totalTAD + totalTAP}</span>
                <span className="text-xs font-normal text-slate-500">Kasus</span>
              </div>
              <div className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-600">
                <span className="text-rose-700 font-bold">TAD: {totalTAD}</span>
                <span>•</span>
                <span className="text-amber-700 font-bold">TAP: {totalTAP}</span>
                <span>•</span>
                <span className="text-red-700 font-bold">Alpha: {totalAlpha}</span>
              </div>
            </div>

            {/* 5. Total Potongan TPP */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-300 shadow-xs hover:border-rose-300 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Total Potongan TPP</span>
                <DollarSign className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-lg font-extrabold text-rose-700 truncate" title={formatRupiah(totalPotonganSemuaRp)}>
                {formatRupiah(totalPotonganSemuaRp)}
              </div>
              <div className="mt-1.5 text-[10px] text-slate-500 flex items-center gap-1">
                <TrendingDown className="w-3 h-3 text-rose-500" />
                <span>Sanksi keterlambatan & TAD</span>
              </div>
            </div>

            {/* 6. Indeks Disiplin Pegawai */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-300 shadow-xs hover:border-emerald-300 transition-all">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Skor Disiplin Rata-rata</span>
                <Award className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-xl font-extrabold text-emerald-800">
                {avgScore}/100
              </div>
              <div className="mt-1.5 text-[10px] text-emerald-800 font-bold">
                {avgScore >= 90 ? 'Predikat: Sangat Baik (A)' : avgScore >= 75 ? 'Predikat: Baik (B)' : 'Predikat: Cukup (C)'}
              </div>
            </div>
          </div>

          {/* GRAFIK REKAPITULASI KEHADIRAN BULANAN (RECHARTS) */}
          {config && (
            <AttendanceRecapCharts
              employees={employees.length > 0 ? employees : summaries.map((s) => s.employee)}
              attendanceMap={attendanceMap}
              config={config}
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
            />
          )}
        </div>
      )}
    </div>
  );
};
