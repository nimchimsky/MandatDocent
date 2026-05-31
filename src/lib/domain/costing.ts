import type { CostModelType } from "./types";

export type CostInput = {
  model: CostModelType;
  quantity?: number;
  unitCostEur?: number;
  annualQuantity?: number;
  oneOffQuantity?: number;
  recurringUnitCostEur?: number;
  oneOffUnitCostEur?: number;
};

export type CostEstimate = {
  estimatedAnnualCostEur: number;
  estimatedOneOffCostEur: number;
  estimatedFirstYearCostEur: number;
  estimatedRecurringYearlyCostEur: number;
  realism: "cost_zero" | "low" | "medium" | "high" | "very_high";
};

export function calculateCost(input: CostInput): CostEstimate {
  if (input.model === "zero_or_regulatory_cost") {
    return {
      estimatedAnnualCostEur: 0,
      estimatedOneOffCostEur: 0,
      estimatedFirstYearCostEur: 0,
      estimatedRecurringYearlyCostEur: 0,
      realism: "cost_zero",
    };
  }

  const quantity = input.quantity ?? input.annualQuantity ?? 1;
  const unitCost = input.unitCostEur ?? input.recurringUnitCostEur ?? 0;
  const annual = Math.max(0, quantity * unitCost);
  const oneOff =
    Math.max(0, input.oneOffQuantity ?? 0) *
    Math.max(0, input.oneOffUnitCostEur ?? 0);

  return {
    estimatedAnnualCostEur: annual,
    estimatedOneOffCostEur: oneOff,
    estimatedFirstYearCostEur: annual + oneOff,
    estimatedRecurringYearlyCostEur: annual,
    realism: classifyCostRealism(annual + oneOff),
  };
}

export function classifyCostRealism(firstYearCostEur: number): CostEstimate["realism"] {
  if (firstYearCostEur === 0) return "cost_zero";
  if (firstYearCostEur < 100_000) return "low";
  if (firstYearCostEur < 1_000_000) return "medium";
  if (firstYearCostEur < 10_000_000) return "high";
  return "very_high";
}

export function pointsPerEuro(totalPoints: number, costEur: number | null): number | null {
  if (!costEur || costEur <= 0) {
    return null;
  }

  return totalPoints / costEur;
}
