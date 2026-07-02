import { Check, CheckCheck } from 'lucide-react';
import { formatMessageTime } from '../utils/date.js';

const getStatusLabel = (message, status) => {
  if (message.localStatus === 'failed' || status?.state === 'failed') {
    return 'Not sent';
  }

  if (message.localStatus === 'sending' || status?.state === 'sending') {
    return 'Sending';
  }

  if (status?.read) {
    return 'Read';
  }

  if (status?.delivered) {
    return 'Delivered';
  }

  return 'Sent';
};

const MessageBubble = ({ message, status, username }) => {
  const isOwnMessage = message.username === username;
  const statusLabel = getStatusLabel(message, status);

  return (
    <article className={`messageRow ${isOwnMessage ? 'ownMessage' : 'otherMessage'}`}>
      <div className="messageBubble">
        {!isOwnMessage && <div className="messageAuthor">{message.username}</div>}
        <p>{message.message}</p>
        <footer>
          <time dateTime={message.timestamp}>{formatMessageTime(message.timestamp)}</time>
          {isOwnMessage && (
            <span className={`receipt ${statusLabel.toLowerCase().replace(' ', '-')}`} title={statusLabel}>
              {statusLabel === 'Read' || statusLabel === 'Delivered' ? (
                <CheckCheck size={15} aria-hidden="true" />
              ) : (
                <Check size={15} aria-hidden="true" />
              )}
              {statusLabel}
            </span>
          )}
        </footer>
      </div>
    </article>
  );
};

export default MessageBubble;

