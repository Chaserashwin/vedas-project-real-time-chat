import { LogIn, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useChat } from '../hooks/useChat.js';

const LoginForm = () => {
  const { error, login, clearError } = useChat();
  const [name, setName] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    login(name);
  };

  return (
    <main className="loginScreen">
      <section className="loginPanel" aria-labelledby="login-title">
        <div className="loginIcon" aria-hidden="true">
          <UserRound size={34} />
        </div>
        <h1 id="login-title">Join Realtime Chat</h1>
        <p>Pick a display name to enter the shared chat room.</p>

        {error && (
          <button className="loginError" type="button" onClick={clearError}>
            {error}
          </button>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <input
            autoComplete="nickname"
            autoFocus
            id="username"
            maxLength={32}
            minLength={2}
            onChange={(event) => setName(event.target.value)}
            required
            type="text"
            value={name}
          />
          <button className="primaryButton" disabled={name.trim().length < 2} type="submit">
            <LogIn size={18} aria-hidden="true" />
            Enter chat
          </button>
        </form>
      </section>
    </main>
  );
};

export default LoginForm;
