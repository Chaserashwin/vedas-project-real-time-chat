import ChatHeader from '../components/ChatHeader.jsx';
import ErrorBanner from '../components/ErrorBanner.jsx';
import LoginForm from '../components/LoginForm.jsx';
import MessageInput from '../components/MessageInput.jsx';
import MessageList from '../components/MessageList.jsx';
import ReconnectNotice from '../components/ReconnectNotice.jsx';
import TypingIndicator from '../components/TypingIndicator.jsx';
import { useChat } from '../hooks/useChat.js';

const ChatPage = () => {
  const {
    clearError,
    error,
    loading,
    messages,
    messageStatuses,
    reconnectNotice,
    sendMessage,
    sending,
    setTypingState,
    typingUsers,
    username
  } = useChat();

  if (!username) {
    return <LoginForm />;
  }

  return (
    <main className="appShell">
      <section className="chatSurface" aria-label="Realtime chat">
        <ChatHeader />
        <div className="chatNotices" aria-live="polite">
          <ErrorBanner message={error} onDismiss={clearError} />
          <ReconnectNotice message={reconnectNotice} />
        </div>
        <MessageList loading={loading} messages={messages} statuses={messageStatuses} username={username} />
        <TypingIndicator users={typingUsers} />
        <MessageInput disabled={false} onSend={sendMessage} onTyping={setTypingState} sending={sending} />
      </section>
    </main>
  );
};

export default ChatPage;
