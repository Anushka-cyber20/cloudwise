import { SYSTEM_PARAMETERS } from "../../config/cloudConfig.js";

export default function AboutPage() {
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-slate-900">About & Documentation</h1><p className="text-sm text-slate-600">CLOUDWISE – ABES Cloud Hackathon 2026, Problem 2.</p></div>
      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">System Parameters (config/cloudConfig.js)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div className="p-3 rounded-xl bg-slate-50"><p className="text-xs text-slate-500">Target Utilisation</p><p className="font-bold">{SYSTEM_PARAMETERS.TARGET_UTILISATION * 100}%</p></div>
          <div className="p-3 rounded-xl bg-slate-50"><p className="text-xs text-slate-500">Minimum Instances</p><p className="font-bold">{SYSTEM_PARAMETERS.MINIMUM_INSTANCES}</p></div>
          <div className="p-3 rounded-xl bg-slate-50"><p className="text-xs text-slate-500">Scale-Up Delay</p><p className="font-bold">{SYSTEM_PARAMETERS.SCALE_UP_DELAY_HOURS} hour</p></div>
          <div className="p-3 rounded-xl bg-slate-50"><p className="text-xs text-slate-500">Billing Hours / Month</p><p className="font-bold">{SYSTEM_PARAMETERS.BILLING_HOURS_MONTH} hrs</p></div>
        </div>
      </div>
    </div>
  );
}
