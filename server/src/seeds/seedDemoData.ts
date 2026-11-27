import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import { User } from "../models/User.model.js";
import { Household } from "../models/Household.model.js";
import { RcocRequest } from "../models/RcocRequest.model.js";
import { CoC } from "../models/CoC.model.js";
import { DailyCounter } from "../models/DailyCounter.model.js";
import { Notification } from "../models/Notification.model.js";
import { AuditLog } from "../models/AuditLog.model.js";
import { ROLE_PERMISSIONS } from "../types/domain.types.js";
import { logger } from "../config/logger.js";
import { syncRcocCounterForToday } from "../services/sequence.service.js";
import { DEMO_FAMILY_MEMBERS } from "../data/demoFamilyMembers.js";

const members = DEMO_FAMILY_MEMBERS;

async function seed() {
  await connectDatabase();
  await Promise.all([
    User.deleteMany({}),
    Household.deleteMany({}),
    RcocRequest.deleteMany({}),
    CoC.deleteMany({}),
    DailyCounter.deleteMany({}),
    Notification.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);

  const baHead = await User.create({
    personaId: "ba-section-head",
    name: "Mariam Al Zaabi",
    email: "mariam.sh@adssa.ae",
    sector: "BA",
    role: "BA_SECTION_HEAD",
    permissions: ROLE_PERMISSIONS.BA_SECTION_HEAD,
    gatewayLabel: "BA Section Head",
    gatewayDescription: "Approve, send back, or reject team requests",
  });

  const baHead2 = await User.create({
    personaId: "ba-section-head-2",
    name: "Sara Al Khaili",
    email: "sara.sh@adssa.ae",
    sector: "BA",
    role: "BA_SECTION_HEAD",
    permissions: ROLE_PERMISSIONS.BA_SECTION_HEAD,
    gatewayLabel: "BA Section Head (Other)",
    gatewayDescription: "Other section — demo for Other Section Head Requests tab",
  });

  const baDirector = await User.create({
    personaId: "ba-director",
    name: "Dr. Yousef Al Zaabi",
    email: "khalid.director@adssa.ae",
    sector: "BA",
    role: "BA_DIRECTOR",
    permissions: ROLE_PERMISSIONS.BA_DIRECTOR,
    gatewayLabel: "BA Director",
    gatewayDescription: "Governance, reporting matrix, reassignment",
  });

  const cmWith = await User.create({
    personaId: "cm-with-sh",
    name: "Layla Hassan",
    email: "layla.cm@adssa.ae",
    sector: "BA",
    role: "CASE_MANAGER",
    permissions: ROLE_PERMISSIONS.CASE_MANAGER,
    directSectionHeadId: baHead._id,
    gatewayLabel: "Case Manager (With Section Head)",
    gatewayDescription: "Create and submit requests routed to your Section Head",
  });

  const cmNo = await User.create({
    personaId: "cm-no-sh",
    name: "Omar Nasser",
    email: "omar.cm@adssa.ae",
    sector: "BA",
    role: "CASE_MANAGER",
    permissions: ROLE_PERMISSIONS.CASE_MANAGER,
    directSectionHeadId: null,
    gatewayLabel: "Case Manager (No Section Head)",
    gatewayDescription: "Draft only until reporting matrix is updated",
  });

  const apHead = await User.create({
    personaId: "ap-section-head",
    name: "Noor Al Suwaidi",
    email: "noor.ap@adssa.ae",
    sector: "AP",
    role: "AP_SECTION_HEAD",
    permissions: ROLE_PERMISSIONS.AP_SECTION_HEAD,
    gatewayLabel: "Application Section Head",
    gatewayDescription: "Pick, approve, and reject Applications queue requests",
  });

  const apSupervisor = await User.create({
    personaId: "ap-supervisor",
    name: "Rashid Al Zaabi",
    email: "rashid.supervisor@adssa.ae",
    sector: "AP",
    role: "AP_SUPERVISOR",
    permissions: ROLE_PERMISSIONS.AP_SUPERVISOR,
    gatewayLabel: "Applications Supervisor",
    gatewayDescription: "Force release picked requests",
  });

  await User.create({
    personaId: "cm-head",
    name: "Blocked CM Head",
    email: "blocked@adssa.ae",
    sector: "BA",
    role: "CASE_MANAGER_HEAD",
    permissions: [],
    gatewayLabel: "Case Manager Head (Demo Denied)",
    gatewayDescription: "Demonstrates unauthorized access handling",
  });

  const households = await Household.insertMany([
    {
      sspNumber: "SSP-10001",
      members,
      openCocStatus: "UNDER_QC_APPROVAL",
      openCocNumber: "RFCOC-2026-11-17-001",
      benefitId: "00142",
      monthlySupportAed: 3200,
    },
    {
      sspNumber: "SSP-10002",
      applicationRejected: true,
      members,
      openCocStatus: "NONE",
      benefitId: "00143",
      monthlySupportAed: 2800,
    },
    {
      sspNumber: "SSP-120334",
      members,
      openCocStatus: "PENDING_HOME_VISIT",
      openCocNumber: "RFCOC-2026-11-17-001",
      benefitId: "119860",
      monthlySupportAed: 3100,
    },
    {
      sspNumber: "SSP-10004",
      members,
      openCocStatus: "PENDING_WEALTH_SCREENING",
      openCocNumber: "COC-OPEN-002",
      benefitId: "00145",
      monthlySupportAed: 2950,
    },
    {
      sspNumber: "SSP-10005",
      members,
      openCocStatus: "RMI",
      openCocNumber: "COC-OPEN-003",
      benefitId: "00146",
      monthlySupportAed: 3000,
    },
    /** No open CoC — forward to BA/AP without open-CoC hold */
    {
      sspNumber: "SSP-20001",
      members,
      openCocStatus: "NONE",
      openCocNumber: null,
      benefitId: "20001",
      monthlySupportAed: 3050,
    },
    /** Open CoC, non-blocking (Under QC) — existing open CoC does not hold the RCOC */
    {
      sspNumber: "SSP-20002",
      members,
      openCocStatus: "UNDER_QC_APPROVAL",
      openCocNumber: "COC-DEMO-OPEN-20002",
      benefitId: "20002",
      monthlySupportAed: 3150,
    },
    /** Open CoC, blocking (pending home visit) — RCOC becomes Waiting for the open CoC after BA/AP gate */
    {
      sspNumber: "SSP-20003",
      members,
      openCocStatus: "PENDING_HOME_VISIT",
      openCocNumber: "COC-DEMO-OPEN-20003",
      benefitId: "20003",
      monthlySupportAed: 3250,
    },
  ]);

  const baseRequest = {
    requestType: "INCORRECT_DETAILS",
    householdId: households[0]._id,
    sspNumber: households[0].sspNumber,
    familyMemberEids: ["784199012345671"],
    beneficiaries: [
      {
        memberEmiratesId: "784199012345671",
        memberName: "Ahmed Al Mansoori",
        changeNotes: "Correct name spelling",
      },
    ],
    justification: "Demo seeded justification for review",
    createdByUserId: cmWith._id,
    assignedBaSectionHeadId: baHead._id,
  };

  type SeedRow = {
    status: string;
    requestNumber?: string;
    householdId?: mongoose.Types.ObjectId;
    sspNumber?: string;
    apHolderId?: mongoose.Types.ObjectId | null;
    assignedBaSectionHeadId?: mongoose.Types.ObjectId;
    createdByUserId?: mongoose.Types.ObjectId;
  };

  const statuses: SeedRow[] = [
    {
      status: "WAITING_FOR_OPEN_COC",
      requestNumber: "RFCOC-2026-11-17-001",
      householdId: households[0]._id,
      sspNumber: "SSP-10001",
      assignedBaSectionHeadId: baHead._id,
    },
    {
      status: "WAITING_FOR_OPEN_COC",
      requestNumber: "RFCOC-2026-11-24-009",
      householdId: households[0]._id,
      sspNumber: "SSP-10001",
      assignedBaSectionHeadId: baHead._id,
    },
    {
      status: "PENDING_AP_SECTION_HEAD",
      requestNumber: "RFCOC-2026-11-17-002",
      householdId: households[0]._id,
      sspNumber: "SSP-10001",
    },
    {
      status: "IN_PREPARATION",
      requestNumber: "RFCOC-2026-11-17-003",
      householdId: households[0]._id,
      sspNumber: "SSP-10001",
    },
    { status: "IN_PREPARATION", requestNumber: "RCOC-2026-11-24-000" },
    { status: "PENDING_BA_SECTION_HEAD", requestNumber: "RCOC-2026-11-24-001" },
    { status: "RETURNED_TO_CM", requestNumber: "RCOC-2026-11-24-002" },
    {
      status: "WAITING_FOR_OPEN_COC",
      requestNumber: "RCOC-2026-11-24-003",
      householdId: households[2]._id,
      sspNumber: "SSP-120334",
    },
    { status: "PENDING_AP_SECTION_HEAD", requestNumber: "RCOC-2026-11-24-004", apHolderId: null },
    {
      status: "PENDING_AP_SECTION_HEAD",
      requestNumber: "RCOC-2026-11-24-005",
      apHolderId: apHead._id,
    },
    { status: "COC_CREATED", requestNumber: "RCOC-2026-11-24-006" },
    { status: "REJECTED_BY_BA", requestNumber: "RCOC-2026-11-24-007" },
    { status: "REJECTED_BY_AP", requestNumber: "RCOC-2026-11-24-008" },
    {
      status: "PENDING_BA_SECTION_HEAD",
      requestNumber: "RCOC-2026-11-24-011",
      assignedBaSectionHeadId: baHead2._id,
      createdByUserId: cmWith._id,
    },
    {
      status: "PENDING_AP_SECTION_HEAD",
      requestNumber: "RCOC-2026-11-24-012",
      createdByUserId: baHead._id,
      assignedBaSectionHeadId: baHead._id,
    },
    {
      status: "MERGED_INTO_OPEN_COC",
      requestNumber: "RCOC-2026-11-26-MERGE",
      householdId: households[6]._id,
      sspNumber: "SSP-20002",
    },
    {
      status: "PENDING_AP_SECTION_HEAD",
      requestNumber: "RCOC-2026-11-26-APQC",
      householdId: households[6]._id,
      sspNumber: "SSP-20002",
      apHolderId: null,
    },
  ];

  const cmNoDraftSeed = [
    {
      status: "IN_PREPARATION" as const,
      householdId: households[1]._id,
      sspNumber: households[1].sspNumber,
      requestType: "INCORRECT_DETAILS",
      justification: "Correct beneficiary name on household register",
    },
    {
      status: "IN_PREPARATION" as const,
      householdId: households[0]._id,
      sspNumber: households[0].sspNumber,
      requestType: "OTHER",
      justification: "Additional notes for household circumstances",
    },
    {
      status: "IN_PREPARATION" as const,
      householdId: households[3]._id,
      sspNumber: households[3].sspNumber,
      requestType: "ADDITIONAL_INCOME",
      justification: "Declare part-time income for household member",
    },
    {
      status: "IN_PREPARATION" as const,
      householdId: households[2]._id,
      sspNumber: households[2].sspNumber,
      requestType: "EMPOWERED",
      justification: "Empowerment details pending final documents",
    },
    {
      status: "IN_PREPARATION" as const,
      householdId: households[4]._id,
      sspNumber: households[4].sspNumber,
      requestType: "REPLACE_HOH",
      justification: "Draft HoH replacement — awaiting section head in matrix",
    },
    {
      status: "IN_PREPARATION" as const,
      householdId: households[0]._id,
      sspNumber: households[0].sspNumber,
      requestType: "INCORRECT_DETAILS",
      justification: "Second draft on SSP-10001 for demo list pagination",
    },
  ];

  for (const row of cmNoDraftSeed) {
    await RcocRequest.create({
      requestType: row.requestType,
      householdId: row.householdId,
      sspNumber: row.sspNumber,
      familyMemberEids: ["784199012345671"],
      beneficiaries: [
        {
          memberEmiratesId: "784199012345671",
          memberName: "Ahmed Al Mansoori",
        },
      ],
      justification: row.justification,
      status: row.status,
      createdByUserId: cmNo._id,
      assignedBaSectionHeadId: null,
      approvalTrail: [{ type: "CREATED", at: new Date(), actorName: cmNo.name }],
    });
  }

  const trailWithComments = (
    entries: Array<{
      type: string;
      at: Date;
      actorName: string;
      comment?: string;
      metadata?: Record<string, unknown>;
    }>
  ) => entries;

  const demoTrail = (status: string, row?: SeedRow) => {
    if (status === "PENDING_BA_SECTION_HEAD") {
      const longReturn =
        "Please attach the official Death Certificate issued by the Department of Health along with the updated Family Book (Khulasat Al Qayd) page before resubmitting this request. In addition, please upload a clear copy of the nominated Head of Household's (Maryam Al Niyadi) valid Emirates ID and update the justification to confirm that all adult family members consent to transferring the Head of Household role so the request can proceed to Applications without further delay.";
      const reassignComment =
        "Please attach the official Death Certificate issued by the Department of Health along with the updated Family Book (Khulasat Al Qayd) page before resubmitting this request so the request can proceed to Applications without further delay.";

      return [
        {
          type: "SUBMITTED",
          at: new Date("2026-10-17T11:05:00"),
          actorName: cmWith.name,
          comment: "Final submission after uploading all Section Head requested documents.",
        },
        {
          type: "RESUBMITTED",
          at: new Date("2026-10-17T11:00:00"),
          actorName: cmWith.name,
          comment: "Resubmitted with Death Certificate and updated Family Book attachments.",
        },
        {
          type: "BA_RETURNED",
          at: new Date("2026-10-16T14:35:00"),
          actorName: baHead.name,
          comment: longReturn,
        },
        {
          type: "SUBMITTED",
          at: new Date("2026-10-16T14:35:00"),
          actorName: cmWith.name,
          comment: "Initial submission routed to Section Head per reporting matrix.",
        },
        {
          type: "CREATED",
          at: new Date("2026-10-16T14:35:00"),
          actorName: cmWith.name,
          comment: "Request opened for household SSP-10001 change of circumstances.",
        },
        {
          type: "BA_REASSIGNED",
          at: new Date("2026-10-16T11:45:00"),
          actorName: baDirector.name,
          comment: reassignComment,
        },
        {
          type: "BA_RETURNED",
          at: new Date("2026-10-15T16:20:00"),
          actorName: baHead.name,
          comment:
            "Beneficiary Emirates ID must match the household register exactly. Please correct the member ID and attach a legible Emirates ID copy.",
        },
        {
          type: "RESUBMITTED",
          at: new Date("2026-10-15T17:00:00"),
          actorName: cmWith.name,
          comment: "Updated beneficiary Emirates ID to match the household register.",
        },
        {
          type: "SUBMITTED",
          at: new Date("2026-10-14T10:35:00"),
          actorName: "System",
          comment:
            "Assigned automatically to the creator's direct section head per Reporting Matrix.",
        },
        {
          type: "DRAFT_SAVED",
          at: new Date("2026-10-13T15:00:00"),
          actorName: cmWith.name,
          comment: "Paused while waiting for the updated Family Book scan from the client.",
        },
        {
          type: "DRAFT_SAVED",
          at: new Date("2026-10-12T09:30:00"),
          actorName: cmWith.name,
          comment: "Saved draft while gathering death certificate supporting documents.",
        },
        {
          type: "CREATED",
          at: new Date("2026-10-12T08:45:00"),
          actorName: cmWith.name,
          comment: "Started change of circumstances request after household verification.",
        },
        {
          type: "BA_RETURNED",
          at: new Date("2026-10-11T13:10:00"),
          actorName: baHead.name,
          comment: "Justification is too brief — explain why the Head of Household change is required.",
        },
        {
          type: "DRAFT_SAVED",
          at: new Date("2026-10-10T16:45:00"),
          actorName: cmWith.name,
          comment: "Draft saved after phone consultation with the beneficiary family.",
        },
        {
          type: "SUBMITTED",
          at: new Date("2026-10-09T09:20:00"),
          actorName: cmWith.name,
          comment: "First submission attempt before mandatory attachments were ready.",
        },
      ];
    }

    const longReturn =
      "Please attach the official Death Certificate issued by the Department of Health along with the updated Family Book (Khulasat Al Qayd) page before resubmitting this request.";

    if (status === "RETURNED_TO_CM") {
      const longReturnTrail =
        "Please attach the official Death Certificate issued by the Department of Health along with the updated Family Book (Khulasat Al Qayd) page before resubmitting this request. In addition, please upload a clear copy of the nominated Head of Household's (Maryam Al Niyadi) valid Emirates ID and update the justification to confirm that all adult family members consent to transferring the Head of Household role so the request can proceed to Applications without further delay.";
      return trailWithComments([
        {
          type: "BA_RETURNED",
          at: new Date("2026-11-20T14:35:00"),
          actorName: baHead.name,
          comment: longReturnTrail,
        },
        {
          type: "SUBMITTED",
          at: new Date("2026-11-19T11:05:00"),
          actorName: cmWith.name,
          comment: "Submitted for Section Head review after correcting beneficiary details.",
        },
        {
          type: "RESUBMITTED",
          at: new Date("2026-11-18T16:00:00"),
          actorName: cmWith.name,
          comment: "Resubmitted with updated Family Book attachment.",
        },
        {
          type: "BA_RETURNED",
          at: new Date("2026-11-17T14:35:00"),
          actorName: baHead.name,
          comment: longReturn,
        },
        {
          type: "SUBMITTED",
          at: new Date("2026-11-16T11:05:00"),
          actorName: cmWith.name,
          comment: "Initial submission routed to Section Head.",
        },
        {
          type: "CREATED",
          at: new Date("2026-11-16T09:00:00"),
          actorName: cmWith.name,
          comment: "Opened request to correct beneficiary and empowerment details.",
        },
      ]);
    }

    if (status === "REJECTED_BY_BA") {
      return trailWithComments([
        {
          type: "BA_REJECTED",
          at: new Date("2026-11-19T16:00:00"),
          actorName: baHead.name,
          comment:
            "Upon verification against official ICP and civil registry records, the nominated individual does not meet the eligibility criteria for Head of Household transfer under current social support regulations. No CoC has been created",
        },
        {
          type: "SUBMITTED",
          at: new Date("2026-11-17T10:00:00"),
          actorName: cmWith.name,
          comment: "Submitted with incomplete attachment set.",
        },
        { type: "CREATED", at: new Date("2026-11-17T09:00:00"), actorName: cmWith.name },
      ]);
    }

    if (status === "REJECTED_BY_AP") {
      return trailWithComments([
        {
          type: "AP_REJECTED",
          at: new Date("2026-11-22T15:30:00"),
          actorName: apHead.name,
          comment: "QC failed — empowerment income proof does not match declared amounts.",
        },
        {
          type: "AP_PICKED",
          at: new Date("2026-11-21T09:00:00"),
          actorName: apHead.name,
          comment: "Picked for Applications QC review.",
        },
        {
          type: "FORWARDED_TO_AP",
          at: new Date("2026-11-20T14:00:00"),
          actorName: "System",
          comment: "Forwarded to Applications after BA Section Head approval.",
        },
        {
          type: "BA_APPROVED",
          at: new Date("2026-11-19T11:00:00"),
          actorName: baHead.name,
          comment: "Approved for forwarding to Applications.",
        },
        {
          type: "SUBMITTED",
          at: new Date("2026-11-18T10:00:00"),
          actorName: cmWith.name,
        },
      ]);
    }

    if (status === "PENDING_AP_SECTION_HEAD") {
      return trailWithComments([
        {
          type: "FORWARDED_TO_AP",
          at: new Date("2026-11-23T09:00:00"),
          actorName: "System",
          comment: "In Applications queue awaiting Section Head pick-up.",
        },
        {
          type: "BA_APPROVED",
          at: new Date("2026-11-22T14:00:00"),
          actorName: baHead.name,
          comment: "BA approval granted — ready for Applications QC.",
        },
        {
          type: "SUBMITTED",
          at: new Date("2026-11-21T10:30:00"),
          actorName: cmWith.name,
          comment: "Resubmitted with all mandatory attachments.",
        },
        {
          type: "CREATED",
          at: new Date("2026-11-21T09:00:00"),
          actorName: cmWith.name,
        },
      ]);
    }

    if (status === "WAITING_FOR_OPEN_COC") {
      return trailWithComments([
        {
          type: "HELD_FOR_OPEN_COC",
          at: new Date("2026-11-16T12:00:00"),
          actorName: "System",
          comment: "On hold until the household open CoC leaves a blocking status (home visit, wealth screening, or RMI).",
          metadata: { holdStatus: "PENDING_HOME_VISIT" },
        },
        {
          type: "BA_APPROVED",
          at: new Date("2026-11-15T11:00:00"),
          actorName: baHead.name,
          comment: "Approved; open CoC hold applied per household policy.",
        },
        {
          type: "SUBMITTED",
          at: new Date("2026-11-14T10:00:00"),
          actorName: cmWith.name,
          comment: "Submitted while household has active open CoC.",
        },
        { type: "CREATED", at: new Date("2026-11-14T09:00:00"), actorName: cmWith.name },
      ]);
    }

    if (status === "MERGED_INTO_OPEN_COC") {
      return trailWithComments([
        {
          type: "MERGED_INTO_OPEN_COC",
          at: new Date("2026-11-26T12:00:00"),
          actorName: "System",
          metadata: { openCocNumber: "COC-DEMO-OPEN-20002" },
        },
        {
          type: "AP_APPROVED",
          at: new Date("2026-11-26T11:30:00"),
          actorName: apHead.name,
          comment: "Merged into household open CoC under QC.",
        },
        {
          type: "AP_PICKED",
          at: new Date("2026-11-26T10:00:00"),
          actorName: apHead.name,
        },
        {
          type: "FORWARDED_TO_AP",
          at: new Date("2026-11-25T15:00:00"),
          actorName: baHead.name,
        },
        {
          type: "BA_APPROVED",
          at: new Date("2026-11-25T14:00:00"),
          actorName: baHead.name,
        },
        {
          type: "SUBMITTED",
          at: new Date("2026-11-25T10:00:00"),
          actorName: cmWith.name,
        },
        { type: "CREATED", at: new Date("2026-11-25T09:00:00"), actorName: cmWith.name },
      ]);
    }

    if (status === "COC_CREATED") {
      return trailWithComments([
        {
          type: "COC_CREATED",
          at: new Date("2026-11-24T16:00:00"),
          actorName: "System",
          comment: "Certificate of Compliance COC-2026-11-24-001 created and linked to this request.",
        },
        {
          type: "AP_APPROVED",
          at: new Date("2026-11-24T14:30:00"),
          actorName: apHead.name,
          comment: "Applications QC passed — CoC issuance triggered.",
        },
        {
          type: "AP_PICKED",
          at: new Date("2026-11-23T09:15:00"),
          actorName: apHead.name,
          comment: "Picked from Applications queue for final review.",
        },
        {
          type: "BA_APPROVED",
          at: new Date("2026-11-22T11:00:00"),
          actorName: baHead.name,
          comment: "BA Section Head approval recorded.",
        },
        {
          type: "SUBMITTED",
          at: new Date("2026-11-21T10:00:00"),
          actorName: cmWith.name,
        },
      ]);
    }

  return trailWithComments([
    {
      type: "SUBMITTED",
      at: new Date(),
      actorName: cmWith.name,
      comment: "Request submitted for review.",
    },
    {
      type: "CREATED",
      at: new Date(),
      actorName: cmWith.name,
      comment: "Request for CoC created.",
    },
  ]);
  };

  for (const [idx, row] of statuses.entries()) {
    const payload = {
      ...baseRequest,
      ...row,
      householdId: row.householdId ?? baseRequest.householdId,
      sspNumber: row.sspNumber ?? baseRequest.sspNumber,
      createdByUserId: row.createdByUserId ?? baseRequest.createdByUserId,
      assignedBaSectionHeadId:
        row.assignedBaSectionHeadId ?? baseRequest.assignedBaSectionHeadId,
      approvalTrail: demoTrail(row.status, row),
    };

    if (row.status === "COC_CREATED") {
      const reqDoc = await RcocRequest.create({ ...payload, status: row.status });
      const coc = await CoC.create({
        cocNumber: "COC-2026-11-24-001",
        sspNumber: payload.sspNumber,
        benefitId: "BEN-DEMO-001",
        submittedBy: "System",
        linkedRcocId: reqDoc._id,
      });
      reqDoc.linkedCocId = coc._id;
      await reqDoc.save();
      continue;
    }

    if (row.status === "RETURNED_TO_CM") {
      const ssp = payload.sspNumber as string;
      Object.assign(payload, {
        requestType: "OTHER",
        justification:
          "The beneficiary's official ID shows a different date of birth from the date recorded in the Family Book and the death certificate shows a different place of death.",
        wizardState: {
          search: ssp,
          step2Form: {
            changes: [
              {
                id: "returned-c1",
                requestType: "INCORRECT_DETAILS",
                beneficiaryEmiratesId: "784199012345671",
                changeJustification:
                  "SSP records show Salim as HoH while the Family Book lists Maryam — attach reconciled Family Book.",
                changeNotes: "",
                attachments: [],
              },
              {
                id: "returned-c2",
                requestType: "EMPOWERED",
                beneficiaryEmiratesId: "784198812345672",
                empowermentEmployer: "ADNOC",
                empowermentSector: "Energy",
                empowermentJobType: "Full-time",
                changeJustification: "Family member has empowered employment.",
                changeNotes: "",
                attachments: [],
              },
              {
                id: "returned-c3",
                requestType: "EMPOWERED",
                beneficiaryEmiratesId: "784198912345673",
                empowermentEmployer: "Etihad",
                empowermentSector: "Aviation",
                empowermentJobType: "Full-time",
                changeJustification: "Second beneficiary empowerment record.",
                changeNotes: "",
                attachments: [],
              },
            ],
            activeChangeId: null,
            committedChangeIds: ["returned-c1", "returned-c2", "returned-c3"],
            uploadError: null,
          },
        },
      });
    }

    await RcocRequest.create(payload);
    if (idx === 0) {
      await Household.findByIdAndUpdate(households[0]._id, {
        hasOpenRcoc: true,
      });
    }
  }

  await syncRcocCounterForToday();

  logger.info("Seed completed");
  logger.info(
    "Demo household SSP lookup: SSP-20001 (no open CoC) | SSP-20002 (open CoC, no hold / Under QC) | SSP-20003 (open CoC, hold / home visit) | SSP-10001 (legacy open CoC under QC) | SSP-10002 (no open CoC) | SSP-120334 (hold / home visit)"
  );
  await mongoose.disconnect();
}

seed().catch((err) => {
  logger.error(err);
  process.exit(1);
});