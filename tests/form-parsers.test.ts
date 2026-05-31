import { describe, expect, it } from "vitest";
import {
  ballotInputFromAllocations,
  costAssumptionInputFromFormData,
  decideMergeInputFromFormData,
  evidenceVerificationInputFromFormData,
  phaseActionInputFromFormData,
  problemInputFromFormData,
  profileInputFromFormData,
  proposeMergeInputFromFormData,
  proposalDraftInputFromFormData,
  trackingUpdateInputFromFormData,
} from "../src/lib/form-parsers";

describe("form parsers", () => {
  it("parses profile form fields", () => {
    const formData = new FormData();
    formData.set("centreId", "centre-1");
    formData.set("professionalProfile", "primary_teacher");
    formData.set("privacyAcknowledged", "on");

    expect(profileInputFromFormData(formData)).toEqual({
      centreId: "centre-1",
      professionalProfile: "primary_teacher",
      privacyAcknowledged: true,
    });
  });

  it("parses problem form fields and booleans", () => {
    const formData = new FormData();
    formData.set("title", "  Problema compartit  ");
    formData.set("description", "Descripcio professional del problema");
    formData.set("stageScope", "both");
    formData.set("perceivedScope", "servei");
    formData.set("confirmForMyCentre", "on");

    expect(problemInputFromFormData(formData)).toMatchObject({
      title: "Problema compartit",
      stageScope: "both",
      perceivedScope: "servei",
      confirmForMyCentre: true,
    });
  });

  it("parses proposal draft and ballot inputs", () => {
    const formData = new FormData();
    formData.set("title", "Nova proposta");
    formData.set("summary", "Resum prou llarg");
    formData.set("problemId", "00000000-0000-0000-0000-000000000001");

    expect(proposalDraftInputFromFormData(formData).problemId).toBe(
      "00000000-0000-0000-0000-000000000001",
    );
    expect(ballotInputFromAllocations({ a: 40, b: 60 })).toEqual({
      allocations: [
        { proposalId: "a", points: 40 },
        { proposalId: "b", points: 60 },
      ],
    });
  });

  it("parses admin form inputs", () => {
    const phaseData = new FormData();
    phaseData.set("phase", "budget_vote");
    phaseData.set("publicReason", "Metodologia publicada");
    expect(phaseActionInputFromFormData(phaseData)).toEqual({
      phase: "budget_vote",
      publicReason: "Metodologia publicada",
    });

    const evidenceData = new FormData();
    evidenceData.set("problemId", "problem-1");
    evidenceData.set("verified", "on");
    evidenceData.set("publicReason", "Documentacio contrastada");
    expect(evidenceVerificationInputFromFormData(evidenceData).verified).toBe(true);

    const mergeData = new FormData();
    mergeData.set("sourceProposalId", "source");
    mergeData.set("targetProposalId", "target");
    mergeData.set("publicRationale", "Sintesi equivalent");
    expect(proposeMergeInputFromFormData(mergeData).targetProposalId).toBe("target");

    const decisionData = new FormData();
    decisionData.set("mergeId", "merge");
    decisionData.set("decision", "rejected");
    decisionData.set("publicReason", "No preserva el minim viable");
    expect(decideMergeInputFromFormData(decisionData).approved).toBe(false);

    const costData = new FormData();
    costData.set("key", "teacher_fte");
    costData.set("labelCa", "Docent FTE");
    costData.set("unit", "EUR/any");
    costData.set("valueEur", "55000");
    costData.set("effectiveFrom", "2026-01-01");
    costData.set("editNote", "Actualitzacio anual");
    costData.set("locked", "on");
    expect(costAssumptionInputFromFormData(costData).locked).toBe(true);

    const trackingData = new FormData();
    trackingData.set("responseId", "response");
    trackingData.set("status", "accepted");
    trackingData.set("responseText", "Acceptada parcialment");
    expect(trackingUpdateInputFromFormData(trackingData).status).toBe("accepted");
  });
});
