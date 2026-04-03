import type { Ticket } from "../types";

const API_BASE = import.meta.env.VITE_API_URL || "";

export async function analyzeTicket(message: string): Promise<Ticket> {
  const response = await fetch(`${API_BASE}/api/tickets/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to analyze ticket");
  }

  return response.json();
}

export async function getTickets(limit: number = 50): Promise<Ticket[]> {
  const response = await fetch(`${API_BASE}/api/tickets?limit=${limit}`);

  if (!response.ok) {
    throw new Error("Failed to fetch tickets");
  }

  return response.json();
}
