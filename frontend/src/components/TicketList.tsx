import type { Ticket } from "../types";

interface TicketListProps {
  tickets: Ticket[];
  isLoading: boolean;
  selectedId: number | null;
  onSelect: (ticket: Ticket) => void;
}

export function TicketList({ tickets, isLoading, selectedId, onSelect }: TicketListProps) {
  if (isLoading && tickets.length === 0) {
    return <div className="loading">Loading tickets...</div>;
  }

  return (
    <div className="ticket-list">
      <h2>Previous Tickets ({tickets.length})</h2>
      {tickets.length === 0 ? (
        <p className="empty-state">No tickets analyzed yet. Submit one above!</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Message</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Urgency</th>
                <th>Confidence</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr
                  key={ticket.id}
                  className={`clickable-row${selectedId === ticket.id ? " selected-row" : ""}`}
                  onClick={() => onSelect(ticket)}
                >
                  <td className="message-cell" title={ticket.message}>
                    {ticket.message.length > 80
                      ? ticket.message.substring(0, 80) + "..."
                      : ticket.message}
                  </td>
                  <td>
                    <span className={`category-badge category-${ticket.category.toLowerCase().replace(" ", "-")}`}>
                      {ticket.category}
                    </span>
                  </td>
                  <td>
                    <span className={`priority-badge priority-${ticket.priority.toLowerCase()}`}>
                      {ticket.priority}
                    </span>
                  </td>
                  <td>
                    <span className={ticket.urgency ? "urgent-yes" : "urgent-no"}>
                      {ticket.urgency ? "Yes" : "No"}
                    </span>
                  </td>
                  <td>{Math.round(ticket.confidence * 100)}%</td>
                  <td>{new Date(ticket.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
