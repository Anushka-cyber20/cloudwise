"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { AlertTriangle, TrendingDown, Cpu } from "lucide-react";
import { useWorkload } from "../../context/WorkloadContext.js";

export default function ElasticitySimulatorPage() {
  const { elasticityTarget, setElasticityTarget, analysis } = useWorkload();
  const { elasticity } = analysis;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-slate-900">24-Hour Elasticity Simulator</h1><p className="text-sm text-slate-600">70% target utilisation · Min 1 instance · 1-hour scale-up delay</p></div>
        <select value={elasticityTarget} onChange={(e) => setElasticityTarget(e.target.value)} className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium">
          <option value="paas">PaaS App Instance (150 req/s, ₹6/hr)</option>
          <option value="small">IaaS VM Small (100 req/s, ₹4/hr)</option>
          <option value="medium">IaaS VM Medium (200 req/s, ₹8/hr)</option>
          <option value="large">IaaS VM Large (400 req/s, ₹16/hr)</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200"><p className="text-xs font-semibold uppercase text-slate-500">Monthly Elastic Cost</p><p className="text-2xl font-bold text-slate-900 mt-1">₹{elasticity.monthlyElasticCost.toLocaleString()}</p><p className="text-xs text-slate-500 mt-1">vs ₹{elasticity.monthlyFixedCost.toLocaleString()} fixed peak</p></div>
        <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-200"><div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase text-emerald-700">Money Saved / Month</p><TrendingDown className="w-4 h-4 text-emerald-600" /></div><p className="text-2xl font-bold text-emerald-900 mt-1">₹{elasticity.monthlySavings.toLocaleString()}</p></div>
        <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200"><div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase text-amber-700">Over-Provisioning Waste</p><Cpu className="w-4 h-4 text-amber-600" /></div><p className="text-2xl font-bold text-amber-900 mt-1">{elasticity.overProvisioningWastePct}%</p></div>
        <div className="bg-rose-50 rounded-2xl p-5 border border-rose-200"><div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase text-rose-700">SLA Breach Hours</p><AlertTriangle className="w-4 h-4 text-rose-600" /></div><p className="text-2xl font-bold text-rose-900 mt-1">{elasticity.slaBreachHours} hrs</p></div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Required vs Available vs Fixed Peak Instances (24 Hours)</h2>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={elasticity.hourlyResults}>
              <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Legend />
              <Line type="stepAfter" dataKey="requiredInstances" stroke="#0891b2" strokeWidth={2} name="Required Instances" />
              <Line type="stepAfter" dataKey="availableInstances" stroke="#14b8a6" strokeWidth={2} name="Available Instances (1h delay)" />
              <Line type="monotone" dataKey="fixedPeakInstances" stroke="#ef4444" strokeDasharray="5 5" strokeWidth={2} name="Fixed Peak Provisioning" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
