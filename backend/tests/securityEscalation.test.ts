import { describe, it, expect } from "vitest";
import { analyzeTicket } from "../src/analyzer";

describe("Security Escalation (Custom Rule)", () => {
  it("should classify security-related tickets as Security category", () => {
    const result = analyzeTicket("I think there was a security breach on our platform");
    expect(result.category).toBe("Security");
    expect(result.signals).toContain("security_escalation_applied");
  });

  it("should assign minimum P1 for security tickets", () => {
    const result = analyzeTicket("Someone may have hacked into the admin panel, suspicious activity detected");
    expect(result.category).toBe("Security");
    expect(["P0", "P1"]).toContain(result.priority);
  });

  it("should escalate to P0 when security + urgency combined", () => {
    const result = analyzeTicket("URGENT: Security breach detected, unauthorized access happening right now!");
    expect(result.category).toBe("Security");
    expect(result.priority).toBe("P0");
    expect(result.urgency).toBe(true);
    expect(result.signals).toContain("security_escalation_applied");
  });

  it("should override other category classifications for security", () => {
    // This message has both billing and security keywords
    const result = analyzeTicket("Someone made unauthorized charges to my account, possible data leak of payment info");
    expect(result.category).toBe("Security");
  });

  it("should not apply security escalation for non-security tickets", () => {
    const result = analyzeTicket("My subscription payment failed and I was overcharged");
    expect(result.category).toBe("Billing");
    expect(result.signals).not.toContain("security_escalation_applied");
  });
});
