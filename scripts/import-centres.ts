import { readFile } from "node:fs/promises";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "../src/lib/db/client";
import { centres, comarques, educationalServices, imports } from "../src/lib/db/schema";

const centreRowSchema = z.object({
  source_id: z.string().min(1),
  source_code: z.string().min(1),
  name: z.string().min(1),
  municipality: z.string().min(1),
  comarca: z.string().min(1),
  service: z.string().min(1),
  ownership: z.enum(["public", "concertat", "privat", "unknown"]),
  address: z.string().optional(),
  postal_code: z.string().optional(),
});

async function main() {
  const file = process.argv[2];
  if (!file) {
    throw new Error("Usage: npm run import:centres -- ./path/to/centres.json");
  }

  const rows = JSON.parse(await readFile(file, "utf8")) as unknown[];
  const parsed = rows.map((row, index) => {
    const result = centreRowSchema.safeParse(row);
    if (!result.success) {
      throw new Error(`Invalid centre row ${index + 1}: ${result.error.message}`);
    }
    return result.data;
  });

  const db = getDb();
  const [importRun] = await db
    .insert(imports)
    .values({
      importType: "centres_fixture",
      sourceUrl: file,
      status: "running",
      rowsSeen: parsed.length,
    })
    .returning();

  let insertedOrUpdated = 0;

  try {
    await db.transaction(async (tx) => {
      for (const row of parsed) {
        const serviceCode = slug(row.service);
        const comarcaCode = slug(row.comarca);

        const [service] = await tx
          .insert(educationalServices)
          .values({ code: serviceCode, name: row.service })
          .onConflictDoUpdate({
            target: educationalServices.code,
            set: { name: row.service, updatedAt: new Date() },
          })
          .returning();

        if (!service) {
          throw new Error(`Could not upsert service ${row.service}`);
        }

        const [comarca] = await tx
          .insert(comarques)
          .values({
            code: comarcaCode,
            name: row.comarca,
            serviceId: service.id,
          })
          .onConflictDoUpdate({
            target: comarques.code,
            set: {
              name: row.comarca,
              serviceId: service.id,
              updatedAt: new Date(),
            },
          })
          .returning();

        if (!comarca) {
          throw new Error(`Could not upsert comarca ${row.comarca}`);
        }

        await tx
          .insert(centres)
          .values({
            sourceId: row.source_id,
            sourceCode: row.source_code,
            name: row.name,
            municipality: row.municipality,
            comarcaId: comarca.id,
            serviceId: service.id,
            ownership: row.ownership,
            address: row.address,
            postalCode: row.postal_code,
            isActive: true,
          })
          .onConflictDoUpdate({
            target: centres.sourceId,
            set: {
              sourceCode: row.source_code,
              name: row.name,
              municipality: row.municipality,
              comarcaId: comarca.id,
              serviceId: service.id,
              ownership: row.ownership,
              address: row.address,
              postalCode: row.postal_code,
              isActive: true,
              updatedAt: new Date(),
            },
          });
        insertedOrUpdated += 1;
      }
    });

    if (importRun) {
      await db
        .update(imports)
        .set({
          status: "success",
          rowsInserted: insertedOrUpdated,
          finishedAt: new Date(),
        })
        .where(eq(imports.id, importRun.id));
    }

    console.log(`imported ${insertedOrUpdated} centre rows`);
  } catch (error) {
    if (importRun) {
      await db
        .update(imports)
        .set({
          status: "failed",
          errorMessage: error instanceof Error ? error.message : String(error),
          finishedAt: new Date(),
        })
        .where(eq(imports.id, importRun.id));
    }
    throw error;
  }
}

function slug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
