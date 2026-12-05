import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { useSettingsStore } from './lib/settings-store';
import { Alerts } from './pages/Alerts';
import { History } from './pages/History';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { MetricDetail } from './pages/MetricDetail';
import { Onboarding } from './pages/Onboarding';
import { Register } from './pages/Register';
import { Settings } from './pages/Settings';
import { Sos } from './pages/Sos';

/** Maps H-Band destinations to the responsive shell and applies the saved color theme. */
export default function App() {
  const darkMode = useSettingsStore((state) => state.darkMode);

  useEffect(() => { document.documentElement.classList.toggle('dark', darkMode); }, [darkMode]);

  return <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/onboarding" element={<Onboarding />} />
    <Route path="/" element={<AppShell><Home /></AppShell>} />
    <Route path="/metric/:metric" element={<AppShell><MetricDetail /></AppShell>} />
    <Route path="/history" element={<AppShell><History /></AppShell>} />
    <Route path="/sos" element={<AppShell><Sos /></AppShell>} />
    <Route path="/alerts" element={<AppShell><Alerts /></AppShell>} />
    <Route path="/settings" element={<AppShell><Settings /></AppShell>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
