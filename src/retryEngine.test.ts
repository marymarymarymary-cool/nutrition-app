import { describe, expect, it } from "vitest";
import { createRetryPlan, markRecovered } from "./retryEngine";

const now = new Date("2026-11-28T10:00:00.000Z");
const failures = (count: number) => Array.from({ length: count }, (_, i) => ({
  occurredAt: new Date(now.getTime() + i * 1000),
  error: "Simulated backup job failure"
}));

describe("backup retry policy", () => {
  it("schedules the first retry immediately", () => {
    const plan = createRetryPlan(failures(0), now);
    expect(plan.nextAttemptAt).toBe(now.toISOString());
    expect(plan.state).toBe("retry_scheduled");
  });

  it("schedules the second attempt after five minutes", () => {
    const plan = createRetryPlan(failures(1), now);
    expect(plan.nextAttemptAt).toBe("2026-11-28T10:05:00.000Z");
  });

  it("schedules the third attempt after fifteen minutes", () => {
    const plan = createRetryPlan(failures(2), now);
    expect(plan.nextAttemptAt).toBe("2026-11-28T10:15:00.000Z");
  });

  it("creates a critical incident after three failures", () => {
    const plan = createRetryPlan(failures(3), now);
    expect(plan.state).toBe("incident_created");
    expect(plan.incident?.severity).toBe("critical");
    expect(plan.incident?.notifyRoles).toContain("Owner");
    expect(plan.incident?.channels).toEqual(["Email", "In-App", "Push"]);
    expect(plan.nextAttemptAt).toBeNull();
  });

  it("can mark a plan as recovered", () => {
    const plan = markRecovered(createRetryPlan(failures(1), now));
    expect(plan.state).toBe("recovered");
    expect(plan.nextAttemptAt).toBeNull();
  });
});