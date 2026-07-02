import { RefreshCw } from 'lucide-react';

const ReconnectNotice = ({ message }) => {
  if (!message) {
    return null;
  }

  return (
    <div className="reconnectNotice" role="status" aria-live="polite">
      <RefreshCw size={16} aria-hidden="true" />
      {message}
    </div>
  );
};

export default ReconnectNotice;

