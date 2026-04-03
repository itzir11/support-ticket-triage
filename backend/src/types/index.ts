export interface AnalysisResult {
  category: Category;
  priority: Priority;
  urgency: boolean;
  confidence: number;
  keywords: string[];
  signals: string[];
}

export interface Ticket extends AnalysisResult {
  id: number;
  message: string;
  created_at: string;
}

export type Category =
  | "Billing"
  | "Technical"
  | "Account"
  | "Feature Request"
  | "Security"
  | "Other";

export type Priority = "P0" | "P1" | "P2" | "P3";

export interface TicketRow {
  id: number;
  message: string;
  category: string;
  priority: string;
  urgency: number;
  confidence: number;
  keywords: string;
  signals: string;
  created_at: string;
}
