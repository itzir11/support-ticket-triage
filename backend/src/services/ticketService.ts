import { Ticket } from "../types";
import { analyzeTicket } from "../analyzer";
import { insertTicket, getTickets } from "../db/database";

export function analyzeAndSaveTicket(message: string): Ticket {
  const analysis = analyzeTicket(message);
  const ticket = insertTicket(message, analysis);
  return ticket;
}

export function listTickets(limit: number = 50): Ticket[] {
  return getTickets(limit);
}
