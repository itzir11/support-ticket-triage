import { describe, it, expect } from "vitest";
import { detectUrgency } from "../src/analyzer/urgencyDetector";

describe("Urgency Detector", () => {
  it("should detect urgent keywords", () => {
    const result = detectUrgency("This is urgent, we need help ASAP!");
    expect(result.isUrgent).toBe(true);
    expect(result.matchedTerms).toContain("urgent");
    expect(result.matchedTerms).toContain("asap");
  });

  it("should detect emergency keywords", () => {
    const result = detectUrgency("We have an emergency, the system is down!");
    expect(result.isUrgent).toBe(true);
    expect(result.matchedTerms).toContain("emergency");
    expect(result.matchedTerms).toContain("down");
  });

  it("should return not urgent for normal messages", () => {
    const result = detectUrgency("I have a question about my subscription plan");
    expect(result.isUrgent).toBe(false);
    expect(result.matchedTerms).toHaveLength(0);
  });

  it("should be case-insensitive", () => {
    const result = detectUrgency("This is CRITICAL and needs help IMMEDIATELY");
    expect(result.isUrgent).toBe(true);
    expect(result.matchedTerms).toContain("critical");
    expect(result.matchedTerms).toContain("immediately");
  });

  it("should detect multiple urgency terms", () => {
    const result = detectUrgency("Urgent outage! We need this fixed immediately, it's blocking us");
    expect(result.isUrgent).toBe(true);
    expect(result.matchedTerms.length).toBeGreaterThanOrEqual(3);
  });
});
