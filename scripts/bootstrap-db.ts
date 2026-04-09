import bcrypt from "bcryptjs";
import { neon } from "@neondatabase/serverless";
import { config as loadEnv } from "dotenv";

import { DEFAULT_WORKFLOW_STAGES } from "../src/lib/workflow";

loadEnv({ path: ".env.local" });
loadEnv({ path: ".env" });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing. Add it to .env.local before running npm run db:init.");
}

const sql = neon(process.env.DATABASE_URL);

const demoUsers = [
  { id: "u1", name: "Ali Khan", email: "site@grandcity.com", password: "password123", role: "CSD_SITE", dept: "CSD Site" },
  { id: "u2", name: "Zohaib Hassan", email: "accounts@grandcity.com", password: "password123", role: "ACCOUNTS", dept: "Accounts HQ" },
  { id: "u3", name: "Sara Ahmed", email: "compliance@grandcity.com", password: "password123", role: "COMPLIANCE", dept: "Compliance" },
  { id: "u4", name: "Zaman Khan", email: "head@grandcity.com", password: "password123", role: "CSD_HEAD", dept: "CSD HQ" },
  { id: "u5", name: "Director Ops", email: "ops@grandcity.com", password: "password123", role: "DIR_OPS", dept: "Exec Office" },
  { id: "u6", name: "CEO", email: "ceo@grandcity.com", password: "password123", role: "CEO", dept: "CEO Office" },
  { id: "u7", name: "Admin User", email: "admin@grandcity.com", password: "password123", role: "ADMIN", dept: "Administration" },
] as const;

async function main() {
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      dept TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS workflow_stages (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      dept TEXT NOT NULL,
      status TEXT NOT NULL,
      allowed_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
      is_gate BOOLEAN NOT NULL DEFAULT FALSE,
      is_final BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS cases (
      id TEXT PRIMARY KEY,
      case_no TEXT NOT NULL UNIQUE,
      subject TEXT NOT NULL,
      type TEXT NOT NULL,
      priority TEXT NOT NULL,
      current_stage_id INTEGER NOT NULL REFERENCES workflow_stages(id),
      status TEXT NOT NULL,
      compliance_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
      customer_informed BOOLEAN NOT NULL DEFAULT FALSE,
      initiator_user_id TEXT NOT NULL REFERENCES users(id),
      customer_name TEXT NOT NULL,
      customer_cnic TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      property_block TEXT NOT NULL,
      property_phase TEXT NOT NULL,
      property_plot_no TEXT NOT NULL,
      property_size TEXT NOT NULL,
      financial_net_price NUMERIC(14, 2) NOT NULL,
      financial_received NUMERIC(14, 2) NOT NULL,
      financial_outstanding NUMERIC(14, 2) NOT NULL,
      financial_ledger_verified BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS case_remarks (
      id TEXT PRIMARY KEY,
      case_id TEXT NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
      author_user_id TEXT NOT NULL REFERENCES users(id),
      text TEXT NOT NULL,
      action TEXT NOT NULL DEFAULT 'COMMENTED',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS case_events (
      id TEXT PRIMARY KEY,
      case_id TEXT NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
      actor_user_id TEXT REFERENCES users(id),
      event_type TEXT NOT NULL,
      description TEXT NOT NULL,
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`CREATE INDEX IF NOT EXISTS idx_cases_created_at ON cases (created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_case_remarks_case_id ON case_remarks (case_id, created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_case_events_case_id ON case_events (case_id, created_at DESC)`;

  for (const stage of DEFAULT_WORKFLOW_STAGES) {
    await sql`
      INSERT INTO workflow_stages (id, name, dept, status, allowed_roles, is_gate, is_final)
      VALUES (
        ${stage.id},
        ${stage.name},
        ${stage.dept},
        ${stage.status},
        ${JSON.stringify(stage.allowedRoles)},
        ${Boolean(stage.isGate)},
        ${Boolean(stage.isFinal)}
      )
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        dept = EXCLUDED.dept,
        status = EXCLUDED.status,
        allowed_roles = EXCLUDED.allowed_roles,
        is_gate = EXCLUDED.is_gate,
        is_final = EXCLUDED.is_final
    `;
  }

  for (const user of demoUsers) {
    const passwordHash = await bcrypt.hash(user.password, 10);

    await sql`
      INSERT INTO users (id, name, email, password_hash, role, dept)
      VALUES (${user.id}, ${user.name}, ${user.email}, ${passwordHash}, ${user.role}, ${user.dept})
      ON CONFLICT (email) DO UPDATE SET
        name = EXCLUDED.name,
        password_hash = EXCLUDED.password_hash,
        role = EXCLUDED.role,
        dept = EXCLUDED.dept
    `;
  }

  const existingCases = (await sql`
    SELECT COUNT(*)::int AS count
    FROM cases
  `) as Array<{ count: number }>;

  if ((existingCases[0]?.count ?? 0) === 0) {
    const sampleCaseId = "case_1";
    const createdAt = "2026-04-01T09:30:00Z";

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
        financial_ledger_verified,
        created_at
      )
      VALUES (
        ${sampleCaseId},
        ${"GC-CSD-2026-0042"},
        ${"Plot Reallocation Request - Block A to Block C"},
        ${"REALLOCATION"},
        ${"HIGH"},
        ${4},
        ${"PENDING_DEPT_HEAD"},
        ${false},
        ${false},
        ${"u1"},
        ${"Ahmad Shahzad"},
        ${"42101-1234567-1"},
        ${"+92 300 1234567"},
        ${"A"},
        ${"2"},
        ${"442"},
        ${"10 Marla"},
        ${4500000},
        ${4500000},
        ${0},
        ${true},
        ${createdAt}
      )
    `;

    await sql`
      INSERT INTO case_remarks (id, case_id, author_user_id, text, action, created_at)
      VALUES (
        ${"rem_2"},
        ${sampleCaseId},
        ${"u3"},
        ${"Policy audit completed. All documents are in order."},
        ${"REVIEWED"},
        ${"2026-04-01T14:30:00Z"}
      )
    `;

    await sql`
      INSERT INTO case_events (id, case_id, actor_user_id, event_type, description, metadata, created_at)
      VALUES (
        ${"evt_1"},
        ${sampleCaseId},
        ${"u1"},
        ${"CASE_CREATED"},
        ${"Ali Khan created GC-CSD-2026-0042."},
        ${JSON.stringify({ stageId: 1 })},
        ${createdAt}
      )
    `;

    await sql`
      INSERT INTO case_events (id, case_id, actor_user_id, event_type, description, metadata, created_at)
      VALUES (
        ${"evt_2"},
        ${sampleCaseId},
        ${"u3"},
        ${"REMARK_ADDED"},
        ${"Sara Ahmed added a minute sheet remark."},
        ${JSON.stringify({ action: "REVIEWED" })},
        ${"2026-04-01T14:30:00Z"}
      )
    `;
  }

  console.log("Database bootstrap complete.");
  console.log("Seeded users:");
  for (const user of demoUsers) {
    console.log(`- ${user.email} / ${user.password} (${user.role})`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
