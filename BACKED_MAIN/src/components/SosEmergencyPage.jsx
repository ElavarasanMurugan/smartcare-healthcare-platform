import { useState } from 'react';
import { PhoneCall, AlertTriangle, BellRing, Navigation, ShieldAlert } from 'lucide-react';

export default function SosEmergencyPage({
  members,
  emergencyContacts,
  onTriggerAlert,
  t,
}) {
  const [alertSent, setAlertSent] = useState(false);

  const highRiskMembers = members.filter(
    (m) => m.riskLevel === 'CRITICAL' || m.riskLevel === 'HIGH'
  );

  const handleAlert = () => {
    onTriggerAlert();
    setAlertSent(true);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Hero SOS Card */}
      <div className="bg-gradient-to-r from-rose-600 via-rose-500 to-purple-700 text-white rounded-3xl p-6 md:p-8 shadow-xl flex flex-wrap items-center justify-between gap-6">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full text-xs font-bold mb-3">
            <ShieldAlert className="w-4 h-4" />
            24/7 Emergency Response
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold">{t('sosPage.title')}</h2>
          <p className="text-rose-100 text-sm mt-1.5">{t('sosPage.subtitle')}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href="tel:108"
            className="px-6 py-3.5 rounded-2xl bg-white text-rose-700 font-extrabold text-sm shadow-lg hover:bg-rose-50 flex items-center justify-center gap-2"
          >
            <PhoneCall className="w-5 h-5" />
            {t('sosPage.callEmergency')}
          </a>
          <button
            type="button"
            onClick={handleAlert}
            className="px-5 py-3.5 rounded-2xl bg-purple-950/60 border border-white/30 text-white font-bold text-sm hover:bg-purple-950 flex items-center justify-center gap-2 cursor-pointer"
          >
            <BellRing className="w-4 h-4" />
            {t('sosPage.sendAlert')}
          </button>
        </div>
      </div>

      {alertSent && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          Emergency alert notification logged and dispatched to registered family contacts.
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        {/* Registered Emergency Contacts */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-purple-100">
          <h3 className="text-sm font-bold text-slate-900 mb-4">
            Registered Emergency Contacts
          </h3>
          <div className="space-y-3">
            {emergencyContacts.map((ec) => (
              <div
                key={ec.id}
                className="p-3.5 rounded-2xl bg-purple-50/50 border border-purple-100 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900">{ec.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {ec.relationship} • {ec.phone}
                  </div>
                </div>
                <a
                  href={`tel:${ec.phone}`}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 flex items-center gap-1.5"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  Call
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Critical / High Risk Family Members + Hospital Navigation */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-purple-100 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            Priority Family Members & ER Navigation
          </h3>
          {highRiskMembers.length === 0 ? (
            <p className="text-xs text-slate-500">No critical or high-risk members right now.</p>
          ) : (
            <div className="space-y-2.5">
              {highRiskMembers.map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <div>
                      <div className="font-bold text-rose-900">{m.fullName}</div>
                      <div className="text-[11px] text-rose-700">
                        BP {m.vitals?.systolicBp}/{m.vitals?.diastolicBp} • SpO₂ {m.vitals?.spo2}%
                      </div>
                    </div>
                  </div>
                  <span className="font-bold px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px]">
                    {m.riskLevel}
                  </span>
                </div>
              ))}
            </div>
          )}

          <a
            href="https://www.google.com/maps/search/emergency+hospital+near+me"
            target="_blank"
            rel="noreferrer"
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-700 text-white text-xs font-bold flex items-center justify-center gap-2 hover:opacity-95"
          >
            <Navigation className="w-4 h-4" />
            Navigate to Nearest Emergency Hospital (Google Maps)
          </a>
        </div>
      </div>
    </div>
  );
}
