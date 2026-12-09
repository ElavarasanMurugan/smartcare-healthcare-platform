import { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Pin,
  PinOff,
  ChevronDown,
  ChevronRight,
  Phone,
  Edit3,
  Trash2,
  AlertTriangle,
  Heart,
  Droplets,
  Wind,
  Thermometer,
  Activity,
  MapPin,
  Navigation,
  FileText,
  Leaf,
  Dumbbell,
  Users,
} from 'lucide-react';
import { RISK_ORDER } from '../../entity/healthModels';
import { portalController } from '../../controller/portalController';
import AddFamilyMemberModal from './AddFamilyMemberModal';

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

export default function FamilyCarePage({
  members,
  setMembers,
  reports,
  onNavigate,
  t,
}) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(members[0]?.id || null);
  const [activeTab, setActiveTab] = useState('overview');
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);

  // Symptom quick-add state
  const [symName, setSymName] = useState('');
  const [symSeverity, setSymSeverity] = useState('Mild');
  const [symDuration, setSymDuration] = useState('');
  const [symDesc, setSymDesc] = useState('');
  const [symAnalysis, setSymAnalysis] = useState(null);

  // Real nearby hospitals state via OpenStreetMap Overpass API
  const [hospitals, setHospitals] = useState([]);
  const [hospitalStatus, setHospitalStatus] = useState('idle'); // idle | loading | ready | error
  const [userCoords, setUserCoords] = useState(null);

  const selectedMember =
    members.find((m) => m.id === selectedId) || members[0] || null;

  useEffect(() => {
    if (!selectedMember && members.length > 0) {
      setSelectedId(members[0].id);
    }
  }, [members, selectedMember]);

  const filteredMembers = members.filter((m) =>
    `${m.fullName} ${m.relationship}`.toLowerCase().includes(search.toLowerCase())
  );

  const toggleGroup = (risk) =>
    setCollapsedGroups((p) => ({ ...p, [risk]: !p[risk] }));

  const handleTogglePin = (id) => {
    const next = members.map((m) =>
      m.id === id ? { ...m, pinned: !m.pinned } : m
    );
    setMembers(portalController.updateFamilyMembersState(next));
  };

  const handleDeleteMember = (id) => {
    if (!window.confirm('Remove this family member from CareTake Portal?')) return;
    const next = members.filter((m) => m.id !== id);
    setMembers(portalController.updateFamilyMembersState(next));
    if (selectedId === id) {
      setSelectedId(next[0]?.id || null);
    }
  };

  const handleSaveMember = async (form, editId) => {
    if (editId) {
      const next = members.map((m) => {
        if (m.id !== editId) return m;
        return {
          ...m,
          fullName: form.fullName,
          age: Number(form.age),
          gender: form.gender,
          relationship: form.relationship,
          dob: form.dob,
          bloodGroup: form.bloodGroup,
          phone: form.phone,
          emergencyContact: form.emergencyContact,
          conditions: form.conditions.split(',').map((s) => s.trim()).filter(Boolean),
          allergies: form.allergies.split(',').map((s) => s.trim()).filter(Boolean),
          medications: form.medications.split(',').map((s) => s.trim()).filter(Boolean),
          vitals: {
            heartRate: form.heartRate ? Number(form.heartRate) : null,
            systolicBp: form.systolicBp ? Number(form.systolicBp) : null,
            diastolicBp: form.diastolicBp ? Number(form.diastolicBp) : null,
            spo2: form.spo2 ? Number(form.spo2) : null,
            temperature: form.temperature ? Number(form.temperature) : null,
            respiratoryRate: form.respiratoryRate ? Number(form.respiratoryRate) : null,
            healthScore: form.healthScore ? Number(form.healthScore) : null,
          },
        };
      });
      setMembers(portalController.updateFamilyMembersState(next));
    } else {
      const res = await portalController.addFamilyMember(form, members);
      if (res.ok) {
        setMembers(res.members);
        setSelectedId(res.member.id);
      }
    }
    setModalOpen(false);
    setEditingMember(null);
  };

  const handleConnectByCode = async (memberCode, relationship) => {
    const res = await portalController.connectMemberByCode(
      memberCode,
      relationship,
      members
    );
    if (res.ok) {
      setMembers(res.members);
      setSelectedId(res.member.id);
      setModalOpen(false);
    }
    return res;
  };

  const handleAddSymptom = (e) => {
    e.preventDefault();
    if (!selectedMember || !symName.trim()) return;
    const newSym = {
      id: `sym-${Date.now()}`,
      name: symName.trim(),
      severity: symSeverity,
      duration: symDuration.trim() || 'Today',
      description: symDesc.trim(),
      recordedAt: new Date().toISOString(),
    };
    const analysis = portalController.analyzeSymptom(selectedMember, newSym);
    setSymAnalysis(analysis);

    const next = members.map((m) =>
      m.id === selectedMember.id
        ? { ...m, symptoms: [newSym, ...(m.symptoms || [])] }
        : m
    );
    setMembers(portalController.updateFamilyMembersState(next));
    setSymName('');
    setSymDuration('');
    setSymDesc('');
  };

  const findNearbyHospitals = () => {
    if (!navigator.geolocation) {
      setHospitalStatus('error');
      return;
    }
    setHospitalStatus('loading');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserCoords({ lat: latitude, lon: longitude });
        try {
          const query = `[out:json][timeout:15];(node["amenity"="hospital"](around:6000,${latitude},${longitude});way["amenity"="hospital"](around:6000,${latitude},${longitude}););out center 8;`;
          const resp = await fetch('https://overpass-api.de/api/interpreter', {
            method: 'POST',
            body: query,
          });
          const json = await resp.json();
          const items = (json.elements || [])
            .map((el) => {
              const lat = el.lat || el.center?.lat;
              const lon = el.lon || el.center?.lon;
              const name = el.tags?.name || 'Local Hospital';
              const address =
                [el.tags?.['addr:street'], el.tags?.['addr:city']]
                  .filter(Boolean)
                  .join(', ') || 'Verified OpenStreetMap location';
              const phone = el.tags?.phone || el.tags?.['contact:phone'] || 'Not listed';
              const distKm =
                lat && lon
                  ? (
                      Math.hypot(lat - latitude, lon - longitude) * 111
                    ).toFixed(1)
                  : '—';
              return { id: el.id, name, address, phone, lat, lon, distKm };
            })
            .slice(0, 6);
          setHospitals(items);
          setHospitalStatus('ready');
        } catch {
          setHospitalStatus('error');
        }
      },
      () => setHospitalStatus('error')
    );
  };

  const remedies = selectedMember ? portalController.getRemedies(selectedMember) : [];
  const exercises = selectedMember ? portalController.getExercises(selectedMember) : [];

  return (
    <div className="grid lg:grid-cols-12 gap-5 items-start">
      {/* LEFT PANEL: WhatsApp-inspired Risk-Prioritized Family List */}
      <div className="lg:col-span-4 bg-white rounded-3xl p-4 shadow-sm border border-purple-100 space-y-3.5">
        <div className="flex items-center justify-between px-3 py-2 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-xs font-bold shadow-sm">
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            {t('family.members')}
          </span>
          <span className="bg-white/20 px-2.5 py-0.5 rounded-full">
            {members.length}
          </span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-purple-400 absolute left-3.5 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('family.searchPlaceholder')}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-purple-100 bg-purple-50/40 text-xs outline-none focus:border-purple-400"
          />
        </div>

        {/* Add Family Member */}
        <button
          type="button"
          onClick={() => {
            setEditingMember(null);
            setModalOpen(true);
          }}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/20 hover:opacity-95 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t('family.addMember')}
        </button>

        {/* Risk-Grouped Member List */}
        <div className="space-y-2.5 max-h-[62vh] overflow-y-auto pr-1">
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
                                {m.relationship} • {t('family.age')}: {m.age}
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
                            title={m.pinned ? 'Unpin' : 'Pin'}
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

      {/* CENTER PANEL: Selected Member Healthcare Dashboard */}
      {selectedMember && (
        <div className="lg:col-span-8 space-y-5">
          {/* Urgent SOS Banner if Critical */}
          {selectedMember.riskLevel === 'CRITICAL' && (
            <div className="bg-rose-600 text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-2.5 text-xs font-semibold">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>
                  CRITICAL RISK ALERT for {selectedMember.fullName}:{' '}
                  {(selectedMember.riskReasons || []).join(' ')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('sos')}
                className="bg-white text-rose-700 font-bold text-xs px-4 py-1.5 rounded-xl hover:bg-rose-50 cursor-pointer"
              >
                Open SOS Emergency →
              </button>
            </div>
          )}

          {/* Member Profile + Vitals Card */}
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
                    {t('family.age')}: {selectedMember.age} • {t('family.conditions')}:{' '}
                    {selectedMember.conditions?.length
                      ? selectedMember.conditions.join(', ')
                      : 'None recorded'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`tel:${selectedMember.phone || '108'}`}
                  className="p-2 rounded-xl border border-purple-200 text-purple-700 hover:bg-purple-50"
                  title="Call"
                >
                  <Phone className="w-4 h-4" />
                </a>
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
                  onClick={() => {
                    setEditingMember(selectedMember);
                    setModalOpen(true);
                  }}
                  className="p-2 rounded-xl border border-purple-200 text-slate-600 hover:bg-purple-50 cursor-pointer"
                  title="Edit"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteMember(selectedMember.id)}
                  className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Vitals Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 bg-purple-50/60 p-3.5 rounded-2xl border border-purple-100">
              <div className="flex flex-col items-center justify-center bg-white rounded-xl p-2.5">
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

            {/* 6 Navigation Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                { id: 'overview', label: t('family.overview') },
                { id: 'symptoms', label: t('family.symptoms') },
                { id: 'hospitals', label: t('family.nearbyHospitals') },
                { id: 'reports', label: t('family.healthReports') },
                { id: 'remedies', label: t('family.homeRemedies') },
                { id: 'exercises', label: t('family.simpleExercises') },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-sm'
                      : 'bg-purple-50 text-slate-600 hover:bg-purple-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* TAB CONTENT */}
          {activeTab === 'overview' && (
            <div className="grid md:grid-cols-2 gap-5">
              {/* Current Symptoms */}
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    {t('family.currentSymptoms')}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('symptoms')}
                    className="text-xs font-semibold text-purple-600 hover:underline cursor-pointer"
                  >
                    {t('family.viewAll')} →
                  </button>
                </div>
                <div className="space-y-2">
                  {(selectedMember.symptoms || []).length === 0 ? (
                    <p className="text-xs text-slate-500">No active symptoms recorded.</p>
                  ) : (
                    selectedMember.symptoms.slice(0, 3).map((s) => (
                      <div
                        key={s.id}
                        className="p-2.5 rounded-xl bg-rose-50/70 border border-rose-100 flex items-center justify-between text-xs"
                      >
                        <span className="font-semibold text-slate-800">{s.name}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-rose-700">
                          {s.severity}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Nearby Hospitals quick card */}
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    {t('family.nearbyHospitals')}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('hospitals')}
                    className="text-xs font-semibold text-purple-600 hover:underline cursor-pointer"
                  >
                    {t('family.viewMap')} →
                  </button>
                </div>
                <p className="text-xs text-slate-600 mb-3">
                  Locate verified nearby hospitals using live OpenStreetMap Overpass data and launch Google Maps navigation.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('hospitals');
                      findNearbyHospitals();
                    }}
                    className="px-3.5 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 cursor-pointer flex items-center gap-1.5"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    Find Nearby Hospitals
                  </button>
                  <a
                    href="https://www.google.com/maps/search/hospitals+near+me"
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl border border-purple-200 text-purple-700 text-xs font-semibold hover:bg-purple-50 flex items-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Google Maps
                  </a>
                </div>
              </div>

              {/* Latest Reports */}
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    {t('family.latestHealthReports')}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reports')}
                    className="text-xs font-semibold text-purple-600 hover:underline cursor-pointer"
                  >
                    {t('family.viewAll')} →
                  </button>
                </div>
                <div className="space-y-2">
                  {reports.slice(0, 3).map((r) => (
                    <div
                      key={r.id}
                      className="p-2.5 rounded-xl bg-purple-50/50 border border-purple-100 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-purple-600 shrink-0" />
                        <span className="font-semibold text-slate-800 truncate">
                          {r.report_type}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                        {r.overall_status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggested Home Remedies & Exercises */}
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                    <Leaf className="w-4 h-4 text-emerald-600" />
                    {t('family.suggestedRemedies')}
                  </h3>
                  <div className="space-y-1.5">
                    {remedies.slice(0, 2).map((r) => (
                      <div key={r.id} className="text-xs p-2 rounded-xl bg-emerald-50/60 text-slate-700">
                        <span className="font-semibold">{r.icon} {r.name}:</span> {r.description}
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                    <Dumbbell className="w-4 h-4 text-purple-600" />
                    {t('family.simpleExercises')}
                  </h3>
                  <div className="space-y-1.5">
                    {exercises.slice(0, 2).map((ex) => (
                      <div key={ex.id} className="text-xs p-2 rounded-xl bg-purple-50/60 text-slate-700 flex justify-between">
                        <span className="font-semibold">{ex.name}</span>
                        <span className="text-purple-700 font-medium">{ex.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'symptoms' && (
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100 space-y-4">
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                {t('symptomPage.disclaimer')}
              </div>

              <form onSubmit={handleAddSymptom} className="grid sm:grid-cols-4 gap-3 text-xs">
                <input
                  required
                  value={symName}
                  onChange={(e) => setSymName(e.target.value)}
                  placeholder="Symptom name (e.g. Dizziness)"
                  className="px-3 py-2 rounded-xl border border-purple-200 outline-none"
                />
                <select
                  value={symSeverity}
                  onChange={(e) => setSymSeverity(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-purple-200 outline-none"
                >
                  <option>Mild</option>
                  <option>Moderate</option>
                  <option>Severe</option>
                  <option>Critical</option>
                </select>
                <input
                  value={symDuration}
                  onChange={(e) => setSymDuration(e.target.value)}
                  placeholder="Duration (e.g. 2 days)"
                  className="px-3 py-2 rounded-xl border border-purple-200 outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-700 cursor-pointer"
                >
                  {t('symptomPage.analyzeBtn')}
                </button>
              </form>

              {symAnalysis && (
                <div
                  className={`p-4 rounded-2xl border text-xs ${
                    symAnalysis.urgentSos
                      ? 'bg-rose-50 border-rose-300 text-rose-900'
                      : 'bg-purple-50 border-purple-200 text-slate-800'
                  }`}
                >
                  <div className="font-bold mb-1">
                    Triage Level: {symAnalysis.urgency}
                  </div>
                  <p>{symAnalysis.summary}</p>
                  <ul className="list-disc pl-5 mt-2 space-y-1">
                    {symAnalysis.recommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-700">Symptom History</h4>
                {(selectedMember.symptoms || []).map((s) => (
                  <div
                    key={s.id}
                    className="p-3 rounded-xl bg-purple-50/40 border border-purple-100 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900">{s.name}</span>
                      <span className="text-slate-500 ml-2">({s.duration})</span>
                      {s.description && <p className="text-slate-600 mt-0.5">{s.description}</p>}
                    </div>
                    <span className="font-bold px-2.5 py-0.5 rounded-full bg-white border border-purple-200 text-purple-800">
                      {s.severity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'hospitals' && (
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {t('family.nearbyHospitals')}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Uses live OpenStreetMap Overpass API based on your device location (no fabricated hospital data).
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={findNearbyHospitals}
                    className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 cursor-pointer"
                  >
                    {hospitalStatus === 'loading' ? 'Locating...' : 'Detect My Location & Search'}
                  </button>
                  <a
                    href="https://www.google.com/maps/search/emergency+hospital+near+me"
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-xl border border-purple-200 text-purple-700 text-xs font-semibold hover:bg-purple-50"
                  >
                    Open Google Maps
                  </a>
                </div>
              </div>

              {hospitalStatus === 'error' && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  Location permission was declined or Overpass API was unreachable. Use the &ldquo;Open Google Maps&rdquo; button above to view verified nearby hospitals.
                </div>
              )}

              {hospitals.length > 0 && (
                <div className="grid sm:grid-cols-2 gap-3">
                  {hospitals.map((h) => (
                    <div
                      key={h.id}
                      className="p-3.5 rounded-2xl border border-purple-100 bg-purple-50/40 flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-xs text-slate-900">{h.name}</div>
                        <div className="text-[11px] text-slate-600 mt-0.5">{h.address}</div>
                        <div className="text-[11px] text-purple-700 font-semibold mt-1">
                          ~{h.distKm} km • Phone: {h.phone}
                        </div>
                      </div>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&origin=${userCoords?.lat},${userCoords?.lon}&destination=${h.lat},${h.lon}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-white border border-purple-200 text-purple-700 text-xs font-semibold hover:bg-purple-100"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        {t('family.navigate')}
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  {t('family.healthReports')}
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('upload')}
                  className="text-xs font-semibold text-purple-700 bg-purple-50 px-3 py-1.5 rounded-xl hover:bg-purple-100 cursor-pointer"
                >
                  + {t('nav.uploadReport')}
                </button>
              </div>
              <div className="space-y-2.5">
                {reports.map((r) => (
                  <div
                    key={r.id}
                    className="p-3.5 rounded-2xl border border-purple-100 bg-purple-50/30 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">{r.file_name}</div>
                      <div className="text-[11px] text-slate-500">
                        {r.report_type} • {r.doctor_name || 'Doctor'} •{' '}
                        {new Date(r.created_at).toLocaleDateString()}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{r.plain_language_summary}</p>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
                      {r.overall_status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'remedies' && (
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                {t('family.homeRemedies')}
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {remedies.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 rounded-2xl border border-emerald-100 bg-emerald-50/40 space-y-1.5 text-xs"
                  >
                    <div className="font-bold text-slate-900">
                      {r.icon} {r.name}
                    </div>
                    <p className="text-slate-600">{r.description}</p>
                    <p className="text-slate-700">
                      <span className="font-semibold">Instructions:</span> {r.instructions}
                    </p>
                    <p className="text-amber-800">
                      <span className="font-semibold">Precautions:</span> {r.precautions}
                    </p>
                    <p className="text-purple-800">
                      <span className="font-semibold">Consult doctor:</span> {r.whenToConsult}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'exercises' && (
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-purple-100 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                {t('family.simpleExercises')}
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {exercises.map((ex) => (
                  <div
                    key={ex.id}
                    className="p-4 rounded-2xl border border-purple-100 bg-purple-50/40 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{ex.name}</span>
                      <span className="text-[11px] font-semibold text-purple-700 bg-white px-2 py-0.5 rounded-full">
                        {ex.duration}
                      </span>
                    </div>
                    <p className="text-slate-700">{ex.instructions}</p>
                    <p className="text-amber-800">
                      <span className="font-semibold">Precautions:</span> {ex.precautions}
                    </p>
                    {ex.clearanceRequired && (
                      <p className="text-rose-700 font-semibold">
                        Medical clearance advised before starting.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <AddFamilyMemberModal
        open={modalOpen}
        initialMember={editingMember}
        onClose={() => {
          setModalOpen(false);
          setEditingMember(null);
        }}
        onSave={handleSaveMember}
        onConnectByCode={handleConnectByCode}
      />
    </div>
  );
}
