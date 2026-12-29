"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { IndianRupee, Server, Cloud, TrendingDown, Activity, Cpu, Sliders, Download, ArrowRight, Bookmark } from "lucide-react";
import { useWorkload } from "../context/WorkloadContext.js";
import { exportScenarioPdf } from "../lib/pdfExport.js";

export default function DashboardPage() {
  const { workload, analysis } = useWorkload();
  const { recommendation, costBreakdown, elasticity, breakEven } = analysis;
  const [recentScenarios, setRecentScenarios] = useState([]);
  const [loadingScenarios, setLoadingScenarios] = useState(true);

  useEffect(() => {
    fetch("/api/scenarios")
      .then((res) => (res.ok ? res.json() : { scenarios: [] }))
      .then((data) => setRecentScenarios((data.scenarios || []).slice(0, 5)))
      .catch(() => setRecentScenarios([]))
      .finally(() => setLoadingScenarios(false));
  }, []);

  const cards = [
    { title: "Lowest Monthly Cost", value: `₹${costBreakdown.cheapest.total.toLocaleString()}`, sub: costBreakdown.cheapest.name, icon: IndianRupee, color: "text-cyan-600 bg-cyan-50" },
    { title: "Recommended Service", value: recommendation.serviceModel, sub: `Rule ${recommendation.serviceRuleId}`, icon: Server, color: "text-teal-600 bg-teal-50" },
    { title: "Deployment Model", value: recommendation.deploymentModel, sub: `Rule ${recommendation.deploymentRuleId}`, icon: Cloud, color: "text-blue-600 bg-blue-50" },
    { title: "Estimated Savings", value: `₹${costBreakdown.monthlySavings.toLocaleString()}`, sub: `${costBreakdown.percentageDifference}% vs most expensive`, icon: TrendingDown, color: "text-emerald-600 bg-emerald-50" },
    { title: "Peak Traffic", value: `${costBreakdown.peakRps} req/s`, sub: `${workload.users.toLocaleString()} users`, icon: Activity, color: "text-indigo-600 bg-indigo-50" },
    { title: "Required Instances", value: `${costBreakdown.selectedIaasVm.instances}x`, sub: costBreakdown.selectedIaasVm.name, icon: Cpu, color: "text-amber-600 bg-amber-50" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">CLOUDWISE Dashboard</h1>
          <p className="text-sm text-slate-600">Active Workload: <span className="font-semibold text-slate-800">{workload.name}</span> ({workload.workloadType})</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/analyzer" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0a1128] text-white text-sm font-medium hover:bg-slate-800 transition">
            <Sliders className="w-4 h-4 text-cyan-400" /> Analyze Workload
          </Link>
          <button onClick={() => exportScenarioPdf({ workload, recommendation, costBreakdown, elasticity, breakEven })} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 text-white text-sm font-medium hover:bg-cyan-700 transition cursor-pointer">
            <Download className="w-4 h-4" /> Export PDF Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div key={card.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04 }} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{card.title}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{card.value}</p>
                <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
              </div>
              <div className={`p-3 rounded-xl ${card.color}`}><Icon className="w-5 h-5" /></div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link href="/costs" className="p-4 rounded-xl border border-slate-200 hover:border-cyan-500 hover:bg-cyan-50/40 transition flex items-center justify-between">
              <div><p className="font-semibold text-slate-800">Cost Comparison</p><p className="text-xs text-slate-500">5 models side-by-side</p></div>
              <ArrowRight className="w-4 h-4 text-cyan-600" />
            </Link>
            <Link href="/elasticity" className="p-4 rounded-xl border border-slate-200 hover:border-cyan-500 hover:bg-cyan-50/40 transition flex items-center justify-between">
              <div><p className="font-semibold text-slate-800">Elasticity Simulator</p><p className="text-xs text-slate-500">{elasticity.slaBreachHours} SLA breach hrs</p></div>
              <ArrowRight className="w-4 h-4 text-cyan-600" />
            </Link>
            <Link href="/breakeven" className="p-4 rounded-xl border border-slate-200 hover:border-cyan-500 hover:bg-cyan-50/40 transition flex items-center justify-between">
              <div><p className="font-semibold text-slate-800">Break-even Analysis</p><p className="text-xs text-slate-500">36-month TCO chart</p></div>
              <ArrowRight className="w-4 h-4 text-cyan-600" />
            </Link>
            <Link href="/how-we-decide" className="p-4 rounded-xl border border-slate-200 hover:border-cyan-500 hover:bg-cyan-50/40 transition flex items-center justify-between">
              <div><p className="font-semibold text-slate-800">How We Decide</p><p className="text-xs text-slate-500">All decision rules</p></div>
              <ArrowRight className="w-4 h-4 text-cyan-600" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Recent Saved Scenarios</h2>
            <Link href="/scenarios" className="text-xs font-medium text-cyan-600 hover:underline">View all</Link>
          </div>
          {loadingScenarios ? <p className="text-sm text-slate-500">Loading saved scenarios...</p> : recentScenarios.length === 0 ? (
            <div className="text-sm text-slate-500 py-6 text-center border border-dashed border-slate-200 rounded-xl">
              <Bookmark className="w-6 h-6 mx-auto mb-2 text-slate-400" />
              No saved scenarios yet. Analyze a workload and save it to PostgreSQL.
            </div>
          ) : (
            <div className="space-y-2">
              {recentScenarios.map((s) => (
                <Link key={s.id} href={`/scenario/${s.id}`} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition">
                  <div>
                    <p className="font-medium text-slate-800 text-sm">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.recommendation?.serviceModel} · {s.recommendation?.deploymentModel}</p>
                  </div>
                  <span className="text-xs font-semibold text-cyan-700 bg-cyan-50 px-2.5 py-1 rounded-lg">₹{s.costBreakdown?.cheapest?.total?.toLocaleString()}/mo</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
