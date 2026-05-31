import { describe, expect, it } from "vitest";
import {
  computeAgreementDimension,
  computeConsensusTier,
  computeMandateStrength,
} from "../src/lib/domain/consensus";

describe("consensus", () => {
  it("marks dimensions with too few strata as insufficient", () => {
    const result = computeAgreementDimension("stage", [
      {
        stratumId: "primary",
        label: "primaria",
        activeVoters: 4,
        votersFundingProposal: 3,
      },
    ]);

    expect(result.status).toBe("insufficient_data");
  });

  it("computes broad consensus and system priority", () => {
    const stage = computeAgreementDimension("stage", [
      { stratumId: "a", label: "A", activeVoters: 20, votersFundingProposal: 8 },
      { stratumId: "b", label: "B", activeVoters: 20, votersFundingProposal: 7 },
    ]);
    const profile = computeAgreementDimension("profile", [
      { stratumId: "c", label: "C", activeVoters: 20, votersFundingProposal: 8 },
      { stratumId: "d", label: "D", activeVoters: 20, votersFundingProposal: 7 },
    ]);

    const consensusTier = computeConsensusTier({
      globalReach: 0.4,
      dimensions: [stage, profile],
    });

    expect(consensusTier).toBe("broad_consensus");
    expect(
      computeMandateStrength({
        consensusTier,
        coverageLevel: "high",
        problemDistributionEvidenceLevel: "L4_systemic",
        costed: true,
        reach: 0.45,
        intensityPercent: 0.2,
        territoriesWithSupport: 4,
        strongWithinOneStageOrProfile: false,
      }),
    ).toBe("system_priority");
  });
});
