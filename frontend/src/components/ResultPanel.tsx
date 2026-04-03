import type { Ticket } from "../types";

interface ResultPanelProps {
  ticket: Ticket | null;
}

const priorityColors: Record<string, string> = {
  P0: "#dc2626",
  P1: "#ea580c",
  P2: "#ca8a04",
  P3: "#16a34a",
};

const categoryColors: Record<string, string> = {
  Billing: "#7c3aed",
  Technical: "#2563eb",
  Account: "#0891b2",
  "Feature Request": "#059669",
  Security: "#dc2626",
  Other: "#6b7280",
};

export function ResultPanel({ ticket }: ResultPanelProps) {
  if (!ticket) return null;

  return (
    <div className="result-panel">
      <h2>Analysis Result</h2>
      <div className="result-grid">
        <div className="result-item">
          <label>Category</label>
          <span
            className="badge"
            style={{ backgroundColor: categoryColors[ticket.category] || "#6b7280" }}
          >
            {ticket.category}
          </span>
        </div>
        <div className="result-item">
          <label>Priority</label>
          <span
            className="badge"
            style={{ backgroundColor: priorityColors[ticket.priority] || "#6b7280" }}
          >
            {ticket.priority}
          </span>
        </div>
        <div className="result-item">
          <label>Urgency</label>
          <span className={`urgency ${ticket.urgency ? "urgent" : "normal"}`}>
            {ticket.urgency ? "URGENT" : "Normal"}
          </span>
        </div>
        <div className="result-item">
          <label>Confidence</label>
          <div className="confidence-bar">
            <div
              className="confidence-fill"
              style={{ width: `${ticket.confidence * 100}%` }}
            />
            <span>{Math.round(ticket.confidence * 100)}%</span>
          </div>
        </div>
      </div>
      {ticket.keywords.length > 0 && (
        <div className="result-keywords">
          <label>Keywords</label>
          <div className="keyword-chips">
            {ticket.keywords.map((kw, i) => (
              <span key={i} className="chip">
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}
      {ticket.signals.length > 0 && (
        <div className="result-signals">
          <label>Signals</label>
          <ul>
            {ticket.signals.map((signal, i) => (
              <li key={i}>{signal}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
