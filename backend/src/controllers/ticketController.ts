import { Request, Response } from "express";
import { analyzeAndSaveTicket, listTickets } from "../services/ticketService";

export function analyzeTicket(req: Request, res: Response): void {
  try {
    const { message } = req.body;
    const ticket = analyzeAndSaveTicket(message);
    res.status(201).json(ticket);
  } catch (error) {
    console.error("Error analyzing ticket:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

export function getTickets(req: Request, res: Response): void {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const clampedLimit = Math.min(Math.max(1, limit), 200);
    const tickets = listTickets(clampedLimit);
    res.status(200).json(tickets);
  } catch (error) {
    console.error("Error fetching tickets:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}
