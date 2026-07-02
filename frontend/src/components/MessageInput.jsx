import { SendHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const MessageInput = ({ disabled, onSend, onTyping, sending }) => {
  const [value, setValue] = useState('');
  const textareaRef = useRef(null);
  const typingTimerRef = useRef(null);

  const stopTypingSoon = () => {
    window.clearTimeout(typingTimerRef.current);
    typingTimerRef.current = window.setTimeout(() => onTyping(false), 900);
  };

  const handleChange = (event) => {
    setValue(event.target.value);
    onTyping(true);
    stopTypingSoon();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleanValue = value.trim();

    if (!cleanValue || sending) {
      return;
    }

    onTyping(false);
    onSend(cleanValue);
    setValue('');
    window.clearTimeout(typingTimerRef.current);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      handleSubmit(event);
    }
  };

  useEffect(
    () => () => {
      window.clearTimeout(typingTimerRef.current);
      onTyping(false);
    },
    [onTyping]
  );

  useEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) {
      return;
    }

    textarea.style.height = 'auto';

    const maxHeight = Number.parseFloat(window.getComputedStyle(textarea).maxHeight);
    const nextHeight = maxHeight ? Math.min(textarea.scrollHeight, maxHeight) : textarea.scrollHeight;

    textarea.style.height = `${nextHeight}px`;
    textarea.style.overflowY = textarea.scrollHeight > nextHeight ? 'auto' : 'hidden';
  }, [value]);

  return (
    <form className="messageComposer" onSubmit={handleSubmit}>
      <textarea
        aria-label="Message"
        disabled={disabled}
        maxLength={1000}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Type a message"
        ref={textareaRef}
        rows={1}
        value={value}
      />
      <button
        aria-label={sending ? 'Sending message' : 'Send message'}
        className="sendButton"
        disabled={disabled || sending || !value.trim()}
        type="submit"
        title="Send message"
      >
        <SendHorizontal size={19} aria-hidden="true" />
        <span>{sending ? 'Sending' : 'Send'}</span>
      </button>
    </form>
  );
};

export default MessageInput;
