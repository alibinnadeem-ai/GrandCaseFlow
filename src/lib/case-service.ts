import "server-only";

import type { CaseStatus, CreateCaseInput, User, UserRole } from "@/types";

import { z } from "zod";

import { getCaseMutationSnapshot, getWorkflowStage } from "@/lib/data";
import { getSql } from "@/lib/db";
import { AppError } from "@/lib/errors";
import {
  CASE_CREATOR_ROLES,
  COMPLIANCE_EDITOR_ROLES,
  CUSTOMER_INTIMATION_ROLES,
  REJECTION_ROLES,
} from "@/lib/workflow";

const createCaseSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(5, "Subject must be at least 5 characters long.")
    .max(200, "Subject must be 200 characters or fewer."),
  type: z.enum(["REALLOCATION", "GENERAL"]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  customerName: z
    .string()
    .trim()
    .min(3, "Customer name must be at least 3 characters long.")
    .max(120, "Customer name must be 120 characters or fewer."),
  customerCnic: z
    .string()
    .trim()
    .min(5, "Customer CNIC must be at least 5 characters long.")
    .max(30, "Customer CNIC must be 30 characters or fewer."),
  customerPhone: z
    .string()
    .trim()
    .min(7, "Customer phone must be at least 7 characters long.")
    .max(30, "Customer phone must be 30 characters or fewer."),
  propertyBlock: z
    .string()
    .trim()
    .min(1, "Block is required.")
    .max(20, "Block must be 20 characters or fewer."),
  propertyPhase: z
    .string()
    .trim()
    .min(1, "Phase is required.")
    .max(20, "Phase must be 20 characters or fewer."),
  propertyPlotNo: z
    .string()
    .trim()
    .min(1, "Plot number is required.")
    .max(40, "Plot number must be 40 characters or fewer."),
  propertySize: z
    .string()
    .trim()
    .min(1, "Plot size is required.")
    .max(40, "Plot size must be 40 characters or fewer."),
  netPrice: z.coerce.number().min(0, "Net price cannot be negative."),
  received: z.coerce.number().min(0, "Received amount cannot be negative."),
  outstanding: z.coerce.number().min(0, "Outstanding amount cannot be negative."),
  ledgerVerified: z.boolean(),
  initialRemark: z
    .string()
    .trim()
    .max(1200, "Opening remark must be 1200 characters or fewer.")
    .optional()
    .or(z.literal("")),
});

const remarkSchema = z.object({
  text: z.string().trim().min(2).max(4000),
  action: z.string().trim().min(2).max(64).default("COMMENTED"),
});

const complianceSchema = z.object({
  confirmed: z.boolean(),
});

const rejectionSchema = z.object({
  reason: z.string().trim().min(5).max(1200),
});

function assertAllowedRole(user: User, roles: UserRole[], message: string) {
  if (!roles.includes(user.role)) {
    throw new AppError(403, message);
  }
}

async function addCaseEvent(caseId: string, actorId: string, eventType: string, description: string, metadata: Record<string, unknown> = {}) {
  const sql = getSql();
  await sql`
    INSERT INTO case_events (id, case_id, actor_user_id, event_type, description, metadata)
    VALUES (${crypto.randomUUID()}, ${caseId}, ${actorId}, ${eventType}, ${description}, ${JSON.stringify(metadata)})
  `;
}

async function getNextCaseNumber() {
  const sql = getSql();
  const year = new Date().getFullYear();
  const rows = (await sql`
    SELECT COUNT(*)::int AS count
    FROM cases
    WHERE case_no LIKE ${`GC-CSD-${year}-%`}
  `) as Array<{ count: number }>;

  const count = rows[0]?.count ?? 0;
  return `GC-CSD-${year}-${String(count + 1).padStart(4, "0")}`;
}

