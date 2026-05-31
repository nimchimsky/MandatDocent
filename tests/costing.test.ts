import { describe, expect, it } from "vitest";
import { calculateCost, pointsPerEuro } from "../src/lib/domain/costing";

describe("costing", () => {
  it("handles zero or regulatory cost without division by zero", () => {
    const estimate = calculateCost({ model: "zero_or_regulatory_cost" });

    expect(estimate.estimatedFirstYearCostEur).toBe(0);
    expect(pointsPerEuro(100, estimate.estimatedFirstYearCostEur)).toBeNull();
  });

  it("calculates recurring first year cost", () => {
    const estimate = calculateCost({
      model: "per_professional_fte",
      quantity: 2,
      unitCostEur: 42_000,
    });

    expect(estimate.estimatedFirstYearCostEur).toBe(84_000);
    expect(estimate.realism).toBe("low");
  });
});
