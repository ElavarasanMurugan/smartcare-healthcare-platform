import { useState } from 'react';
import {
  Search,
  Plus,
  Pin,
  PinOff,
  ChevronDown,
  ChevronRight,
  Phone,
  Stethoscope,
  Heart,
  Droplets,
  Wind,
  Thermometer,
  Activity,
  FileText,
  AlertTriangle,
  Globe,
  LogOut,
  Trash2,
  UserCheck,
  ShieldPlus,
} from 'lucide-react';
import { RISK_ORDER } from '../../entity/healthModels';
import { SUPPORTED_LANGUAGES } from '../../i18n/translations';
import { portalController } from '../../controller/portalController';
import AddFamilyMemberModal from '../family/AddFamilyMemberModal';

const RISK_STYLES = {
  CRITICAL: {
    headerBg: 'bg-rose-50 border-rose-200 text-rose-800',
    badge: 'bg-rose-500 text-white',
    pill: 'bg-rose-100 text-rose-700',
    dot: 'bg-rose-500',
  },
  HIGH: {
    headerBg: 'bg-orange-50 border-orange-200 text-orange-800',
    badge: 'bg-orange-500 text-white',
    pill: 'bg-orange-100 text-orange-700',
    dot: 'bg-orange-500',
  },
  MODERATE: {
    headerBg: 'bg-amber-50 border-amber-200 text-amber-800',
    badge: 'bg-amber-400 text-slate-900',
    pill: 'bg-amber-100 text-amber-800',
    dot: 'bg-amber-500',
  },
  STABLE: {
    headerBg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    badge: 'bg-emerald-500 text-white',
    pill: 'bg-emerald-100 text-emerald-700',
    dot: 'bg-emerald-500',
  },
};

