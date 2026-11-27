import { z } from "zod";

export const commentBodySchema = z.object({
  comment: z.string().min(1, "Comment is required"),
});

export const optionalCommentSchema = z.object({
  comment: z.string().optional(),
});

export const reassignSchema = z.object({
  newSectionHeadId: z.string().min(1),
  comment: z.string().min(1),
});

export const reportingMatrixUpdateSchema = z.object({
  assignments: z.array(
    z.object({
      caseManagerId: z.string(),
      directSectionHeadId: z.string().nullable(),
    })
  ),
});