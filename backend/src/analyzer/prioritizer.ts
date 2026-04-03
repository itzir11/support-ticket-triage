import { Priority } from "../types";
import { severitySignals } from "../config/keywords";

interface PriorityResult {
  priority: Priority;
  signals: string[];
}

export function assignPriority(
  message: string,
  isUrgent: boolean
): PriorityResult {
  const lowerMessage = message.toLowerCase();
  const detectedSignals: string[] = [];
  let severityLevel = 3; // Default to low (P3)

  // Check severity signals from most to least severe
  const levels: { level: number; name: string }[] = [
    { level: 0, name: "critical" },
    { level: 1, name: "high" },
    { level: 2, name: "medium" },
    { level: 3, name: "low" },
  ];

  for (const { level, name } of levels) {
    const signals = severitySignals[name] || [];
    for (const signal of signals) {
      if (lowerMessage.includes(signal)) {
        detectedSignals.push(`${name}: ${signal}`);
        if (level < severityLevel) {
          severityLevel = level;
        }
      }
    }
  }

  // Urgency boosts priority by one level (lower number = higher priority)
  if (isUrgent && severityLevel > 0) {
    severityLevel = Math.max(0, severityLevel - 1);
    detectedSignals.push("urgency_boost_applied");
  }

  const priorityMap: Record<number, Priority> = {
    0: "P0",
    1: "P1",
    2: "P2",
    3: "P3",
  };

  return {
    priority: priorityMap[severityLevel],
    signals: detectedSignals,
  };
}
