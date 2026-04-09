import { CaseWorkspace } from "@/components/CaseWorkspace";
import { SetupGuide } from "@/components/SetupGuide";
import { requireSessionUser } from "@/lib/auth";
import { getCaseById, getDashboardStats, listCases, listWorkflowStages } from "@/lib/data";
import { isDatabaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

type HomePageProps = {
  searchParams: Promise<{
    case?: string;
    query?: string;
  }>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  if (!isDatabaseConfigured()) {
    return <SetupGuide />;
  }

  const user = await requireSessionUser();
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams.query?.trim() ?? "";

  const [cases, workflowStages, stats] = await Promise.all([
    listCases(query),
    listWorkflowStages(),
    getDashboardStats(),
  ]);

  const requestedCaseId = resolvedSearchParams.case;
  const selectedCaseId =
    requestedCaseId && cases.some((item: (typeof cases)[number]) => item.id === requestedCaseId)
      ? requestedCaseId
      : cases[0]?.id;

  const activeCase = selectedCaseId ? await getCaseById(selectedCaseId) : null;

  return (
    <CaseWorkspace
      user={user}
      cases={cases}
      activeCase={activeCase}
      workflowStages={workflowStages}
      stats={stats}
      initialQuery={query}
    />
  );
}
