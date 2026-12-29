"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { exportScenarioPdf } from "../../../lib/pdfExport.js";

export default function ScenarioDetailPage() {
  const { id } = useParams();
  const [scenario, setScenario] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/scenarios/${id}`).then((r) => r.json()).then((d) => setScenario(d.scenario)).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-sm text-slate-500">Loading scenario...</p>;
  if (!scenario) return <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center"><p className="text-rose-600 font-semibold">Scenario not found</p><Link href="/scenarios" className="text-sm text-cyan-600 hover:underline mt-2 inline-block">Back to Saved Scenarios</Link></div>;

  const { workloadInputs, recommendation, costBreakdown, elasticity } = scenario;
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link href="/scenarios" className="inline-flex items-center gap-1.5 text-xs text-cyan-600 hover:underline mb-1"><ArrowLeft className="w-3.5 h-3.5" /> All Saved Scenarios</Link>
          <h1 className="text-2xl font-bold text-slate-900">{scenario.name}</h1>
        </div>
        <button onClick={() => exportScenarioPdf({ workload: workloadInputs, recommendation, costBreakdown, elasticity })} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 text-white text-sm font-medium cursor-pointer"><Download className="w-4 h-4" /> Export PDF</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200"><p className="text-xs text-slate-500 uppercase font-semibold">Recommendation</p><p className="text-xl font-bold text-slate-900 mt-1">{recommendation.serviceModel} · {recommendation.deploymentModel}</p></div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200"><p className="text-xs text-slate-500 uppercase font-semibold">Cheapest Monthly Cost</p><p className="text-xl font-bold text-emerald-700 mt-1">₹{costBreakdown.cheapest.total.toLocaleString()} ({costBreakdown.cheapest.name})</p></div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200"><p className="text-xs text-slate-500 uppercase font-semibold">Elasticity SLA Breaches</p><p className="text-xl font-bold text-slate-900 mt-1">{elasticity.slaBreachHours} hours</p></div>
      </div>
    </div>
  );
}
