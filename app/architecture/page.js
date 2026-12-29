import { Globe, Server, Cpu, Database } from "lucide-react";

export default function ArchitecturePage() {
  const layers = [
    { title: "1. User / Browser", tech: "React + Next.js App Router", serviceModel: "Client", deploymentModel: "Public Internet", icon: Globe, desc: "Stateless UI rendered via Vercel Edge/CDN." },
    { title: "2. Frontend & API Routes", tech: "Vercel Hobby Serverless", serviceModel: "PaaS / FaaS", deploymentModel: "Public Cloud", icon: Server, desc: "Auto-scaling API routes (/api/estimate, /api/health, /api/scenarios)." },
    { title: "3. Core Engines", tech: "cloudConfig.js + Pure JS", serviceModel: "App Logic", deploymentModel: "Stateless Serverless", icon: Cpu, desc: "Recommendation, Cost, Elasticity, and Break-Even engines." },
    { title: "4. Cloud Database", tech: "Supabase Postgres + Prisma", serviceModel: "DBaaS (PaaS)", deploymentModel: "Public Cloud", icon: Database, desc: "Persists saved scenarios across restarts." },
  ];

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-slate-900">System Architecture</h1><p className="text-sm text-slate-600">Stateless, zero-cost serverless architecture on Vercel Hobby & Supabase Postgres.</p></div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {layers.map((l) => {
          const Icon = l.icon;
          return (
            <div key={l.title} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-700 w-fit mb-3"><Icon className="w-5 h-5" /></div>
              <h2 className="font-bold text-slate-900">{l.title}</h2>
              <p className="text-xs font-medium text-cyan-700 mt-0.5">{l.tech}</p>
              <p className="text-xs text-slate-600 mt-2">{l.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
