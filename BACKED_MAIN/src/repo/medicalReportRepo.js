import { supabase } from '../lib/supabase';
import { SAMPLE_MEDICAL_REPORTS } from '../entity/healthModels';

const OCR_API_BASE = import.meta.env.VITE_OCR_API_URL || '';

export async function fetchMedicalReports() {
  // 1. Try OCR_Scaner backend GET /api/reports
  try {
    const res = await fetch(`${OCR_API_BASE}/api/reports?limit=20`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const normalized = data.map((r) => ({
          id: r.id,
          file_name: r.fileName || r.file_name,
          content_type: r.contentType || r.content_type,
          report_type: r.reportType || r.report_type,
          overall_status: r.overallStatus || r.overall_status,
          plain_language_summary: r.plainLanguageSummary || r.plain_language_summary,
          analysis_json: r.analysisJson || r.analysis_json || {},
          created_at: r.createdAt || r.created_at,
        }));
        return { data: normalized, source: 'ocr-backend' };
      }
    }
  } catch {
    // OCR backend may not be running locally; fall back to Supabase directly
  }

  // 2. Try Supabase medical_reports directly
  try {
    const { data, error } = await supabase
      .from('medical_reports')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data) && data.length > 0) {
      return { data, source: 'supabase' };
    }
  } catch {
    // Fallback below if table is empty or unreachable
  }

  return { data: SAMPLE_MEDICAL_REPORTS, source: 'sample' };
}

export async function checkOcrScannerHealth() {
  const res = await fetch(`${OCR_API_BASE}/api/health`);
  if (!res.ok) {
    throw new Error(`OCR Scanner returned ${res.status}`);
  }
  return res.json();
}

export async function analyzeWithOcrScanner({ file, language = 'en', notes = '', save = true }) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('language', language);
  if (notes) formData.append('notes', notes);
  formData.append('save', String(save));

  const res = await fetch(`${OCR_API_BASE}/api/reports/analyze`, {
    method: 'POST',
    body: formData,
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    const errMsg =
      payload?.message ||
      payload?.error ||
      `OCR Scanner failed with status ${res.status}`;
    throw new Error(errMsg);
  }

  return payload;
}
