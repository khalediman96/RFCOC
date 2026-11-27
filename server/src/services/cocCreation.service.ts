import type { Document } from "mongoose";
import { CoC } from "../models/CoC.model.js";
import { RcocRequest } from "../models/RcocRequest.model.js";
import { nextSequence } from "./sequence.service.js";

export async function createAndLinkCocForRcoc(
  rcoc: Document & InstanceType<typeof RcocRequest>
) {
  const cocNumber = await nextSequence("COC");
  const benefitId = `BEN-${Date.now()}`;
  const coc = await CoC.create({
    cocNumber,
    sspNumber: rcoc.sspNumber,
    benefitId,
    status: "OPEN",
    submittedBy: "System",
    linkedRcocId: rcoc._id,
  });

  rcoc.status = "COC_CREATED";
  rcoc.linkedCocId = coc._id;
  rcoc.approvalTrail.push({
    type: "COC_CREATED",
    at: new Date(),
    actorName: "System",
    metadata: { cocNumber, benefitId },
  });

  return { coc, cocNumber, benefitId };
}