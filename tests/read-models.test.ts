import { describe, expect, it } from "vitest";
import {
  getHomeReadModel,
  listCentres,
  listProblems,
  listProposals,
} from "../src/lib/repositories/public-read";

describe("public read models", () => {
  it("falls back to example data when no database is configured", async () => {
    const previous = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;

    const [home, centres, problems, proposals] = await Promise.all([
      getHomeReadModel(),
      listCentres(),
      listProblems(),
      listProposals(),
    ]);

    process.env.DATABASE_URL = previous;

    expect(home.activeCycle.title).toBe("Mandat 2026");
    expect(centres.length).toBeGreaterThan(0);
    expect(problems.length).toBeGreaterThan(0);
    expect(proposals.length).toBeGreaterThan(0);
    expect(proposals[0]?.linkedProblems.length).toBeGreaterThan(0);
  });
});
