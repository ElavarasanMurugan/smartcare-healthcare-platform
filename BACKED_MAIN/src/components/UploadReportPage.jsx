import { useState, useEffect } from 'react';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  ScanText,
  AlertCircle,
  Sparkles,
  Server,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import { portalController } from '../controller/portalController';

export default function UploadReportPage({ reports, setReports, lang, t }) {
  const [file, setFile] = useState(null);
  const [scanLang, setScanLang] = useState(lang || 'en');
  const [notes, setNotes] = useState('');
  const [saveToDb, setSaveToDb] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);
  const [ocrResult, setOcrResult] = useState(null);
  const [showRawText, setShowRawText] = useState(false);
  const [healthInfo, setHealthInfo] = useState(null);

  useEffect(() => {
    setScanLang(lang || 'en');
  }, [lang]);

  useEffect(() => {
    portalController.checkOcrHealth().then((res) => {
      if (res.ok) setHealthInfo(res.data);
      else setHealthInfo({ status: 'OFFLINE' });
    });
  }, []);

  const handleScanSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setStatusBanner({
        type: 'error',
        text: 'Please select a medical report file (PDF, PNG, JPG, WEBP, GIF, or TXT) to scan.',
      });
      return;
    }

    setScanning(true);
    setStatusBanner(null);

    const res = await portalController.scanAndUploadReport({
      file,
      language: scanLang,
      notes,
      save: saveToDb,
    });

    setScanning(false);

    if (res.ok) {
      setOcrResult(res);
      if (res.report) {
        setReports((prev) => [res.report, ...prev]);
      }
      setStatusBanner({
        type: 'success',
        text: res.saved
          ? 'OCR scan complete and saved to Supabase medical_reports via OCR_Scaner!'
          : res.storageWarning || 'OCR scan complete!',
      });
      setFile(null);
      setNotes('');
    } else {
      setStatusBanner({
        type: 'error',
        text: res.message,
      });
    }
  };

  const analysis = ocrResult?.analysis;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* OCR Scanner Upload Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-purple-100">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 text-white flex items-center justify-center shadow-sm">
              <ScanText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">{t('uploadPage.title')}</h2>
              <p className="text-xs text-slate-500">
                Powered by <code className="text-purple-700 font-semibold">OCR_Scaner</code> (Gemini OCR + Supabase <code className="text-purple-700">medical_reports</code>)
              </p>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold border ${
              healthInfo?.status === 'UP'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            {healthInfo?.status === 'UP'
              ? `OCR Scanner Online (${healthInfo.geminiModel})`
              : 'OCR Scanner Offline (Start OCR_Scaner on :8080)'}
          </div>
        </div>

        {statusBanner && (
          <div
            className={`mb-4 p-3.5 rounded-2xl text-xs font-medium flex items-center gap-2 ${
              statusBanner.type === 'success'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border border-rose-200 text-rose-800'
            }`}
          >
            {statusBanner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusBanner.text}</span>
          </div>
        )}

        <form onSubmit={handleScanSubmit} className="space-y-4 text-xs">
          <label className="block border-2 border-dashed border-purple-200 hover:border-purple-400 rounded-2xl p-6 text-center bg-purple-50/40 cursor-pointer transition">
            <input
              type="file"
              accept=".pdf,.txt,image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <UploadCloud className="w-8 h-8 text-purple-500 mx-auto mb-2" />
            <div className="font-bold text-slate-800">
              {file ? `${file.name} (${(file.size / 1024).toFixed(1)} KB)` : 'Click to upload medical report for OCR scanning'}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Supports PNG, JPEG, WEBP, GIF, PDF, TXT (max 20MB)
            </div>
          </label>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                OCR Output Language
              </label>
              <select
                value={scanLang}
                onChange={(e) => setScanLang(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 outline-none"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label} ({l.native})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveToDb}
                  onChange={(e) => setSaveToDb(e.target.checked)}
                  className="rounded border-purple-300 text-purple-600"
                />
                Save extracted report to Supabase <code className="text-purple-700">medical_reports</code>
              </label>
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Optional Patient Notes / Context
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Fasting blood test, experiencing mild fatigue..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={scanning}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 text-white font-bold shadow-md hover:opacity-95 disabled:opacity-60 flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {scanning ? 'Scanning with OCR_Scaner...' : 'Scan & Analyze Report'}
          </button>
        </form>
      </div>

      {/* Live OCR Analysis Result */}
      {analysis && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-purple-100 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {analysis.reportType || 'OCR Extracted Analysis'}
              </h3>
              {analysis.patientInfo && (
                <p className="text-xs text-slate-500 mt-0.5">
                  Patient: {analysis.patientInfo.patientName || 'N/A'} • Lab:{' '}
                  {analysis.patientInfo.labName || 'N/A'} • Date:{' '}
                  {analysis.patientInfo.reportDate || 'N/A'}
                </p>
              )}
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-purple-100 text-purple-800">
              {analysis.overallStatus || 'Analyzed'}
            </span>
          </div>

          {analysis.plainLanguageSummary && (
            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-100 text-xs text-slate-800 leading-relaxed">
              <div className="font-bold text-purple-900 mb-1">Plain-Language Summary</div>
              {analysis.plainLanguageSummary}
            </div>
          )}

          {Array.isArray(analysis.metrics) && analysis.metrics.length > 0 && (
            <div>
              <div className="text-xs font-bold text-slate-700 mb-2.5">
                Extracted Lab Metrics ({analysis.metrics.length})
              </div>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                {analysis.metrics.map((m, idx) => (
                  <div
                    key={`${m.name}-${idx}`}
                    className="p-3.5 rounded-2xl border border-purple-100 bg-purple-50/30 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{m.name}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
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
                    <div className="text-sm font-extrabold text-purple-800">
                      {m.value} {m.unit || ''}
                    </div>
                    {m.referenceRange && (
                      <div className="text-[11px] text-slate-500">Ref: {m.referenceRange}</div>
                    )}
                    {m.explanation && (
                      <p className="text-[11px] text-slate-600 pt-1">{m.explanation}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4 text-xs">
            {Array.isArray(analysis.keyFindings) && analysis.keyFindings.length > 0 && (
              <div className="p-4 rounded-2xl bg-purple-50/40 border border-purple-100">
                <div className="font-bold text-slate-900 mb-1.5">Key Findings</div>
                <ul className="list-disc pl-4 space-y-1 text-slate-700">
                  {analysis.keyFindings.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
            {Array.isArray(analysis.recommendations) && analysis.recommendations.length > 0 && (
              <div className="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-100">
                <div className="font-bold text-slate-900 mb-1.5">Recommendations</div>
                <ul className="list-disc pl-4 space-y-1 text-slate-700">
                  {analysis.recommendations.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {analysis.rawExtractedText && (
            <div>
              <button
                type="button"
                onClick={() => setShowRawText((v) => !v)}
                className="text-xs font-semibold text-purple-700 flex items-center gap-1 cursor-pointer"
              >
                {showRawText ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                {showRawText ? 'Hide Raw OCR Text' : 'View Raw OCR Text'}
              </button>
              {showRawText && (
                <pre className="mt-2 p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] overflow-x-auto whitespace-pre-wrap">
                  {analysis.rawExtractedText}
                </pre>
              )}
            </div>
          )}

          {analysis.disclaimer && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
              {analysis.disclaimer}
            </div>
          )}
        </div>
      )}

      {/* Stored Reports */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-purple-100">
        <h3 className="text-sm font-bold text-slate-900 mb-3">
          Recent Reports ({reports.length})
        </h3>
        <div className="space-y-2.5">
          {reports.map((r) => (
            <div
              key={r.id}
              className="p-3.5 rounded-2xl border border-purple-100 bg-purple-50/40 flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-start gap-2.5">
                <FileText className="w-4 h-4 text-purple-600 mt-0.5 shrink-0" />
                <div>
                  <div className="font-bold text-slate-900">{r.file_name}</div>
                  <div className="text-[11px] text-slate-500">
                    {r.report_type} • {r.content_type} •{' '}
                    {new Date(r.created_at).toLocaleString()}
                  </div>
                  {r.plain_language_summary && (
                    <p className="text-slate-600 mt-1">{r.plain_language_summary}</p>
                  )}
                </div>
              </div>
              <span className="font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
                {r.overall_status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
