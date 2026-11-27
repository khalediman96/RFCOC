import { Household } from "../models/Household.model.js";
import {
  HOLD_STATUSES,
  RcocRequest,
  type BlockingHold,
} from "../models/RcocRequest.model.js";
import { hasNonBlockingOpenCoc } from "./openCocRouting.service.js";
import { createAndLinkCocForRcoc } from "./cocCreation.service.js";
import { dispatchNotification, notifyApGroup } from "./notification.service.js";

export function isBlockingHold(status: string): status is BlockingHold {
  return (HOLD_STATUSES as string[]).includes(status);
}

export async function evaluateOpenCocHold(
  householdId: string
): Promise<{ held: boolean; holdStatus?: BlockingHold }> {
  const household = await Household.findById(householdId);
  if (!household) return { held: false };
  if (isBlockingHold(household.openCocStatus)) {
    return { held: true, holdStatus: household.openCocStatus };
  }
  return { held: false };
}

/**
 * When the household open CoC leaves blocking statuses (PHV / PWS / RMI):
 * - Pre-AP hold: forward to Applications queue (NTF-RCOC-BA-007).
 * - Post-AP approval deferral: merge into open CoC if still non-blocking, else create CoC.
 */
export async function releaseHeldRcocs(): Promise<number> {
  const held = await RcocRequest.find({ status: "WAITING_FOR_OPEN_COC" }).populate(
    "householdId"
  );

  let released = 0;
  for (const req of held) {
    const household = await Household.findById(req.householdId);
    if (!household || isBlockingHold(household.openCocStatus)) continue;

    const apApproved = req.approvalTrail.some((entry) => entry.type === "AP_APPROVED");

    req.approvalTrail.push({
      type: "HOLD_RELEASED",
      at: new Date(),
      actorName: "System",
      comment: "Open CoC hold cleared",
    });

    if (apApproved && household) {
      if (hasNonBlockingOpenCoc(household)) {
        req.status = "MERGED_INTO_OPEN_COC";
        req.apHolderId = null;
        req.approvalTrail.push({
          type: "MERGED_INTO_OPEN_COC",
          at: new Date(),
          actorName: "System",
          metadata: {
            openCocNumber: household.openCocNumber,
            openCocStatus: household.openCocStatus,
          },
        });
        await req.save();
        released += 1;
        await dispatchNotification({
          code: "NTF-RCOC-BA-007",
          userId: req.createdByUserId.toString(),
          title: "Merged into open CoC",
          body: `Request ${req.requestNumber} was merged into the household open CoC.`,
          rcocRequestId: req._id,
        });
      } else {
        const { cocNumber } = await createAndLinkCocForRcoc(req);
        await req.save();
        released += 1;
        await dispatchNotification({
          code: "NTF-RCOC-AP-003",
          userId: req.createdByUserId.toString(),
          title: "CoC created",
          body: `CoC ${cocNumber} was created for request ${req.requestNumber}.`,
          rcocRequestId: req._id,
        });
      }
    } else {
      req.status = "PENDING_AP_SECTION_HEAD";
      req.apHolderId = null;
      await req.save();
      released += 1;

      await notifyApGroup(
        "NTF-RCOC-BA-007",
        "RCOC forwarded to Applications",
        `Request ${req.requestNumber} is available in the group queue.`,
        req._id
      );
      await dispatchNotification({
        code: "NTF-RCOC-BA-007",
        userId: req.createdByUserId.toString(),
        title: "Hold released",
        body: `Request ${req.requestNumber} was forwarded to Applications.`,
        rcocRequestId: req._id,
      });
    }
  }
  return released;
}

export function startOpenCocWatcher(intervalMs = 30000): NodeJS.Timeout {
  return setInterval(() => {
    releaseHeldRcocs().catch(console.error);
  }, intervalMs);
}