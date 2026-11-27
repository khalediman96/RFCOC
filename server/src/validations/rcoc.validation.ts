import { z } from "zod";
import { normalizeId } from "../utils/normalizeId.js";

const eidSchema = z
  .string()
  .transform(normalizeId)
  .refine((v) => /^\d{15}$/.test(v), "Emirates ID must be 15 digits");

export const householdSearchSchema = z.object({
  q: z.string().min(3),
});

const attachmentSchema = z.object({
  filename: z.string(),
  originalName: z.string(),
  mimeType: z.string(),
  size: z.number(),
  path: z.string(),
});

const beneficiarySchema = z.object({
  memberEmiratesId: eidSchema,
  memberName: z.string().min(1),
  changeNotes: z.string().max(500).optional(),
});

const empowermentSchema = z.object({
  memberEmiratesId: eidSchema.optional(),
  memberName: z.string().optional(),
  empowermentType: z.string().optional(),
  empoweringEntity: z.string().optional(),
  programName: z.string().optional(),
  referenceNumber: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  notes: z.string().optional(),
  letterFile: attachmentSchema.optional(),
});

const hohSchema = z.object({
  currentHoHEmiratesId: eidSchema,
  currentHoHName: z.string(),
  reason: z.string().min(1),
  newHoHEmiratesId: eidSchema,
  newHoHName: z.string(),
});

const requestTypeEnum = z.enum([
  "REPLACE_HOH",
  "ADDITIONAL_INCOME",
  "INCORRECT_DETAILS",
  "OTHER",
  "EMPOWERED",
]);

const draftBeneficiarySchema = z.object({
  memberEmiratesId: z.string().optional(),
  memberName: z.string().optional(),
  changeNotes: z.string().max(500).optional(),
});

const baseRcocBody = z.object({
  householdId: z.string().min(1),
  requestType: requestTypeEnum,
  hohReplacement: hohSchema.optional(),
  beneficiaries: z.array(beneficiarySchema).optional(),
  empowerment: empowermentSchema.optional(),
  justification: z.string().optional(),
  attachments: z.array(attachmentSchema).optional(),
});

/** Draft create/update — keeps wizard step + in-progress form; domain fields optional */
export const saveDraftSchema = z.object({
  householdId: z.string().min(1),
  wizardStep: z.coerce.number().min(1).max(3).optional(),
  wizardState: z.record(z.string(), z.unknown()).optional(),
  requestType: requestTypeEnum.optional(),
  hohReplacement: hohSchema.optional(),
  beneficiaries: z.array(draftBeneficiarySchema).optional(),
  empowerment: empowermentSchema.optional(),
  justification: z.string().optional(),
  attachments: z.array(attachmentSchema).optional(),
});

export const createRcocSchema = saveDraftSchema;
export const updateDraftSchema = saveDraftSchema.partial();

export const rcocListQuerySchema = z.object({
  status: z.string().optional(),
  bucket: z
    .enum(["all", "drafts_returned", "in_progress", "closed"])
    .optional(),
  q: z.string().optional(),
  group: z.enum(["all", "unassigned", "mine"]).optional(),
  page: z.coerce.number().default(1),
  limit: z.coerce.number().default(20),
});

export const rcocIdParamSchema = z.object({
  id: z.string().min(1),
});