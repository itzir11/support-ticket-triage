import Database from "better-sqlite3";
import path from "path";
import { Ticket, TicketRow, AnalysisResult } from "../types";

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "../../data/tickets.db");

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    initializeDb();
  }
  return db;
}

function initializeDb(): void {
  const database = getDb();
  database.exec(`
    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message TEXT NOT NULL,
      category TEXT NOT NULL,
      priority TEXT NOT NULL,
      urgency INTEGER NOT NULL DEFAULT 0,
      confidence REAL NOT NULL,
      keywords TEXT NOT NULL,
      signals TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

export function insertTicket(
  message: string,
  analysis: AnalysisResult
): Ticket {
  const database = getDb();
  const stmt = database.prepare(`
    INSERT INTO tickets (message, category, priority, urgency, confidence, keywords, signals)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    message,
    analysis.category,
    analysis.priority,
    analysis.urgency ? 1 : 0,
    analysis.confidence,
    JSON.stringify(analysis.keywords),
    JSON.stringify(analysis.signals)
  );

  return getTicketById(result.lastInsertRowid as number)!;
}

export function getTicketById(id: number): Ticket | undefined {
  const database = getDb();
  const row = database
    .prepare("SELECT * FROM tickets WHERE id = ?")
    .get(id) as TicketRow | undefined;

  return row ? rowToTicket(row) : undefined;
}

export function getTickets(limit: number = 50): Ticket[] {
  const database = getDb();
  const rows = database
    .prepare("SELECT * FROM tickets ORDER BY created_at DESC LIMIT ?")
    .all(limit) as TicketRow[];

  return rows.map(rowToTicket);
}

function rowToTicket(row: TicketRow): Ticket {
  return {
    id: row.id,
    message: row.message,
    category: row.category as Ticket["category"],
    priority: row.priority as Ticket["priority"],
    urgency: Boolean(row.urgency),
    confidence: row.confidence,
    keywords: JSON.parse(row.keywords),
    signals: JSON.parse(row.signals),
    created_at: row.created_at,
  };
}
