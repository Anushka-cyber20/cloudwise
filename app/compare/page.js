"use client";

import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ScenarioComparisonPage() {
  const [scenarios, setScenarios] = useState([]);
  const [idA, setIdA] = useState("");
  const [idB, setIdB] = useState("");

  useEffect(() => {
    fetch("/api/scenarios").then((r) => r.json()).then((d) => {
      const list = d.scenarios || [];
      setScenarios(list);
      if (list.length >= 2) { setIdA(list[0].id); setIdB(list[1].id); }
    }).catch(() => {});
  }, []);

  const scenA = scenarios.find((s) => s.id === idA);
  const scenB = scenarios.find((s) => s.id === idB);
  const chartData = scenA && scenB ? scenA.costBreakdown.options.map((opt, idx) => ({ name: opt.name, [scenA.name]: opt.total, [scenB.name]: scenB.costBreakdown.options[idx]?.total || 0 })) : [];

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-slate-900">Side-by-Side Scenario Comparison</h1><p className="text-sm text-slate-600">Select any two saved scenarios to compare costs and elasticity.</p></div>
      {scenarios.length < 2 ? <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-sm text-slate-600">Save at least two scenarios in the Workload Analyzer to compare them.</div> : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <select value={idA} onChange={(e) => setIdA(e.target.value)} className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm">{scenarios.map((s) => <option key={s.id} value={s.id}>Scenario A: {s.name}</option>)}</select>
            <select value={idB} onChange={(e) => setIdB(e.target.value)} className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm">{scenarios.map((s) => <option key={s.id} value={s.id}>Scenario B: {s.name}</option>)}</select>
          </div>
          {scenA && scenB && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Legend /><Bar dataKey={scenA.name} fill="#0891b2" /><Bar dataKey={scenB.name} fill="#6366f1" /></BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
}
