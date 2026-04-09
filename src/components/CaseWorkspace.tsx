"use client";

import * as React from "react";

import type { CaseDetail, CaseSummary, CreateCaseInput, DashboardStats, User, UserRole, WorkflowStage } from "@/types";

import { useRouter } from "next/navigation";

import {
  ArrowRightLeft,
  Bell,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { ActionFeed } from "@/components/ActionFeed";
import { CaseInfoCards } from "@/components/CaseInfoCards";
import { MinuteSheet } from "@/components/MinuteSheet";
import { NewCaseModal } from "@/components/NewCaseModal";
import { WorkflowStepper } from "@/components/WorkflowStepper";
import { cn } from "@/lib/utils";

type CaseWorkspaceProps = {
  user: User;
  cases: CaseSummary[];
  activeCase: CaseDetail | null;
  workflowStages: WorkflowStage[];
  stats: DashboardStats;
  initialQuery: string;
};

const CREATOR_ROLES: UserRole[] = ["CSD_SITE", "CSD_HEAD", "ADMIN"];
const COMPLIANCE_ROLES: UserRole[] = ["COMPLIANCE", "ADMIN"];
const CUSTOMER_ROLES: UserRole[] = ["CSD_SITE", "CSD_HEAD", "ADMIN"];
const REJECTION_ROLES: UserRole[] = ["CEO", "ADMIN"];

export function CaseWorkspace({
  user,
  cases,
  activeCase,
  workflowStages,
  stats,
  initialQuery,
}: CaseWorkspaceProps) {
  const router = useRouter();
  const [view, setView] = React.useState<"dashboard" | "case_detail">(activeCase ? "case_detail" : "dashboard");
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [query, setQuery] = React.useState(initialQuery);
  const [newCaseOpen, setNewCaseOpen] = React.useState(false);
  const [pendingAction, setPendingAction] = React.useState<string | null>(null);
  const [isRouting, startTransition] = React.useTransition();

  React.useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  React.useEffect(() => {
    if (!activeCase && view === "case_detail") {
      setView("dashboard");
    }
  }, [activeCase, view]);

  const currentStage = activeCase ? workflowStages.find((stage) => stage.id === activeCase.currentStageId) ?? null : null;
  const canCreateCase = CREATOR_ROLES.includes(user.role);
  const canToggleCompliance = COMPLIANCE_ROLES.includes(user.role);
  const canInformCustomer = Boolean(activeCase && CUSTOMER_ROLES.includes(user.role) && !activeCase.customerInformed);
  const canReject = Boolean(activeCase && REJECTION_ROLES.includes(user.role) && activeCase.status !== "REJECTED");
  const canForward = Boolean(
    activeCase &&
      currentStage &&
      currentStage.allowedRoles.includes(user.role) &&
      activeCase.status !== "REJECTED" &&
      currentStage.id < workflowStages.length &&
      !(currentStage.id === 5 && !activeCase.complianceConfirmed),
  );
  const canReturn = Boolean(
    activeCase &&
      currentStage &&
      currentStage.allowedRoles.includes(user.role) &&
      activeCase.status !== "REJECTED" &&
      currentStage.id > 1,
  );

  function selectCase(caseId: string) {
    const params = new URLSearchParams();
    if (query.trim()) {
      params.set("query", query.trim());
    }
    params.set("case", caseId);

    setView("case_detail");
    startTransition(() => {
      router.push(`/?${params.toString()}`);
    });
  }

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams();
    if (query.trim()) {
      params.set("query", query.trim());
    }
    if (activeCase?.id) {
      params.set("case", activeCase.id);
    }

    startTransition(() => {
      router.push(params.size ? `/?${params.toString()}` : "/");
    });
  }

  async function request(url: string, init?: RequestInit) {
    setPendingAction(url);
    try {
      const response = await fetch(url, init);
      const payload = (await response.json().catch(() => null)) as { error?: string; caseId?: string } | null;

      if (!response.ok) {
        window.alert(payload?.error ?? "Request failed.");
        return payload ?? null;
      }

      return payload ?? {};
    } finally {
      setPendingAction(null);
    }
  }

  async function refreshAndStay(nextCaseId?: string) {
    startTransition(() => {
      if (nextCaseId) {
        const params = new URLSearchParams();
        if (query.trim()) {
          params.set("query", query.trim());
        }
        params.set("case", nextCaseId);
        router.push(`/?${params.toString()}`);
      }

      router.refresh();
    });
  }

  async function handleLogout() {
    const response = await request("/api/auth/logout", { method: "POST" });
    if (response) {
      startTransition(() => {
        router.replace("/login");
        router.refresh();
      });
    }
  }

  async function handleAddRemark(text: string) {
    if (!activeCase) {
      return;
    }

    const response = await request(`/api/cases/${activeCase.id}/remarks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, action: "COMMENTED" }),
    });

    if (response) {
      await refreshAndStay(activeCase.id);
    }
  }

  async function handleForward() {
    if (!activeCase) {
      return;
    }

    const response = await request(`/api/cases/${activeCase.id}/forward`, { method: "POST" });
    if (response) {
      await refreshAndStay(activeCase.id);
    }
  }

  async function handleReturn() {
    if (!activeCase) {
      return;
    }

    const response = await request(`/api/cases/${activeCase.id}/return`, { method: "POST" });
    if (response) {
      await refreshAndStay(activeCase.id);
    }
  }

  async function toggleCompliance() {
    if (!activeCase) {
      return;
    }

    const response = await request(`/api/cases/${activeCase.id}/compliance`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirmed: !activeCase.complianceConfirmed }),
    });

    if (response) {
      await refreshAndStay(activeCase.id);
    }
  }

  async function markCustomerInformed() {
    if (!activeCase) {
      return;
    }

    const response = await request(`/api/cases/${activeCase.id}/customer-informed`, { method: "POST" });
    if (response) {
      await refreshAndStay(activeCase.id);
    }
  }

  async function rejectCurrentCase() {
    if (!activeCase) {
      return;
    }

    const reason = window.prompt("Enter the rejection note that should be stored in the database.");
    if (!reason) {
      return;
    }

    const response = await request(`/api/cases/${activeCase.id}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });

    if (response) {
      await refreshAndStay(activeCase.id);
    }
  }

  async function createNewCase(payload: CreateCaseInput) {
    const response = await request("/api/cases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (response?.caseId) {
      setNewCaseOpen(false);
      setView("case_detail");
      await refreshAndStay(response.caseId);
    }
  }

  return (
    <>
      <div className="flex min-h-screen bg-transparent text-slate-900">
        <aside
          className={cn(
            "relative z-20 flex flex-col border-r border-slate-800 bg-slate-950 text-white transition-all duration-300",
            sidebarOpen ? "w-72" : "w-20",
          )}
        >
          <div className="flex items-center justify-between gap-3 p-6">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
                <ShieldCheck className="h-5 w-5 text-white" />
              </div>
              {sidebarOpen ? (
                <div className="overflow-hidden">
                  <p className="font-[var(--font-display)] text-lg font-bold tracking-tight">Grand Flow</p>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Next.js + Neon</p>
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => setSidebarOpen((current) => !current)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          </div>

          <nav className="space-y-2 px-4">
            <SidebarItem
              icon={<LayoutDashboard className="h-5 w-5" />}
              label="Dashboard"
              active={view === "dashboard"}
              collapsed={!sidebarOpen}
              onClick={() => setView("dashboard")}
            />
            <SidebarItem
              icon={<FileText className="h-5 w-5" />}
              label="My Cases"
              active={view === "case_detail"}
              badge={String(cases.length)}
              collapsed={!sidebarOpen}
              onClick={() => setView("case_detail")}
            />
            <SidebarItem icon={<Users className="h-5 w-5" />} label="Workflow" collapsed={!sidebarOpen} />
          </nav>

          {sidebarOpen ? (
            <div className="mt-6 flex-1 overflow-y-auto px-4 pb-4">
              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.24em] text-slate-500">Case Queue</p>
              <div className="space-y-2">
                {cases.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectCase(item.id)}
                    className={cn(
                      "w-full rounded-2xl border px-3 py-3 text-left transition",
                      activeCase?.id === item.id
                        ? "border-blue-500 bg-blue-600 text-white shadow-lg shadow-blue-900/20"
                        : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:bg-slate-800",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-black uppercase tracking-[0.18em]">{item.caseNo}</p>
                        <p className="mt-1 truncate text-sm font-semibold">{item.subject}</p>
                        <p
                          className={cn(
                            "mt-2 text-[10px] font-bold uppercase tracking-[0.18em]",
                            activeCase?.id === item.id ? "text-blue-100" : "text-slate-500",
                          )}
                        >
                          {item.currentStageName}
                        </p>
                      </div>
                      {item.complianceConfirmed ? (
                        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-300" />
                      ) : null}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="border-t border-slate-800 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500 text-xs font-bold">
                  {user.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                </div>
                {sidebarOpen ? (
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{user.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{user.dept}</p>
                  </div>
                ) : null}
              </div>

              {sidebarOpen ? (
                <button type="button" onClick={handleLogout} className="text-slate-500 transition hover:text-white">
                  <LogOut className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </div>
        </aside>

        <main className="relative z-10 flex-1">
          <header className="sticky top-0 z-20 border-b border-white/60 bg-white/70 px-5 py-4 backdrop-blur md:px-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <form onSubmit={submitSearch} className="flex flex-1 items-center gap-3">
                <div className="relative max-w-xl flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by case number, subject, customer, or plot..."
                    className="w-full rounded-2xl border border-slate-200 bg-white px-10 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-200"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Search
                </button>
              </form>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 rounded-2xl bg-slate-900 px-3 py-2 text-white">
                  <Lock className="h-4 w-4 text-slate-400" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em]">{user.role}</span>
                </div>

                <button type="button" className="relative rounded-full bg-white p-2 text-slate-400 shadow-sm transition hover:text-slate-600">
                  <Bell className="h-5 w-5" />
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
                </button>

                <button
                  type="button"
                  onClick={() => setNewCaseOpen(true)}
                  disabled={!canCreateCase}
                  className={cn(
                    "flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white transition",
                    canCreateCase ? "bg-blue-600 hover:bg-blue-700" : "cursor-not-allowed bg-slate-300",
                  )}
                >
                  <Plus className="h-4 w-4" />
                  New Case
                </button>
              </div>
            </div>
          </header>

          <div className="p-5 md:p-8">
            <AnimatePresence mode="wait">
              {view === "dashboard" ? (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mx-auto max-w-7xl space-y-8"
                >
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-700">Operational Snapshot</p>
                    <h1 className="mt-2 font-[var(--font-display)] text-4xl font-bold tracking-tight text-slate-900">
                      Workflow Dashboard
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm text-slate-500">
                      Every count below is live data from Neon. New cases, remarks, stage movement, compliance gates, and
                      rejection notes are all persisted in the database.
                    </p>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <StatCard label="Total Cases" value={stats.totalCases} tone="blue" />
                    <StatCard label="Open Cases" value={stats.openCases} tone="slate" />
                    <StatCard label="Approved" value={stats.approvedCases} tone="emerald" />
                    <StatCard label="Rejected" value={stats.rejectedCases} tone="rose" />
                    <StatCard label="Awaiting Compliance" value={stats.complianceGateCases} tone="amber" />
                    <StatCard label="Customer Informed" value={stats.informedCases} tone="sky" />
                  </div>

                  <div className="overflow-hidden rounded-[1.6rem] border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900">Recent Cases</h2>
                        <p className="text-sm text-slate-500">Select a record to open the full database-backed detail view.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setView("case_detail")}
                        className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                      >
                        Open Detail View
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="min-w-full">
                        <thead>
                          <tr className="bg-slate-50 text-left text-[11px] font-bold uppercase tracking-[0.24em] text-slate-400">
                            <th className="px-6 py-4">Case</th>
                            <th className="px-6 py-4">Customer</th>
                            <th className="px-6 py-4">Stage</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Created</th>
                            <th className="px-6 py-4 text-right">Open</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cases.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-6 py-12 text-center text-sm italic text-slate-400">
                                No cases matched the current search.
                              </td>
                            </tr>
                          ) : (
                            cases.map((item) => (
                              <tr key={item.id} className="border-t border-slate-100">
                                <td className="px-6 py-4">
                                  <p className="text-sm font-bold text-slate-900">{item.caseNo}</p>
                                  <p className="text-sm text-slate-500">{item.subject}</p>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-600">{item.customerName}</td>
                                <td className="px-6 py-4 text-sm text-slate-600">{item.currentStageName}</td>
                                <td className="px-6 py-4 text-sm font-semibold text-slate-700">{item.status}</td>
                                <td className="px-6 py-4 text-sm text-slate-500">
                                  {new Date(item.createdAt).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => selectCase(item.id)}
                                    className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-bold text-white transition hover:bg-slate-800"
                                  >
                                    Open
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="case-detail"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mx-auto max-w-7xl"
                >
                  {!activeCase ? (
                    <div className="rounded-[1.8rem] border border-slate-200 bg-white p-10 text-center shadow-sm">
                      <ShieldAlert className="mx-auto mb-4 h-12 w-12 text-rose-500" />
                      <h2 className="text-2xl font-bold text-slate-900">No case selected</h2>
                      <p className="mt-2 text-sm text-slate-500">
                        Create a new case or choose one from the dashboard to load its details from Neon.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      <div className="overflow-x-auto pb-2">
                        <div className="flex min-w-max gap-3">
                          {cases.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => selectCase(item.id)}
                              className={cn(
                                "rounded-2xl border px-4 py-3 text-left transition",
                                item.id === activeCase.id
                                  ? "border-blue-500 bg-blue-600 text-white shadow-lg shadow-blue-200"
                                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                              )}
                            >
                              <p className="text-[10px] font-black uppercase tracking-[0.2em]">{item.caseNo}</p>
                              <p className="mt-1 text-sm font-semibold">{item.subject}</p>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <div>
                          <div className="mb-3 flex flex-wrap items-center gap-3">
                            <span className="rounded-full bg-blue-100 px-3 py-1 text-[10px] font-black uppercase tracking-[0.24em] text-blue-700">
                              {activeCase.type}
                            </span>
                            <span
                              className={cn(
                                "rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.24em]",
                                activeCase.priority === "URGENT" ? "bg-rose-100 text-rose-700" : "",
                                activeCase.priority === "HIGH" ? "bg-amber-100 text-amber-700" : "",
                                activeCase.priority === "MEDIUM" ? "bg-sky-100 text-sky-700" : "",
                                activeCase.priority === "LOW" ? "bg-slate-100 text-slate-700" : "",
                              )}
                            >
                              {activeCase.priority} Priority
                            </span>
                          </div>

                          <h1 className="font-[var(--font-display)] text-4xl font-bold tracking-tight text-slate-900">
                            {activeCase.caseNo}
                          </h1>
                          <p className="mt-2 text-base text-slate-500">{activeCase.subject}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={handleReturn}
                            disabled={!canReturn || Boolean(pendingAction) || isRouting}
                            className={cn(
                              "flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition",
                              canReturn ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50" : "cursor-not-allowed bg-slate-200 text-slate-400",
                            )}
                          >
                            <ArrowRightLeft className="h-4 w-4" />
                            Return
                          </button>

                          <button
                            type="button"
                            onClick={handleForward}
                            disabled={!canForward || Boolean(pendingAction) || isRouting}
                            className={cn(
                              "flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold transition",
                              canForward ? "bg-blue-600 text-white shadow-lg shadow-blue-200 hover:bg-blue-700" : "cursor-not-allowed bg-slate-200 text-slate-400",
                            )}
                          >
                            {currentStage?.id === 7 ? "Approve & Route" : "Forward to Next Stage"}
                            <Send className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-8 lg:grid-cols-12">
                        <div className="space-y-8 lg:col-span-8">
                          <MinuteSheet
                            remarks={activeCase.remarks}
                            busy={Boolean(pendingAction)}
                            onAddRemark={handleAddRemark}
                          />
                          <ActionFeed events={activeCase.events} />
                        </div>

                        <div className="space-y-8 lg:col-span-4">
                          <div className="rounded-[1.4rem] border border-slate-200 bg-white p-6 shadow-sm">
                            <WorkflowStepper currentStageId={activeCase.currentStageId} stages={workflowStages} />
                          </div>

                          {activeCase.currentStageId === 5 ? (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.96 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="rounded-[1.4rem] border-2 border-amber-200 bg-amber-50 p-6 shadow-sm"
                            >
                              <div className="mb-4 flex items-center gap-3">
                                <ShieldAlert className="h-6 w-6 text-amber-600" />
                                <h3 className="text-sm font-black uppercase tracking-[0.2em] text-amber-900">Compliance Gate</h3>
                              </div>
                              <p className="mb-5 text-sm leading-relaxed text-amber-800">
                                Compliance confirmation is stored in the database and required before the case can move
                                to Director Ops.
                              </p>

                              <label
                                className={cn(
                                  "flex items-center gap-3 rounded-2xl border border-amber-200 bg-white p-4",
                                  canToggleCompliance ? "cursor-pointer" : "cursor-not-allowed opacity-60",
                                )}
                              >
                                <input
                                  type="checkbox"
                                  checked={activeCase.complianceConfirmed}
                                  onChange={toggleCompliance}
                                  disabled={!canToggleCompliance || Boolean(pendingAction)}
                                  className="h-5 w-5 rounded border-amber-300 text-blue-600"
                                />
                                <span className="text-sm font-bold text-amber-900">Confirm Compliance Completion</span>
                              </label>
                            </motion.div>
                          ) : null}

                          <CaseInfoCards caseData={activeCase} />

                          <div className="rounded-[1.4rem] bg-slate-950 p-6 text-white shadow-xl shadow-slate-300/30">
                            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.24em] text-slate-500">Quick Actions</h3>
                            <div className="grid grid-cols-2 gap-3">
                              <ActionButton
                                icon={<MessageSquare className="h-4 w-4" />}
                                label="Intimate"
                                disabled={!canInformCustomer || Boolean(pendingAction) || isRouting}
                                onClick={markCustomerInformed}
                              />
                              <ActionButton
                                icon={<CheckCircle2 className="h-4 w-4" />}
                                label="Approve"
                                disabled={!canForward || currentStage?.id !== 7 || Boolean(pendingAction) || isRouting}
                                onClick={handleForward}
                              />
                              <ActionButton
                                icon={<XCircle className="h-4 w-4" />}
                                label="Reject"
                                disabled={!canReject || Boolean(pendingAction) || isRouting}
                                onClick={rejectCurrentCase}
                              />
                              <ActionButton
                                icon={<FileText className="h-4 w-4" />}
                                label="Dashboard"
                                onClick={() => setView("dashboard")}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      <NewCaseModal
        open={newCaseOpen}
        onClose={() => setNewCaseOpen(false)}
        onSubmit={createNewCase}
        submitting={pendingAction === "/api/cases"}
      />
    </>
  );
}

function SidebarItem({
  icon,
  label,
  active = false,
  badge,
  collapsed,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  badge?: string;
  collapsed: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 transition",
        active ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-900 hover:text-white",
      )}
    >
      <div className="shrink-0">{icon}</div>
      {!collapsed ? <span className="flex-1 text-left text-sm font-bold">{label}</span> : null}
      {!collapsed && badge ? (
        <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-black text-white">{badge}</span>
      ) : null}
    </button>
  );
}

function ActionButton({
  icon,
  label,
  disabled = false,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-sm font-bold transition",
        disabled ? "cursor-not-allowed bg-slate-800 text-slate-500" : "bg-white/8 text-white hover:bg-white/14",
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "blue" | "slate" | "emerald" | "rose" | "amber" | "sky";
}) {
  const tones: Record<"blue" | "slate" | "emerald" | "rose" | "amber" | "sky", string> = {
    blue: "from-blue-600 to-sky-500 text-white",
    slate: "from-slate-900 to-slate-700 text-white",
    emerald: "from-emerald-600 to-teal-500 text-white",
    rose: "from-rose-600 to-orange-500 text-white",
    amber: "from-amber-500 to-yellow-400 text-slate-950",
    sky: "from-sky-500 to-cyan-400 text-slate-950",
  };

  return (
    <div className={cn("rounded-[1.6rem] bg-linear-to-br p-6 shadow-lg", tones[tone])}>
      <p className="text-[11px] font-bold uppercase tracking-[0.28em] opacity-75">{label}</p>
      <p className="mt-4 font-[var(--font-display)] text-5xl font-bold tracking-tight">{value}</p>
    </div>
  );
}
