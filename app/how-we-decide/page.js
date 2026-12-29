import { SERVICE_MODEL_RULES, DEPLOYMENT_MODEL_RULES } from "../../lib/recommendationEngine.js";

export default function HowWeDecidePage() {
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-slate-900">How We Decide</h1><p className="text-sm text-slate-600">Every rule used by the CLOUDWISE deterministic recommendation engine.</p></div>
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">A. Service Model Rules</h2>
        {SERVICE_MODEL_RULES.map((r) => (
          <div key={r.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between mb-1"><span className="text-xs font-bold text-cyan-700">Priority {r.priority} · {r.id}</span><span className="font-bold">{r.outcome}</span></div>
            <p className="text-sm font-medium">{r.condition}</p><p className="text-xs text-slate-600 mt-1">{r.rationale}</p>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">B. Deployment Model Rules</h2>
        {DEPLOYMENT_MODEL_RULES.map((r) => (
          <div key={r.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex justify-between mb-1"><span className="text-xs font-bold text-teal-700">Priority {r.priority} · {r.id}</span><span className="font-bold">{r.outcome}</span></div>
            <p className="text-sm font-medium">{r.condition}</p><p className="text-xs text-slate-600 mt-1">{r.rationale}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
