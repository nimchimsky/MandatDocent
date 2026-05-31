import {
  computeAgreementDimension,
  computeConsensusTier,
  computeMandateStrength,
} from "./domain/consensus";
import { calculateCost, pointsPerEuro } from "./domain/costing";
import { computeProposalReadiness } from "./domain/readiness";
import type {
  AgreementDimensionResult,
  CostModelType,
  EvidenceLevel,
} from "./domain/types";

export const activeCycle = {
  title: "Mandat 2026",
  scopeLabel: "Centres publics de Catalunya",
  phase: "propostes i deliberacio",
  decisionWindow: "Pressupostos 2027",
  methodologyLockedAt: "2026-05-30",
};

export const centres = [
  {
    id: "centre-girona-1",
    name: "Institut Montilivi",
    municipality: "Girona",
    comarca: "Girones",
    service: "Girona",
    ownership: "public",
  },
  {
    id: "centre-bcn-1",
    name: "Escola El Sagrer",
    municipality: "Barcelona",
    comarca: "Barcelones",
    service: "Barcelona ciutat",
    ownership: "public",
  },
  {
    id: "centre-tarragona-1",
    name: "Institut Baix Camp",
    municipality: "Reus",
    comarca: "Baix Camp",
    service: "Tarragona",
    ownership: "public",
  },
  {
    id: "centre-lleida-1",
    name: "Escola Camps Elisis",
    municipality: "Lleida",
    comarca: "Segria",
    service: "Lleida",
    ownership: "public",
  },
  {
    id: "centre-ebre-1",
    name: "Institut de l'Ebre",
    municipality: "Tortosa",
    comarca: "Baix Ebre",
    service: "Terres de l'Ebre",
    ownership: "public",
  },
];

export const problems = [
  {
    id: "temps-coordinacio",
    title: "Manca de temps real per coordinacio d'equips docents",
    category: "Burocracia, gestio i temps docent",
    description:
      "Els equips informen que la coordinacio pedagogica queda desplacada per tasques administratives i reunions fragmentades.",
    centres: 9,
    comarques: 4,
    services: 3,
    profiles: 4,
    evidenceLevel: "L3_territorial_pattern" as EvidenceLevel,
    distributionEvidenceLevel: "L3_territorial_pattern" as EvidenceLevel,
  },
  {
    id: "suport-complexitat",
    title:
      "Insuficiencia de perfils de suport per atendre alumnat amb necessitats complexes",
    category: "Personal de suport i perfils professionals",
    description:
      "La resposta educativa depen massa de recursos puntuals i de la bona voluntat dels equips.",
    centres: 17,
    comarques: 8,
    services: 5,
    profiles: 6,
    evidenceLevel: "L4_systemic" as EvidenceLevel,
    distributionEvidenceLevel: "L4_systemic" as EvidenceLevel,
  },
  {
    id: "calor-aules",
    title: "Aules amb exces de calor durant maig, juny i setembre",
    category: "Confort climatic i condicions ambientals",
    description:
      "Diversos centres documenten temperatures que alteren l'aprenentatge i el benestar.",
    centres: 11,
    comarques: 5,
    services: 4,
    profiles: 3,
    evidenceLevel: "L5_documented" as EvidenceLevel,
    distributionEvidenceLevel: "L3_territorial_pattern" as EvidenceLevel,
  },
];

