import { Toaster as SonnerToaster, type ToasterProps } from 'sonner';

/** Configures Sonner notifications with H-Band's light/dark surface tokens. */
export function Toaster(props: ToasterProps) {
  return <SonnerToaster theme="system" className="toaster" toastOptions={{ classNames: { toast: 'ui-toast', title: 'ui-toast-title', description: 'ui-toast-description' } }} {...props} />;
}