export default function DoctorPortalPage({
  user,
  members,
  setMembers,
  reports,
  lang,
  setLang,
  onLogout,
  t,
}) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(members[0]?.id || null);
  const [detailTab, setDetailTab] = useState('profile'); // 'profile' | 'symptoms' | 'reports'
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [modalOpen, setModalOpen] = useState(false);

  const selectedMember =
    members.find((m) => m.id === selectedId) || members[0] || null;

  const filteredMembers = members.filter((m) =>
    `${m.fullName} ${m.relationship} ${m.memberCode || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const toggleGroup = (risk) =>
    setCollapsedGroups((p) => ({ ...p, [risk]: !p[risk] }));

  const handleTogglePin = (id) => {
    const next = members.map((m) =>
      m.id === id ? { ...m, pinned: !m.pinned } : m
    );
    setMembers(portalController.updateFamilyMembersState(next));
  };

  const handleRemoveMember = (id) => {
    if (!window.confirm('Remove this patient from your Doctor Portal list?')) return;
    const next = members.filter((m) => m.id !== id);
    setMembers(portalController.updateFamilyMembersState(next));
    if (selectedId === id) {
      setSelectedId(next[0]?.id || null);
    }
  };

  const handleConnectByCode = async (memberCode, relationship) => {
    const res = await portalController.connectMemberByCode(
      memberCode,
      relationship || 'Patient',
      members
    );
    if (res.ok) {
      setMembers(res.members);
      setSelectedId(res.member.id);
      setModalOpen(false);
    }
    return res;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F3FF]">
      {/* Minimal Doctor Top Bar */}
      <header className="bg-gradient-to-r from-[#4C1D95] via-[#3B0764] to-[#2E1065] text-white px-5 md:px-8 py-3.5 flex items-center justify-between gap-4 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-400 to-fuchsia-500 flex items-center justify-center shadow">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-base md:text-lg leading-tight flex items-center gap-2">
              {t('appName')} Doctor Portal
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/15 text-purple-100">
                Clinical View
              </span>
            </div>
            <div className="text-xs text-purple-200">
              {user?.name || 'Dr. Physician'} • Patient Directory
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-xl px-2.5 py-1.5">
            <Globe className="w-3.5 h-3.5 text-purple-200" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="bg-transparent text-xs font-semibold text-white outline-none cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="text-slate-900">
                  {l.native}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">{t('nav.logout')}</span>
          </button>
        </div>
      </header>

      {/* WhatsApp-like Two-Pane Doctor Workspace */}
      <main className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto grid lg:grid-cols-12 gap-5 items-start">
        {/* LEFT PANE: Patient / Member List + Add by Member Code */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-4 shadow-sm border border-purple-100 space-y-3.5">
          <div className="flex items-center justify-between px-3 py-2 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-xs font-bold shadow-sm">
            <span className="flex items-center gap-2">
              <UserCheck className="w-4 h-4" />
              Patients / Members
            </span>
            <span className="bg-white/20 px-2.5 py-0.5 rounded-full">
              {members.length}
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-purple-400 absolute left-3.5 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or member code..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-purple-100 bg-purple-50/40 text-xs outline-none focus:border-purple-400"
            />
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/20 hover:opacity-95 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Member by Code
          </button>

          <div className="space-y-2.5 max-h-[66vh] overflow-y-auto pr-1">
            {RISK_ORDER.map((risk) => {
              const groupMembers = filteredMembers.filter((m) => m.riskLevel === risk);
              if (groupMembers.length === 0) return null;
              const style = RISK_STYLES[risk];
              const isCollapsed = collapsedGroups[risk];

              return (
                <div key={risk} className={`rounded-2xl border p-2 ${style.headerBg}`}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(risk)}
                    className="w-full flex items-center justify-between px-2 py-1 text-xs font-bold cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${style.dot}`} />
                      {t(`risk.${risk}`)} ({groupMembers.length})
                    </span>
                    {isCollapsed ? (
                      <ChevronRight className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {!isCollapsed && (
                    <div className="mt-2 space-y-1.5">
                      {groupMembers.map((m) => {
                        const active = selectedMember?.id === m.id;
                        return (
                          <div
                            key={m.id}
                            onClick={() => setSelectedId(m.id)}
                            className={`p-2.5 rounded-xl bg-white flex items-center justify-between gap-2 cursor-pointer transition border ${
                              active
                                ? 'border-purple-500 ring-2 ring-purple-200 shadow-sm'
                                : 'border-transparent hover:border-purple-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className={`w-10 h-10 rounded-full bg-gradient-to-br ${m.avatarBg} text-white font-bold text-xs flex items-center justify-center shrink-0`}
                              >
                                {m.initials}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 truncate">
                                  {m.fullName}
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  {t('family.age')}: {m.age} • {m.bloodGroup || 'O+'}
                                  {m.memberCode ? ` • ${m.memberCode}` : ''}
                                </div>
                                <span
                                  className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${style.pill}`}
                                >
                                  {t(`risk.${m.riskLevel}`)}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleTogglePin(m.id);
                              }}
                              className={`p-1.5 rounded-lg transition cursor-pointer ${
                                m.pinned
                                  ? 'text-purple-600 bg-purple-50'
                                  : 'text-slate-400 hover:text-purple-600'
                              }`}
                            >
                              {m.pinned ? (
                                <Pin className="w-3.5 h-3.5 fill-current" />
                              ) : (
                                <PinOff className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT PANE: Selected Member Clinical Details */}
        {selectedMember ? (
          <div className="lg:col-span-8 space-y-5">
            {selectedMember.riskLevel === 'CRITICAL' && (
              <div className="bg-rose-600 text-white rounded-2xl p-4 flex items-center gap-2.5 text-xs font-semibold shadow-md">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>
                  CRITICAL PATIENT ALERT ({selectedMember.fullName}):{' '}
                  {(selectedMember.riskReasons || []).join(' ')}
                </span>
              </div>
            )}

            <div className="bg-white rounded-3xl p-5 md:p-6 shadow-sm border border-purple-100 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${selectedMember.avatarBg} text-white font-extrabold text-lg flex items-center justify-center shadow-md`}
                  >
                    {selectedMember.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="text-xl font-extrabold text-slate-900">
                        {selectedMember.fullName}
                      </h2>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          RISK_STYLES[selectedMember.riskLevel]?.badge
                        }`}
                      >
                        {t(`risk.${selectedMember.riskLevel}`)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {t('family.age')}: {selectedMember.age} • Gender: {selectedMember.gender || 'N/A'} • Blood Group:{' '}
                      <strong>{selectedMember.bloodGroup || 'O+'}</strong>
                      {selectedMember.memberCode ? ` • Code: ${selectedMember.memberCode}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {selectedMember.phone && (
                    <a
                      href={`tel:${selectedMember.phone}`}
                      className="px-3 py-1.5 rounded-xl border border-purple-200 text-xs font-semibold text-purple-700 hover:bg-purple-50 flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleTogglePin(selectedMember.id)}
                    className="px-3 py-1.5 rounded-xl border border-purple-200 text-xs font-semibold text-purple-700 hover:bg-purple-50 flex items-center gap-1 cursor-pointer"
                  >
                    <Pin className="w-3.5 h-3.5" />
                    {selectedMember.pinned ? t('family.pinned') : t('family.pin')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(selectedMember.id)}
                    className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Remove from list"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Vitals Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 bg-purple-50/60 p-3.5 rounded-2xl border border-purple-100">
                <div className="bg-white rounded-xl p-2.5 text-center">
                  <div className="text-[10px] text-slate-500 font-semibold">{t('home.healthScore')}</div>
                  <div className="text-xl font-extrabold text-purple-700 mt-0.5">
                    {selectedMember.vitals?.healthScore ?? '—'}
                    <span className="text-[10px] text-slate-400">/100</span>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-2.5 text-center">
                  <Heart className="w-4 h-4 text-rose-500 mx-auto" />
                  <div className="text-sm font-extrabold text-slate-900 mt-1">
                    {selectedMember.vitals?.heartRate ?? '—'} bpm
                  </div>
                  <div className="text-[10px] text-slate-500">{t('vitals.heartRate')}</div>
                </div>
                <div className="bg-white rounded-xl p-2.5 text-center">
                  <Droplets className="w-4 h-4 text-sky-500 mx-auto" />
                  <div className="text-sm font-extrabold text-slate-900 mt-1">
                    {selectedMember.vitals?.spo2 ?? '—'}%
                  </div>
                  <div className="text-[10px] text-slate-500">{t('vitals.spo2')}</div>
                </div>
                <div className="bg-white rounded-xl p-2.5 text-center">
                  <Wind className="w-4 h-4 text-teal-500 mx-auto" />
                  <div className="text-sm font-extrabold text-slate-900 mt-1">
                    {selectedMember.vitals?.respiratoryRate ?? '—'} /min
                  </div>
                  <div className="text-[10px] text-slate-500">{t('vitals.breathing')}</div>
                </div>
                <div className="bg-white rounded-xl p-2.5 text-center">
                  <Thermometer className="w-4 h-4 text-amber-500 mx-auto" />
                  <div className="text-sm font-extrabold text-slate-900 mt-1">
                    {selectedMember.vitals?.temperature ?? '—'} °C
                  </div>
                  <div className="text-[10px] text-slate-500">{t('vitals.temperature')}</div>
                </div>
                <div className="bg-white rounded-xl p-2.5 text-center">
                  <Activity className="w-4 h-4 text-purple-600 mx-auto" />
                  <div className="text-sm font-extrabold text-slate-900 mt-1">
                    {selectedMember.vitals?.systolicBp ?? '—'}/
                    {selectedMember.vitals?.diastolicBp ?? '—'}
                  </div>
                  <div className="text-[10px] text-slate-500">{t('vitals.bloodPressure')}</div>
                </div>
              </div>

              {/* Tabs: Member Details, Symptoms, Reports */}
              <div className="flex gap-2 overflow-x-auto pb-1">
                {[
                  { id: 'profile', label: 'Member Details' },
                  { id: 'symptoms', label: `${t('family.symptoms')} (${(selectedMember.symptoms || []).length})` },
                  { id: 'reports', label: `${t('family.healthReports')} (${reports.length})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setDetailTab(tab.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                      detailTab === tab.id
                        ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-sm'
                        : 'bg-purple-50 text-slate-600 hover:bg-purple-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {detailTab === 'profile' && (
              <div className="grid md:grid-cols-2 gap-5">
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100 space-y-3 text-xs">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <ShieldPlus className="w-4 h-4 text-purple-600" />
                    Medical Profile
                  </h3>
                  <div className="space-y-2">
                    <div className="p-3 rounded-xl bg-purple-50/50">
                      <div className="text-slate-500 font-semibold">Existing Conditions</div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        {selectedMember.conditions?.length
                          ? selectedMember.conditions.join(', ')
                          : 'None recorded'}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-purple-50/50">
                      <div className="text-slate-500 font-semibold">Allergies</div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        {selectedMember.allergies?.length
                          ? selectedMember.allergies.join(', ')
                          : 'No known allergies'}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-purple-50/50">
                      <div className="text-slate-500 font-semibold">Current Medications</div>
                      <div className="font-bold text-slate-900 mt-0.5">
                        {selectedMember.medications?.length
                          ? selectedMember.medications.join(', ')
                          : 'None recorded'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100 space-y-3 text-xs">
                  <h3 className="text-sm font-bold text-slate-900">
                    Contact & Clinical Risk Notes
                  </h3>
                  <div className="space-y-2">
                    <div className="p-3 rounded-xl bg-purple-50/50 flex justify-between">
                      <span className="text-slate-500 font-semibold">Phone</span>
                      <span className="font-bold text-slate-900">{selectedMember.phone || 'Not provided'}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-purple-50/50 flex justify-between">
                      <span className="text-slate-500 font-semibold">Emergency Contact</span>
                      <span className="font-bold text-slate-900">{selectedMember.emergencyContact || 'Not provided'}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-purple-50/50">
                      <div className="text-slate-500 font-semibold mb-1">Risk Evaluation Reasons</div>
                      <ul className="list-disc pl-4 space-y-0.5 text-slate-800">
                        {(selectedMember.riskReasons || ['Within normal limits.']).map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {detailTab === 'symptoms' && (
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Reported Symptoms
                </h3>
                {(selectedMember.symptoms || []).length === 0 ? (
                  <p className="text-xs text-slate-500">No symptoms reported for this patient.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedMember.symptoms.map((s) => (
                      <div
                        key={s.id}
                        className="p-3.5 rounded-2xl bg-purple-50/40 border border-purple-100 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold text-slate-900">{s.name}</div>
                          <div className="text-slate-500 mt-0.5">
                            Duration: {s.duration} {s.description ? `• ${s.description}` : ''}
                          </div>
                        </div>
                        <span className="font-bold px-2.5 py-0.5 rounded-full bg-white border border-purple-200 text-purple-800">
                          {s.severity}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {detailTab === 'reports' && (
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Patient Medical Reports
                </h3>
                <div className="space-y-2.5">
                  {reports.map((r) => (
                    <div
                      key={r.id}
                      className="p-3.5 rounded-2xl border border-purple-100 bg-purple-50/30 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-start gap-2.5">
                        <FileText className="w-4 h-4 text-purple-600 mt-0.5 shrink-0" />
                        <div>
                          <div className="font-bold text-slate-900">{r.file_name}</div>
                          <div className="text-[11px] text-slate-500">
                            {r.report_type} • {r.doctor_name || 'Physician'} •{' '}
                            {new Date(r.created_at).toLocaleDateString()}
                          </div>
                          {r.plain_language_summary && (
                            <p className="text-slate-600 mt-1">{r.plain_language_summary}</p>
                          )}
                        </div>
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
                        {r.overall_status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="lg:col-span-8 bg-white rounded-3xl p-10 text-center border border-purple-100 text-sm text-slate-500">
            Select a patient on the left or click <strong>Add Member by Code</strong> to connect a patient from Supabase.
          </div>
        )}
      </main>

      <AddFamilyMemberModal
        open={modalOpen}
        initialMember={null}
        onClose={() => setModalOpen(false)}
        onSave={() => {}}
        onConnectByCode={handleConnectByCode}
      />
    </div>
  );
}
