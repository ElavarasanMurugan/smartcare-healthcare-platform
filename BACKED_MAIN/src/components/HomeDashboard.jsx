import { useState } from 'react';
import {
  Heart,
  Wind,
  Droplets,
  Thermometer,
  Download,
  FileText,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Activity,
} from 'lucide-react';
import { REPORT_CATEGORIES, SAMPLE_HEALTH_TRENDS } from '../entity/healthModels';

export default function HomeDashboard({
  user,
  selfMember,
  reports,
  onNavigate,
  t,
}) {
  const [trendRange, setTrendRange] = useState('7d');
  const [selectedCategory, setSelectedCategory] = useState('Overview');
  const [activeReportModal, setActiveReportModal] = useState(null);

  const vitals = selfMember?.vitals || {
    heartRate: 72,
    respiratoryRate: 16,
    spo2: 98,
    temperature: 36.6,
    systolicBp: 118,
    diastolicBp: 76,
    healthScore: 86,
  };

  const score = vitals.healthScore ?? 86;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const trendPoints = SAMPLE_HEALTH_TRENDS[trendRange] || SAMPLE_HEALTH_TRENDS['7d'];
  const filteredReports =
    selectedCategory === 'Overview'
      ? reports
      : reports.filter((r) =>
          (r.report_type || '').toLowerCase().includes(selectedCategory.toLowerCase())
        );

  const latestReport = filteredReports[0] || reports[0];
  const keyMetrics = latestReport?.analysis_json?.metrics || [
    { label: 'Hemoglobin', value: '14.2 g/dL', status: 'Normal' },
    { label: 'WBC', value: '6,800 /µL', status: 'Normal' },
    { label: 'Platelets', value: '2.50 lakh/µL', status: 'Normal' },
    { label: 'Blood Sugar (Fasting)', value: '92 mg/dL', status: 'Normal' },
    { label: 'Total Cholesterol', value: '168 mg/dL', status: 'Normal' },
    { label: 'Creatinine', value: '0.9 mg/dL', status: 'Normal' },
  ];

  const handleDownloadReport = (report) => {
    const content = [
      `CareTake Portal — Medical Report Summary`,
      `File: ${report.file_name}`,
      `Type: ${report.report_type}`,
      `Status: ${report.overall_status}`,
      `Doctor: ${report.doctor_name || 'Attending Physician'}`,
      `Date: ${new Date(report.created_at).toLocaleDateString()}`,
      ``,
      `Summary:`,
      report.plain_language_summary || 'No summary provided.',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.file_name || 'report'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Row: Welcome Banner + Health at a Glance */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-gradient-to-r from-[#DDD6FE] via-[#E9D5FF] to-[#CFFAFE] rounded-3xl p-6 md:p-7 shadow-sm border border-purple-100 flex items-center justify-between relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
              {t('home.welcome')}, {user?.name || 'User'} 👋
            </h2>
            <p className="text-slate-700 text-sm md:text-base mt-2 max-w-md">
              {t('home.subtitle')}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/80 text-purple-800 px-3 py-1 rounded-full">
                <Activity className="w-3.5 h-3.5 text-purple-600" />
                BP: {vitals.systolicBp}/{vitals.diastolicBp} mmHg
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/80 text-emerald-700 px-3 py-1 rounded-full">
                {t(`risk.${selfMember?.riskLevel || 'STABLE'}`)}
              </span>
            </div>
          </div>
          <Heart className="w-28 h-28 text-purple-500/15 absolute right-4 -bottom-2" />
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-purple-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
              <Heart className="w-4 h-4 text-purple-600" />
              {t('home.healthAtGlance')}
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-700">
              {t(`risk.${selfMember?.riskLevel || 'STABLE'}`)}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="p-2.5 rounded-2xl bg-purple-50/60">
              <Heart className="w-4 h-4 text-rose-500 mx-auto mb-1" />
              <div className="text-lg font-extrabold text-slate-900">{vitals.heartRate}</div>
              <div className="text-[11px] text-slate-500">bpm</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-purple-50/60">
              <Wind className="w-4 h-4 text-sky-500 mx-auto mb-1" />
              <div className="text-lg font-extrabold text-slate-900">{vitals.respiratoryRate}</div>
              <div className="text-[11px] text-slate-500">breaths/min</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-purple-50/60">
              <Droplets className="w-4 h-4 text-rose-400 mx-auto mb-1" />
              <div className="text-lg font-extrabold text-slate-900">{vitals.spo2}%</div>
              <div className="text-[11px] text-slate-500">SpO₂</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-purple-50/60">
              <Thermometer className="w-4 h-4 text-amber-500 mx-auto mb-1" />
              <div className="text-lg font-extrabold text-slate-900">{vitals.temperature}°C</div>
              <div className="text-[11px] text-slate-500">{t('vitals.temperature')}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: Current Health Report + Health Trends */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-sm border border-purple-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {t('home.currentHealthReport')}
              </h3>
              <p className="text-xs text-slate-500">
                {t('home.latestData')}: Today, 10:24 AM
              </p>
            </div>
            <button
              type="button"
              onClick={() => latestReport && setActiveReportModal(latestReport)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 border border-purple-200 hover:bg-purple-50 px-3.5 py-1.5 rounded-full transition cursor-pointer"
            >
              {t('home.viewFullReport')}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Circular SVG Gauge */}
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  stroke="#EDE9FE"
                  strokeWidth="12"
                  fill="none"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  stroke="#22C55E"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  fill="none"
                />
              </svg>
              <div className="absolute text-center">
                <div className="text-[10px] text-slate-500 font-medium">
                  {t('home.healthScore')}
                </div>
                <div className="text-2xl font-extrabold text-slate-900 leading-none">
                  {score}
                  <span className="text-xs font-semibold text-slate-400">/100</span>
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-3">
              <div>
                <h4 className="text-base font-bold text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  {t('home.goodRange')}
                </h4>
                <p className="text-xs text-slate-600 mt-1">{t('home.vitalsNormal')}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-800 font-medium">
                {t('home.noCritical')}
              </div>
            </div>
          </div>
        </div>

        {/* Health Trends Chart */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-purple-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">{t('home.healthTrends')}</h3>
            <select
              value={trendRange}
              onChange={(e) => setTrendRange(e.target.value)}
              className="text-xs font-semibold text-slate-700 border border-purple-200 rounded-xl px-2.5 py-1 bg-purple-50/50 outline-none cursor-pointer"
            >
              <option value="7d">{t('home.last7Days')}</option>
              <option value="30d">{t('home.last30Days')}</option>
            </select>
          </div>

          <div className="h-40 flex flex-col justify-end">
            <svg viewBox="0 0 320 120" className="w-full h-32 overflow-visible">
              <defs>
                <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
                </linearGradient>
              </defs>
              {(() => {
                const max = 100;
                const min = 50;
                const coords = trendPoints.map((pt, idx) => {
                  const x = (idx / Math.max(trendPoints.length - 1, 1)) * 290 + 15;
                  const y = 105 - ((pt.score - min) / (max - min)) * 85;
                  return { x, y, ...pt };
                });
                const pathD = coords
                  .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`)
                  .join(' ');
                const areaD = `${pathD} L ${coords[coords.length - 1].x} 110 L ${coords[0].x} 110 Z`;
                return (
                  <>
                    <path d={areaD} fill="url(#trendGrad)" />
                    <path d={pathD} fill="none" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
                    {coords.map((c) => (
                      <g key={c.day}>
                        <circle cx={c.x} cy={c.y} r="4" fill="#fff" stroke="#7C3AED" strokeWidth="2.5" />
                        <text x={c.x} y="120" textAnchor="middle" className="text-[10px] fill-slate-500">
                          {c.day}
                        </text>
                      </g>
                    ))}
                  </>
                );
              })()}
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Row: Doctor's Reports & Lab Results */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-purple-100">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{t('home.doctorsReports')}</h3>
              <p className="text-xs text-slate-500">{t('home.doctorsReportsSub')}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('upload')}
              className="text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              + {t('nav.uploadReport')}
            </button>
            <button
              type="button"
              onClick={() => latestReport && handleDownloadReport(latestReport)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 border border-purple-200 hover:bg-purple-50 px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {t('home.downloadAll')}
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
          {REPORT_CATEGORIES.slice(0, 8).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-sm'
                  : 'bg-purple-50 text-slate-600 hover:bg-purple-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          {/* Latest Report Card */}
          <div className="lg:col-span-4 bg-purple-50/70 border border-purple-100 rounded-2xl p-4 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold text-purple-900">
                {latestReport?.report_type || t('home.latestReport')}
              </div>
              <div className="text-xs text-slate-600 mt-1">
                {latestReport?.doctor_name || 'Dr. Ananya Sharma'}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-2">
                <Calendar className="w-3.5 h-3.5" />
                {latestReport
                  ? new Date(latestReport.created_at).toLocaleDateString()
                  : 'Jan 26, 2025'}
              </div>
            </div>

            <button
              type="button"
              onClick={() => latestReport && setActiveReportModal(latestReport)}
              className="mt-4 w-full py-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-xs font-semibold hover:opacity-95 transition cursor-pointer"
            >
              {t('home.viewReport')} →
            </button>
          </div>

          {/* Key Results Grid */}
          <div className="lg:col-span-8">
            <div className="text-xs font-bold text-slate-700 mb-3">
              {t('home.keyResults')}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {keyMetrics.slice(0, 6).map((m, idx) => {
                const metricName = m.label || m.name || `Metric ${idx + 1}`;
                const metricValue = m.unit && !String(m.value).includes(m.unit) ? `${m.value} ${m.unit}` : m.value;
                return (
                  <div
                    key={`${metricName}-${idx}`}
                    className="bg-purple-50/40 border border-purple-100 rounded-2xl p-3 text-center"
                  >
                    <div className="text-[11px] font-semibold text-slate-600 truncate">
                      {metricName}
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 mt-1.5">
                      {metricValue}
                    </div>
                    <span
                      className={`inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        /high|critical/i.test(m.status)
                          ? 'bg-rose-100 text-rose-700'
                          : /low/i.test(m.status)
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {m.status || 'Normal'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Report Detail Modal */}
      {activeReportModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-purple-100">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {activeReportModal.file_name}
                </h3>
                <p className="text-xs text-slate-500">
                  {activeReportModal.report_type} • {activeReportModal.doctor_name || 'Physician'}
                </p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-purple-100 text-purple-700">
                {activeReportModal.overall_status}
              </span>
            </div>
            <p className="text-sm text-slate-700 bg-purple-50/60 p-4 rounded-2xl leading-relaxed">
              {activeReportModal.plain_language_summary}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDownloadReport(activeReportModal)}
                className="px-4 py-2 rounded-xl bg-purple-100 text-purple-800 text-xs font-semibold hover:bg-purple-200 cursor-pointer"
              >
                Download
              </button>
              <button
                type="button"
                onClick={() => setActiveReportModal(null)}
                className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
