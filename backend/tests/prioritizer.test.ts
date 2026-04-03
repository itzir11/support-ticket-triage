import { describe, it, expect } from "vitest";
import { assignPriority } from "../src/analyzer/prioritizer";

describe("Prioritizer", () => {
  it("should assign P0 for critical severity signals", () => {
    const result = assignPriority("We're experiencing a complete outage, system down", false);
    expect(result.priority).toBe("P0");
    expect(result.signals.some((s) => s.includes("critical"))).toBe(true);
  });

  it("should assign P1 for high severity signals", () => {
    const result = assignPriority("The main feature is broken and not working", false);
    expect(result.priority).toBe("P1");
  });

  it("should assign P2 for medium severity signals", () => {
    const result = assignPriority("The dashboard is loading slow sometimes", false);
    expect(result.priority).toBe("P2");
  });

  it("should assign P3 for low severity or no signals", () => {
    const result = assignPriority("This is a minor cosmetic issue", false);
    expect(result.priority).toBe("P3");
  });

  it("should assign P3 for messages with no severity signals", () => {
    const result = assignPriority("I have a general question about the product", false);
    expect(result.priority).toBe("P3");
  });

  it("should boost priority by one level when urgent", () => {
    const withoutUrgency = assignPriority("The page is loading slow", false);
    const withUrgency = assignPriority("The page is loading slow", true);
    expect(withoutUrgency.priority).toBe("P2");
    expect(withUrgency.priority).toBe("P1");
    expect(withUrgency.signals).toContain("urgency_boost_applied");
  });

  it("should not boost P0 beyond P0", () => {
    const result = assignPriority("Complete outage, system down, data loss", true);
    expect(result.priority).toBe("P0");
  });
});
