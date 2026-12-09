import { Bell, ChartLine, House, Settings, Siren, type LucideIcon } from 'lucide-react';

/** Describes a primary app destination and its navigation icon. */
export interface NavDestination {
  label: string;
  path: string;
  icon: LucideIcon;
  emergency?: boolean;
}

/** Defines the five destinations shared by desktop and mobile navigation. */
export const appDestinations: NavDestination[] = [
  { label: 'Home', path: '/', icon: House },
  { label: 'History', path: '/history', icon: ChartLine },
  { label: 'SOS', path: '/sos', icon: Siren, emergency: true },
  { label: 'Alerts', path: '/alerts', icon: Bell },
  { label: 'Settings', path: '/settings', icon: Settings },
];