const proposalSeeds = [
  {
    id: "suport-socioeducatiu",
    title: "Dotacio minima de suport socioeducatiu als centres d'alta complexitat",
    summary:
      "Garantir una dotacio estable de suport socioeducatiu a centres publics d'alta complexitat.",
    category: "Personal de suport i perfils professionals",
    linkedProblemIds: ["suport-complexitat"],
    fullDemand:
      "Un/a professional de suport socioeducatiu a jornada completa a cada centre public d'alta complexitat.",
    minimumViableDemand:
      "Prioritzar centres d'alta complexitat amb mes de 400 alumnes i indicadors reiterats d'absentisme o convivencia.",
    targetPopulation: "Centres publics d'alta complexitat",
    problemDefinition:
      "La intensitat de casos socials i de convivencia supera la capacitat ordinaria dels equips.",
    currentSituation:
      "Els recursos arriben de manera discontinua i amb criteris poc comparables entre territoris.",
    competentAuthority: "departament",
    implementationLevel: "departament",
    timeframe: "one_school_year",
    costModelType: "per_professional_fte" as CostModelType,
    quantity: 250,
    unitCostEur: 48_000,
    impactIndicator: "Absentisme i incidencies greus per centre",
    totalPoints: 2580,
    votersFunding: 82,
    activeVoters: 180,
    strata: {
      stage: [
        ["primary", "primaria", 80, 32],
        ["secondary", "secundaria", 70, 34],
        ["support", "suport", 30, 16],
      ],
      territory: [
        ["barcelona", "Barcelona", 70, 31],
        ["girona", "Girona", 42, 18],
        ["lleida", "Lleida", 30, 12],
        ["tarragona", "Tarragona", 38, 21],
      ],
      profile: [
        ["docent", "docent", 120, 52],
        ["support", "suport educatiu", 38, 20],
        ["other", "altres", 22, 10],
      ],
    },
  },
  {
    id: "resposta-administrativa",
    title: "Termini maxim de resposta administrativa de 5 dies habils",
    summary:
      "Fixar un termini vinculant per incidencies critiques de centre i publicar-ne el compliment agregat.",
    category: "Burocracia, gestio i temps docent",
    linkedProblemIds: ["temps-coordinacio"],
    fullDemand:
      "Establir un termini vinculant de resposta administrativa per incidencies critiques de centre.",
    minimumViableDemand:
      "Aplicar primer el termini a substitucions, riscos de seguretat i recursos essencials.",
    targetPopulation: "Equips directius i docents responsables de gestio urgent",
    problemDefinition: "Les respostes lentes fan perdre dies lectius i responsabilitzen el centre.",
    currentSituation: "No hi ha traçabilitat publica dels terminis reals de resposta.",
    competentAuthority: "departament",
    implementationLevel: "departament",
    timeframe: "immediate",
    costModelType: "zero_or_regulatory_cost" as CostModelType,
    quantity: 0,
    unitCostEur: 0,
    impactIndicator: "Dies de resposta administrativa per incidencia critica",
    totalPoints: 1910,
    votersFunding: 73,
    activeVoters: 180,
    strata: {
      stage: [
        ["primary", "primaria", 80, 35],
        ["secondary", "secundaria", 70, 28],
        ["support", "suport", 30, 10],
      ],
      territory: [
        ["barcelona", "Barcelona", 70, 29],
        ["girona", "Girona", 42, 17],
        ["lleida", "Lleida", 30, 12],
        ["tarragona", "Tarragona", 38, 15],
      ],
      profile: [
        ["docent", "docent", 120, 51],
        ["support", "suport educatiu", 38, 13],
        ["other", "altres", 22, 9],
      ],
    },
  },
  {
    id: "confort-climatic",
    title: "Pla d'ombra i confort climatic als patis prioritaris",
    summary:
      "Prioritzar intervencions d'ombra, ventilacio i reduccio de calor amb criteris publics.",
    category: "Confort climatic i condicions ambientals",
    linkedProblemIds: ["calor-aules"],
    fullDemand:
      "Financar intervencions d'ombra, ventilacio i reduccio de calor als centres amb pitjors condicions climatiques.",
    minimumViableDemand:
      "Començar pels centres sense ombra suficient i amb alumnat vulnerable en zones de mes risc.",
    targetPopulation: "Centres amb temperatures recurrents per sobre de llindars de confort",
    problemDefinition: "La calor extrema degrada l'aprenentatge i augmenta riscos de salut.",
    currentSituation: "Les actuacions depenen de projectes dispersos i pressupostos locals.",
    competentAuthority: "departament",
    implementationLevel: "departament",
    timeframe: "two_school_years",
    costModelType: "per_square_meter" as CostModelType,
    quantity: 12_000,
    unitCostEur: 85,
    impactIndicator: "Aules i patis amb temperatura dins llindar de confort",
    totalPoints: 1475,
    votersFunding: 55,
    activeVoters: 180,
    strata: {
      stage: [
        ["primary", "primaria", 80, 31],
        ["secondary", "secundaria", 70, 16],
        ["support", "suport", 30, 8],
      ],
      territory: [
        ["barcelona", "Barcelona", 70, 14],
        ["girona", "Girona", 42, 9],
        ["lleida", "Lleida", 30, 17],
        ["tarragona", "Tarragona", 38, 15],
      ],
      profile: [
        ["docent", "docent", 120, 38],
        ["support", "suport educatiu", 38, 11],
        ["other", "altres", 22, 6],
      ],
    },
  },
];

