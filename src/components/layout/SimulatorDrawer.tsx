import { FlaskConical, Siren } from 'lucide-react';
import { toast } from 'sonner';
import { useVitals } from '../../hooks/useVitals';
import { Button } from '../ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '../ui/sheet';

/** Exposes simulator-only controls through the source capability returned by useVitals. */
export function SimulatorDrawer() {
  const { canSimulateFall, simulateFall } = useVitals();
  if (!canSimulateFall) return null;
  return <Sheet>
    <SheetTrigger asChild><Button variant="outline" size="sm"><FlaskConical size={15} /> Device demo</Button></SheetTrigger>
    <SheetContent side="right" aria-describedby="simulator-description">
      <SheetHeader><SheetTitle>Device demo</SheetTitle><SheetDescription id="simulator-description">Try the safety flow with a simulated device event.</SheetDescription></SheetHeader>
      <div className="simulator-panel"><div className="simulator-panel-icon"><Siren size={20} /></div><h3>Fall detection</h3><p>Start a 30-second safety check and confirm whether the wearer is okay.</p><Button variant="destructive" onClick={() => { simulateFall(); toast.warning('Fall detected', { description: 'The safety countdown has started.' }); }}><Siren size={16} /> Simulate fall detection</Button></div>
      <p className="simulator-disclaimer">Demo only. It will not contact emergency services.</p>
    </SheetContent>
  </Sheet>;
}
