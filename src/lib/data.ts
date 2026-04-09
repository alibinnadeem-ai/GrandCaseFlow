import "server-only";

import type {
  CaseDetail,
  CaseEvent,
  CaseStatus,
  CaseSummary,
  DashboardStats,
  DatabaseUserRecord,
  Remark,
  UserRole,
  WorkflowStage,
} from "@/types";

import { getSql } from "@/lib/db";

type WorkflowStageRow = {
  id: number;
  name: string;
  dept: string;
  status: CaseStatus;
  allowed_roles: unknown;
  is_gate: boolean | null;
  is_final: boolean | null;
};

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  dept: string;
  password_hash: string;
  created_at: string;
};

type CaseSummaryRow = {
  id: string;
  case_no: string;
  subject: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status: CaseStatus;
  current_stage_id: number;
  current_stage_name: string;
  customer_name: string;
  property_block: string;
  property_plot_no: string;
  compliance_confirmed: boolean;
  customer_informed: boolean;
  created_at: string;
};

type CaseDetailRow = {
  id: string;
  case_no: string;
  subject: string;
  type: "REALLOCATION" | "GENERAL";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  current_stage_id: number;
  status: CaseStatus;
  compliance_confirmed: boolean;
  customer_informed: boolean;
  initiator_name: string;
  created_at: string;
  customer_name: string;
  customer_cnic: string;
  customer_phone: string;
  property_block: string;
  property_phase: string;
  property_plot_no: string;
  property_size: string;
  financial_net_price: string | number;
  financial_received: string | number;
  financial_outstanding: string | number;
  financial_ledger_verified: boolean;
};

type RemarkRow = {
  id: string;
  author: string;
  role: string;
  dept: string;
  text: string;
  action: string;
  created_at: string;
};

type EventRow = {
  id: string;
  event_type: string;
  description: string;
  actor_name: string | null;
  metadata: unknown;
  created_at: string;
};

type DashboardStatsRow = {
  total_cases: number;
  open_cases: number;
  approved_cases: number;
  rejected_cases: number;
  compliance_gate_cases: number;
  informed_cases: number;
};

export type CaseMutationSnapshot = {
  id: string;
  caseNo: string;
  subject: string;
  currentStageId: number;
  status: CaseStatus;
  complianceConfirmed: boolean;
  customerInformed: boolean;
};

function normalizeRoles(value: unknown): UserRole[] {
  if (Array.isArray(value)) {
    return value as UserRole[];
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? (parsed as UserRole[]) : [];
    } catch {
      return [];
    }
  }

  return [];
}

function normalizeMetadata(value: unknown): Record<string, unknown> {
  if (!value) {
    return {};
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }

  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function toNumber(value: string | number) {
  return typeof value === "number" ? value : Number(value);
}

function asRows<T>(value: unknown) {
  return value as T[];
}

function mapWorkflowStage(row: WorkflowStageRow): WorkflowStage {
  return {
    id: row.id,
    name: row.name,
    dept: row.dept,
    status: row.status,
    allowedRoles: normalizeRoles(row.allowed_roles),
    isGate: Boolean(row.is_gate),
    isFinal: Boolean(row.is_final),
  };
}

function mapUser(row: UserRow): DatabaseUserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    dept: row.dept,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
  };
}

function mapCaseSummary(row: CaseSummaryRow): CaseSummary {
  return {
    id: row.id,
    caseNo: row.case_no,
    subject: row.subject,
    priority: row.priority,
    status: row.status,
    currentStageId: row.current_stage_id,
    currentStageName: row.current_stage_name,
    customerName: row.customer_name,
    propertyLabel: `Block ${row.property_block} • Plot ${row.property_plot_no}`,
    complianceConfirmed: row.compliance_confirmed,
    customerInformed: row.customer_informed,
    createdAt: row.created_at,
  };
}

function mapRemark(row: RemarkRow): Remark {
  return {
    id: row.id,
    author: row.author,
    role: row.role,
    dept: row.dept,
    text: row.text,
    action: row.action,
    timestamp: row.created_at,
  };
}

