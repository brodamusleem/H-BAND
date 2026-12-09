import { NavLink } from 'react-router-dom';
import { appDestinations } from './navigation';

/** Renders the five touch-friendly mobile destinations with a raised SOS action. */
export function BottomTabs() {
  return <nav className="mobile-tabs" aria-label="Main navigation">{appDestinations.map(({ label, path, icon: Icon, emergency }) => <NavLink
    key={path}
    to={path}
    end={path === '/'}
    aria-label={label}
    className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}${emergency ? ' nav-emergency' : ''}`}
  >
    <span className="nav-icon"><Icon size={20} strokeWidth={2} /></span>
    <span className="nav-label">{label}</span>
  </NavLink>)}</nav>;
}
