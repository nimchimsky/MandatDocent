import { z } from "zod";

export const updateProfileSchema = z.object({
  centreId: z.string().uuid(),
  professionalProfile: z.enum([
    "primary_teacher",
    "secondary_teacher",
    "fp_teacher",
    "special_regime_teacher",
    "adult_education_teacher",
    "orientation_professional",
    "social_educator",
    "tis",
    "tei",
    "vetllador",
    "support_staff",
    "administration_services",
    "other_education_staff",
  ]),
  privacyAcknowledged: z.boolean().refine((value) => value, {
    message: "Cal acceptar l'avis de privacitat.",
  }),
});
