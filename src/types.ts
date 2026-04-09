export type UserRole =
  | "CSD_SITE"
  | "ACCOUNTS"
  | "COMPLIANCE"
  | "CSD_HEAD"
  | "DIR_OPS"
  | "CEO"
  | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  dept: string;
}

export interface DatabaseUserRecord extends User {
  passwordHash: string;
  createdAt: string;
}

export type CaseStatus =
  | "DRAFT"
  | "INITIATED"
  | "PENDING_ACCOUNTS"
  | "ACCOUNTS_VERIFIED"
  | "PENDING_COMPLIANCE"
  | "COMPLIANCE_REVIEWED"
  | "PENDING_DEPT_HEAD"
  | "DEPT_HEAD_REVIEWED"
  | "COMPLIANCE_PENDING"
  | "COMPLIANCE_CONFIRMED"
  | "PENDING_DIR_OPS"
  | "DIR_OPS_SIGNED"
  | "PENDING_CEO"
  | "APPROVED"
  | "REJECTED"
  | "SENT_TO_IMD"
  | "SENT_TO_EXECUTION"
  | "CUSTOMER_INFORMED"
  | "CLOSED";

export interface WorkflowStage {
  id: number;
  name: string;
  dept: string;
  status: CaseStatus;
  allowedRoles: UserRole[];
  isGate?: boolean;
  isFinal?: boolean;
}

export interface WorkflowStageSeed extends WorkflowStage {}

export interface Remark {
  id: string;
  author: string;
  role: string;
  dept: string;
  text: string;
  timestamp: string;
  action: string;
}

export interface CaseEvent {
  id: string;
  eventType: string;
  description: string;
  actorName: string | null;
  timestamp: string;
  metadata: Record<string, unknown>;
}

export interface CaseSummary {
  id: string;
  caseNo: string;
  subject: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  status: CaseStatus;
  currentStageId: number;
  currentStageName: string;
  customerName: string;
  propertyLabel: string;
  complianceConfirmed: boolean;
  customerInformed: boolean;
  createdAt: string;
}

export interface CaseDetail {
  id: string;
  caseNo: string;
  subject: string;
  type: "REALLOCATION" | "GENERAL";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  currentStageId: number;
  status: CaseStatus;
  complianceConfirmed: boolean;
  customerInformed: boolean;
  initiator: string;
  createdAt: string;
  customer: {
    name: string;
    cnic: string;
    phone: string;
  };
  property: {
    block: string;
    phase: string;
    plotNo: string;
    size: string;
  };
  financials: {
    netPrice: number;
    received: number;
    outstanding: number;
    ledgerVerified: boolean;
  };
  remarks: Remark[];
  events: CaseEvent[];
}

export interface DashboardStats {
  totalCases: number;
  openCases: number;
  approvedCases: number;
  rejectedCases: number;
  complianceGateCases: number;
  informedCases: number;
}

export interface CreateCaseInput {
  subject: string;
  type: "REALLOCATION" | "GENERAL";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  customerName: string;
  customerCnic: string;
  customerPhone: string;
  propertyBlock: string;
  propertyPhase: string;
  propertyPlotNo: string;
  propertySize: string;
  netPrice: number;
  received: number;
  outstanding: number;
  ledgerVerified: boolean;
  initialRemark?: string;
}
