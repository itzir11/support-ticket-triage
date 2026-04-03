import { useState, useEffect } from "react";
import { TicketForm } from "./components/TicketForm";
import { ResultPanel } from "./components/ResultPanel";
import { TicketList } from "./components/TicketList";
import { analyzeTicket, getTickets } from "./services/api";
import type { Ticket } from "./types";
import "./App.css";

function App() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [latestResult, setLatestResult] = useState<Ticket | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTickets = async () => {
    try {
      setIsLoadingList(true);
      const data = await getTickets();
      setTickets(data);
    } catch {
      setError("Failed to load tickets");
    } finally {
      setIsLoadingList(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleSubmit = async (message: string) => {
    try {
      setIsSubmitting(true);
      setError(null);
      const result = await analyzeTicket(message);
      setLatestResult(result);
      await fetchTickets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app">
      <header>
        <h1>Support Ticket Triage</h1>
        <p>Smart ticket analysis and classification</p>
        <p className="author">Built by Ishika Rohilla</p>
      </header>

      <main>
        {error && (
          <div className="error-banner">
            {error}
            <button onClick={() => setError(null)}>Dismiss</button>
          </div>
        )}

        <div className="top-section">
          <TicketForm onSubmit={handleSubmit} isLoading={isSubmitting} />
          <ResultPanel ticket={latestResult} />
        </div>

        <TicketList
          tickets={tickets}
          isLoading={isLoadingList}
          selectedId={latestResult?.id ?? null}
          onSelect={(ticket) => setLatestResult(ticket)}
        />
      </main>
    </div>
  );
}

export default App;
