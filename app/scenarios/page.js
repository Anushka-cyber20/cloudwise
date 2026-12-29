"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2, ExternalLink, Share2, Bookmark } from "lucide-react";

export default function SavedScenariosPage() {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    fetch("/api/scenarios").then((r) => r.json()).then((d) => setScenarios(d.scenarios || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    const res = await fetch(`/api/scenarios/${id}`, { method: "DELETE" });
    if (res.ok) setScenarios((p) => p.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-slate-900">Saved Scenarios</h1><p className="text-sm text-slate-600">Persisted in PostgreSQL with shareable URLs.</p></div>
        <Link href="/analyzer" className="px-4 py-2.5 rounded-xl bg-cyan-600 text-white text-sm font-medium">+ New Scenario</Link>
      </div>
      {loading ? <p className="text-sm text-slate-500">Loading scenarios...</p> : scenarios.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200"><Bookmark className="w-8 h-8 mx-auto text-slate-400 mb-2" /><p className="text-slate-700 font-medium">No saved scenarios found</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scenarios.map((s) => (
            <div key={s.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2"><h2 className="font-bold text-slate-900 text-lg">{s.name}</h2><span className="text-xs font-semibold bg-cyan-50 text-cyan-700 px-2.5 py-1 rounded-lg">₹{s.costBreakdown?.cheapest?.total?.toLocaleString()}/mo</span></div>
                <p className="text-xs text-slate-500 mt-1">{s.workloadInputs?.workloadType} · {s.workloadInputs?.users} users</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div className="flex gap-2">
                  <Link href={`/scenario/${s.id}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0a1128] text-white text-xs font-medium"><ExternalLink className="w-3.5 h-3.5" /> Open</Link>
                  <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/scenario/${s.id}`); setCopiedId(s.id); setTimeout(() => setCopiedId(null), 2000); }} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium cursor-pointer"><Share2 className="w-3.5 h-3.5" /> {copiedId === s.id ? "Copied!" : "Share URL"}</button>
                </div>
                <button onClick={() => handleDelete(s.id)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
