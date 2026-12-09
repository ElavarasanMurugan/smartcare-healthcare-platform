export function analyzeSymptomsClinically(member, symptomInput) {
  const text = `${symptomInput.name || ''} ${symptomInput.description || ''}`.toLowerCase();
  const severity = symptomInput.severity || 'Mild';
  const vitals = member?.vitals || {};

  const isCritical =
    severity === 'Critical' ||
    /chest pain|shortness of breath|difficulty breathing|slurred speech|fainting|unconscious|severe bleeding/.test(
      text
    ) ||
    (vitals.spo2 != null && vitals.spo2 < 90) ||
    (vitals.systolicBp != null && vitals.systolicBp >= 180);

  if (isCritical) {
    return {
      urgency: 'CRITICAL',
      urgentSos: true,
      summary:
        'URGENT MEDICAL ATTENTION ADVISED: The reported symptom or vital sign indicates a potential medical emergency. Do NOT rely on home remedies. Seek emergency care or trigger SOS immediately.',
      recommendations: [
        'Call local emergency services (108 / 112 / 911) immediately.',
        'Do not drive yourself to the hospital if experiencing chest pain or dizziness.',
        'Keep current medication list and medical history ready for paramedics.',
      ],
      disclaimer:
        'This rule-based triage is not a medical diagnosis. In an emergency, contact emergency services immediately.',
    };
  }

  const recommendations = [];
  if (/headache|dizziness/.test(text)) {
    recommendations.push('Check blood pressure and hydration status; rest in a quiet, dimly lit room.');
  }
  if (/fever|cough|cold|sore throat/.test(text)) {
    recommendations.push('Monitor temperature every 4 hours and maintain adequate oral hydration.');
  }
  if (/fatigue|weakness/.test(text)) {
    recommendations.push('Ensure balanced meals, check blood sugar if diabetic, and prioritize rest.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Monitor symptom progression over the next 24 hours and record any new vitals.');
  }

  return {
    urgency: severity === 'Severe' ? 'HIGH' : severity === 'Moderate' ? 'MODERATE' : 'LOW',
    urgentSos: false,
    summary:
      severity === 'Severe'
        ? 'Prompt physician consultation recommended within 24 hours based on symptom severity and medical profile.'
        : 'Supportive monitoring recommended. Consult a doctor if symptoms worsen or persist beyond 48–72 hours.',
    recommendations,
    disclaimer:
      'Medical Disclaimer: This rule-based analysis is for informational purposes only and is not a medical diagnosis.',
  };
}

/**
 * Returns supportive home-care suggestions filtered to avoid conflicts
 * with the patient's medical conditions or medications.
 */
export function getSafeHomeRemedies(member) {
  const conditions = (member?.conditions || []).map((c) => c.toLowerCase());
  const risk = member?.riskLevel || 'STABLE';

  if (risk === 'CRITICAL') {
    return [
      {
        id: 'rem-urgent',
        name: 'Emergency Medical Evaluation Required',
        description: 'Home remedies are not recommended during critical health alerts.',
        instructions: 'Contact emergency services or visit the nearest emergency department immediately.',
        precautions: 'Do not delay professional medical care.',
        whenToConsult: 'Immediately.',
        icon: '🚨',
      },
    ];
  }

  const allRemedies = [
    {
      id: 'rem-1',
      name: 'Warm Water with Lemon',
      description: 'Supports hydration and helps ease mild tension headaches.',
      instructions: 'Sip 1 glass of lukewarm water with fresh lemon juice in the morning.',
      precautions: 'Avoid if you have active gastric ulcers or severe acid reflux.',
      whenToConsult: 'If headache persists > 48 hours or is accompanied by vision changes.',
      avoidFor: ['acid reflux', 'ulcer'],
      icon: '🍋',
    },
    {
      id: 'rem-2',
      name: 'Soaked Almonds (4–5)',
      description: 'Provides magnesium and heart-healthy monounsaturated fats.',
      instructions: 'Soak 4–5 almonds overnight, peel, and eat in the morning.',
      precautions: 'Skip if you have a tree-nut allergy.',
      whenToConsult: 'Consult your nutritionist if managing advanced kidney disease.',
      avoidFor: ['nut allergy', 'kidney'],
      icon: '🌰',
    },
    {
      id: 'rem-3',
      name: 'Tulsi-Ginger Herbal Infusion',
      description: 'Soothes mild throat irritation, fatigue, and seasonal congestion.',
      instructions: 'Steep 4–5 tulsi leaves with a small slice of ginger in hot water for 5 minutes.',
      precautions: 'Limit ginger if taking blood thinners (e.g., warfarin); avoid added sugar if diabetic.',
      whenToConsult: 'If fever exceeds 38.5°C or breathing becomes difficult.',
      avoidFor: ['bleeding disorder'],
      icon: '🍵',
    },
  ];

  const allergies = (member?.allergies || []).map((a) => a.toLowerCase());

  return allRemedies.filter((r) => {
    const blocked = (r.avoidFor || []).some(
      (tag) => conditions.some((c) => c.includes(tag)) || allergies.some((a) => a.includes(tag))
    );
    return !blocked;
  });
}

/**
 * Returns simple, condition-aware exercise recommendations with medical clearance notes.
 */
export function getSafeExercises(member) {
  const risk = member?.riskLevel || 'STABLE';
  const conditions = (member?.conditions || []).map((c) => c.toLowerCase());
  const age = member?.age ?? 35;

  if (risk === 'CRITICAL') {
    return [
      {
        id: 'ex-rest',
        name: 'Complete Rest & Medical Clearance',
        duration: 'Until cleared by doctor',
        instructions: 'Avoid physical exertion while critical vitals or symptoms are active.',
        precautions: 'Requires explicit physician clearance before resuming any exercise.',
        clearanceRequired: true,
      },
    ];
  }

  const exercises = [
    {
      id: 'ex-1',
      name: 'Gentle Guided Walking',
      duration: age >= 60 ? '10–15 min daily' : '20–30 min daily',
      instructions: 'Walk at a comfortable conversational pace on a flat, well-lit surface.',
      precautions: 'Stop immediately if dizziness, chest tightness, or shortness of breath occurs.',
      clearanceRequired: conditions.includes('hypertension') || conditions.includes('diabetes'),
    },
    {
      id: 'ex-2',
      name: 'Breathing Exercise (Pranayama)',
      duration: '5–10 min daily',
      instructions: 'Sit upright, inhale slowly for 4 seconds, hold 2 seconds, exhale gently for 6 seconds.',
      precautions: 'Avoid forceful breath-holding if you have uncontrolled hypertension.',
      clearanceRequired: false,
    },
    {
      id: 'ex-3',
      name: 'Seated Chair Mobility Stretches',
      duration: '10 min',
      instructions: 'Slow ankle rotations, shoulder rolls, and seated knee extensions while supported.',
      precautions: 'Move within a pain-free range; avoid sudden neck jerks.',
      clearanceRequired: conditions.includes('osteoarthritis'),
    },
  ];

  return exercises;
}
