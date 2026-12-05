import { Activity, Bell, ChartNoAxesCombined, House, Settings, Siren } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useVitals } from '../../hooks/useVitals';
import { ReadingsSynchronizer } from './ReadingsSynchronizer';

const destinations = [
  { label: 'Home', path: '/', icon: House },
  { label: 'History', path: '/history', icon: ChartNoAxesCombined },
  { label: 'SOS', path: '/sos', icon: Siren, emergency: true },
  { label: 'Alerts', path: '/alerts', icon: Bell },
  { label: 'Settings', path: '/settings', icon: Settings },
] as const;

/** Wraps routed content in the responsive desktop sidebar and mobile navigation. */
export function AppShell({ children }: { children: ReactNode }) {
  const { data, loading, error } = useVitals();
  const deviceStatus = error ? 'Connection unavailable' : loading ? 'Connecting to device' : data?.connected ? 'Device connected' : 'Device disconnected';
  return <div className="app-frame">
    <aside className="desktop-sidebar"><Brand /><nav aria-label="Main navigation">{destinations.map((item) => <NavItem key={item.label} {...item} />)}</nav><div className="sidebar-footer"><span className={`connection-dot${error ? ' connection-dot-error' : ''}`} />{deviceStatus}</div></aside>
    <div className="main-column"><ReadingsSynchronizer /><header className="topbar"><Brand compact /><div className="topbar-status"><span className={`connection-dot${error ? ' connection-dot-error' : ''}`} /> {deviceStatus}</div><NavLink to="/settings" className="avatar-button" aria-label="Open settings">A</NavLink></header><main className="page-content">{children}</main></div>
    <nav className="mobile-tabs" aria-label="Main navigation">{destinations.map((item) => <NavItem key={item.label} {...item} />)}</nav>
  </div>;
}

/** Renders the H-Band wordmark with a compact treatment for mobile headers. */
function Brand({ compact = false }: { compact?: boolean }) {
  return <div className={`brand ${compact ? 'brand-compact' : ''}`}><span className="brand-icon"><Activity size={19} strokeWidth={2.2} /></span><span>H-Band</span></div>;
}

/** Renders one icon-and-label route link and highlights its current destination. */
function NavItem({ label, path, icon: Icon, emergency = false }: { label: string; path: string; icon: typeof House; emergency?: boolean }) {
  return <NavLink to={path} end={path === '/'} className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}${emergency ? ' nav-emergency' : ''}`} aria-label={label}>
    <span className="nav-icon"><Icon size={emergency ? 22 : 20} strokeWidth={emergency ? 2.3 : 1.9} /></span><span className="nav-label">{label}</span>
  </NavLink>;
}
