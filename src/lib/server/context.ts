import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db/client";
import {
  centres,
  phases,
  processCycles,
  userRoles,
  users,
  type phaseEnum,
  type roleEnum,
} from "@/lib/db/schema";

type Db = ReturnType<typeof getDb>;
type Phase = (typeof phaseEnum.enumValues)[number];
type Role = (typeof roleEnum.enumValues)[number];

export type CurrentUser = typeof users.$inferSelect & {
  centre: typeof centres.$inferSelect | null;
};

export async function getCurrentUser(): Promise<CurrentUser> {
  const session = await auth();
  const sessionUser = session?.user;
  const email = sessionUser?.email?.toLowerCase();

  if (!email) {
    throw new Error("Cal iniciar sessio abans de participar.");
  }

  const db = getDb();
  const existing = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  const user =
    existing ??
    (
      await db
        .insert(users)
        .values({
          email,
          emailDomain: email.split("@").at(1) ?? "",
          name: sessionUser?.name,
          image: sessionUser?.image,
        })
        .returning()
    )[0];

  if (!user) {
    throw new Error("No s'ha pogut crear l'usuari.");
  }

  const centre = user.primaryCentreId
    ? await db.query.centres.findFirst({
        where: eq(centres.id, user.primaryCentreId),
      })
    : null;

  return { ...user, centre: centre ?? null };
}

export function requireOnboarded(user: CurrentUser) {
  if (!user.onboardingCompletedAt || !user.professionalProfile || !user.centre) {
    throw new Error("Cal completar el perfil abans de participar.");
  }
}

export async function requireRole(userId: string, allowedRoles: Role[]) {
  const db = getDb();
  const role = await db.query.userRoles.findFirst({
    where: and(eq(userRoles.userId, userId), eq(userRoles.role, allowedRoles[0])),
  });

  if (role) return;

  if (allowedRoles.length > 1) {
    for (const allowedRole of allowedRoles.slice(1)) {
      const nextRole = await db.query.userRoles.findFirst({
        where: and(eq(userRoles.userId, userId), eq(userRoles.role, allowedRole)),
      });
      if (nextRole) return;
    }
  }

  throw new Error("Aquesta accio requereix permisos d'administracio.");
}

export async function getActiveCycle(db: Db = getDb()) {
  const cycle = await db.query.processCycles.findFirst({
    where: eq(processCycles.isActive, true),
  });

  if (!cycle) {
    throw new Error("No hi ha cap cicle actiu configurat.");
  }

  return cycle;
}

export async function requireOpenPhase(phase: Phase, db: Db = getDb()) {
  const cycle = await getActiveCycle(db);
  const currentPhase = await db.query.phases.findFirst({
    where: and(eq(phases.processCycleId, cycle.id), eq(phases.phase, phase)),
  });

  if (!currentPhase || currentPhase.status !== "open") {
    throw new Error("La fase actual no permet aquesta accio.");
  }

  return { cycle, phase: currentPhase };
}
