import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import {
  AttendanceConfig,
  DailyAttendance,
  Employee,
} from '../types/attendance';
import {
  AttendanceDistributionItem,
  calculateMonthlyAttendanceDistribution,
} from '../utils/attendanceCalculations';

interface AttendanceRecapChartsProps {
  employees: Employee[];
  attendanceMap: Record<string, Record<string, DailyAttendance>>;
  config: AttendanceConfig;
  selectedMonth: number;
  selectedYear: number;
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

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  payload?: AttendanceDistributionItem & {
    shortName?: string;
    hadirCount?: number;
    terlambatCount?: number;
    izinCount?: number;
    tanpaKeteranganCount?: number;
    hadirPct?: number;
    terlambatPct?: number;
    izinPct?: number;
    tanpaKeteranganPct?: number;
    totalWorkingDays?: number;
  };
}

const SummaryTooltip: React.FC<{
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
}> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="bg-slate-900 text-white px-3 py-2.5 rounded-xl shadow-lg border border-slate-700 text-xs max-w-[230px]">
      <div className="flex items-center gap-2 font-bold text-white mb-1">
        <span
          className="w-2.5 h-2.5 rounded-xs shrink-0"
          style={{ backgroundColor: item.color }}
        />
        <span>{item.name}</span>
      </div>
      <div className="flex items-center justify-between gap-4 text-slate-200 font-mono tabular-nums">
        <span>Persentase</span>
        <span className="font-bold text-white">{item.percentage.toFixed(1)}%</span>
      </div>
      <div className="flex items-center justify-between gap-4 text-slate-300 font-mono tabular-nums mt-0.5">
        <span>Total Catatan</span>
        <span className="font-semibold text-slate-100">{item.count} hari</span>
      </div>
      <p className="text-[11px] text-slate-400 mt-1.5 leading-snug border-t border-slate-700/80 pt-1">
        {item.description}
      </p>
    </div>
  );
};

const EmployeeTooltip: React.FC<{
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  label?: string;
}> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-slate-900 text-white px-3 py-2.5 rounded-xl shadow-lg border border-slate-700 text-xs min-w-[210px]">
      <div className="font-bold text-white mb-1.5 border-b border-slate-700 pb-1 truncate">
        {row.name}
      </div>
      <div className="space-y-1 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-3">
          <span className="text-emerald-300">Hadir</span>
          <span>
            {(row.hadirPct ?? 0).toFixed(1)}% ({row.hadirCount ?? 0}h)
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-amber-300">Terlambat</span>
          <span>
            {(row.terlambatPct ?? 0).toFixed(1)}% ({row.terlambatCount ?? 0}h)
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-sky-300">Izin</span>
          <span>
            {(row.izinPct ?? 0).toFixed(1)}% ({row.izinCount ?? 0}h)
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-rose-300">Tanpa Keterangan</span>
          <span>
            {(row.tanpaKeteranganPct ?? 0).toFixed(1)}% ({row.tanpaKeteranganCount ?? 0}h)
          </span>
        </div>
      </div>
    </div>
  );
};

