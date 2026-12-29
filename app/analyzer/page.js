"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Save, CheckCircle2, AlertCircle } from "lucide-react";
import { WORKLOAD_TEMPLATES } from "../../config/cloudConfig.js";
import { WORKLOAD_TYPES, validateWorkload } from "../../lib/validation.js";
import { parsePlainEnglishWorkload } from "../../lib/nlParser.js";
import { useWorkload } from "../../context/WorkloadContext.js";

export default function WorkloadAnalyzerPage() {
  const router = useRouter();
  const { workload, setWorkload } = useWorkload();
  const [form, setForm] = useState(workload);
  const [nlInput, setNlInput] = useState("");
  const [errors, setErrors] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const applyTemplate = (templateKey) => {
    const tpl = WORKLOAD_TEMPLATES[templateKey];
    if (!tpl) return;
    setForm((prev) => ({
      ...prev, workloadType: templateKey, users: tpl.defaultUsers, storageGb: tpl.defaultStorageGb,
      dataOutGb: tpl.defaultDataOutGb, needsOsControl: tpl.needsOsControl, dataOnCampus: tpl.dataOnCampus, trafficCurve: [...tpl.trafficCurve],
    }));
  };

  const handleNlParse = () => {
    if (!nlInput.trim()) return;
    const parsed = parsePlainEnglishWorkload(nlInput);
    setForm(parsed); setWorkload(parsed);
    setSaveMessage("Form prefilled from your plain-English description.");
  };

  const handleHourChange = (idx, val) => {
    const num = val === "" ? 0 : Number(val);
    const nextCurve = [...form.trafficCurve];
    nextCurve[idx] = Number.isNaN(num) ? 0 : num;
    setForm({ ...form, trafficCurve: nextCurve });
  };

  const handleApply = (e) => {
    e.preventDefault(); setErrors([]); setSaveMessage("");
    const result = validateWorkload(form);
    if (!result.valid) { setErrors(result.errors); return; }
    setWorkload(result.data);
    setSaveMessage("Workload updated! All charts and recommendations are live.");
  };

  const handleSaveToDb = async () => {
    setErrors([]); setSaveMessage("");
    const result = validateWorkload(form);
    if (!result.valid) { setErrors(result.errors); return; }
    setWorkload(result.data); setSaving(true);
    try {
      const res = await fetch("/api/scenarios", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(result.data) });
      const data = await res.json();
      if (!res.ok) setErrors([{ field: "database", message: data.error || "Save failed" }]);
      else router.push(`/scenario/${data.scenario.id}`);
    } catch (err) { setErrors([{ field: "network", message: err.message }]); } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-slate-900">Workload Analyzer</h1><p className="text-sm text-slate-600">Configure your 24-hour traffic curve, storage, data transfer, and compliance requirements.</p></div>
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
        <div className="flex items-center gap-2 mb-2"><Sparkles className="w-4 h-4 text-cyan-600" /><h2 className="font-semibold text-slate-800 text-sm">Plain-English Workload Input (Zero-Cost Local Parser)</h2></div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input type="text" value={nlInput} onChange={(e) => setNlInput(e.target.value)} placeholder='e.g. "College ERP for 1200 students, 200 GB storage, data on campus"' className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
          <button type="button" onClick={handleNlParse} className="px-4 py-2.5 rounded-xl bg-cyan-600 text-white text-sm font-medium hover:bg-cyan-700 cursor-pointer">Auto-Fill Form</button>
        </div>
      </div>

      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm space-y-1">
          <div className="flex items-center gap-2 font-semibold"><AlertCircle className="w-4 h-4" /> Please fix the following errors:</div>
          <ul className="list-disc list-inside">{errors.map((err, i) => <li key={i}><span className="font-medium">{err.field}:</span> {err.message}</li>)}</ul>
        </div>
      )}
      {saveMessage && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl p-4 text-sm flex items-center gap-2"><CheckCircle2 className="w-4 h-4 shrink-0" /><span>{saveMessage}</span></div>}

      <form onSubmit={handleApply} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div><label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Workload Name</label><input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Number of Users</label><input type="number" min="1" value={form.users} onChange={(e) => setForm({ ...form, users: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Workload Type</label><select value={form.workloadType} onChange={(e) => setForm({ ...form, workloadType: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">{WORKLOAD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
          <div><label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Storage (GB)</label><input type="number" min="0" value={form.storageGb} onChange={(e) => setForm({ ...form, storageGb: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
          <div><label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Monthly Data Transfer Out (GB)</label><input type="number" min="0" value={form.dataOutGb} onChange={(e) => setForm({ ...form, dataOutGb: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
          <div className="flex flex-col justify-center gap-2 pt-2">
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer"><input type="checkbox" checked={form.needsOsControl} onChange={(e) => setForm({ ...form, needsOsControl: e.target.checked })} className="w-4 h-4 rounded text-cyan-600" /> Needs OS-level control?</label>
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer"><input type="checkbox" checked={form.dataOnCampus} onChange={(e) => setForm({ ...form, dataOnCampus: e.target.checked })} className="w-4 h-4 rounded text-cyan-600" /> Must data stay on campus?</label>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div><h3 className="font-semibold text-slate-800 text-sm">24-Hour Traffic Curve (Requests / Second)</h3><p className="text-xs text-slate-500">Load a preset template or edit each hour manually.</p></div>
            <div className="flex flex-wrap gap-2">{Object.keys(WORKLOAD_TEMPLATES).map((key) => <button key={key} type="button" onClick={() => applyTemplate(key)} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-cyan-50 text-slate-700 border border-slate-200 cursor-pointer">Load {key}</button>)}</div>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-2">
            {form.trafficCurve.map((val, hour) => (
              <div key={hour} className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                <label className="block text-[10px] font-semibold text-slate-500 mb-1">{String(hour).padStart(2, "0")}:00</label>
                <input type="number" min="0" value={val} onChange={(e) => handleHourChange(hour, e.target.value)} className="w-full text-xs font-medium px-1.5 py-1 rounded border border-slate-300 bg-white" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#0a1128] text-white text-sm font-medium hover:bg-slate-800 cursor-pointer">Apply & Recalculate</button>
          <button type="button" disabled={saving} onClick={handleSaveToDb} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 text-white text-sm font-medium hover:bg-cyan-700 disabled:opacity-60 cursor-pointer"><Save className="w-4 h-4" />{saving ? "Saving..." : "Save Scenario to Database"}</button>
        </div>
      </form>
    </div>
  );
}
