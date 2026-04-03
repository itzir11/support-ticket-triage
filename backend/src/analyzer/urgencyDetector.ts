import { urgencyKeywords } from "../config/keywords";

interface UrgencyResult {
  isUrgent: boolean;
  matchedTerms: string[];
}

export function detectUrgency(message: string): UrgencyResult {
  const lowerMessage = message.toLowerCase();
  const matchedTerms: string[] = [];

  for (const keyword of urgencyKeywords) {
    if (lowerMessage.includes(keyword)) {
      matchedTerms.push(keyword);
    }
  }

  return {
    isUrgent: matchedTerms.length > 0,
    matchedTerms,
  };
}
