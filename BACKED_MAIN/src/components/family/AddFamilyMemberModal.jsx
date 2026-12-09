import { useState, useEffect } from 'react';
import { X, KeyRound, Search, AlertCircle } from 'lucide-react';

export default function AddFamilyMemberModal({
  open,
  initialMember,
  onClose,
  onSave,
  onConnectByCode,
}) {
  const [memberCode, setMemberCode] = useState('');
  const [relationship, setRelationship] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState(null);

  const [form, setForm] = useState({
    fullName: '',
    age: '',
    gender: 'Male',
    relationship: 'Father',
    dob: '',
    bloodGroup: 'O+',
    phone: '',
    conditions: '',
    allergies: '',
    medications: '',
    emergencyContact: '',
    heartRate: '76',
    systolicBp: '120',
    diastolicBp: '80',
    spo2: '98',
    temperature: '36.7',
    respiratoryRate: '16',
    healthScore: '82',
  });

  useEffect(() => {
    setConnectError(null);
    setMemberCode('');
    setRelationship('');
    if (initialMember) {
      setForm({
        fullName: initialMember.fullName || '',
        age: String(initialMember.age ?? ''),
        gender: initialMember.gender || 'Male',
        relationship: initialMember.relationship || 'Family',
        dob: initialMember.dob || '',
        bloodGroup: initialMember.bloodGroup || 'O+',
        phone: initialMember.phone || '',
        conditions: (initialMember.conditions || []).join(', '),
        allergies: (initialMember.allergies || []).join(', '),
        medications: (initialMember.medications || []).join(', '),
        emergencyContact: initialMember.emergencyContact || '',
        heartRate: String(initialMember.vitals?.heartRate ?? ''),
        systolicBp: String(initialMember.vitals?.systolicBp ?? ''),
        diastolicBp: String(initialMember.vitals?.diastolicBp ?? ''),
        spo2: String(initialMember.vitals?.spo2 ?? ''),
        temperature: String(initialMember.vitals?.temperature ?? ''),
        respiratoryRate: String(initialMember.vitals?.respiratoryRate ?? ''),
        healthScore: String(initialMember.vitals?.healthScore ?? ''),
      });
    }
  }, [initialMember, open]);

  if (!open) return null;

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleConnectSubmit = async (e) => {
    e.preventDefault();
    setConnecting(true);
    setConnectError(null);
    const res = await onConnectByCode(memberCode, relationship);
    setConnecting(false);
    if (!res?.ok) {
      setConnectError(res?.message || 'No user found');
    }
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    onSave(form, initialMember?.id);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-purple-100">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-purple-100">
          <h3 className="text-lg font-bold text-slate-900">
            {initialMember ? 'Edit Family Member' : 'Add Family Member by Member Code'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-purple-50 text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!initialMember ? (
          <form onSubmit={handleConnectSubmit} className="space-y-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-100 text-purple-900 leading-relaxed">
              Enter the family member&apos;s unique <strong>Member Code</strong> (e.g., <code className="bg-white px-1.5 py-0.5 rounded">CT-1001</code>). CareTake Portal will look up their profile in Supabase and connect them if found.
            </div>

            {connectError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{connectError}</span>
              </div>
            )}

            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">
                Member Code *
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-purple-400 absolute left-3.5 top-2.5" />
                <input
                  required
                  value={memberCode}
                  onChange={(e) => setMemberCode(e.target.value)}
                  placeholder="Enter Member Code (e.g. CT-1001)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-purple-200 outline-none focus:border-purple-500 uppercase tracking-wider font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">
                Relationship (optional)
              </label>
              <input
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                placeholder="e.g. Father, Mother, Spouse, Child"
                className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 outline-none focus:border-purple-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-purple-200 text-slate-600 font-semibold hover:bg-purple-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={connecting}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 text-white font-semibold hover:opacity-95 disabled:opacity-60 flex items-center gap-1.5 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                {connecting ? 'Searching Supabase...' : 'Find & Connect'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Full Name *</label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => update('fullName', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-purple-200 outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Relationship *</label>
                <input
                  required
                  value={form.relationship}
                  onChange={(e) => update('relationship', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-purple-200 outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Age *</label>
                <input
                  type="number"
                  required
                  min="0"
                  max="120"
                  value={form.age}
                  onChange={(e) => update('age', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-purple-200 outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Phone Number</label>
                <input
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-purple-200 outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Existing Conditions</label>
                <input
                  value={form.conditions}
                  onChange={(e) => update('conditions', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-purple-200 outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Allergies</label>
                <input
                  value={form.allergies}
                  onChange={(e) => update('allergies', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-purple-200 outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Current Medications</label>
                <input
                  value={form.medications}
                  onChange={(e) => update('medications', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-purple-200 outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-100">
              <div className="font-bold text-purple-900 mb-2">Baseline Vitals</div>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                <div>
                  <label className="text-[11px] text-slate-600 block mb-1">HR (bpm)</label>
                  <input
                    type="number"
                    value={form.heartRate}
                    onChange={(e) => update('heartRate', e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-600 block mb-1">Systolic BP</label>
                  <input
                    type="number"
                    value={form.systolicBp}
                    onChange={(e) => update('systolicBp', e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-600 block mb-1">Diastolic BP</label>
                  <input
                    type="number"
                    value={form.diastolicBp}
                    onChange={(e) => update('diastolicBp', e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-600 block mb-1">SpO₂ (%)</label>
                  <input
                    type="number"
                    value={form.spo2}
                    onChange={(e) => update('spo2', e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-600 block mb-1">Temp (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={form.temperature}
                    onChange={(e) => update('temperature', e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-600 block mb-1">Resp (/min)</label>
                  <input
                    type="number"
                    value={form.respiratoryRate}
                    onChange={(e) => update('respiratoryRate', e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-purple-200 bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-purple-200 text-slate-600 font-semibold hover:bg-purple-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 text-white font-semibold hover:opacity-95 cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
