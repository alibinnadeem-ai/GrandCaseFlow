"use client";

import * as React from "react";

import type { CreateCaseInput } from "@/types";

import { X } from "lucide-react";

interface NewCaseModalProps {
  open: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateCaseInput) => Promise<void>;
}

type FormState = {
  subject: string;
  type: CreateCaseInput["type"];
  priority: CreateCaseInput["priority"];
  customerName: string;
  customerCnic: string;
  customerPhone: string;
  propertyBlock: string;
  propertyPhase: string;
  propertyPlotNo: string;
  propertySize: string;
  netPrice: string;
  received: string;
  ledgerVerified: boolean;
  initialRemark: string;
};

const initialState: FormState = {
  subject: "",
  type: "REALLOCATION",
  priority: "HIGH",
  customerName: "",
  customerCnic: "",
  customerPhone: "",
  propertyBlock: "",
  propertyPhase: "",
  propertyPlotNo: "",
  propertySize: "",
  netPrice: "",
  received: "",
  ledgerVerified: true,
  initialRemark: "",
};

export function NewCaseModal({ open, submitting, onClose, onSubmit }: NewCaseModalProps) {
  const [formState, setFormState] = React.useState<FormState>(initialState);

  React.useEffect(() => {
    if (!open) {
      setFormState(initialState);
    }
  }, [open]);

  if (!open) {
    return null;
  }

  const outstanding = Math.max(0, Number(formState.netPrice || "0") - Number(formState.received || "0"));

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    await onSubmit({
      subject: formState.subject,
      type: formState.type,
      priority: formState.priority,
      customerName: formState.customerName,
      customerCnic: formState.customerCnic,
      customerPhone: formState.customerPhone,
      propertyBlock: formState.propertyBlock,
      propertyPhase: formState.propertyPhase,
      propertyPlotNo: formState.propertyPlotNo,
      propertySize: formState.propertySize,
      netPrice: Number(formState.netPrice || "0"),
      received: Number(formState.received || "0"),
      outstanding,
      ledgerVerified: formState.ledgerVerified,
      initialRemark: formState.initialRemark,
    });
  }

  function updateField<Key extends keyof FormState>(key: Key, value: FormState[Key]) {
    setFormState((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-4xl rounded-[1.8rem] border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="font-[var(--font-display)] text-2xl font-bold text-slate-900">Create New Case</h2>
            <p className="text-sm text-slate-500">This record will be created in Neon and start at workflow stage 1.</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Subject">
              <input
                required
                value={formState.subject}
                onChange={(event) => updateField("subject", event.target.value)}
                className="field"
                placeholder="Plot Reallocation Request"
              />
            </Field>

            <Field label="Case Type">
              <select
                value={formState.type}
                onChange={(event) => updateField("type", event.target.value as CreateCaseInput["type"])}
                className="field"
              >
                <option value="REALLOCATION">Reallocation</option>
                <option value="GENERAL">General</option>
              </select>
            </Field>

            <Field label="Priority">
              <select
                value={formState.priority}
                onChange={(event) => updateField("priority", event.target.value as CreateCaseInput["priority"])}
                className="field"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </Field>

            <Field label="Customer Name">
              <input
                required
                value={formState.customerName}
                onChange={(event) => updateField("customerName", event.target.value)}
                className="field"
              />
            </Field>

            <Field label="Customer CNIC">
              <input
                required
                value={formState.customerCnic}
                onChange={(event) => updateField("customerCnic", event.target.value)}
                className="field"
              />
            </Field>

            <Field label="Customer Phone">
              <input
                required
                type="tel"
                minLength={7}
                value={formState.customerPhone}
                onChange={(event) => updateField("customerPhone", event.target.value)}
                className="field"
                placeholder="+92 300 1234567"
              />
            </Field>

            <Field label="Block">
              <input
                required
                value={formState.propertyBlock}
                onChange={(event) => updateField("propertyBlock", event.target.value)}
                className="field"
              />
            </Field>

            <Field label="Phase">
              <input
                required
                value={formState.propertyPhase}
                onChange={(event) => updateField("propertyPhase", event.target.value)}
                className="field"
              />
            </Field>

            <Field label="Plot No">
              <input
                required
                value={formState.propertyPlotNo}
                onChange={(event) => updateField("propertyPlotNo", event.target.value)}
                className="field"
              />
            </Field>

            <Field label="Plot Size">
              <input
                required
                value={formState.propertySize}
                onChange={(event) => updateField("propertySize", event.target.value)}
                className="field"
              />
            </Field>

            <Field label="Net Price">
              <input
                required
                type="number"
                min="0"
                value={formState.netPrice}
                onChange={(event) => updateField("netPrice", event.target.value)}
                className="field"
              />
            </Field>

            <Field label="Received">
              <input
                required
                type="number"
                min="0"
                value={formState.received}
                onChange={(event) => updateField("received", event.target.value)}
                className="field"
              />
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_auto]">
            <Field label="Opening Remark">
              <textarea
                value={formState.initialRemark}
                onChange={(event) => updateField("initialRemark", event.target.value)}
                className="field min-h-28 resize-none"
                placeholder="Optional kickoff note for the minute sheet..."
              />
            </Field>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-400">Calculated Outstanding</p>
              <p className="mt-2 text-3xl font-black text-slate-900">PKR {outstanding.toLocaleString()}</p>

              <label className="mt-6 flex items-center gap-3 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={formState.ledgerVerified}
                  onChange={(event) => updateField("ledgerVerified", event.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Ledger verified
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {submitting ? "Creating..." : "Create Case"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-400">{label}</span>
      {children}
    </label>
  );
}
