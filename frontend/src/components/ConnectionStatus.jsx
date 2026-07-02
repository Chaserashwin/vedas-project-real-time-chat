import { RefreshCw, Wifi, WifiOff } from 'lucide-react';

const statusMeta = {
  connected: {
    className: 'connected',
    label: 'Connected',
    icon: Wifi
  },
  connecting: {
    className: 'connecting',
    label: 'Connecting',
    icon: RefreshCw
  },
  reconnecting: {
    className: 'connecting',
    label: 'Reconnecting',
    icon: RefreshCw
  },
  offline: {
    className: 'offline',
    label: 'Offline',
    icon: WifiOff
  },
  disconnected: {
    className: 'offline',
    label: 'Disconnected',
    icon: WifiOff
  }
};

const ConnectionStatus = ({ status }) => {
  const meta = statusMeta[status] || statusMeta.disconnected;
  const Icon = meta.icon;

  return (
    <span className={`connectionStatus ${meta.className}`} title={`Socket status: ${meta.label}`}>
      <Icon size={16} aria-hidden="true" />
      {meta.label}
    </span>
  );
};

export default ConnectionStatus;

