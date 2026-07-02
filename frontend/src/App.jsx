import { Navigate, Route, Routes } from 'react-router-dom';
import { ChatProvider } from './context/ChatContext.jsx';
import ChatPage from './pages/ChatPage.jsx';

const App = () => (
  <ChatProvider>
    <Routes>
      <Route path="/" element={<ChatPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </ChatProvider>
);

export default App;

