import { AlertCircle, X } from 'lucide-react';

const ErrorBanner = ({ message, onDismiss }) => {
  if (!message) {
    return null;
  }

  return (
    <div className="errorBanner" role="alert">
      <AlertCircle size={18} aria-hidden="true" />
      <span>{message}</span>
      <button aria-label="Dismiss error" className="iconButton" type="button" title="Dismiss error" onClick={onDismiss}>
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
};

export default ErrorBanner;
