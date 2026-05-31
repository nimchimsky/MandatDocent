import { readFile } from "node:fs/promises";
import { join } from "node:path";

async function main() {
  const seedPath = join(process.cwd(), "data", "seed_examples.json");
  const seed = JSON.parse(await readFile(seedPath, "utf8")) as {
    note: string;
    costAssumptions: unknown[];
    problems: unknown[];
    proposals: unknown[];
  };

  console.log(seed.note);
  console.log(`cost assumptions: ${seed.costAssumptions.length}`);
  console.log(`problems: ${seed.problems.length}`);
  console.log(`proposals: ${seed.proposals.length}`);
  console.log(
    "Set DATABASE_URL and extend this script with getDb() inserts for a real seed run.",
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
