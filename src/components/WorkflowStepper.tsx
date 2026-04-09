"use client";

import type { WorkflowStage } from "@/types";

import { CheckCircle2, Circle, Clock } from "lucide-react";

import { cn } from "@/lib/utils";

interface WorkflowStepperProps {
  currentStageId: number;
  stages: WorkflowStage[];
}

export function WorkflowStepper({ currentStageId, stages }: WorkflowStepperProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-xs font-bold uppercase tracking-[0.28em] text-slate-400">Case Journey</h3>

      <div className="relative">
        {stages.map((stage, index) => {
          const isCompleted = stage.id < currentStageId;
          const isCurrent = stage.id === currentStageId;

          return (
            <div key={stage.id} className="relative mb-6 flex items-start gap-3 last:mb-0">
              {index !== stages.length - 1 ? (
                <div
                  className={cn(
                    "absolute left-[9px] top-[22px] h-[calc(100%+8px)] w-[2px]",
                    isCompleted ? "bg-blue-500" : "bg-slate-200",
                  )}
                />
              ) : null}

              <div className="relative z-10 mt-1">
                {isCompleted ? (
                  <CheckCircle2 className="h-5 w-5 bg-white text-blue-600" />
                ) : isCurrent ? (
                  <Clock className="h-5 w-5 animate-pulse bg-white text-blue-700" />
                ) : (
                  <Circle className="h-5 w-5 bg-white text-slate-300" />
                )}
              </div>

              <div>
                <p
                  className={cn(
                    "text-sm font-semibold",
                    isCurrent ? "text-blue-800 underline decoration-2 underline-offset-4" : "",
                    isCompleted ? "text-slate-700" : "",
                    !isCurrent && !isCompleted ? "text-slate-400" : "",
                  )}
                >
                  {stage.name}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-400">{stage.dept}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
