"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Sliders, Sparkles, IndianRupee, Activity, Bookmark, GitCompare, TrendingUp, HelpCircle, Network, BookOpen, Menu, X, Cloud } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analyzer", label: "Workload Analyzer", icon: Sliders },
  { href: "/recommendation", label: "Cloud Recommendation", icon: Sparkles },
  { href: "/costs", label: "Cost Comparison", icon: IndianRupee },
  { href: "/elasticity", label: "Elasticity Simulator", icon: Activity },
  { href: "/scenarios", label: "Saved Scenarios", icon: Bookmark },
  { href: "/compare", label: "Scenario Comparison", icon: GitCompare },
  { href: "/breakeven", label: "Break-even Analysis", icon: TrendingUp },
  { href: "/how-we-decide", label: "How We Decide", icon: HelpCircle },
  { href: "/architecture", label: "Architecture", icon: Network },
  { href: "/about", label: "About / Docs", icon: BookOpen },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="lg:hidden flex items-center justify-between bg-[#0a1128] text-white px-4 py-3 sticky top-0 z-40 shadow-md">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <Cloud className="w-6 h-6 text-cyan-400" />
          <span>CLOUDWISE</span>
        </Link>
        <button onClick={() => setOpen(!open)} aria-label="Toggle Menu" className="p-2 rounded-lg hover:bg-slate-800">
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0a1128] text-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400"><Cloud className="w-6 h-6" /></div>
          <div>
            <h1 className="font-bold text-white tracking-wide text-lg leading-tight">CLOUDWISE</h1>
            <p className="text-xs text-cyan-400">ABES Cloud Advisor</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${active ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30" : "text-slate-300 hover:bg-slate-800/70 hover:text-white"}`}>
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-800 text-xs text-slate-400">
          <p className="font-medium text-slate-300">Cloud Hackathon 2026</p>
          <p>Problem 2 · Zero-Cost Stack</p>
        </div>
      </aside>
      {open && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setOpen(false)} />}
    </>
  );
}
