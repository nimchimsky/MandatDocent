export function readString(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
}

export function readBoolean(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === "on" || value === "true" || value === "1";
}

export function profileInputFromFormData(formData: FormData) {
  return {
    centreId: readString(formData, "centreId"),
    professionalProfile: readString(formData, "professionalProfile"),
    privacyAcknowledged: readBoolean(formData, "privacyAcknowledged"),
  };
}

export function proposalDraftInputFromFormData(formData: FormData) {
  return {
    title: readString(formData, "title"),
    summary: readString(formData, "summary"),
    categoryId: readString(formData, "categoryId"),
    problemId: readString(formData, "problemId"),
  };
}

export function problemInputFromFormData(formData: FormData) {
  return {
    title: readString(formData, "title"),
    description: readString(formData, "description"),
    categoryId: readString(formData, "categoryId"),
    stageScope: readString(formData, "stageScope"),
    perceivedScope: readString(formData, "perceivedScope"),
    documentedEvidence: readString(formData, "documentedEvidence"),
    confirmForMyCentre: readBoolean(formData, "confirmForMyCentre"),
  };
}

export function ballotInputFromAllocations(allocations: Record<string, number>) {
  return {
    allocations: Object.entries(allocations).map(([proposalId, points]) => ({
      proposalId,
      points,
    })),
  };
}

export function phaseActionInputFromFormData(formData: FormData) {
  return {
    phase: readString(formData, "phase"),
    publicReason: readString(formData, "publicReason"),
  };
}

export function evidenceVerificationInputFromFormData(formData: FormData) {
  return {
    problemId: readString(formData, "problemId"),
    verified: readBoolean(formData, "verified"),
    publicReason: readString(formData, "publicReason"),
  };
}

export function proposeMergeInputFromFormData(formData: FormData) {
  return {
    sourceProposalId: readString(formData, "sourceProposalId"),
    targetProposalId: readString(formData, "targetProposalId"),
    publicRationale: readString(formData, "publicRationale"),
  };
}

export function decideMergeInputFromFormData(formData: FormData) {
  return {
    mergeId: readString(formData, "mergeId"),
    approved: readString(formData, "decision") === "approved",
    publicReason: readString(formData, "publicReason"),
  };
}

export function costAssumptionInputFromFormData(formData: FormData) {
  return {
    key: readString(formData, "key"),
    labelCa: readString(formData, "labelCa"),
    unit: readString(formData, "unit"),
    valueEur: readString(formData, "valueEur"),
    effectiveFrom: readString(formData, "effectiveFrom"),
    editNote: readString(formData, "editNote"),
    locked: readBoolean(formData, "locked"),
  };
}

export function trackingUpdateInputFromFormData(formData: FormData) {
  return {
    responseId: readString(formData, "responseId"),
    status: readString(formData, "status"),
    responseText: readString(formData, "responseText"),
    evidenceUrl: readString(formData, "evidenceUrl"),
  };
}
