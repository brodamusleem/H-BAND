import { NavLink } from 'react-router-dom';
import { Brand } from './Brand';
import { appDestinations } from './navigation';

/** Renders desktop navigation with the active destination marked in teal. */
export function Sidebar() {
  return <aside className="desktop-sidebar">
    <Brand />
    <nav aria-label="Main navigation">{appDestinations.map(({ label, path, icon: Icon, emergency }) => <NavLink
      key={path}
      to={path}
      end={path === '/'}
      className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}${emergency ? ' nav-emergency' : ''}`}
    >
      <span className="nav-icon"><Icon size={19} strokeWidth={2} /></span>
      <span className="nav-label">{label}</span>
    </NavLink>)}</nav>
  </aside>;
}
