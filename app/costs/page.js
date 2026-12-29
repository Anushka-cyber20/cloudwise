"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useWorkload } from "../../context/WorkloadContext.js";

export default function CostComparisonPage() {
  const { workload, analysis } = useWorkload();
  const { costBreakdown, mixedPlan } = analysis;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-slate-900">Monthly Cost Comparison</h1><p className="text-sm text-slate-600">30-day (720-hour) cost breakdown for <span className="font-semibold">{workload.name}</span> at {costBreakdown.peakRps} req/s peak traffic.</p></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5"><p className="text-xs font-semibold uppercase text-emerald-700">Cheapest Option</p><p className="text-2xl font-bold text-emerald-900 mt-1">{costBreakdown.cheapest.name}</p><p className="text-sm text-emerald-700">₹{costBreakdown.cheapest.total.toLocaleString()} / month</p></div>
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5"><p className="text-xs font-semibold uppercase text-rose-700">Most Expensive Option</p><p className="text-2xl font-bold text-rose-900 mt-1">{costBreakdown.mostExpensive.name}</p><p className="text-sm text-rose-700">₹{costBreakdown.mostExpensive.total.toLocaleString()} / month</p></div>
        <div className="bg-cyan-50 border border-cyan-200 rounded-2xl p-5"><p className="text-xs font-semibold uppercase text-cyan-700">Potential Monthly Savings</p><p className="text-2xl font-bold text-cyan-900 mt-1">₹{costBreakdown.monthlySavings.toLocaleString()}</p><p className="text-sm text-cyan-700">{costBreakdown.percentageDifference}% cheaper</p></div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Compute vs Storage vs Transfer (₹ / Month)</h2>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={costBreakdown.options}>
              <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 12 }} /><YAxis /><Tooltip formatter={(v) => `₹${v.toLocaleString()}`} /><Legend />
              <Bar dataKey="compute" stackId="a" fill="#0891b2" name="Compute" /><Bar dataKey="storage" stackId="a" fill="#14b8a6" name="Storage" /><Bar dataKey="transfer" stackId="a" fill="#6366f1" name="Data Transfer" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 uppercase text-xs border-b border-slate-200"><tr><th className="px-5 py-3">Option</th><th className="px-5 py-3">Configuration</th><th className="px-5 py-3 text-right">Compute</th><th className="px-5 py-3 text-right">Storage</th><th className="px-5 py-3 text-right">Transfer</th><th className="px-5 py-3 text-right">Total / Month</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {costBreakdown.options.map((opt) => (
              <tr key={opt.id} className="hover:bg-slate-50"><td className="px-5 py-3.5 font-semibold text-slate-900">{opt.name}</td><td className="px-5 py-3.5 text-slate-600">{opt.details}</td><td className="px-5 py-3.5 text-right">₹{opt.compute.toLocaleString()}</td><td className="px-5 py-3.5 text-right">₹{opt.storage.toLocaleString()}</td><td className="px-5 py-3.5 text-right">₹{opt.transfer.toLocaleString()}</td><td className="px-5 py-3.5 text-right font-bold text-slate-900">₹{opt.total.toLocaleString()}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900 mb-2">Bonus: Optimal Mixed Reserved + On-Demand IaaS Plan</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-sm mt-3">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200"><p className="text-xs text-slate-500">Recommended Mix</p><p className="font-bold text-slate-900 mt-1">{mixedPlan.reservedInstances} Reserved + {mixedPlan.maxPeakInstances - mixedPlan.reservedInstances} Peak On-Demand</p></div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200"><p className="text-xs text-slate-500">Mixed Compute Cost</p><p className="font-bold text-cyan-700 mt-1">₹{mixedPlan.totalCompute.toLocaleString()} / mo</p></div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200"><p className="text-xs text-slate-500">vs Pure On-Demand</p><p className="font-bold text-emerald-700 mt-1">Save ₹{mixedPlan.savingsVsPureOnDemand.toLocaleString()} / mo</p></div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200"><p className="text-xs text-slate-500">vs Pure Reserved</p><p className="font-bold text-emerald-700 mt-1">Save ₹{mixedPlan.savingsVsPureReserved.toLocaleString()} / mo</p></div>
        </div>
      </div>
    </div>
  );
}
