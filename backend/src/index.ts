import express from "express";
import cors from "cors";
import { analyzeTicket, getTickets } from "./controllers/ticketController";
import { validateTicketMessage } from "./middleware/validation";
import { getDb } from "./db/database";

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
getDb();

// Routes
app.post("/api/tickets/analyze", validateTicketMessage, analyzeTicket);
app.get("/api/tickets", getTickets);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});

export default app;
