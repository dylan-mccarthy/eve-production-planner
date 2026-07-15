"use client";

import { ChevronDown, ChevronRight, Database, Factory, LineChart, Settings2, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Mode = "build" | "buy";
type Facility = { id: string; name: string; rig: string; tax: number };
type RecipeNode = { id: string; name: string; qty: number; market: number; jobHours: number; children?: RecipeNode[] };

const facilities: Facility[] = [
  { id: "jita", name: "Jita 4-4 Buy Order", rig: "Market purchase", tax: 3.6 },
  { id: "azbel", name: "Perimeter Azbel", rig: "Medium ship ME rig", tax: 1.2 },
  { id: "sotiyo", name: "Null-sec Sotiyo", rig: "Capital component rigs", tax: 0.4 },
];

const tree: RecipeNode = {
  id: "vargur", name: "Vargur", qty: 1, market: 1840000000, jobHours: 96,
  children: [
    { id: "maelstrom", name: "Maelstrom Hull", qty: 1, market: 395000000, jobHours: 18, children: [
      { id: "tritanium", name: "Tritanium", qty: 14500000, market: 5.3, jobHours: 0 },
      { id: "pyerite", name: "Pyerite", qty: 3600000, market: 12.1, jobHours: 0 },
      { id: "mexallon", name: "Mexallon", qty: 920000, market: 71.4, jobHours: 0 },
    ]},
    { id: "marauder-core", name: "Marauder Construction Core", qty: 6, market: 112000000, jobHours: 10, children: [
      { id: "rdb", name: "R.Db - Minmatar Starship", qty: 18, market: 135000, jobHours: 0 },
      { id: "morphite", name: "Morphite", qty: 12600, market: 9800, jobHours: 0 },
    ]},
    { id: "graviton", name: "Graviton Reactor Unit", qty: 42, market: 1540000, jobHours: 4 },
  ],
};

const isk = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

function RecipeRow({ node, depth, modes, setMode, facility, setFacility }: { node: RecipeNode; depth: number; modes: Record<string, Mode>; setMode: (id: string, mode: Mode) => void; facility: Record<string, string>; setFacility: (id: string, facility: string) => void }) {
  const [open, setOpen] = useState(depth < 1);
  const mode = modes[node.id] ?? (node.children ? "build" : "buy");
  const hasChildren = Boolean(node.children?.length);
  const materialCost = node.qty * node.market;

  return <div className="rounded-lg border border-slate-800/80 bg-slate-950/35">
    <div className="grid gap-3 p-3 md:grid-cols-[1fr_135px_145px_190px] md:items-center" style={{ paddingLeft: `${12 + depth * 20}px` }}>
      <div className="flex items-center gap-2">
        <button onClick={() => setOpen(!open)} className="rounded p-1 hover:bg-slate-800" aria-label="expand recipe" disabled={!hasChildren}>
          {hasChildren ? open ? <ChevronDown size={16}/> : <ChevronRight size={16}/> : <span className="inline-block w-4" />}
        </button>
        <div><p className="font-medium text-slate-100">{node.name}</p><p className="text-xs text-slate-400">Qty {isk.format(node.qty)} · {node.jobHours ? `${node.jobHours}h job` : "SDE base material"}</p></div>
      </div>
      <div className="text-sm"><span className="text-slate-400">Est.</span> {isk.format(materialCost)} ISK</div>
      <select value={mode} onChange={(e) => setMode(node.id, e.target.value as Mode)} className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm">
        <option value="build">Build</option><option value="buy">Purchase</option>
      </select>
      <select value={facility[node.id] ?? facilities[1].id} onChange={(e) => setFacility(node.id, e.target.value)} className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm">
        {facilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
      </select>
    </div>
    {open && mode === "build" && node.children && <div className="space-y-2 p-2 pt-0">{node.children.map((child) => <RecipeRow key={child.id} node={child} depth={depth + 1} modes={modes} setMode={setMode} facility={facility} setFacility={setFacility} />)}</div>}
  </div>;
}

function total(node: RecipeNode, modes: Record<string, Mode>): number {
  if ((modes[node.id] ?? (node.children ? "build" : "buy")) === "buy" || !node.children) return node.qty * node.market;
  return node.children.reduce((sum, child) => sum + total(child, modes), node.jobHours * 1_500_000);
}

export default function Home() {
  const [modes, setModes] = useState<Record<string, Mode>>({});
  const [facility, setFacilities] = useState<Record<string, string>>({});
  const [skills, setSkills] = useState({ industry: 5, advanced: 4, production: 5 });
  const cost = useMemo(() => total(tree, modes), [modes]);
  const setMode = (id: string, mode: Mode) => setModes((m) => ({ ...m, [id]: mode }));
  const setFacility = (id: string, selected: string) => setFacilities((f) => ({ ...f, [id]: selected }));

  return <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
    <section className="mb-8 grid gap-6 lg:grid-cols-[1.4fr_.6fr]">
      <div className="rounded-3xl border border-sky-300/20 bg-slate-950/50 p-8 shadow-2xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-sky-300/10 px-3 py-1 text-sm text-sky-200"><Sparkles size={16}/> Industry command center</div>
        <h1 className="text-4xl font-bold tracking-tight md:text-6xl">Plan profitable EVE Online production chains.</h1>
        <p className="mt-4 max-w-3xl text-lg text-slate-300">Expand every dependent recipe from CCP SDE data, decide whether to build or buy each component, assign production facilities, and compare live-market cost assumptions.</p>
      </div>
      <Card><CardHeader><CardTitle>Vargur estimate</CardTitle></CardHeader><CardContent><p className="text-4xl font-bold text-sky-300">{isk.format(cost)} ISK</p><p className="mt-2 text-sm text-slate-400">Prototype market adapter seeded with Jita-style prices; ready for ESI/market API wiring.</p></CardContent></Card>
    </section>

    <section className="grid gap-6 lg:grid-cols-[1fr_330px]">
      <Card><CardHeader><CardTitle className="flex items-center gap-2"><Factory size={20}/> Recursive build plan</CardTitle></CardHeader><CardContent className="space-y-2"><RecipeRow node={tree} depth={0} modes={modes} setMode={setMode} facility={facility} setFacility={setFacility} /></CardContent></Card>
      <div className="space-y-6">
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><Settings2 size={20}/> Pilot skills</CardTitle></CardHeader><CardContent className="space-y-4">{Object.entries(skills).map(([key, value]) => <label key={key} className="block text-sm capitalize text-slate-300">{key}<input type="range" min="0" max="5" value={value} onChange={(e) => setSkills((s) => ({ ...s, [key]: Number(e.target.value) }))} className="mt-2 w-full accent-sky-300"/><span className="text-sky-300">Level {value}</span></label>)}</CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><Database size={20}/> Data sources</CardTitle></CardHeader><CardContent className="space-y-3 text-sm text-slate-300"><p>Core recipes: CCP Static Data Export import pipeline.</p><p>Prices: market data provider abstraction for fresh regional buy/sell values.</p><p>Future: EVE ESI auth for character skills and structure access.</p></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><LineChart size={20}/> Facilities</CardTitle></CardHeader><CardContent className="space-y-2">{facilities.map((f) => <div key={f.id} className="rounded-lg bg-slate-950/50 p-3 text-sm"><b>{f.name}</b><p className="text-slate-400">{f.rig} · {f.tax}% tax</p></div>)}</CardContent></Card>
      </div>
    </section>
  </main>;
}