export const proposals = proposalSeeds.map((proposal) => {
  const linkedProblems = problems.filter((problem) =>
    proposal.linkedProblemIds.includes(problem.id),
  );
  const prevalence = Math.max(...linkedProblems.map((problem) => problem.centres));
  const readiness = computeProposalReadiness({
    ...proposal,
    linkedProblemPrevalenceCentres: prevalence,
    minProblemPrevalenceCentres: 5,
  });
  const cost = calculateCost({
    model: proposal.costModelType,
    quantity: proposal.quantity,
    unitCostEur: proposal.unitCostEur,
  });
  const dimensions = (Object.entries(proposal.strata) as Array<
    [keyof typeof proposal.strata, Array<[string, string, number, number]>]
  >).map(([dimension, rows]) =>
    computeAgreementDimension(
      dimension,
      rows.map(([stratumId, label, activeVoters, votersFundingProposal]) => ({
        stratumId,
        label,
        activeVoters,
        votersFundingProposal,
      })),
    ),
  ) as AgreementDimensionResult[];
  const reach = proposal.votersFunding / proposal.activeVoters;
  const percentAvailablePoints =
    proposal.totalPoints / (proposal.activeVoters * 100);
  const consensusTier = computeConsensusTier({ globalReach: reach, dimensions });
  const mandateStrength = computeMandateStrength({
    consensusTier,
    coverageLevel: "high",
    problemDistributionEvidenceLevel:
      linkedProblems[0]?.distributionEvidenceLevel ?? null,
    costed: true,
    reach,
    intensityPercent: percentAvailablePoints,
    territoriesWithSupport: proposal.strata.territory.filter(
      (row) => Number(row[3]) > 0,
    ).length,
    strongWithinOneStageOrProfile: false,
  });

  return {
    ...proposal,
    linkedProblems,
    readiness,
    cost,
    result: {
      totalPoints: proposal.totalPoints,
      activeVoters: proposal.activeVoters,
      votersFundingProposal: proposal.votersFunding,
      reach,
      percentAvailablePoints,
      pointsPerEuro: pointsPerEuro(
        proposal.totalPoints,
        cost.estimatedFirstYearCostEur,
      ),
      consensusTier,
      mandateStrength,
      dimensions,
    },
  };
});

export const representativity = {
  participants: 180,
  representedCentres: 64,
  scopedCentres: 1260,
  services: [
    { label: "Barcelona ciutat", participants: 58, centres: 21 },
    { label: "Girona", participants: 42, centres: 14 },
    { label: "Lleida", participants: 30, centres: 11 },
    { label: "Tarragona", participants: 38, centres: 13 },
    { label: "Terres de l'Ebre", participants: 12, centres: 5 },
  ],
  weakSpots: [
    "Baixa participacio a centres rurals petits.",
    "Dades insuficients en alguns perfils de suport no docent.",
    "La vista per comarca aplica supressio de cel.les petites.",
  ],
};

export const trackingResponses = proposals.map((proposal, index) => ({
  proposal,
  authority: proposal.competentAuthority,
  status:
    index === 0
      ? "partially_accepted"
      : index === 1
        ? "no_response"
        : "accepted",
  updatedAt: "2026-05-30",
  response:
    index === 0
      ? "El Departament obre negociacio per una primera dotacio als centres prioritaris."
      : index === 1
        ? "Sense resposta institucional registrada."
        : "Acceptada com a linia d'inversio condicionada a calendari pressupostari.",
}));
