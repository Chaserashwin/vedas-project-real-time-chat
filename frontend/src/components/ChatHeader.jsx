import { LogOut, UsersRound } from 'lucide-react';
import { useChat } from '../hooks/useChat.js';
import ConnectionStatus from './ConnectionStatus.jsx';

const ChatHeader = () => {
  const { connectionStatus, logout, onlineUsers, username } = useChat();

  return (
    <header className="chatHeader">
      <div className="chatTitleGroup">
        <div className="chatMark" aria-hidden="true">
          RC
        </div>
        <div className="chatTitleText">
          <h1>Realtime Chat</h1>
          <p>{username}</p>
        </div>
      </div>

      <div className="headerActions">
        <ConnectionStatus status={connectionStatus} />
        <span
          aria-label={`${onlineUsers.length} user${onlineUsers.length === 1 ? '' : 's'} online`}
          className="onlineCount"
          title={`${onlineUsers.length} user${onlineUsers.length === 1 ? '' : 's'} online`}
        >
          <UsersRound size={16} aria-hidden="true" />
          {onlineUsers.length}
        </span>
        <button aria-label="Log out" className="iconButton logoutButton" type="button" title="Log out" onClick={logout}>
          <LogOut size={19} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};

export default ChatHeader;
