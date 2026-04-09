import type { CaseDetail } from "@/types";

import { AlertCircle, CreditCard, MapPin, ShieldCheck, User } from "lucide-react";

interface CaseInfoCardsProps {
  caseData: CaseDetail;
}

export function CaseInfoCards({ caseData }: CaseInfoCardsProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-[1.35rem] border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-2">
            <User className="h-5 w-5 text-blue-600" />
          </div>
          <h3 className="text-sm font-bold uppercase tracking-tight text-slate-800">Customer Profile</h3>
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Full Name</p>
            <p className="text-sm font-semibold text-slate-700">{caseData.customer.name}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">CNIC</p>
              <p className="text-sm font-semibold text-slate-700">{caseData.customer.cnic}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Phone</p>
              <p className="text-sm font-semibold text-slate-700">{caseData.customer.phone}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-[1.35rem] border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-2">
            <MapPin className="h-5 w-5 text-emerald-600" />
          </div>
          <h3 className="text-sm font-bold uppercase tracking-tight text-slate-800">Property Details</h3>
        </div>

        <div className="grid grid-cols-2 gap-x-2 gap-y-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Block</p>
            <p className="text-sm font-semibold text-slate-700">{caseData.property.block}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Phase</p>
            <p className="text-sm font-semibold text-slate-700">{caseData.property.phase}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Plot No</p>
            <p className="text-sm font-semibold text-slate-700">{caseData.property.plotNo}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Size</p>
            <p className="text-sm font-semibold text-slate-700">{caseData.property.size}</p>
          </div>
        </div>
      </div>

      <div className="rounded-[1.35rem] border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-2">
              <CreditCard className="h-5 w-5 text-amber-600" />
            </div>
            <h3 className="text-sm font-bold uppercase tracking-tight text-slate-800">Financial Status</h3>
          </div>

          {caseData.financials.ledgerVerified ? (
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
          ) : (
            <AlertCircle className="h-5 w-5 text-amber-500" />
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Net Price</p>
            <p className="text-sm font-bold text-slate-900">PKR {caseData.financials.netPrice.toLocaleString()}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">Received</p>
            <p className="text-sm font-bold text-emerald-600">PKR {caseData.financials.received.toLocaleString()}</p>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-2">
            <p className="text-xs font-bold text-slate-900">Outstanding</p>
            <p className="text-sm font-black text-red-600">PKR {caseData.financials.outstanding.toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
