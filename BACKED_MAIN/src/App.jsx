import { useState, useEffect } from 'react';
import { getTranslator } from './i18n/translations';
import { portalController } from './controller/portalController';
import { supabase } from './lib/supabase';
import AuthPage from './components/AuthPage';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import HomeDashboard from './components/HomeDashboard';
import FamilyCarePage from './components/family/FamilyCarePage';
import SymptomAnalysisPage from './components/SymptomAnalysisPage';
import UploadReportPage from './components/UploadReportPage';
import SosEmergencyPage from './components/SosEmergencyPage';
import DoctorPortalPage from './components/doctor/DoctorPortalPage';

export default function App() {
  const [user, setUser] = useState(null);
  const [lang, setLang] = useState('en');
  const [activePage, setActivePage] = useState('home'); // Default after login: Home (My Health)
  const [healthScope, setHealthScope] = useState('my'); // 'my' | 'family'
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [members, setMembers] = useState([]);
  const [reports, setReports] = useState([]);
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const t = getTranslator(lang);

  useEffect(() => {
    portalController.loadInitialData().then((data) => {
      setMembers(data.members);
      setReports(data.reports);
      setEmergencyContacts(data.emergencyContacts);
      setNotifications(data.notifications);
    });
  }, []);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore for demo session
    }
    setUser(null);
    setActivePage('home');
    setHealthScope('my');
  };

  const handleSwitchHealthScope = (scope) => {
    setHealthScope(scope);
    if (scope === 'my') {
      setActivePage('home');
    } else {
      setActivePage('family');
    }
  };

  const handleMarkAllRead = () => {
    const next = notifications.map((n) => ({ ...n, isRead: true }));
    setNotifications(next);
    portalController.persistNotifications(next);
  };

  const handleTriggerSosAlert = () => {
    const alertItem = {
      id: `notif-${Date.now()}`,
      title: 'SOS Emergency Alert Sent',
      message: `Emergency alert triggered at ${new Date().toLocaleTimeString()}.`,
      severity: 'CRITICAL',
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    const next = [alertItem, ...notifications];
    setNotifications(next);
    portalController.persistNotifications(next);
  };

  if (!user) {
    return (
      <AuthPage
        lang={lang}
        setLang={setLang}
        t={t}
        onAuthenticated={(u) => {
          setUser(u);
          setActivePage('home');
          setHealthScope('my');
        }}
      />
    );
  }

  if (user.role === 'doctor') {
    return (
      <DoctorPortalPage
        user={user}
        members={members}
        setMembers={setMembers}
        reports={reports}
        lang={lang}
        setLang={setLang}
        onLogout={handleLogout}
        t={t}
      />
    );
  }

  const selfMember = members.find((m) => m.isSelf) || members[0];
  const criticalCount = members.filter((m) => m.riskLevel === 'CRITICAL').length;

  const pageMeta = {
    home: { title: t('topbar.myHealth'), sub: '' },
    symptoms: { title: t('symptomPage.title'), sub: t('symptomPage.subtitle') },
    upload: { title: t('uploadPage.title'), sub: t('uploadPage.subtitle') },
    family: { title: t('family.title'), sub: t('family.subtitle') },
    sos: { title: t('sosPage.title'), sub: t('sosPage.subtitle') },
  }[activePage];

  return (
    <div className="min-h-screen flex bg-[#F5F3FF]">
      <Sidebar
        activePage={activePage}
        onSelectPage={(page) => {
          setActivePage(page);
          if (page === 'home') setHealthScope('my');
          if (page === 'family') setHealthScope('family');
        }}
        collapsed={sidebarCollapsed}
        onLogout={handleLogout}
        t={t}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          pageTitle={pageMeta?.title || t('topbar.myHealth')}
          pageSubtitle={pageMeta?.sub}
          onToggleSidebar={() => setSidebarCollapsed((v) => !v)}
          healthScope={healthScope}
          onSwitchHealthScope={handleSwitchHealthScope}
          selfMember={selfMember}
          criticalCount={criticalCount}
          lang={lang}
          setLang={setLang}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          t={t}
        />

        <main className="flex-1 p-4 md:p-7 overflow-y-auto">
          {activePage === 'home' && (
            <HomeDashboard
              user={user}
              selfMember={selfMember}
              reports={reports}
              onNavigate={setActivePage}
              t={t}
            />
          )}

          {activePage === 'family' && (
            <FamilyCarePage
              members={members}
              setMembers={setMembers}
              reports={reports}
              onNavigate={setActivePage}
              t={t}
            />
          )}

          {activePage === 'symptoms' && (
            <SymptomAnalysisPage
              members={members}
              setMembers={setMembers}
              onNavigate={setActivePage}
              t={t}
            />
          )}

          {activePage === 'upload' && (
            <UploadReportPage
              reports={reports}
              setReports={setReports}
              lang={lang}
              t={t}
            />
          )}

          {activePage === 'sos' && (
            <SosEmergencyPage
              members={members}
              emergencyContacts={emergencyContacts}
              onTriggerAlert={handleTriggerSosAlert}
              t={t}
            />
          )}
        </main>
      </div>
    </div>
  );
}
