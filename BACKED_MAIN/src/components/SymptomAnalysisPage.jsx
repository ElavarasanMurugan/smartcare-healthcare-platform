import { useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { portalController } from '../controller/portalController';

export default function SymptomAnalysisPage({
  members,
  setMembers,
  onNavigate,
  t,
}) {
  const [selectedMemberId, setSelectedMemberId] = useState(
    members.find((m) => m.isSelf)?.id || members[0]?.id || ''
  );
  const [name, setName] = useState('');
  const [severity, setSeverity] = useState('Mild');
  const [duration, setDuration] = useState('');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState(null);

  const member = members.find((m) => m.id === selectedMemberId) || members[0];

  const handleAnalyze = (e) => {
    e.preventDefault();
    if (!member || !name.trim()) return;

    const newSymptom = {
      id: `sym-${Date.now()}`,
      name: name.trim(),
      severity,
      duration: duration.trim() || 'Today',
      description: description.trim(),
      recordedAt: new Date().toISOString(),
    };

    const analysis = portalController.analyzeSymptom(member, newSymptom);
    setResult(analysis);

    const next = members.map((m) =>
      m.id === member.id
        ? { ...m, symptoms: [newSymptom, ...(m.symptoms || [])] }
        : m
    );
    setMembers(portalController.updateFamilyMembersState(next));
    setName('');
    setDuration('');
    setDescription('');
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
        {t('symptomPage.disclaimer')}
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-purple-100">
        <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-purple-600" />
          {t('symptomPage.addSymptom')}
        </h2>

        <form onSubmit={handleAnalyze} className="space-y-4 text-xs">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Family Member
              </label>
              <select
                value={selectedMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 outline-none"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.relationship})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Symptom Name *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Fever, Headache, Chest pain, Dizziness"
                className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 outline-none"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Severity
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 outline-none"
              >
                <option>Mild</option>
                <option>Moderate</option>
                <option>Severe</option>
                <option>Critical</option>
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Duration
              </label>
              <input
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 2 days, 3 hours"
                className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Description & Context
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe onset, triggers, or accompanying signs..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 outline-none"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 text-white font-bold shadow-md hover:opacity-95 cursor-pointer"
          >
            {t('symptomPage.analyzeBtn')}
          </button>
        </form>
      </div>

      {result && (
        <div
          className={`rounded-3xl p-6 border shadow-sm ${
            result.urgentSos
              ? 'bg-rose-50 border-rose-300 text-rose-900'
              : 'bg-white border-purple-100 text-slate-800'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2 font-bold text-sm">
              {result.urgentSos ? (
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-purple-600" />
              )}
              Clinical Triage Level: {result.urgency}
            </div>
            {result.urgentSos && (
              <button
                type="button"
                onClick={() => onNavigate('sos')}
                className="px-4 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
              >
                Open SOS Emergency →
              </button>
            )}
          </div>
          <p className="text-xs leading-relaxed mb-3">{result.summary}</p>
          <ul className="list-disc pl-5 text-xs space-y-1">
            {result.recommendations.map((r, idx) => (
              <li key={idx}>{r}</li>
            ))}
          </ul>
          <p className="text-[11px] opacity-75 mt-3">{result.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
