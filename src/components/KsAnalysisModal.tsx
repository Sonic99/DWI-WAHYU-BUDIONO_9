import React, { useMemo, useState } from 'react';
import {
  X,
  Printer,
  Download,
  Award,
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  ArrowUpDown,
  FileBarChart2,
  Eye,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
} from 'recharts';
import {
  AttendanceConfig,
  DailyAttendance,
  Employee,
  PredikatType,
} from '../types/attendance';
import { KopLogoRenderer } from './Logos';
import { formatRupiah } from '../utils/attendanceCalculations';
import {
  generateKsMonthlyAnalysis,
  KsRankedEmployee,
  KsStrategicPoint,
} from '../utils/ksAnalysis';
import {
  downloadStandaloneHtmlReport,
  printDocumentToPdf,
} from '../utils/printPdfHelper';

interface KsAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  attendanceMap: Record<string, Record<string, DailyAttendance>>;
  config: AttendanceConfig;
  selectedMonth: number;
  selectedYear: number;
  onSelectEmployeeDetail?: (employeeId: string) => void;
}

type PredikatFilter = 'ALL' | 'SANGAT_BAIK' | 'BAIK' | 'PEMBINAAN';

function getPredikatColor(predikat: PredikatType): string {
  switch (predikat) {
    case 'SANGAT_BAIK':
      return '#059669';
    case 'BAIK':
      return '#0284C7';
    case 'CUKUP':
      return '#D97706';
    case 'KURANG':
      return '#EA580C';
    case 'SANGAT_KURANG':
    default:
      return '#DC2626';
  }
}

function getSkpBadgeClass(rating: KsRankedEmployee['skpRating']): string {
  switch (rating) {
    case 'Di Atas Ekspektasi':
      return 'bg-emerald-50 text-emerald-900 border-emerald-300';
    case 'Sesuai Ekspektasi':
      return 'bg-sky-50 text-sky-900 border-sky-300';
    case 'Butuh Peningkatan':
      return 'bg-amber-50 text-amber-900 border-amber-300';
    case 'Di Bawah Ekspektasi':
    default:
      return 'bg-rose-50 text-rose-900 border-rose-300';
  }
}

