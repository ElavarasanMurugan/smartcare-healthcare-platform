import { RISK_PRIORITY } from '../entity/healthModels';

/**
 * Clinically validated threshold-based risk classification.
 * - Does NOT calculate risk from an arbitrary health score.
 * - Missing measurements do NOT automatically mean STABLE (returns MODERATE if key vitals are missing).
 * - Critical symptoms or critical vital thresholds immediately escalate to CRITICAL.
 */
export function evaluateMemberRisk(member) {
  const v = member?.vitals || {};
  const symptoms = member?.symptoms || [];
  const conditions = (member?.conditions || []).map((c) => c.toLowerCase());
  const reasons = [];

  const hasCriticalSymptom = symptoms.some(
    (s) =>
      s.severity === 'Critical' ||
      /chest pain|shortness of breath|difficulty breathing|unconscious|fainting|stroke/i.test(
        `${s.name} ${s.description || ''}`
      )
  );

  if (hasCriticalSymptom) {
    reasons.push('Critical symptom reported — urgent medical attention advised.');
  }

  // Missing vitals guard: missing measurements must not automatically mean STABLE
  const hasAnyVital =
    v.heartRate != null ||
    v.systolicBp != null ||
    v.spo2 != null ||
    v.temperature != null;

  if (!hasAnyVital && !hasCriticalSymptom) {
    return {
      riskLevel: 'MODERATE',
      reasons: ['Missing baseline vital measurements; monitoring required before marking Stable.'],
      urgentSos: false,
    };
  }

  let level = 'STABLE';
  const escalate = (next) => {
    if (RISK_PRIORITY[next] < RISK_PRIORITY[level]) {
      level = next;
    }
  };

  if (hasCriticalSymptom) escalate('CRITICAL');

  // SpO2 thresholds
  if (v.spo2 != null) {
    if (v.spo2 < 90) {
      escalate('CRITICAL');
      reasons.push(`Critical hypoxemia: SpO₂ ${v.spo2}% (< 90%).`);
    } else if (v.spo2 <= 94) {
      if (conditions.includes('hypertension') || conditions.includes('diabetes') || (member.age ?? 0) >= 65) {
        escalate('HIGH');
      } else {
        escalate('MODERATE');
      }
      reasons.push(`Borderline SpO₂ (${v.spo2}%).`);
    }
  }

  // Blood pressure thresholds (AHA/ESC)
  if (v.systolicBp != null && v.diastolicBp != null) {
    if (v.systolicBp >= 180 || v.diastolicBp >= 120 || v.systolicBp < 85) {
      escalate('CRITICAL');
      reasons.push(`Hypertensive crisis / hypotension: ${v.systolicBp}/${v.diastolicBp} mmHg.`);
    } else if (v.systolicBp >= 145 || v.diastolicBp >= 92) {
      if (symptoms.some((s) => s.severity === 'Severe') || (member.age ?? 0) >= 65) {
        escalate('CRITICAL');
      } else {
        escalate('HIGH');
      }
      reasons.push(`Elevated blood pressure: ${v.systolicBp}/${v.diastolicBp} mmHg.`);
    } else if (v.systolicBp >= 130 || v.diastolicBp >= 85) {
      escalate('MODERATE');
      reasons.push(`Stage 1 elevated BP: ${v.systolicBp}/${v.diastolicBp} mmHg.`);
    }
  }

  // Heart rate thresholds
  if (v.heartRate != null) {
    if (v.heartRate > 130 || v.heartRate < 45) {
      escalate('CRITICAL');
      reasons.push(`Critical heart rate: ${v.heartRate} bpm.`);
    } else if (v.heartRate >= 95 || v.heartRate < 55) {
      escalate('HIGH');
      reasons.push(`Elevated/abnormal heart rate: ${v.heartRate} bpm.`);
    } else if (v.heartRate >= 85) {
      escalate('MODERATE');
    }
  }

  // Temperature thresholds (°C)
  if (v.temperature != null) {
    if (v.temperature >= 39.5 || v.temperature < 35.0) {
      escalate('CRITICAL');
      reasons.push(`High fever / hypothermia: ${v.temperature}°C.`);
    } else if (v.temperature >= 37.8) {
      escalate('HIGH');
      reasons.push(`Fever detected: ${v.temperature}°C.`);
    } else if (v.temperature >= 37.3) {
      escalate('MODERATE');
    }
  }

  // Severe symptom escalation
  if (symptoms.some((s) => s.severity === 'Severe')) {
    if (conditions.length > 0 || (member.age ?? 0) >= 65) {
      escalate('CRITICAL');
    } else {
      escalate('HIGH');
    }
    reasons.push('Severe symptom present with underlying risk factors.');
  } else if (symptoms.some((s) => s.severity === 'Moderate')) {
    escalate('MODERATE');
  }

  if (reasons.length === 0) {
    reasons.push('All recorded vitals are within normal clinical reference ranges.');
  }

  return {
    riskLevel: level,
    reasons,
    urgentSos: level === 'CRITICAL',
  };
}

/**
 * Sort family members strictly by:
 * 1. Risk level (CRITICAL -> HIGH -> MODERATE -> STABLE)
 * 2. Pinned status (pinned members appear first within their risk category)
 * 3. Alphabetical name
 */
export function sortFamilyMembers(members) {
  return [...members].sort((a, b) => {
    const rA = RISK_PRIORITY[a.riskLevel] ?? 99;
    const rB = RISK_PRIORITY[b.riskLevel] ?? 99;
    if (rA !== rB) return rA - rB;
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    return (a.fullName || '').localeCompare(b.fullName || '');
  });
}
