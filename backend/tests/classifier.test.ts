import { describe, it, expect } from "vitest";
import { classify } from "../src/analyzer/classifier";

describe("Classifier", () => {
  it("should classify billing-related tickets", () => {
    const result = classify("I was overcharged on my last invoice for the subscription");
    expect(result.category).toBe("Billing");
    expect(result.matchedKeywords).toContain("invoice");
    expect(result.matchedKeywords).toContain("subscription");
  });

  it("should classify technical tickets", () => {
    const result = classify("The app keeps crashing with a 500 error when I try to deploy");
    expect(result.category).toBe("Technical");
    expect(result.matchedKeywords).toContain("crash");
  });

  it("should classify account-related tickets", () => {
    const result = classify("I can't log in to my account, my password reset isn't working");
    expect(result.category).toBe("Account");
    expect(result.matchedKeywords).toContain("account");
  });

  it("should classify feature request tickets", () => {
    const result = classify("It would be great if you could add a new integration feature for Slack");
    expect(result.category).toBe("Feature Request");
    expect(result.matchedKeywords).toContain("feature");
    expect(result.matchedKeywords).toContain("integration");
  });

  it("should classify security tickets", () => {
    const result = classify("I noticed unauthorized access to my account, possible security breach");
    expect(result.category).toBe("Security");
    expect(result.matchedKeywords).toContain("unauthorized");
    expect(result.matchedKeywords).toContain("security");
  });

  it("should return Other for unrecognizable messages", () => {
    const result = classify("Hello, I just wanted to say thanks for everything");
    expect(result.category).toBe("Other");
    expect(result.confidence).toBeLessThanOrEqual(0.2);
  });

  it("should have higher confidence with more keyword matches", () => {
    const fewMatches = classify("There's a bug somewhere");
    const manyMatches = classify("The server has a bug causing errors, the app keeps crashing and loading is slow");
    expect(manyMatches.confidence).toBeGreaterThan(fewMatches.confidence);
  });

  it("should reduce confidence for ambiguous messages", () => {
    // Touches both billing and account keywords
    const result = classify("I need to update my account payment method for the subscription");
    expect(result.confidence).toBeLessThan(0.9);
  });
});
