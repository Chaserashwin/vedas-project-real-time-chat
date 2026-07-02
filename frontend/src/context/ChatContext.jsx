import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchMessages, sendMessage as sendMessageRequest } from '../api/messages.js';
import { createLocalMessage, normalizeMessage, upsertMessage } from '../services/message.service.js';
import { disconnectSocket, getSocket } from '../socket/client.js';
import { SOCKET_EVENTS } from '../socket/events.js';
import { clearStoredUsername, getStoredUsername, storeUsername } from '../utils/storage.js';

export const ChatContext = createContext(null);

const removeTypingUser = (users, username) => users.filter((user) => user !== username);

export const ChatProvider = ({ children }) => {
  const [username, setUsername] = useState(getStoredUsername);
  const [messages, setMessages] = useState([]);
  const [messageStatuses, setMessageStatuses] = useState({});
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [reconnectNotice, setReconnectNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const typingTimeoutsRef = useRef(new Map());
  const hadConnectionRef = useRef(false);

  const clearError = useCallback(() => setError(''), []);

  const login = useCallback((name) => {
    const cleanName = name.trim();

    if (cleanName.length < 2) {
      setError('Choose a username with at least 2 characters.');
      return false;
    }

    storeUsername(cleanName);
    setUsername(cleanName);
    setError('');
    return true;
  }, []);

  const logout = useCallback(() => {
    clearStoredUsername();
    disconnectSocket();
    setUsername('');
    setMessages([]);
    setMessageStatuses({});
    setOnlineUsers([]);
    setTypingUsers([]);
    setConnectionStatus('disconnected');
  }, []);

  const loadMessages = useCallback(async () => {
    if (!username) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const history = await fetchMessages();
      setMessages(history.map((message) => normalizeMessage(message)));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [username]);

  const sendMessage = useCallback(
    async (text) => {
      const cleanMessage = text.trim();

      if (!cleanMessage || !username) {
        return;
      }

      const tempMessage = createLocalMessage({ username, message: cleanMessage });
      const tempId = tempMessage.id;

      setMessages((current) => [...current, tempMessage]);
      setMessageStatuses((current) => ({
        ...current,
        [tempId]: { state: 'sending', delivered: false, read: false }
      }));
      setSending(true);
      setError('');

      try {
        const savedMessage = normalizeMessage(await sendMessageRequest({ username, message: cleanMessage }), {
          localStatus: 'sent'
        });

        setMessages((current) => upsertMessage(current.filter((message) => message.id !== tempId), savedMessage));
        setMessageStatuses((current) => {
          const next = { ...current };
          delete next[tempId];
          next[savedMessage.id] = {
            ...next[savedMessage.id],
            state: 'delivered',
            delivered: true,
            read: next[savedMessage.id]?.read || false
          };
          return next;
        });
      } catch (requestError) {
        setMessages((current) =>
          current.map((message) => (message.id === tempId ? { ...message, localStatus: 'failed' } : message))
        );
        setMessageStatuses((current) => ({
          ...current,
          [tempId]: { state: 'failed', delivered: false, read: false }
        }));
        setError(requestError.message);
      } finally {
        setSending(false);
      }
    },
    [username]
  );

  const setTypingState = useCallback(
    (isTyping) => {
      if (!username) {
        return;
      }

      const socket = getSocket();
      socket.emit(isTyping ? SOCKET_EVENTS.TYPING : SOCKET_EVENTS.STOP_TYPING, { username });
    },
    [username]
  );

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    if (!username) {
      return undefined;
    }

    const socket = getSocket();

    const joinChat = () => {
      socket.emit(SOCKET_EVENTS.JOIN, { username }, (response) => {
        if (!response?.success) {
          setError(response?.message || 'Unable to join chat.');
        }
      });
    };

    const showReconnectNotice = (message) => {
      setReconnectNotice(message);
      window.setTimeout(() => setReconnectNotice(''), 3500);
    };

    const handleConnect = () => {
      setConnectionStatus('connected');
      joinChat();

      if (hadConnectionRef.current) {
        showReconnectNotice('Connection restored.');
      }

      hadConnectionRef.current = true;
    };

    const handleDisconnect = () => {
      setConnectionStatus('reconnecting');
    };

    const handleConnectError = (socketError) => {
      setConnectionStatus('offline');
      setError(`Socket connection failed: ${socketError.message}`);
    };

    const handleReceiveMessage = (payload) => {
      const incoming = normalizeMessage(payload.message || payload);

      setMessages((current) => upsertMessage(current, incoming));
      setMessageStatuses((current) => ({
        ...current,
        [incoming.id]: {
          ...current[incoming.id],
          state: 'delivered',
          delivered: true,
          read: current[incoming.id]?.read || false
        }
      }));

      if (incoming.username !== username) {
        socket.emit(SOCKET_EVENTS.MESSAGE_READ, { messageId: incoming.id, username });
      }
    };

    const handleOnlineUsers = (payload) => {
      setOnlineUsers(payload.users || []);
    };

    const handleTyping = (payload) => {
      if (!payload.username || payload.username === username) {
        return;
      }

      setTypingUsers((current) => (current.includes(payload.username) ? current : [...current, payload.username]));

      const existingTimeout = typingTimeoutsRef.current.get(payload.username);
      window.clearTimeout(existingTimeout);
      typingTimeoutsRef.current.set(
        payload.username,
        window.setTimeout(() => {
          setTypingUsers((current) => removeTypingUser(current, payload.username));
          typingTimeoutsRef.current.delete(payload.username);
        }, 2500)
      );
    };

    const handleStopTyping = (payload) => {
      if (!payload.username) {
        return;
      }

      window.clearTimeout(typingTimeoutsRef.current.get(payload.username));
      typingTimeoutsRef.current.delete(payload.username);
      setTypingUsers((current) => removeTypingUser(current, payload.username));
    };

    const handleDelivered = (payload) => {
      setMessageStatuses((current) => ({
        ...current,
        [payload.messageId]: {
          ...current[payload.messageId],
          state: current[payload.messageId]?.read ? 'read' : 'delivered',
          delivered: true,
          deliveredAt: payload.deliveredAt
        }
      }));
    };

    const handleRead = (payload) => {
      if (payload.username === username) {
        return;
      }

      setMessageStatuses((current) => ({
        ...current,
        [payload.messageId]: {
          ...current[payload.messageId],
          state: 'read',
          delivered: true,
          read: true,
          readAt: payload.readAt
        }
      }));
    };

    const handleSocketError = (payload) => {
      setError(payload.message || 'A realtime connection error occurred.');
    };

    const handleReconnectAttempt = () => {
      setConnectionStatus('reconnecting');
    };

    const handleReconnect = () => {
      setConnectionStatus('connected');
      joinChat();
      showReconnectNotice('Reconnected to realtime updates.');
    };

    socket.on(SOCKET_EVENTS.CONNECT, handleConnect);
    socket.on(SOCKET_EVENTS.DISCONNECT, handleDisconnect);
    socket.on(SOCKET_EVENTS.CONNECT_ERROR, handleConnectError);
    socket.on(SOCKET_EVENTS.RECEIVE_MESSAGE, handleReceiveMessage);
    socket.on(SOCKET_EVENTS.ONLINE_USERS, handleOnlineUsers);
    socket.on(SOCKET_EVENTS.TYPING, handleTyping);
    socket.on(SOCKET_EVENTS.STOP_TYPING, handleStopTyping);
    socket.on(SOCKET_EVENTS.MESSAGE_DELIVERED, handleDelivered);
    socket.on(SOCKET_EVENTS.MESSAGE_READ, handleRead);
    socket.on(SOCKET_EVENTS.SOCKET_ERROR, handleSocketError);
    socket.io.on('reconnect_attempt', handleReconnectAttempt);
    socket.io.on('reconnect', handleReconnect);

    if (socket.connected) {
      handleConnect();
    } else {
      setConnectionStatus('connecting');
      socket.connect();
    }

    return () => {
      socket.emit(SOCKET_EVENTS.STOP_TYPING, { username });
      socket.off(SOCKET_EVENTS.CONNECT, handleConnect);
      socket.off(SOCKET_EVENTS.DISCONNECT, handleDisconnect);
      socket.off(SOCKET_EVENTS.CONNECT_ERROR, handleConnectError);
      socket.off(SOCKET_EVENTS.RECEIVE_MESSAGE, handleReceiveMessage);
      socket.off(SOCKET_EVENTS.ONLINE_USERS, handleOnlineUsers);
      socket.off(SOCKET_EVENTS.TYPING, handleTyping);
      socket.off(SOCKET_EVENTS.STOP_TYPING, handleStopTyping);
      socket.off(SOCKET_EVENTS.MESSAGE_DELIVERED, handleDelivered);
      socket.off(SOCKET_EVENTS.MESSAGE_READ, handleRead);
      socket.off(SOCKET_EVENTS.SOCKET_ERROR, handleSocketError);
      socket.io.off('reconnect_attempt', handleReconnectAttempt);
      socket.io.off('reconnect', handleReconnect);
      typingTimeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
      typingTimeoutsRef.current.clear();
    };
  }, [username]);

  const value = useMemo(
    () => ({
      clearError,
      connectionStatus,
      error,
      loadMessages,
      login,
      logout,
      messages,
      messageStatuses,
      onlineUsers,
      reconnectNotice,
      sendMessage,
      sending,
      setTypingState,
      loading,
      typingUsers,
      username
    }),
    [
      clearError,
      connectionStatus,
      error,
      loadMessages,
      login,
      logout,
      messages,
      messageStatuses,
      onlineUsers,
      reconnectNotice,
      sendMessage,
      sending,
      setTypingState,
      loading,
      typingUsers,
      username
    ]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
