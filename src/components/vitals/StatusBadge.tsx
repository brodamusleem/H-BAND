import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react';
import type { VitalStatus } from '../../lib/thresholds';
import { getStatusLabel } from '../../lib/thresholds';
import { Badge } from '../ui/badge';

/** Pairs every health status color with a matching icon and visible text label. */
export function StatusBadge({ status }: { status: VitalStatus }) {
  const Icon = status === 'normal' ? CircleCheck : status === 'warning' ? TriangleAlert : CircleAlert;
  return <Badge variant={status} className="status-badge"><Icon size={14} aria-hidden="true" /><span>{getStatusLabel(status)}</span></Badge>;
}