export const KsAnalysisModal: React.FC<KsAnalysisModalProps> = ({
  isOpen,
  onClose,
  employees,
  attendanceMap,
  config,
  selectedMonth,
  selectedYear,
  onSelectEmployeeDetail,
}) => {
  const [sortOrder, setSortOrder] = useState<'best_first' | 'worst_first'>('best_first');
  const [predikatFilter, setPredikatFilter] = useState<PredikatFilter>('ALL');
  const [paperSize, setPaperSize] = useState<'A4' | 'F4' | 'Legal'>('A4');

  const analysis = useMemo(
    () =>
      generateKsMonthlyAnalysis(
        employees,
        attendanceMap,
        config,
        selectedYear,
        selectedMonth
      ),
    [employees, attendanceMap, config, selectedYear, selectedMonth]
  );

  const displayedEmployees = useMemo(() => {
    const filtered = analysis.rankedEmployees.filter((item) => {
      if (predikatFilter === 'ALL') return true;
      if (predikatFilter === 'SANGAT_BAIK') {
        return item.summary.predikatInfo.predikat === 'SANGAT_BAIK';
      }
      if (predikatFilter === 'BAIK') {
        return item.summary.predikatInfo.predikat === 'BAIK';
      }
      return (
        item.summary.predikatInfo.predikat === 'CUKUP' ||
        item.summary.predikatInfo.predikat === 'KURANG' ||
        item.summary.predikatInfo.predikat === 'SANGAT_KURANG'
      );
    });

    if (sortOrder === 'worst_first') {
      return [...filtered].reverse();
    }
    return filtered;
  }, [analysis.rankedEmployees, predikatFilter, sortOrder]);

  const chartData = useMemo(
    () =>
      analysis.rankedEmployees.map((item) => ({
        rankLabel: `#${item.rank} ${item.summary.employee.nama.split(',')[0].trim().slice(0, 16)}`,
        fullName: item.summary.employee.nama,
        rank: item.rank,
        skor: item.summary.predikatInfo.skor,
        kehadiranPct: item.kehadiranEfektifPct,
        predikat: item.summary.predikatInfo.predikat,
        predikatLabel: item.summary.predikatInfo.label,
        skpRating: item.skpRating,
        color: getPredikatColor(item.summary.predikatInfo.predikat),
      })),
    [analysis.rankedEmployees]
  );

  if (!isOpen) return null;

  const docTitle = `Analisis_KS_SKP_${config.kopSurat.namaSekolah.replace(/\s+/g, '_')}_${analysis.monthName}_${analysis.year}`;

  const handlePrint = () => {
    printDocumentToPdf(
      'printable-ks-analysis',
      `Analisis Kepala Sekolah & Acuan SKP - ${config.kopSurat.namaSekolah} (${analysis.monthName} ${analysis.year})`,
      {
        orientation: 'landscape',
        documentType: 'rekap',
        paperSize,
        scalePercent: 92,
      }
    );
  };

  const handleDownloadHtml = () => {
    downloadStandaloneHtmlReport(
      'printable-ks-analysis',
      `${docTitle}.html`,
      `Analisis Kepala Sekolah & Acuan SKP - ${config.kopSurat.namaSekolah} (${analysis.monthName} ${analysis.year})`,
      'landscape',
      paperSize,
      92
    );
  };

  const renderStrategicColumn = (
    title: string,
    subtitle: string,
    icon: React.ReactNode,
    tone: 'emerald' | 'amber' | 'rose',
    points: KsStrategicPoint[]
  ) => {
    const headerTone =
      tone === 'emerald'
        ? 'bg-emerald-50 text-emerald-950 border-b border-emerald-200'
        : tone === 'amber'
          ? 'bg-amber-50 text-amber-950 border-b border-amber-200'
          : 'bg-rose-50 text-rose-950 border-b border-rose-200';

    const metricTone =
      tone === 'emerald'
        ? 'text-emerald-800'
        : tone === 'amber'
          ? 'text-amber-800'
          : 'text-rose-800';

    return (
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
        <div className={`px-4 py-3 ${headerTone}`}>
          <div className="flex items-center gap-2">
            {icon}
            <h4 className="text-xs font-extrabold uppercase tracking-wide">{title}</h4>
          </div>
          <p className="text-[11px] font-medium opacity-80 mt-0.5">{subtitle}</p>
        </div>

        <div className="divide-y divide-slate-200 flex-1">
          {points.map((point, idx) => (
            <div key={idx} className="px-4 py-3 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <h5 className="text-xs font-bold text-slate-900 leading-snug">
                  {idx + 1}. {point.title}
                </h5>
              </div>
              <div className={`text-[11px] font-extrabold tabular-nums ${metricTone}`}>
                {point.metricLabel}
              </div>
              <p className="text-[11px] text-slate-700 leading-relaxed">{point.detail}</p>
              {point.employeeNames.length > 0 && (
                <div className="pt-1 text-[11px] text-slate-800 font-semibold leading-snug">
                  <span className="text-slate-500 font-medium">Pegawai terkait: </span>
                  {point.employeeNames.join(' · ')}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-7xl overflow-hidden flex flex-col max-h-[96vh]">
        {/* Modal Toolbar (hidden in print) */}
        <div className="print:hidden bg-slate-900 text-white px-4 py-3 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
              <FileBarChart2 className="w-4 h-4 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white leading-tight">
                Analisis Kehadiran Kepala Sekolah (KS) & Acuan Nilai SKP
              </h3>
              <p className="text-[11px] text-slate-300">
                Periode {analysis.monthName} {analysis.year} · {analysis.totalEmployees} Pegawai ·{' '}
                {analysis.totalWorkingDays} Hari Kerja Efektif
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto justify-end">
            {/* Filter Predikat */}
            <select
              value={predikatFilter}
              onChange={(e) => setPredikatFilter(e.target.value as PredikatFilter)}
              className="bg-slate-800 text-white text-xs font-semibold border border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              aria-label="Filter predikat pegawai"
            >
              <option value="ALL">Semua Predikat ({analysis.totalEmployees})</option>
              <option value="SANGAT_BAIK">
                Sangat Baik A+ ({analysis.skpCounts.diAtasEkspektasi})
              </option>
              <option value="BAIK">Baik A ({analysis.skpCounts.sesuaiEkspektasi})</option>
              <option value="PEMBINAAN">
                Perlu Pembinaan ({analysis.skpCounts.butuhPeningkatan + analysis.skpCounts.diBawahEkspektasi})
              </option>
            </select>

            {/* Urutan Terbaik -> Terburuk / Terburuk -> Terbaik */}
            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) => (prev === 'best_first' ? 'worst_first' : 'best_first'))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Ubah urutan peringkat kehadiran"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>
                {sortOrder === 'best_first'
                  ? 'Urutan: Terbaik → Terburuk'
                  : 'Urutan: Terburuk → Terbaik'}
              </span>
            </button>

            {/* Ukuran Kertas */}
            <select
              value={paperSize}
              onChange={(e) => setPaperSize(e.target.value as 'A4' | 'F4' | 'Legal')}
              className="bg-slate-800 text-white text-xs font-semibold border border-slate-700 rounded-lg px-2 py-1.5 focus:outline-hidden"
              aria-label="Ukuran kertas cetak"
            >
              <option value="A4">Kertas A4</option>
              <option value="F4">Kertas F4</option>
              <option value="Legal">Kertas Legal</option>
            </select>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak / PDF</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>HTML</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors cursor-pointer"
              aria-label="Tutup jendela analisis"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto bg-slate-100 p-3 sm:p-6">
          {employees.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-2xl mx-auto">
              <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-900">Belum Ada Data Pegawai</h4>
              <p className="text-xs text-slate-600 mt-1">
                Silakan impor data presensi Excel atau tambahkan data pegawai terlebih dahulu untuk menghasilkan analisis Kepala Sekolah.
              </p>
            </div>
          ) : (
            <div
              id="printable-ks-analysis"
              className="bg-white border border-slate-300 rounded-xl shadow-sm p-5 sm:p-8 max-w-6xl mx-auto space-y-6 text-slate-900"
            >
              {/* 1. KOP SURAT RESMI */}
              <div>
                <table
                  className="kop-table"
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    border: 'none',
                    margin: '0 0 4px 0',
                    tableLayout: 'fixed',
                  }}
                >
                  <colgroup>
                    <col style={{ width: '12%' }} />
                    <col style={{ width: '76%' }} />
                    <col style={{ width: '12%' }} />
                  </colgroup>
                  <tbody>
                    <tr>
                      <td
                        className="kop-logo-cell"
                        style={{
                          width: '12%',
                          textAlign: 'center',
                          verticalAlign: 'middle',
                          border: 'none',
                        }}
                      >
                        {config.kopSurat.logoPreset !== 'none' && (
                          <div className="flex justify-center">
                            <KopLogoRenderer
                              preset={config.kopSurat.logoPreset}
                              customUrl={config.kopSurat.logoUrl}
                              className="w-16 h-16"
                            />
                          </div>
                        )}
                      </td>
                      <td
                        className="kop-text-cell"
                        style={{
                          width: '76%',
                          textAlign: 'center',
                          verticalAlign: 'middle',
                          border: 'none',
                          lineHeight: '1.2',
                        }}
                      >
                        <div
                          className="kop-line-1"
                          style={{
                            fontSize: '9.5pt',
                            fontWeight: 800,
                            letterSpacing: '0.5px',
                            textTransform: 'uppercase',
                            color: '#000000',
                          }}
                        >
                          {config.kopSurat.baris1}
                        </div>
                        <div
                          className="kop-line-2"
                          style={{
                            fontSize: '11pt',
                            fontWeight: 900,
                            letterSpacing: '0.5px',
                            textTransform: 'uppercase',
                            color: '#000000',
                          }}
                        >
                          {config.kopSurat.baris2}
                        </div>
                        <div
                          className="kop-line-3"
                          style={{
                            fontSize: '9.5pt',
                            fontWeight: 800,
                            letterSpacing: '0.5px',
                            textTransform: 'uppercase',
                            color: '#000000',
                          }}
                        >
                          {config.kopSurat.baris3}
                        </div>
                        <div
                          className="kop-instansi"
                          style={{
                            fontSize: '14pt',
                            fontWeight: 950,
                            letterSpacing: '0.8px',
                            textTransform: 'uppercase',
                            margin: '1px 0',
                            color: '#000000',
                          }}
                        >
                          {config.kopSurat.namaSekolah}
                        </div>
                        <div
                          className="kop-address"
                          style={{
                            fontSize: '8pt',
                            color: '#000000',
                            fontWeight: 600,
                            marginTop: '2px',
                          }}
                        >
                          {config.kopSurat.alamat} · Telepon: {config.kopSurat.telepon}
                        </div>
                        <div
                          className="kop-address"
                          style={{ fontSize: '8pt', color: '#000000', fontWeight: 600 }}
                        >
                          {config.kopSurat.emailWeb} · Kode Satker: {config.kodeUnitKerja}
                        </div>
                      </td>
                      <td
                        className="kop-logo-cell"
                        style={{
                          width: '12%',
                          textAlign: 'center',
                          verticalAlign: 'middle',
                          border: 'none',
                        }}
                      >
                        {config.kopSurat.logoKananPreset &&
                          config.kopSurat.logoKananPreset !== 'none' && (
                            <div className="flex justify-center">
                              <KopLogoRenderer
                                preset={config.kopSurat.logoKananPreset}
                                customUrl={config.kopSurat.logoKananUrl}
                                className="w-16 h-16"
                              />
                            </div>
                          )}
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div
                  className="kop-double-divider"
                  style={{
                    borderBottom: '4px double #000000',
                    marginBottom: '10px',
                    width: '100%',
                  }}
                ></div>
              </div>

              {/* 2. JUDUL DOKUMEN & NARASI PERTIMBANGAN KS */}
              <div className="doc-title-box text-center space-y-1">
                <h2
                  className="doc-title text-sm sm:text-base font-extrabold uppercase underline tracking-wide text-slate-950"
                  style={{ margin: 0 }}
                >
                  ANALISIS KEHADIRAN BULANAN, PERINGKAT DISIPLIN &amp; ACUAN PENILAIAN SKP PEGAWAI
                </h2>
                <div className="doc-subtitle text-xs font-bold text-slate-700">
                  PERIODE: {analysis.monthName.toUpperCase()} {analysis.year} ·{' '}
                  {analysis.totalWorkingDays} HARI KERJA EFEKTIF · UNIT: {config.namaInstansi}
                </div>
              </div>

              {/* Ringkasan Eksekutif Kepala Sekolah */}
              <div className="border border-slate-200 rounded-xl bg-slate-50/70 px-4 py-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-emerald-700" />
                    Ringkasan Eksekutif Pertimbangan Kepala Sekolah
                  </span>
                  <span className="text-[11px] font-semibold text-slate-600 tabular-nums">
                    Batas Masuk: {config.defaultJamMasuk} {config.zonaWaktu} · Toleransi:{' '}
                    {config.toleransiKeterlambatanMenit} mnt
                  </span>
                </div>
                <p className="text-xs text-slate-800 leading-relaxed font-medium">
                  {analysis.executiveNarrative}
                </p>
              </div>

              {/* 3. RINGKASAN METRIK & DISTRIBUSI PREDIKAT ACUAN SKP */}
              <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-white">
                <div className="p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Kehadiran Efektif Unit
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-700 tabular-nums mt-0.5">
                    {analysis.avgAttendancePct.toFixed(1)}%
                  </div>
                  <div className="text-[11px] text-slate-600 font-medium mt-1 tabular-nums">
                    {analysis.totalEmployees} pegawai · {analysis.totalWorkingDays} HK
                  </div>
                </div>

                <div className="p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Rata-Rata Skor Disiplin
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                    {analysis.avgDisciplineScore.toFixed(1)}
                    <span className="text-xs font-semibold text-slate-500"> / 100</span>
                  </div>
                  <div className="text-[11px] text-slate-600 font-medium mt-1">
                    Acuan sikap kerja &amp; perilaku ASN
                  </div>
                </div>

                <div className="p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Kesiapan Nilai SKP Baik+
                  </div>
                  <div className="text-2xl font-extrabold text-sky-700 tabular-nums mt-0.5">
                    {analysis.skpCounts.diAtasEkspektasi + analysis.skpCounts.sesuaiEkspektasi}
                    <span className="text-xs font-semibold text-slate-500">
                      {' '}
                      / {analysis.totalEmployees}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 font-medium mt-1 tabular-nums">
                    {analysis.skpCounts.diAtasEkspektasi} Di Atas ·{' '}
                    {analysis.skpCounts.sesuaiEkspektasi} Sesuai Ekspektasi
                  </div>
                </div>

                <div className="p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Temuan Pelanggaran Disiplin
                  </div>
                  <div className="text-2xl font-extrabold text-rose-700 tabular-nums mt-0.5">
                    {analysis.totalLateMinutes}
                    <span className="text-xs font-semibold text-slate-500"> mnt telat</span>
                  </div>
                  <div className="text-[11px] text-slate-600 font-medium mt-1 tabular-nums">
                    TAD/TAP: {analysis.totalTadTap} · Alpha: {analysis.totalAlpha} · Sanksi:{' '}
                    {formatRupiah(analysis.totalPotonganRp)}
                  </div>
                </div>
              </div>

              {/* Sebaran Predikat & Grafik Peringkat Skor Disiplin (Screen only for Recharts) */}
              <div className="print:hidden border border-slate-200 rounded-xl p-4 bg-white space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                      Peta Peringkat Skor Disiplin Pegawai (Terbaik ke Terburuk)
                    </h4>
                    <p className="text-[11px] text-slate-600">
                      Garis batas 85 menandakan ambang minimal perilaku SKP &ldquo;Sesuai Ekspektasi&rdquo;.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap text-[11px] font-bold text-slate-700 tabular-nums">
                    <span>Sangat Baik: {analysis.skpCounts.diAtasEkspektasi}</span>
                    <span>·</span>
                    <span>Baik: {analysis.skpCounts.sesuaiEkspektasi}</span>
                    <span>·</span>
                    <span>Butuh Peningkatan: {analysis.skpCounts.butuhPeningkatan}</span>
                    <span>·</span>
                    <span className="text-rose-700">
                      Di Bawah Ekspektasi: {analysis.skpCounts.diBawahEkspektasi}
                    </span>
                  </div>
                </div>

                <div style={{ width: '100%', height: Math.max(220, Math.min(380, chartData.length * 26)) }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      layout="vertical"
                      margin={{ top: 6, right: 24, left: 10, bottom: 6 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tick={{ fontSize: 11, fill: '#475569', fontWeight: 600 }}
                      />
                      <YAxis
                        type="category"
                        dataKey="rankLabel"
                        width={150}
                        tick={{ fontSize: 11, fill: '#0F172A', fontWeight: 700 }}
                      />
                      <ReferenceLine
                        x={85}
                        stroke="#0284C7"
                        strokeDasharray="4 4"
                        label={{
                          value: 'Ambang SKP Baik (85)',
                          position: 'top',
                          fill: '#0284C7',
                          fontSize: 10,
                          fontWeight: 700,
                        }}
                      />
                      <Tooltip
                        formatter={(value: unknown, _name: unknown, props: { payload?: { predikatLabel?: string; skpRating?: string; kehadiranPct?: number } }) => [
                          `${value}/100 · ${props?.payload?.predikatLabel || ''} (${props?.payload?.skpRating || ''})`,
                          'Skor Disiplin',
                        ]}
                        contentStyle={{
                          borderRadius: '10px',
                          border: '1px solid #CBD5E1',
                          fontSize: '12px',
                          fontWeight: 600,
                        }}
                      />
                      <Bar dataKey="skor" radius={[0, 6, 6, 0]} barSize={16}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* 4. TIGA PILAR PERTIMBANGAN KEPALA SEKOLAH */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-slate-950">
                    Pertimbangan Strategis Kepala Sekolah (Dipertahankan · Ditingkatkan · Dinaikkan)
                  </h3>
                  <span className="text-[11px] font-semibold text-slate-600">
                    Berdasarkan data log presensi {analysis.monthName} {analysis.year}
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {renderStrategicColumn(
                    'Hal yang Perlu Dipertahankan',
                    'Capaian disiplin baik & kandidat apresiasi SKP',
                    <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />,
                    'emerald',
                    analysis.perluDipertahankan
                  )}

                  {renderStrategicColumn(
                    'Hal yang Perlu Ditingkatkan',
                    'Perbaikan ketepatan waktu & kelengkapan absen',
                    <TrendingUp className="w-4 h-4 text-amber-700 shrink-0" />,
                    'amber',
                    analysis.perluDitingkatkan
                  )}

                  {renderStrategicColumn(
                    'Hal yang Perlu Dinaikkan',
                    'Target pembinaan prioritas & kenaikan indeks unit',
                    <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />,
                    'rose',
                    analysis.perluDinaikkan
                  )}
                </div>
              </div>

              {/* 5. TABEL PERINGKAT KEHADIRAN, PREDIKAT & ACUAN NILAI SKP */}
              <div className="space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-1.5">
                  <div>
                    <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-slate-950 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-emerald-700" />
                      Peringkat Kehadiran, Predikat &amp; Acuan Nilai SKP Pegawai (
                      {sortOrder === 'best_first' ? 'Terbaik s/d Terburuk' : 'Terburuk s/d Terbaik'})
                    </h3>
                    <p className="text-[11px] text-slate-600 print:hidden">
                      Menampilkan {displayedEmployees.length} dari {analysis.totalEmployees} pegawai. Klik nama pegawai untuk melihat kartu presensi detailnya.
                    </p>
                  </div>
                  <div className="text-[11px] font-bold text-slate-700 tabular-nums">
                    Urutan peringkat #1 = Disiplin Terbaik · #{analysis.totalEmployees} = Perlu Pembinaan Utama
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table
                    className="official-data-table w-full border-collapse text-xs"
                    style={{ width: '100%', borderCollapse: 'collapse' }}
                  >
                    <thead>
                      <tr className="bg-slate-100 text-slate-900">
                        <th className="border border-slate-300 px-2 py-2 text-center w-14">
                          PERINGKAT
                        </th>
                        <th className="border border-slate-300 px-2.5 py-2 text-left min-w-[180px]">
                          NAMA PEGAWAI &amp; NIP
                        </th>
                        <th className="border border-slate-300 px-2 py-2 text-center w-20">
                          STATUS / GOL
                        </th>
                        <th className="border border-slate-300 px-2 py-2 text-center w-24">
                          HADIR EFEKTIF
                        </th>
                        <th className="border border-slate-300 px-2 py-2 text-center w-20">
                          TERLAMBAT
                        </th>
                        <th className="border border-slate-300 px-2 py-2 text-center w-24">
                          TAD / TAP / A
                        </th>
                        <th className="border border-slate-300 px-2 py-2 text-center w-20">
                          SKOR
                        </th>
                        <th className="border border-slate-300 px-2 py-2 text-center w-28">
                          PREDIKAT
                        </th>
                        <th className="border border-slate-300 px-2 py-2 text-center w-36">
                          ACUAN SIKAP / SKP
                        </th>
                        <th className="border border-slate-300 px-2.5 py-2 text-left min-w-[230px]">
                          PERTIMBANGAN &amp; TINDAK LANJUT KS
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedEmployees.length === 0 ? (
                        <tr>
                          <td
                            colSpan={10}
                            className="border border-slate-300 px-4 py-6 text-center text-slate-500 font-medium"
                          >
                            Tidak ada pegawai yang sesuai dengan filter predikat yang dipilih.
                          </td>
                        </tr>
                      ) : (
                        displayedEmployees.map((item) => {
                          const { summary } = item;
                          const emp = summary.employee;
                          const isTopThree = item.rank <= 3;
                          const isCoaching = item.actionTier === 'perlu_pembinaan';

                          return (
                            <tr
                              key={emp.id}
                              className={
                                isCoaching
                                  ? 'bg-rose-50/40'
                                  : isTopThree
                                    ? 'bg-emerald-50/35'
                                    : 'bg-white'
                              }
                            >
                              <td className="border border-slate-300 px-2 py-2 text-center font-mono font-extrabold tabular-nums text-slate-900">
                                #{item.rank}
                              </td>
                              <td className="border border-slate-300 px-2.5 py-2 text-left">
                                {onSelectEmployeeDetail ? (
                                  <button
                                    type="button"
                                    onClick={() => onSelectEmployeeDetail(emp.id)}
                                    className="text-left group cursor-pointer focus:outline-hidden"
                                    title="Klik untuk membuka kartu detail presensi individu"
                                  >
                                    <div className="font-bold text-slate-950 group-hover:text-emerald-700 group-hover:underline flex items-center gap-1">
                                      <span>{emp.nama}</span>
                                      <Eye className="w-3 h-3 text-slate-400 group-hover:text-emerald-600 print:hidden shrink-0" />
                                    </div>
                                    <div className="text-[10px] font-mono text-slate-600 tabular-nums">
                                      NIP. {emp.nip} · {emp.jabatan}
                                    </div>
                                  </button>
                                ) : (
                                  <div>
                                    <div className="font-bold text-slate-950">{emp.nama}</div>
                                    <div className="text-[10px] font-mono text-slate-600 tabular-nums">
                                      NIP. {emp.nip} · {emp.jabatan}
                                    </div>
                                  </div>
                                )}
                              </td>
                              <td className="border border-slate-300 px-2 py-2 text-center font-semibold text-slate-800">
                                <div>{emp.status}</div>
                                <div className="text-[10px] font-mono text-slate-600">
                                  {emp.golongan || '-'}
                                </div>
                              </td>
                              <td className="border border-slate-300 px-2 py-2 text-center tabular-nums">
                                <div className="font-extrabold text-slate-950">
                                  {item.kehadiranEfektifPct.toFixed(1)}%
                                </div>
                                <div className="text-[10px] text-slate-600">
                                  {item.kehadiranEfektifHari}/{summary.totalHariKerja} hr
                                </div>
                              </td>
                              <td className="border border-slate-300 px-2 py-2 text-center font-mono tabular-nums">
                                <span
                                  className={
                                    summary.totalTerlambatMenit > 0
                                      ? 'font-bold text-amber-800'
                                      : 'text-slate-600'
                                  }
                                >
                                  {summary.totalTerlambatMenit > 0
                                    ? `${summary.totalTerlambatMenit} mnt`
                                    : '0 mnt'}
                                </span>
                                {item.lateDaysCount > 0 && (
                                  <div className="text-[10px] text-slate-500">
                                    ({item.lateDaysCount} hr)
                                  </div>
                                )}
                              </td>
                              <td className="border border-slate-300 px-2 py-2 text-center font-mono tabular-nums">
                                <span
                                  className={
                                    item.pelanggaranTotal > 0
                                      ? 'font-extrabold text-rose-700'
                                      : 'text-slate-600'
                                  }
                                >
                                  {summary.totalTAD}/{summary.totalTAP}/{summary.totalAlpha}
                                </span>
                              </td>
                              <td className="border border-slate-300 px-2 py-2 text-center font-mono font-extrabold tabular-nums text-slate-950">
                                {summary.predikatInfo.skor.toFixed(1)}
                              </td>
                              <td className="border border-slate-300 px-2 py-2 text-center">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-extrabold whitespace-nowrap ${summary.predikatInfo.badgeBg} ${summary.predikatInfo.badgeBorder}`}
                                >
                                  {summary.predikatInfo.label}
                                </span>
                              </td>
                              <td className="border border-slate-300 px-2 py-2 text-center">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-extrabold whitespace-nowrap ${getSkpBadgeClass(
                                    item.skpRating
                                  )}`}
                                >
                                  {item.skpRating}
                                </span>
                              </td>
                              <td className="border border-slate-300 px-2.5 py-2 text-left text-[11px] text-slate-800 leading-snug">
                                {item.rekomendasiKS}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 6. ACUAN RUBRIK PENILAIAN SKP */}
              <div className="summary-info-box border border-slate-300 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-700 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-bold text-slate-900">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>Acuan Konversi Predikat Kehadiran ke Nilai Sikap / Perilaku SKP:</span>
                </div>
                <div className="font-medium tabular-nums">
                  Sangat Baik (A+, ≥96) → Di Atas Ekspektasi · Baik (A, 85–95.9) → Sesuai Ekspektasi ·
                  Cukup (B, 72–84.9) → Butuh Peningkatan · Kurang/Sangat Kurang (&lt;72) → Di Bawah Ekspektasi
                </div>
              </div>

              {/* 7. BLOK TANDA TANGAN PENGESAHAN KEDINASAN */}
              <table
                className="signature-table"
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  border: 'none',
                  marginTop: '16px',
                  pageBreakInside: 'avoid',
                  breakInside: 'avoid',
                  tableLayout: 'fixed',
                }}
              >
                <colgroup>
                  <col style={{ width: '50%' }} />
                  <col style={{ width: '50%' }} />
                </colgroup>
                <tbody>
                  <tr>
                    <td
                      style={{
                        width: '50%',
                        textAlign: 'center',
                        verticalAlign: 'top',
                        border: 'none',
                        padding: '0 15px',
                        fontSize: '8.5pt',
                      }}
                    >
                      <div>Mengetahui / Verifikator Presensi,</div>
                      <div style={{ fontWeight: 700 }}>{config.kopSurat.jabatanVerifikator}</div>
                      <div className="signature-space" style={{ height: '52px' }}></div>
                      <div style={{ fontWeight: 800, textDecoration: 'underline' }}>
                        {config.kopSurat.namaVerifikator}
                      </div>
                      <div style={{ fontFamily: 'Courier New, monospace', fontSize: '8pt' }}>
                        NIP. {config.kopSurat.nipVerifikator}
                      </div>
                    </td>

                    <td
                      style={{
                        width: '50%',
                        textAlign: 'center',
                        verticalAlign: 'top',
                        border: 'none',
                        padding: '0 15px',
                        fontSize: '8.5pt',
                      }}
                    >
                      <div>
                        {config.kopSurat.kotaSurat}, {config.kopSurat.tanggalSurat}
                      </div>
                      <div style={{ fontWeight: 700 }}>Kepala {config.kopSurat.namaSekolah}</div>
                      <div className="signature-space" style={{ height: '52px' }}></div>
                      <div style={{ fontWeight: 800, textDecoration: 'underline' }}>
                        {config.kopSurat.namaKepalaSekolah}
                      </div>
                      <div style={{ fontSize: '7.5pt' }}>{config.kopSurat.pangkatKepalaSekolah}</div>
                      <div style={{ fontFamily: 'Courier New, monospace', fontSize: '8pt' }}>
                        NIP. {config.kopSurat.nipKepalaSekolah}
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