export const AttendanceRecapCharts: React.FC<AttendanceRecapChartsProps> = ({
  employees,
  attendanceMap,
  config,
  selectedMonth,
  selectedYear,
}) => {
  const [viewMode, setViewMode] = useState<'overview' | 'employee'>('overview');
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const distribution = useMemo(
    () =>
      calculateMonthlyAttendanceDistribution(
        employees,
        attendanceMap,
        config,
        selectedYear,
        selectedMonth
      ),
    [employees, attendanceMap, config, selectedYear, selectedMonth]
  );

  const monthName = MONTH_NAMES[selectedMonth - 1] || '';
  const hadirItem = distribution.items[0];
  const pieData = distribution.items.filter((item) => item.count > 0);
  const employeeChartHeight = Math.max(240, Math.min(440, distribution.perEmployee.length * 32 + 44));

  return (
    <section
      aria-label="Grafik Rekapitulasi Kehadiran Bulanan"
      className="bg-white rounded-2xl border border-slate-300 shadow-xs p-5"
    >
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">
            Visualisasi Rekapitulasi Kehadiran Bulanan
          </h3>
          <div className="flex items-center gap-2 text-xs text-slate-600 mt-0.5 flex-wrap">
            <span>
              Periode {monthName} {selectedYear}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {distribution.totalWorkingDays} Hari Kerja Efektif
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {distribution.totalSlots} Total Catatan Hari-Pegawai
            </span>
          </div>
        </div>

        {/* Functional View Switcher */}
        <div
          role="tablist"
          aria-label="Mode tampilan grafik kehadiran"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'overview'}
            onClick={() => setViewMode('overview')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'overview'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PieChartIcon className="w-3.5 h-3.5 text-emerald-700" />
            <span>Persentase Status</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'employee'}
            onClick={() => setViewMode('employee')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'employee'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-emerald-700" />
            <span>Per Pegawai</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {distribution.totalSlots === 0 ? (
        <div className="py-12 text-center text-slate-500 text-xs">
          Belum ada data hari kerja efektif atau pegawai pada periode {monthName} {selectedYear} untuk divisualisasikan.
        </div>
      ) : viewMode === 'overview' ? (
        /* Overview View: Donut Chart + Category Table on Left, Percentage Bar Chart on Right */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 items-center">
          {/* Left Zone: Donut Chart & Exact Category Breakdown */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center min-w-0 lg:pr-6 lg:border-r lg:border-slate-200">
            <div className="sm:col-span-5 relative h-[210px] min-w-0">
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie
                    data={pieData.length > 0 ? pieData : distribution.items}
                    dataKey="percentage"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={pieData.length > 1 ? 2 : 0}
                    stroke="#ffffff"
                    strokeWidth={2}
                    isAnimationActive={false}
                    onMouseEnter={(_, idx) => {
                      const target = (pieData.length > 0 ? pieData : distribution.items)[idx];
                      if (target) setHoveredKey(target.key);
                    }}
                    onMouseLeave={() => setHoveredKey(null)}
                  >
                    {(pieData.length > 0 ? pieData : distribution.items).map((entry) => (
                      <Cell
                        key={entry.key}
                        fill={entry.color}
                        fillOpacity={hoveredKey && hoveredKey !== entry.key ? 0.35 : 1}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<SummaryTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              {/* Center Metric Summary */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-semibold text-slate-500">Hadir</span>
                <span className="text-xl font-extrabold text-slate-900 font-mono tabular-nums leading-tight">
                  {hadirItem.percentage.toFixed(1)}%
                </span>
              </div>
            </div>

            {/* Clean Category Table Breakdown (No Nested Cards) */}
            <div className="sm:col-span-7 divide-y divide-slate-200">
              {distribution.items.map((item) => {
                const isDimmed = hoveredKey !== null && hoveredKey !== item.key;
                return (
                  <div
                    key={item.key}
                    onMouseEnter={() => setHoveredKey(item.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    className={`py-2.5 flex items-center justify-between gap-3 transition-opacity cursor-default ${
                      isDimmed ? 'opacity-45' : 'opacity-100'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-xs shrink-0 mt-0.5"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {item.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {item.description}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 font-mono tabular-nums">
                      <div className="text-sm font-extrabold text-slate-900">
                        {item.percentage.toFixed(1)}%
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.count} hari
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Zone: Horizontal Bar Chart Comparing Exact Percentages */}
          <div className="lg:col-span-6 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-800">
                Perbandingan Persentase Kategori (%)
              </span>
              <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                Skala 0% – 100%
              </span>
            </div>
            <div className="h-[220px] w-full min-w-0">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={distribution.items}
                  layout="vertical"
                  margin={{ top: 8, right: 52, left: 10, bottom: 8 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#E2E8F0"
                  />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tickFormatter={(val) => `${val}%`}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={120}
                    tick={{ fontSize: 12, fontWeight: 600, fill: '#0F172A' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#F8FAFC' }}
                    content={<SummaryTooltip />}
                  />
                  <Bar
                    dataKey="percentage"
                    barSize={24}
                    radius={[0, 6, 6, 0]}
                    isAnimationActive={false}
                    onMouseEnter={(data) => {
                      if (data?.key) setHoveredKey(String(data.key));
                    }}
                    onMouseLeave={() => setHoveredKey(null)}
                  >
                    {distribution.items.map((entry) => (
                      <Cell
                        key={entry.key}
                        fill={entry.color}
                        fillOpacity={hoveredKey && hoveredKey !== entry.key ? 0.35 : 1}
                      />
                    ))}
                    <LabelList
                      dataKey="percentage"
                      position="right"
                      formatter={(val: unknown) => `${Number(val ?? 0).toFixed(1)}%`}
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        fill: '#0F172A',
                        fontFamily: 'JetBrains Mono, monospace',
                      }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        /* Per-Employee Stacked Bar View */
        <div className="pt-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold text-slate-800">
              Komposisi Persentase Kehadiran per Pegawai (100% Hari Kerja)
            </span>
            <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-700 flex-wrap">
              {distribution.items.map((item) => (
                <span key={item.key} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.name}</span>
                </span>
              ))}
            </div>
          </div>

          <div style={{ height: employeeChartHeight }} className="w-full min-w-0">
            <ResponsiveContainer width="100%" height={employeeChartHeight}>
              <BarChart
                data={distribution.perEmployee}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tickFormatter={(val) => `${val}%`}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  width={150}
                  tick={{ fontSize: 11, fontWeight: 600, fill: '#0F172A' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  content={<EmployeeTooltip />}
                />
                <Bar
                  dataKey="hadirPct"
                  name="Hadir"
                  stackId="a"
                  fill="#16A34A"
                  barSize={18}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="terlambatPct"
                  name="Terlambat"
                  stackId="a"
                  fill="#D97706"
                  barSize={18}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="izinPct"
                  name="Izin"
                  stackId="a"
                  fill="#0284C7"
                  barSize={18}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="tanpaKeteranganPct"
                  name="Tanpa Keterangan"
                  stackId="a"
                  fill="#DC2626"
                  barSize={18}
                  radius={[0, 4, 4, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
};