async function assertStagePermission(user: User, stageId: number) {
  const stage = await getWorkflowStage(stageId);
  if (!stage) {
    throw new AppError(404, "Workflow stage not found.");
  }

  if (!stage.allowedRoles.includes(user.role)) {
    throw new AppError(403, `Only ${stage.allowedRoles.join(", ")} can act on this stage.`);
  }

  return stage;
}

export async function createCase(actor: User, payload: CreateCaseInput) {
  assertAllowedRole(actor, CASE_CREATOR_ROLES, "Only CSD and admin roles can create new cases.");

  const parsed = createCaseSchema.parse(payload);
  const sql = getSql();
  const caseId = crypto.randomUUID();
  const caseNo = await getNextCaseNumber();
  const initialStage = await getWorkflowStage(1);

  if (!initialStage) {
    throw new AppError(500, "Initial workflow stage is missing.");
  }

  await sql`
    INSERT INTO cases (
      id,
      case_no,
      subject,
      type,
      priority,
      current_stage_id,
      status,
      compliance_confirmed,
      customer_informed,
      initiator_user_id,
      customer_name,
      customer_cnic,
      customer_phone,
      property_block,
      property_phase,
      property_plot_no,
      property_size,
      financial_net_price,
      financial_received,
      financial_outstanding,
      financial_ledger_verified
    )
    VALUES (
      ${caseId},
      ${caseNo},
      ${parsed.subject},
      ${parsed.type},
      ${parsed.priority},
      ${initialStage.id},
      ${initialStage.status},
      false,
      false,
      ${actor.id},
      ${parsed.customerName},
      ${parsed.customerCnic},
      ${parsed.customerPhone},
      ${parsed.propertyBlock},
      ${parsed.propertyPhase},
      ${parsed.propertyPlotNo},
      ${parsed.propertySize},
      ${parsed.netPrice},
      ${parsed.received},
      ${parsed.outstanding},
      ${parsed.ledgerVerified}
    )
  `;

  if (parsed.initialRemark) {
    await sql`
      INSERT INTO case_remarks (id, case_id, author_user_id, text, action)
      VALUES (${crypto.randomUUID()}, ${caseId}, ${actor.id}, ${parsed.initialRemark}, ${"COMMENTED"})
    `;
  }

  await addCaseEvent(caseId, actor.id, "CASE_CREATED", `${actor.name} created ${caseNo}.`, {
    caseNo,
    stageId: initialStage.id,
  });

  if (parsed.initialRemark) {
    await addCaseEvent(caseId, actor.id, "REMARK_ADDED", `${actor.name} added the opening note.`, {
      action: "COMMENTED",
    });
  }

  return caseId;
}

export async function addRemark(caseId: string, actor: User, payload: { text: string; action?: string }) {
  const parsed = remarkSchema.parse(payload);
  const snapshot = await getCaseMutationSnapshot(caseId);
  if (!snapshot) {
    throw new AppError(404, "Case not found.");
  }

  const sql = getSql();
  await sql`
    INSERT INTO case_remarks (id, case_id, author_user_id, text, action)
    VALUES (${crypto.randomUUID()}, ${caseId}, ${actor.id}, ${parsed.text}, ${parsed.action})
  `;

  await addCaseEvent(caseId, actor.id, "REMARK_ADDED", `${actor.name} added a minute sheet remark.`, {
    action: parsed.action,
    caseNo: snapshot.caseNo,
  });
}

export async function setCompliance(caseId: string, actor: User, payload: { confirmed: boolean }) {
  assertAllowedRole(actor, COMPLIANCE_EDITOR_ROLES, "Only Compliance or Admin can update the compliance gate.");

  const parsed = complianceSchema.parse(payload);
  const snapshot = await getCaseMutationSnapshot(caseId);
  if (!snapshot) {
    throw new AppError(404, "Case not found.");
  }

  const sql = getSql();
  await sql`
    UPDATE cases
    SET compliance_confirmed = ${parsed.confirmed}
    WHERE id = ${caseId}
  `;

  await addCaseEvent(
    caseId,
    actor.id,
    parsed.confirmed ? "COMPLIANCE_CONFIRMED" : "COMPLIANCE_REOPENED",
    parsed.confirmed
      ? `${actor.name} confirmed the compliance gate.`
      : `${actor.name} marked the compliance gate as pending again.`,
    { confirmed: parsed.confirmed },
  );
}

