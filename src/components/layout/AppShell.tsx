import { Settings } from 'lucide-react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useVitals } from '../../hooks/useVitals';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { BottomTabs } from './BottomTabs';
import { Brand } from './Brand';
import { ReadingsSynchronizer } from './ReadingsSynchronizer';
import { Sidebar } from './Sidebar';
import { BandConnection } from './BandConnection';

/** Keeps navigation and device subscriptions mounted while Outlet swaps the active page. */
export function AppShell() {
  const { lastEvent } = useVitals();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (lastEvent?.type === 'fall-detected' && location.pathname !== '/sos') navigate('/sos');
  }, [navigate, location.pathname, lastEvent?.recordedAt]);

  return <div className="app-frame">
    <ReadingsSynchronizer />
    <Sidebar />
    <div className="main-column">
      <header className="topbar">
        <Brand compact />
        <BandConnection />
        <Link className="avatar-link" to="/settings" aria-label="Open settings">
          <Avatar><AvatarFallback><Settings size={17} /></AvatarFallback></Avatar>
        </Link>
      </header>
      <main className="page-content"><Outlet /></main>
    </div>
    <BottomTabs />
  </div>;
}
