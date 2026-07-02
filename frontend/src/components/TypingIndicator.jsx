const TypingIndicator = ({ users }) => {
  if (users.length === 0) {
    return <div className="typingIndicator" aria-live="polite" />;
  }

  const label =
    users.length === 1 ? `${users[0]} is typing` : `${users.slice(0, 2).join(', ')} are typing`;

  return (
    <div className="typingIndicator active" aria-live="polite">
      <span>{label}</span>
      <span className="typingDots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </div>
  );
};

export default TypingIndicator;

