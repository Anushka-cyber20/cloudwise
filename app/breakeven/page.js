"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useWorkload } from "../../context/WorkloadContext.js";

export default function BreakEvenPage() {
  const { analysis } = useWorkload();
  const { breakEven } = analysis;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-slate-900">36-Month Break-Even Analysis</h1><p className="text-sm text-slate-600">Compares cumulative On-Premise TCO against {breakEven.bestCloudOption}.</p></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200"><p className="text-xs font-semibold uppercase text-slate-500">Break-Even Month</p><p className="text-2xl font-bold text-cyan-700 mt-1">{breakEven.breakEvenMonth !== null ? `Month ${breakEven.breakEvenMonth}` : "Never (> 36 months)"}</p></div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200"><p className="text-xs font-semibold uppercase text-slate-500">On-Premise Initial CapEx</p><p className="text-2xl font-bold text-slate-900 mt-1">₹{breakEven.onPremInitial.toLocaleString()}</p></div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200"><p className="text-xs font-semibold uppercase text-slate-500">Best Cloud Monthly</p><p className="text-2xl font-bold text-emerald-700 mt-1">₹{breakEven.bestCloudMonthly.toLocaleString()}/mo</p></div>
      </div>
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={breakEven.months}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis /><Tooltip formatter={(v) => `₹${v.toLocaleString()}`} /><Legend /><Line type="monotone" dataKey="onPremCumulative" stroke="#ef4444" strokeWidth={2} name="On-Premise Cumulative" /><Line type="monotone" dataKey="cloudCumulative" stroke="#0891b2" strokeWidth={2} name={`${breakEven.bestCloudOption} Cumulative`} /></LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
