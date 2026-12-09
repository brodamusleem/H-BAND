import { Bluetooth, BluetoothConnected, BluetoothOff, LoaderCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../ui/button';

interface BandGattServer {
  connected: boolean;
  disconnect(): void;
  connect(): Promise<BandGattServer>;
}

interface BandBluetoothDevice extends EventTarget {
  name?: string;
  gatt?: BandGattServer;
}

interface WebBluetoothApi {
  requestDevice(options: { acceptAllDevices: true }): Promise<BandBluetoothDevice>;
}

/** Lets the user discover and connect to a nearby Bluetooth Low Energy band. */
export function BandConnection() {
  const [device, setDevice] = useState<BandBluetoothDevice | null>(null);
  const [connecting, setConnecting] = useState(false);
  const activeDevice = useRef<BandBluetoothDevice | null>(null);
  const bluetooth = (navigator as Navigator & { bluetooth?: WebBluetoothApi }).bluetooth;

  /** Updates the connection state when the band disconnects outside the app. */
  function handleDisconnect(): void {
    setDevice(null);
    activeDevice.current = null;
    toast.warning('Band disconnected');
  }

  useEffect(() => {
    const current = activeDevice.current;
    if (!current) return;
    current.addEventListener('gattserverdisconnected', handleDisconnect);
    return () => current.removeEventListener('gattserverdisconnected', handleDisconnect);
  }, [device]);

  /** Opens the browser's Bluetooth picker and connects to the selected band. */
  async function connectBand(): Promise<void> {
    if (!bluetooth) {
      toast.error('Bluetooth is unavailable', { description: 'Use a Web Bluetooth compatible browser on a secure connection.' });
      return;
    }
    if (device?.gatt?.connected) {
      device.gatt.disconnect();
      setDevice(null);
      activeDevice.current = null;
      toast.info('Band disconnected');
      return;
    }
    setConnecting(true);
    try {
      const selected = await bluetooth.requestDevice({ acceptAllDevices: true });
      if (!selected.gatt) throw new Error('The selected device does not support Bluetooth LE connections.');
      await selected.gatt.connect();
      activeDevice.current = selected;
      setDevice(selected);
      toast.success('Band connected', { description: selected.name ?? 'Bluetooth connection established.' });
      toast.info('Live readings need the band protocol', { description: 'The app still needs this band’s Bluetooth service details to read its sensors.' });
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'NotFoundError') return;
      const message = error instanceof Error ? error.message : 'Could not connect to the selected Bluetooth device.';
      toast.error('Band connection failed', { description: message });
    } finally {
      setConnecting(false);
    }
  }

  const connected = Boolean(device?.gatt?.connected);
  const Icon = connecting ? LoaderCircle : connected ? BluetoothConnected : BluetoothOff;
  const status = connecting ? 'Searching for band…' : connected ? `Connected${device?.name ? ` · ${device.name}` : ''}` : 'Not connected';

  return <div className={`band-connection${connected ? ' band-connection-active' : ''}`}>
    <span className="band-connection-status" role="status"><Icon size={15} className={connecting ? 'status-spinning' : undefined} /><span>{status}</span></span>
    <Button variant="outline" size="sm" onClick={() => void connectBand()} disabled={connecting} aria-label={connected ? 'Disconnect band' : 'Connect to band'}>
      <Bluetooth size={15} /><span className="band-connection-button-label">{connecting ? 'Searching…' : connected ? 'Disconnect' : 'Connect to band'}</span>
    </Button>
  </div>;
}
