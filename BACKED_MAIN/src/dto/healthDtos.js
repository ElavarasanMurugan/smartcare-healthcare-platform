export function toMedicalReportInsertDto(form) {
  return {
    file_name: (form.fileName || 'Uploaded_Report.pdf').trim(),
    content_type: form.contentType || 'application/pdf',
    report_type: form.reportType || 'Blood Test',
    overall_status: form.overallStatus || 'Normal',
    plain_language_summary: (form.plainLanguageSummary || '').trim(),
    doctor_name: (form.doctorName || 'Attending Physician').trim(),
    hospital_name: (form.hospitalName || 'CareTake Partner Clinic').trim(),
    analysis_json: form.analysisJson || { metrics: [] },
  };
}

export function toFamilyMemberDto(form) {
  const splitList = (val) =>
    Array.isArray(val)
      ? val
      : String(val || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

  const initials = String(form.fullName || 'FM')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return {
    fullName: (form.fullName || '').trim(),
    relationship: (form.relationship || 'Family').trim(),
    age: Number(form.age || 30),
    gender: form.gender || 'Other',
    dob: form.dob || '',
    bloodGroup: form.bloodGroup || 'O+',
    phone: (form.phone || '').trim(),
    conditions: splitList(form.conditions),
    allergies: splitList(form.allergies),
    medications: splitList(form.medications),
    emergencyContact: (form.emergencyContact || '').trim(),
    pinned: Boolean(form.pinned),
    isSelf: Boolean(form.isSelf),
    initials: initials || 'FM',
    avatarBg: form.avatarBg || 'from-violet-500 to-purple-600',
    vitals: {
      heartRate: form.heartRate !== undefined && form.heartRate !== '' ? Number(form.heartRate) : null,
      systolicBp: form.systolicBp !== undefined && form.systolicBp !== '' ? Number(form.systolicBp) : null,
      diastolicBp: form.diastolicBp !== undefined && form.diastolicBp !== '' ? Number(form.diastolicBp) : null,
      spo2: form.spo2 !== undefined && form.spo2 !== '' ? Number(form.spo2) : null,
      temperature: form.temperature !== undefined && form.temperature !== '' ? Number(form.temperature) : null,
      respiratoryRate: form.respiratoryRate !== undefined && form.respiratoryRate !== '' ? Number(form.respiratoryRate) : null,
      healthScore: form.healthScore !== undefined && form.healthScore !== '' ? Number(form.healthScore) : null,
    },
    symptoms: form.symptoms || [],
  };
}
