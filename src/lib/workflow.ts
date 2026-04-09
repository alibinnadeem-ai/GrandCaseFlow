import type { UserRole, WorkflowStageSeed } from "../types";

export const CASE_CREATOR_ROLES: UserRole[] = ["CSD_SITE", "CSD_HEAD", "ADMIN"];
export const COMPLIANCE_EDITOR_ROLES: UserRole[] = ["COMPLIANCE", "ADMIN"];
export const CUSTOMER_INTIMATION_ROLES: UserRole[] = ["CSD_SITE", "CSD_HEAD", "ADMIN"];
export const REJECTION_ROLES: UserRole[] = ["CEO", "ADMIN"];

export const DEFAULT_WORKFLOW_STAGES: WorkflowStageSeed[] = [
  {
    id: 1,
    name: "Case Initiation",
    dept: "CSD Site",
    status: "INITIATED",
    allowedRoles: ["CSD_SITE", "ADMIN"],
  },
  {
    id: 2,
    name: "Accounts Verification",
    dept: "Accounts HQ",
    status: "PENDING_ACCOUNTS",
    allowedRoles: ["ACCOUNTS", "ADMIN"],
  },
  {
    id: 3,
    name: "Compliance Audit",
    dept: "Compliance",
    status: "PENDING_COMPLIANCE",
    allowedRoles: ["COMPLIANCE", "ADMIN"],
  },
  {
    id: 4,
    name: "CSD Head Review",
    dept: "CSD HQ",
    status: "PENDING_DEPT_HEAD",
    allowedRoles: ["CSD_HEAD", "ADMIN"],
  },
  {
    id: 5,
    name: "Compliance Gate",
    dept: "Compliance",
    status: "COMPLIANCE_PENDING",
    allowedRoles: ["COMPLIANCE", "ADMIN"],
    isGate: true,
  },
  {
    id: 6,
    name: "Director Ops Review",
    dept: "Exec Office",
    status: "PENDING_DIR_OPS",
    allowedRoles: ["DIR_OPS", "ADMIN"],
  },
  {
    id: 7,
    name: "CEO Final Approval",
    dept: "CEO Office",
    status: "PENDING_CEO",
    allowedRoles: ["CEO", "ADMIN"],
    isFinal: true,
  },
  {
    id: 8,
    name: "Execution Routing",
    dept: "Ops/IMD",
    status: "APPROVED",
    allowedRoles: ["DIR_OPS", "ADMIN"],
  },
  {
    id: 9,
    name: "Customer Intimation",
    dept: "CSD",
    status: "CUSTOMER_INFORMED",
    allowedRoles: ["CSD_SITE", "CSD_HEAD", "ADMIN"],
  },
  {
    id: 10,
    name: "Case Closure",
    dept: "Admin",
    status: "CLOSED",
    allowedRoles: ["ADMIN"],
  },
];
