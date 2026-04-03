export interface Ticket {
  id: number;
  message: string;
  category: string;
  priority: string;
  urgency: boolean;
  confidence: number;
  keywords: string[];
  signals: string[];
  created_at: string;
}
