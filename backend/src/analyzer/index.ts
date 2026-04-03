import { AnalysisResult } from "../types";
import { classify } from "./classifier";
import { detectUrgency } from "./urgencyDetector";
import { assignPriority } from "./prioritizer";
import { categoryKeywords } from "../config/keywords";

const SECURITY_KEYWORDS = categoryKeywords.Security;

export function analyzeTicket(message: string): AnalysisResult {
  // Step 1: Classify category
  const classification = classify(message);

  // Step 2: Detect urgency
  const urgency = detectUrgency(message);

  // Step 3: Assign priority
  const priorityResult = assignPriority(message, urgency.isUrgent);

  // Step 4: Build signals list
  const signals: string[] = [...priorityResult.signals];
  if (urgency.isUrgent) {
    signals.push(
      ...urgency.matchedTerms.map((t) => `urgency_keyword: ${t}`)
    );
  }

  let result: AnalysisResult = {
    category: classification.category,
    priority: priorityResult.priority,
    urgency: urgency.isUrgent,
    confidence: classification.confidence,
    keywords: classification.matchedKeywords,
    signals,
  };

  // Step 5: Apply custom security escalation rule
  result = applySecurityEscalation(message, result, urgency.isUrgent);

  return result;
}

function applySecurityEscalation(
  message: string,
  result: AnalysisResult,
  isUrgent: boolean
): AnalysisResult {
  const lowerMessage = message.toLowerCase();
  const hasSecurityKeywords = SECURITY_KEYWORDS.some((kw) =>
    lowerMessage.includes(kw)
  );

  if (!hasSecurityKeywords) {
    return result;
  }

  // Override category to Security
  result.category = "Security";

  // Minimum P1, escalate to P0 if urgent
  if (isUrgent) {
    result.priority = "P0";
  } else if (result.priority === "P2" || result.priority === "P3") {
    result.priority = "P1";
  }

  // Add special signal
  if (!result.signals.includes("security_escalation_applied")) {
    result.signals.push("security_escalation_applied");
  }

  return result;
}
