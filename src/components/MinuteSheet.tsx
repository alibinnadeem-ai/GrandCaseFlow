"use client";

import * as React from "react";

import type { Remark } from "@/types";

import { FileText, User } from "lucide-react";

import { cn } from "@/lib/utils";

interface MinuteSheetProps {
  remarks: Remark[];
  busy?: boolean;
  onAddRemark: (text: string) => Promise<void> | void;
}

export function MinuteSheet({ remarks = [], busy = false, onAddRemark }: MinuteSheetProps) {
  const [newRemark, setNewRemark] = React.useState("");

  async function handleSubmit() {
    if (!newRemark.trim() || busy) {
      return;
    }

    const value = newRemark;
    await onAddRemark(value);
    setNewRemark("");
  }

  return (
    <div className="overflow-hidden rounded-[1.4rem] border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/80 px-6 py-4">
        <FileText className="h-5 w-5 text-blue-600" />
        <h2 className="text-base font-bold text-slate-800">Digital Minute Sheet</h2>
      </div>

      <div className="p-6">
        <div className="mb-8 rounded-2xl border border-dashed border-blue-200 bg-blue-50/60 p-4">
          <textarea
            className="min-h-32 w-full resize-none rounded-2xl border border-slate-200 bg-white p-4 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-200"
            placeholder="Enter official remarks, recommendations, or findings..."
            value={newRemark}
            onChange={(event) => setNewRemark(event.target.value)}
            disabled={busy}
          />
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={busy || !newRemark.trim()}
              className={cn(
                "rounded-xl px-6 py-2 text-sm font-bold text-white transition",
                busy || !newRemark.trim() ? "cursor-not-allowed bg-slate-300" : "bg-slate-900 hover:bg-slate-800",
              )}
            >
              {busy ? "Saving..." : "Post Remark & Sign"}
            </button>
          </div>
        </div>

        <div className="space-y-8">
          {remarks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center text-sm italic text-slate-400">
              No remarks have been recorded yet.
            </div>
          ) : (
            remarks.map((remark, index) => (
              <div key={remark.id} className="relative pl-8">
                {index !== remarks.length - 1 ? (
                  <div className="absolute left-[15px] top-[32px] h-[calc(100%+32px)] w-[2px] bg-slate-100" />
                ) : null}

                <div className="absolute left-0 top-0 z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 border-blue-500 bg-white">
                  <User className="h-4 w-4 text-blue-600" />
                </div>

                <div
                  className={cn(
                    "rounded-[1.4rem] border p-5 transition",
                    index === 0 ? "border-blue-200 bg-white shadow-md shadow-blue-50" : "border-slate-100 bg-slate-50/80",
                  )}
                >
                  <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{remark.author}</p>
                      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-blue-600">
                        {remark.role} • {remark.dept}
                      </p>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {new Date(remark.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{remark.text}</p>

                  <div className="mt-3 border-t border-slate-100 pt-3">
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-600">
                      Action: {remark.action}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
