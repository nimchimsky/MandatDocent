import { describe, expect, it } from "vitest";
import {
  computeDistributionEvidenceLevel,
  computeEvidenceLevel,
} from "../src/lib/domain/evidence";

describe("evidence", () => {
  it("keeps no level when there are no confirmations", () => {
    expect(
      computeEvidenceLevel({
        confirmations: 0,
        maxConfirmationsInOneCentre: 0,
        maxDistinctCentresInOneTerritory: 0,
        distinctCentres: 0,
        distinctComarques: 0,
        distinctServices: 0,
        distinctProfessionalProfiles: 0,
        documentedEvidenceVerified: true,
      }),
    ).toBeNull();
  });

  it("computes systemic distribution and documented display separately", () => {
    const stats = {
      confirmations: 9,
      maxConfirmationsInOneCentre: 2,
      maxDistinctCentresInOneTerritory: 4,
      distinctCentres: 6,
      distinctComarques: 4,
      distinctServices: 2,
      distinctProfessionalProfiles: 2,
      documentedEvidenceVerified: true,
    };

    expect(computeDistributionEvidenceLevel(stats)).toBe("L4_systemic");
    expect(computeEvidenceLevel(stats)).toBe("L5_documented");
  });
});
