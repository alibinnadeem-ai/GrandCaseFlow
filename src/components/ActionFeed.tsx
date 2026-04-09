import type { CaseEvent } from "@/types";

import { Activity, ArrowRight, Clock3 } from "lucide-react";

interface ActionFeedProps {
  events: CaseEvent[];
}

export function ActionFeed({ events }: ActionFeedProps) {
  return (
    <div className="overflow-hidden rounded-[1.4rem] border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/80 px-6 py-4">
        <Activity className="h-5 w-5 text-blue-600" />
        <h2 className="text-base font-bold text-slate-800">System Activity</h2>
      </div>

      <div className="space-y-4 p-6">
        {events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-sm italic text-slate-400">
            No recorded activity yet.
          </div>
        ) : (
          events.map((event) => (
            <div key={event.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <ArrowRight className="h-4 w-4 text-blue-600" />
                    <p className="text-sm font-semibold text-slate-800">{event.description}</p>
                  </div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                    {event.eventType.replaceAll("_", " ")}
                    {event.actorName ? ` • ${event.actorName}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
                  <Clock3 className="h-3.5 w-3.5" />
                  <span>{new Date(event.timestamp).toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
