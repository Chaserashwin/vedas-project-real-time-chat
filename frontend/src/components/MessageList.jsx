import { useAutoScroll } from '../hooks/useAutoScroll.js';
import EmptyState from './EmptyState.jsx';
import LoadingState from './LoadingState.jsx';
import MessageBubble from './MessageBubble.jsx';

const MessageList = ({ loading, messages, statuses, username }) => {
  const endRef = useAutoScroll([messages.length, loading]);

  if (loading) {
    return (
      <section className="messageList">
        <LoadingState />
      </section>
    );
  }

  return (
    <section className="messageList" aria-label="Chat messages" aria-live="polite" aria-relevant="additions" role="log">
      {messages.length === 0 ? (
        <EmptyState />
      ) : (
        messages.map((message) => (
          <MessageBubble key={message.id} message={message} status={statuses[message.id]} username={username} />
        ))
      )}
      <div ref={endRef} />
    </section>
  );
};

export default MessageList;
