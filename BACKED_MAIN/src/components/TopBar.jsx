import { useState } from 'react';
import {
  Menu,
  Bell,
  ChevronDown,
  Globe,
  User,
  Users,
  HeartPulse,
  CheckCheck,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';

export default function TopBar({
  pageTitle,
  pageSubtitle,
  onToggleSidebar,
  healthScope,
  onSwitchHealthScope,
  selfMember,
  criticalCount,
  lang,
  setLang,
  notifications,
  onMarkAllRead,
  t,
}) {
  const [showScopeMenu, setShowScopeMenu] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <header className="bg-white/85 backdrop-blur-md border-b border-purple-100 px-4 md:px-7 py-3.5 flex items-center justify-between gap-4 sticky top-0 z-10">
      {/* Left: Three-bar menu + Title */}
      <div className="flex items-center gap-3.5 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
          className="p-2 rounded-xl hover:bg-purple-50 text-slate-700 transition cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-lg md:text-xl font-bold text-slate-900 truncate">
            {pageTitle}
          </h1>
          {pageSubtitle && (
            <p className="text-xs text-slate-500 truncate hidden sm:block">
              {pageSubtitle}
            </p>
          )}
        </div>
      </div>

      {/* Right: Language + Notifications + My Health / Family Health Switcher */}
      <div className="flex items-center gap-2.5 md:gap-3.5">
        {/* Multilingual Switcher */}
        <div className="flex items-center gap-1.5 bg-purple-50 border border-purple-100 rounded-xl px-2.5 py-1.5">
          <Globe className="w-4 h-4 text-purple-600 shrink-0" />
          <select
            aria-label={t('topbar.language')}
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="bg-transparent text-xs font-semibold text-purple-900 outline-none cursor-pointer"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native}
              </option>
            ))}
          </select>
        </div>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifs((v) => !v);
              setShowScopeMenu(false);
            }}
            className="relative p-2 rounded-xl hover:bg-purple-50 text-slate-700 transition cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-purple-100 p-3 z-30">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-purple-50">
                <span className="text-xs font-bold text-slate-800">
                  {t('topbar.notifications')} ({unreadCount})
                </span>
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="text-[11px] font-semibold text-purple-600 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark read
                </button>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-2.5 rounded-xl text-xs border ${
                      n.severity === 'CRITICAL'
                        ? 'bg-rose-50 border-rose-100 text-rose-900'
                        : 'bg-purple-50/60 border-purple-100 text-slate-700'
                    } ${n.isRead ? 'opacity-65' : ''}`}
                  >
                    <div className="font-semibold">{n.title}</div>
                    <div className="text-[11px] mt-0.5 opacity-85">{n.message}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Top-right My Health / Family Health Switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowScopeMenu((v) => !v);
              setShowNotifs(false);
            }}
            className="flex items-center gap-2.5 bg-white border border-purple-200 hover:border-purple-400 rounded-full pl-1.5 pr-3.5 py-1.5 shadow-sm transition cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 text-white flex items-center justify-center">
              {healthScope === 'my' ? (
                <User className="w-4 h-4" />
              ) : (
                <Users className="w-4 h-4" />
              )}
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-800 leading-none">
                {healthScope === 'my' ? t('topbar.myHealth') : t('topbar.familyHealth')}
              </div>
              <div className="text-[10px] text-purple-600 font-medium mt-0.5 hidden sm:block">
                {healthScope === 'my'
                  ? `Score ${selfMember?.vitals?.healthScore ?? 86}/100 • ${t(`risk.${selfMember?.riskLevel || 'STABLE'}`)}`
                  : `${criticalCount} Critical`}
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {showScopeMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-purple-100 p-2 z-30">
              <button
                type="button"
                onClick={() => {
                  onSwitchHealthScope('my');
                  setShowScopeMenu(false);
                }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition cursor-pointer ${
                  healthScope === 'my' ? 'bg-purple-50 text-purple-900' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <HeartPulse className="w-4 h-4 text-purple-600" />
                  <div>
                    <div className="text-xs font-bold">{t('topbar.myHealth')}</div>
                    <div className="text-[11px] text-slate-500">
                      HR {selfMember?.vitals?.heartRate ?? 72} bpm • SpO₂ {selfMember?.vitals?.spo2 ?? 98}%
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                  {selfMember?.vitals?.healthScore ?? 86}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSwitchHealthScope('family');
                  setShowScopeMenu(false);
                }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left mt-1 transition cursor-pointer ${
                  healthScope === 'family' ? 'bg-purple-50 text-purple-900' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-purple-600" />
                  <div>
                    <div className="text-xs font-bold">{t('topbar.familyHealth')}</div>
                    <div className="text-[11px] text-slate-500">
                      {criticalCount > 0
                        ? `${criticalCount} Critical alert(s)`
                        : 'All members monitored'}
                    </div>
                  </div>
                </div>
                {criticalCount > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                    {criticalCount}
                  </span>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
