import { Category } from "../types";
import { categoryKeywords } from "../config/keywords";

interface ClassificationResult {
  category: Category;
  confidence: number;
  matchedKeywords: string[];
}

export function classify(message: string): ClassificationResult {
  const lowerMessage = message.toLowerCase();
  const scores: Record<string, { score: number; matched: string[] }> = {};

  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    scores[category] = { score: 0, matched: [] };

    for (const keyword of keywords) {
      if (lowerMessage.includes(keyword)) {
        // Multi-word keywords get higher weight
        const weight = keyword.split(" ").length;
        scores[category].score += weight;
        scores[category].matched.push(keyword);
      }
    }
  }

  // Find category with highest score
  let bestCategory: Category = "Other";
  let bestScore = 0;
  let secondBestScore = 0;
  let allMatched: string[] = [];

  for (const [category, data] of Object.entries(scores)) {
    allMatched.push(...data.matched);
    if (data.score > bestScore) {
      secondBestScore = bestScore;
      bestScore = data.score;
      bestCategory = category as Category;
    } else if (data.score > secondBestScore) {
      secondBestScore = data.score;
    }
  }

  // No matches → "Other" with low confidence
  if (bestScore === 0) {
    return { category: "Other", confidence: 0.1, matchedKeywords: [] };
  }

  // Calculate confidence
  const totalPossibleKeywords = Object.values(categoryKeywords).flat().length;
  let confidence = Math.min(allMatched.length / 5, 1.0); // Normalize: 5+ matches = full confidence base

  // Reduce confidence if scores are close (ambiguous)
  if (secondBestScore > 0 && bestScore > 0) {
    const ambiguityPenalty = secondBestScore / bestScore;
    confidence *= 1 - ambiguityPenalty * 0.4;
  }

  // Ensure confidence is between 0.1 and 1.0
  confidence = Math.max(0.1, Math.min(1.0, confidence));
  confidence = Math.round(confidence * 100) / 100;

  return {
    category: bestCategory,
    confidence,
    matchedKeywords: [...new Set(allMatched)],
  };
}