function mapEvent(row: EventRow): CaseEvent {
  return {
    id: row.id,
    eventType: row.event_type,
    description: row.description,
    actorName: row.actor_name,
    metadata: normalizeMetadata(row.metadata),
    timestamp: row.created_at,
  };
}

export async function listWorkflowStages() {
  const sql = getSql();
  const rows = asRows<WorkflowStageRow>(await sql`
    SELECT id, name, dept, status, allowed_roles, is_gate, is_final
    FROM workflow_stages
    ORDER BY id ASC
  `);

  return rows.map(mapWorkflowStage);
}

export async function getWorkflowStage(id: number) {
  const sql = getSql();
  const rows = asRows<WorkflowStageRow>(await sql`
    SELECT id, name, dept, status, allowed_roles, is_gate, is_final
    FROM workflow_stages
    WHERE id = ${id}
    LIMIT 1
  `);

  const row = rows[0];
  return row ? mapWorkflowStage(row) : null;
}

export async function getUserByEmail(email: string) {
  const sql = getSql();
  const rows = asRows<UserRow>(await sql`
    SELECT id, name, email, role, dept, password_hash, created_at
    FROM users
    WHERE email = ${email}
    LIMIT 1
  `);

  const row = rows[0];
  return row ? mapUser(row) : null;
}

export async function getUserById(id: string) {
  const sql = getSql();
  const rows = asRows<UserRow>(await sql`
    SELECT id, name, email, role, dept, password_hash, created_at
    FROM users
    WHERE id = ${id}
    LIMIT 1
  `);

  const row = rows[0];
  return row ? mapUser(row) : null;
}

export async function listCases(query?: string) {
  const sql = getSql();
  const term = query?.trim();

  const rows = term
    ? asRows<CaseSummaryRow>(await sql`
        SELECT
          c.id,
          c.case_no,
          c.subject,
          c.priority,
          c.status,
          c.current_stage_id,
          ws.name AS current_stage_name,
          c.customer_name,
          c.property_block,
          c.property_plot_no,
          c.compliance_confirmed,
          c.customer_informed,
          c.created_at
        FROM cases c
        INNER JOIN workflow_stages ws ON ws.id = c.current_stage_id
        WHERE
          c.case_no ILIKE ${`%${term}%`}
          OR c.subject ILIKE ${`%${term}%`}
          OR c.customer_name ILIKE ${`%${term}%`}
          OR c.property_plot_no ILIKE ${`%${term}%`}
        ORDER BY c.created_at DESC
      `)
    : asRows<CaseSummaryRow>(await sql`
        SELECT
          c.id,
          c.case_no,
          c.subject,
          c.priority,
          c.status,
          c.current_stage_id,
          ws.name AS current_stage_name,
          c.customer_name,
          c.property_block,
          c.property_plot_no,
          c.compliance_confirmed,
          c.customer_informed,
          c.created_at
        FROM cases c
        INNER JOIN workflow_stages ws ON ws.id = c.current_stage_id
        ORDER BY c.created_at DESC
      `);

  return rows.map(mapCaseSummary);
}