export async function moveCase(caseId: string, actor: User, direction: "forward" | "backward") {
  const snapshot = await getCaseMutationSnapshot(caseId);
  if (!snapshot) {
    throw new AppError(404, "Case not found.");
  }

  if (snapshot.status === "REJECTED") {
    throw new AppError(400, "Rejected cases cannot move through the workflow.");
  }

  const currentStage = await assertStagePermission(actor, snapshot.currentStageId);

  if (direction === "forward" && currentStage.id === 5 && !snapshot.complianceConfirmed) {
    throw new AppError(400, "Compliance must be confirmed before the case can move forward.");
  }

  const targetStageId = direction === "forward" ? currentStage.id + 1 : currentStage.id - 1;
  const targetStage = await getWorkflowStage(targetStageId);

  if (!targetStage) {
    throw new AppError(400, direction === "forward" ? "Case is already at the final stage." : "Case is already at the first stage.");
  }

  const sql = getSql();
  await sql`
    UPDATE cases
    SET current_stage_id = ${targetStage.id}, status = ${targetStage.status}
    WHERE id = ${caseId}
  `;

  await addCaseEvent(
    caseId,
    actor.id,
    direction === "forward" ? "CASE_FORWARDED" : "CASE_RETURNED",
    direction === "forward"
      ? `${actor.name} moved the case to ${targetStage.name}.`
      : `${actor.name} returned the case to ${targetStage.name}.`,
    {
      fromStageId: currentStage.id,
      toStageId: targetStage.id,
      caseNo: snapshot.caseNo,
    },
  );
}

export async function markCustomerInformed(caseId: string, actor: User) {
  assertAllowedRole(actor, CUSTOMER_INTIMATION_ROLES, "Only CSD and Admin can mark customer intimation.");

  const snapshot = await getCaseMutationSnapshot(caseId);
  if (!snapshot) {
    throw new AppError(404, "Case not found.");
  }

  const customerStage = await getWorkflowStage(snapshot.currentStageId < 9 ? 9 : snapshot.currentStageId);
  if (!customerStage) {
    throw new AppError(500, "Customer intimation stage is missing.");
  }

  const sql = getSql();
  await sql`
    UPDATE cases
    SET
      customer_informed = true,
      current_stage_id = ${customerStage.id},
      status = ${customerStage.status}
    WHERE id = ${caseId}
  `;

  await addCaseEvent(caseId, actor.id, "CUSTOMER_INFORMED", `${actor.name} marked the customer as informed.`, {
    stageId: customerStage.id,
  });
}

export async function rejectCase(caseId: string, actor: User, payload: { reason: string }) {
  assertAllowedRole(actor, REJECTION_ROLES, "Only CEO or Admin can reject a case.");

  const parsed = rejectionSchema.parse(payload);
  const snapshot = await getCaseMutationSnapshot(caseId);
  if (!snapshot) {
    throw new AppError(404, "Case not found.");
  }

  const sql = getSql();
  await sql`
    UPDATE cases
    SET status = ${"REJECTED" satisfies CaseStatus}
    WHERE id = ${caseId}
  `;

  await sql`
    INSERT INTO case_remarks (id, case_id, author_user_id, text, action)
    VALUES (${crypto.randomUUID()}, ${caseId}, ${actor.id}, ${parsed.reason}, ${"REJECTED"})
  `;

  await addCaseEvent(caseId, actor.id, "CASE_REJECTED", `${actor.name} rejected the case.`, {
    reason: parsed.reason,
    caseNo: snapshot.caseNo,
  });
}
