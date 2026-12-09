import { useState } from 'react';
import { HeartPulse, Lock, Mail, User, Globe, Sparkles, Stethoscope } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';

export default function AuthPage({ lang, setLang, t, onAuthenticated }) {
  const [portalRole, setPortalRole] = useState('patient'); // 'patient' | 'doctor'
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (mode === 'login') {
        const { data, error: authErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (authErr) throw authErr;
        onAuthenticated({
          email: data.user?.email || email,
          name: data.user?.user_metadata?.full_name || email.split('@')[0],
          role: portalRole,
          isDemo: false,
        });
      } else if (mode === 'register') {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName, role: portalRole } },
        });
        if (signUpErr) throw signUpErr;
        if (data.session) {
          onAuthenticated({
            email: data.user?.email || email,
            name: fullName || email.split('@')[0],
            role: portalRole,
            isDemo: false,
          });
        } else {
          setMessage('Registration successful! Please check your email to confirm, or use Demo Sign In.');
          setMode('login');
        }
      } else if (mode === 'forgot') {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email);
        if (resetErr) throw resetErr;
        setMessage('Password reset instructions sent to your email.');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (role = portalRole) => {
    onAuthenticated({
      email: role === 'doctor' ? 'doctor@caretake.portal' : 'user@caretake.portal',
      name: role === 'doctor' ? 'Dr. Ananya Sharma' : 'User',
      role,
      isDemo: true,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F3FF] via-white to-[#EDE9FE] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl shadow-purple-900/10 overflow-hidden grid md:grid-cols-2 border border-purple-100">
        {/* Left Brand Panel */}
        <div className="bg-gradient-to-b from-[#4C1D95] via-[#3B0764] to-[#2E1065] text-white p-8 md:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-400 to-fuchsia-500 flex items-center justify-center shadow-lg">
                <HeartPulse className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-xl font-bold leading-tight">{t('appName')}</div>
                <div className="text-xs text-purple-200 font-medium">{t('appSub')}</div>
              </div>
            </div>

            <h1 className="text-3xl font-bold leading-snug mb-4">
              {t('tagline')}
            </h1>
            <p className="text-purple-200 text-sm leading-relaxed">
              Monitor your personal vitals, analyze symptoms with clinical rules, store doctor-uploaded medical reports in Supabase, and prioritize family care by health risk.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 flex items-center justify-between text-xs text-purple-200">
            <span>Multi-language • Supabase • Spring Boot</span>
            <div className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="bg-white/10 text-white rounded-lg px-2 py-1 text-xs border border-white/20 outline-none"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="text-slate-900">
                    {l.native}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Right Auth Form */}
        <div className="p-8 md:p-10 flex flex-col justify-center">
          {/* Role Switcher: Patient / Family vs Doctor Portal */}
          <div className="grid grid-cols-2 gap-2 bg-purple-100/70 p-1 rounded-xl mb-4">
            <button
              type="button"
              onClick={() => setPortalRole('patient')}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                portalRole === 'patient'
                  ? 'bg-gradient-to-r from-violet-600 to-purple-700 text-white shadow-sm'
                  : 'text-purple-900 hover:bg-white/60'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Patient / Family
            </button>
            <button
              type="button"
              onClick={() => setPortalRole('doctor')}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                portalRole === 'doctor'
                  ? 'bg-gradient-to-r from-violet-600 to-purple-700 text-white shadow-sm'
                  : 'text-purple-900 hover:bg-white/60'
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5" />
              Doctor Portal
            </button>
          </div>

          <div className="flex gap-2 bg-purple-50 p-1 rounded-xl mb-6">
            {['login', 'register', 'forgot'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setMode(tab);
                  setError(null);
                  setMessage(null);
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
                  mode === tab
                    ? 'bg-white text-purple-700 shadow-sm'
                    : 'text-slate-500 hover:text-purple-700'
                }`}
              >
                {tab === 'login'
                  ? t('auth.signIn')
                  : tab === 'register'
                  ? t('auth.register')
                  : t('auth.forgotPassword')}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  {t('auth.fullName')}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-purple-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-purple-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none text-sm"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {t('auth.email')}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-purple-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-purple-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none text-sm"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  {t('auth.password')}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-purple-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-purple-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none text-sm"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 text-white font-semibold text-sm shadow-md shadow-purple-500/25 hover:opacity-95 transition disabled:opacity-60 cursor-pointer"
            >
              {loading
                ? '...'
                : mode === 'login'
                ? t('auth.signIn')
                : mode === 'register'
                ? t('auth.register')
                : t('auth.forgotPassword')}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-purple-100" />
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">or</span>
            <div className="h-px flex-1 bg-purple-100" />
          </div>

          <div className="grid sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin('patient')}
              className="w-full py-2.5 px-3 rounded-xl border-2 border-purple-200 bg-purple-50/70 text-purple-700 font-semibold text-xs hover:bg-purple-100 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Demo Patient
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('doctor')}
              className="w-full py-2.5 px-3 rounded-xl border-2 border-violet-300 bg-violet-50 text-violet-800 font-semibold text-xs hover:bg-violet-100 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Stethoscope className="w-3.5 h-3.5" />
              Demo Doctor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
