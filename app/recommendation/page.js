"use client";

import Link from "next/link";
import { Server, Cloud, CheckCircle2, HelpCircle } from "lucide-react";
import { useWorkload } from "../../context/WorkloadContext.js";

export default function RecommendationPage() {
  const { workload, analysis } = useWorkload();
  const { recommendation } = analysis;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-slate-900">Cloud Recommendation</h1><p className="text-sm text-slate-600">Rule-based recommendation for <span className="font-semibold">{workload.name}</span></p></div>
        <Link href="/how-we-decide" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-200 text-slate-800 text-sm font-medium hover:bg-slate-300"><HelpCircle className="w-4 h-4" /> View All Decision Rules</Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase text-cyan-700 bg-cyan-50 px-3 py-1 rounded-full">Recommended Service Model</span><Server className="w-5 h-5 text-cyan-600" /></div>
          <h2 className="text-3xl font-bold text-slate-900">{recommendation.serviceModel}</h2>
          <div className="space-y-2">{recommendation.serviceReasons.map((r, i) => <p key={i} className="text-sm text-slate-700 flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /><span>{r}</span></p>)}</div>
          <p className="text-xs text-slate-500 pt-3 border-t border-slate-100">Alternatives: <span className="font-medium text-slate-700">{recommendation.alternativeServiceModels.join(", ")}</span></p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase text-teal-700 bg-teal-50 px-3 py-1 rounded-full">Recommended Deployment Model</span><Cloud className="w-5 h-5 text-teal-600" /></div>
          <h2 className="text-3xl font-bold text-slate-900">{recommendation.deploymentModel}</h2>
          <div className="space-y-2">{recommendation.deploymentReasons.map((r, i) => <p key={i} className="text-sm text-slate-700 flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /><span>{r}</span></p>)}</div>
          <p className="text-xs text-slate-500 pt-3 border-t border-slate-100">Alternatives: <span className="font-medium text-slate-700">{recommendation.alternativeDeploymentModels.join(", ")}</span></p>
        </div>
      </div>
    </div>
  );
}
