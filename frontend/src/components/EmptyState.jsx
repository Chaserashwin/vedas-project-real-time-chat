import { MessageCircle } from 'lucide-react';

const EmptyState = () => (
  <div className="emptyState">
    <MessageCircle size={34} aria-hidden="true" />
    <h2>No messages yet</h2>
    <p>Start the conversation with the first message.</p>
  </div>
);

export default EmptyState;

