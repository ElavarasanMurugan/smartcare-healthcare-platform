import {
  Home,
  Activity,
  UploadCloud,
  Users,
  PhoneCall,
  HeartPulse,
  ShieldPlus,
  LogOut,
} from 'lucide-react';

export default function Sidebar({
  activePage,
  onSelectPage,
  collapsed,
  onLogout,
  t,
}) {
  const navItems = [
    { id: 'home', label: t('nav.home'), icon: Home },
    { id: 'symptoms', label: t('nav.symptomAnalysis'), icon: Activity },
    { id: 'upload', label: t('nav.uploadReport'), icon: UploadCloud },
    { id: 'family', label: t('nav.familyCare'), icon: Users },
    { id: 'sos', label: t('nav.sos'), icon: PhoneCall, isSos: true },
  ];

  return (
    <aside
      className={`${
        collapsed ? 'w-20' : 'w-64'
      } shrink-0 bg-gradient-to-b from-[#4C1D95] via-[#3B0764] to-[#2E1065] text-white flex flex-col justify-between transition-all duration-300 shadow-xl z-20`}
    >
      <div>
        {/* Brand */}
        <div className="px-5 py-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-400 to-fuchsia-500 flex items-center justify-center shadow-md shrink-0">
            <HeartPulse className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div>
              <div className="font-bold text-lg leading-none">{t('appName')}</div>
              <div className="text-xs text-purple-200 mt-0.5">{t('appSub')}</div>
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="px-3 space-y-1.5 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectPage(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? item.isSos
                      ? 'bg-gradient-to-r from-rose-500 to-purple-600 text-white shadow-lg shadow-rose-900/30'
                      : 'bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-lg shadow-purple-950/40'
                    : item.isSos
                    ? 'bg-rose-500/20 text-rose-100 hover:bg-rose-500/30'
                    : 'text-purple-100/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Tagline + Logout */}
      <div className="p-4 space-y-3 border-t border-white/10">
        {!collapsed && (
          <div className="flex flex-col items-center text-center py-3 px-2 rounded-2xl bg-white/5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-400/30 to-fuchsia-400/30 border border-white/20 flex items-center justify-center mb-2">
              <ShieldPlus className="w-5 h-5 text-purple-200" />
            </div>
            <p className="text-xs text-purple-200 font-medium leading-snug">
              {t('tagline')}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-purple-100 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>{t('nav.logout')}</span>}
        </button>
      </div>
    </aside>
  );
}
