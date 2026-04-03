import { useState } from "react";

interface TicketFormProps {
  onSubmit: (message: string) => Promise<void>;
  isLoading: boolean;
}

export function TicketForm({ onSubmit, isLoading }: TicketFormProps) {
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 10) return;
    await onSubmit(message.trim());
    setMessage("");
  };

  return (
    <form onSubmit={handleSubmit} className="ticket-form">
      <h2>Submit a Support Ticket</h2>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Describe your issue in detail (minimum 10 characters)..."
        rows={5}
        disabled={isLoading}
      />
      <div className="form-footer">
        <span className="char-count">
          {message.trim().length} / 10 min characters
        </span>
        <button type="submit" disabled={isLoading || message.trim().length < 10}>
          {isLoading ? "Analyzing..." : "Analyze Ticket"}
        </button>
      </div>
    </form>
  );
}
