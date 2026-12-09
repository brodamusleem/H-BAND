import { Activity } from 'lucide-react';

/** Renders the H-Band wordmark with its teal activity mark. */
export function Brand({ compact = false }: { compact?: boolean }) {
  return <span className={`brand${compact ? ' brand-compact' : ''}`}>
    <span className="brand-icon"><Activity size={19} strokeWidth={2.4} /></span>
    <span>H-Band</span>
  </span>;
}
