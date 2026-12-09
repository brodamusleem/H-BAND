import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { useSettingsStore } from './lib/settings-store';
import { Alerts } from './pages/Alerts';
import { History } from './pages/History';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { MetricDetail } from './pages/MetricDetail';
import { AuthCallback } from './pages/AuthCallback';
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
    <Route path="/auth/callback" element={<AuthCallback />} />
    <Route path="/" element={<AppShell />}>
      <Route index element={<Home />} />
      <Route path="metric/:metric" element={<MetricDetail />} />
      <Route path="history" element={<History />} />
      <Route path="sos" element={<Sos />} />
      <Route path="alerts" element={<Alerts />} />
      <Route path="settings" element={<Settings />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