export async function getCaseById(id: string) {
  const sql = getSql();
  const rows = asRows<CaseDetailRow>(await sql`
    SELECT
      c.id,
      c.case_no,
      c.subject,
      c.type,
      c.priority,
      c.current_stage_id,
      c.status,
      c.compliance_confirmed,
      c.customer_informed,
      u.name AS initiator_name,
      c.created_at,
      c.customer_name,
      c.customer_cnic,
      c.customer_phone,
      c.property_block,
      c.property_phase,
      c.property_plot_no,
      c.property_size,
      c.financial_net_price,
      c.financial_received,
      c.financial_outstanding,
      c.financial_ledger_verified
    FROM cases c
    INNER JOIN users u ON u.id = c.initiator_user_id
    WHERE c.id = ${id}
    LIMIT 1
  `);

  const row = rows[0];
  if (!row) {
    return null;
  }

  const [remarksResult, eventsResult] = await Promise.all([
    sql`
      SELECT
        r.id,
        u.name AS author,
        u.role,
        u.dept,
        r.text,
        r.action,
        r.created_at
      FROM case_remarks r
      INNER JOIN users u ON u.id = r.author_user_id
      WHERE r.case_id = ${id}
      ORDER BY r.created_at DESC
    `,
    sql`
      SELECT
        e.id,
        e.event_type,
        e.description,
        actor.name AS actor_name,
        e.metadata,
        e.created_at
      FROM case_events e
      LEFT JOIN users actor ON actor.id = e.actor_user_id
      WHERE e.case_id = ${id}
      ORDER BY e.created_at DESC
    `,
  ]);

  const remarks = asRows<RemarkRow>(remarksResult);
  const events = asRows<EventRow>(eventsResult);

  const detail: CaseDetail = {
    id: row.id,
    caseNo: row.case_no,
    subject: row.subject,
    type: row.type,
    priority: row.priority,
    currentStageId: row.current_stage_id,
    status: row.status,
    complianceConfirmed: row.compliance_confirmed,
    customerInformed: row.customer_informed,
    initiator: row.initiator_name,
    createdAt: row.created_at,
    customer: {
      name: row.customer_name,
      cnic: row.customer_cnic,
      phone: row.customer_phone,
    },
    property: {
      block: row.property_block,
      phase: row.property_phase,
      plotNo: row.property_plot_no,
      size: row.property_size,
    },
    financials: {
      netPrice: toNumber(row.financial_net_price),
      received: toNumber(row.financial_received),
      outstanding: toNumber(row.financial_outstanding),
      ledgerVerified: row.financial_ledger_verified,
    },
    remarks: remarks.map(mapRemark),
    events: events.map(mapEvent),
  };

  return detail;
}

export async function getCaseMutationSnapshot(id: string) {
  const sql = getSql();
  const rows = asRows<{
    id: string;
    case_no: string;
    subject: string;
    current_stage_id: number;
    status: CaseStatus;
    compliance_confirmed: boolean;
    customer_informed: boolean;
  }>(await sql`
    SELECT
      id,
      case_no,
      subject,
      current_stage_id,
      status,
      compliance_confirmed,
      customer_informed
    FROM cases
    WHERE id = ${id}
    LIMIT 1
  `);

  const row = rows[0];
  if (!row) {
    return null;
  }

  const snapshot: CaseMutationSnapshot = {
    id: row.id,
    caseNo: row.case_no,
    subject: row.subject,
    currentStageId: row.current_stage_id,
    status: row.status,
    complianceConfirmed: row.compliance_confirmed,
    customerInformed: row.customer_informed,
  };

  return snapshot;
}

export async function getDashboardStats() {
  const sql = getSql();
  const rows = asRows<DashboardStatsRow>(await sql`
    SELECT
      COUNT(*)::int AS total_cases,
      COUNT(*) FILTER (WHERE status NOT IN ('CLOSED', 'REJECTED'))::int AS open_cases,
      COUNT(*) FILTER (WHERE status = 'APPROVED')::int AS approved_cases,
      COUNT(*) FILTER (WHERE status = 'REJECTED')::int AS rejected_cases,
      COUNT(*) FILTER (WHERE current_stage_id = 5 AND compliance_confirmed = false)::int AS compliance_gate_cases,
      COUNT(*) FILTER (WHERE customer_informed = true)::int AS informed_cases
    FROM cases
  `);

  const row = rows[0] ?? {
    total_cases: 0,
    open_cases: 0,
    approved_cases: 0,
    rejected_cases: 0,
    compliance_gate_cases: 0,
    informed_cases: 0,
  };

  const stats: DashboardStats = {
    totalCases: row.total_cases,
    openCases: row.open_cases,
    approvedCases: row.approved_cases,
    rejectedCases: row.rejected_cases,
    complianceGateCases: row.compliance_gate_cases,
    informedCases: row.informed_cases,
  };

  return stats;
}
