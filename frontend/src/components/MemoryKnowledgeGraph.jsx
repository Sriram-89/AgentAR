import React, { useState } from 'react';
import { GitBranch, Layers } from 'lucide-react';

const GROUP_META = {
  sprint: {
    title: '1. Sprints',
    badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30',
    activeRing: 'ring-2 ring-indigo-400 bg-indigo-500/20',
  },
  engineer: {
    title: '2. Engineers',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
    activeRing: 'ring-2 ring-cyan-400 bg-cyan-500/20',
  },
  event: {
    title: '3. Retained Events',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    activeRing: 'ring-2 ring-amber-400 bg-amber-500/20',
  },
  live_event: {
    title: '3. Retained Events',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
    activeRing: 'ring-2 ring-rose-400 bg-rose-500/25',
  },
  recommendation: {
    title: '4. Sprint 5 Actions',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    activeRing: 'ring-2 ring-emerald-400 bg-emerald-500/20',
  },
};

export default function MemoryKnowledgeGraph({ graph, isLoading = false }) {
  const [selectedNodeId, setSelectedNodeId] = useState('ev_leave');

  if (isLoading) {
    return (
      <div className="bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-2xl p-6 space-y-4">
        <div className="h-5 w-72 rounded-lg skeleton-shimmer" />
        <div className="h-48 w-full rounded-xl skeleton-shimmer" />
      </div>
    );
  }

  const nodes = graph?.nodes || [];
  const edges = graph?.edges || [];

  const columns = [
    { key: 'sprint', label: 'Sprints (1-5)', items: nodes.filter((n) => n.group === 'sprint') },
    { key: 'engineer', label: 'Engineers', items: nodes.filter((n) => n.group === 'engineer') },
    {
      key: 'event',
      label: 'Hindsight Memories',
      items: nodes.filter((n) => n.group === 'event' || n.group === 'live_event'),
    },
    {
      key: 'recommendation',
      label: 'Sprint 5 Adaptations',
      items: nodes.filter((n) => n.group === 'recommendation'),
    },
  ];

  const connectedEdges = edges.filter(
    (e) => e.from === selectedNodeId || e.to === selectedNodeId
  );
  const connectedNodeIds = new Set([
    selectedNodeId,
    ...connectedEdges.map((e) => e.from),
    ...connectedEdges.map((e) => e.to),
  ]);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  return (
    <section className="bg-white/[0.04] backdrop-blur-md border border-white/10 rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white">
              Hindsight Memory Knowledge Graph
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Click any node to trace how Sprint 1–4 events drive Sprint 5 engineering decisions
          </p>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
          <Layers className="w-3.5 h-3.5 text-cyan-400" />
          <span>{nodes.length} nodes</span>
          <span>•</span>
          <span>{edges.length} causal edges</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {columns.map((col) => (
          <div
            key={col.key}
            className="bg-slate-950/50 border border-white/10 rounded-xl p-3 space-y-2"
          >
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 pb-1 border-b border-white/5">
              {col.label}
            </div>
            <div className="space-y-2">
              {col.items.map((node) => {
                const meta = GROUP_META[node.group] || GROUP_META.event;
                const isSelected = node.id === selectedNodeId;
                const isRelated = connectedNodeIds.has(node.id);

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? `${meta.activeRing} border-transparent`
                        : isRelated
                        ? `${meta.badge}`
                        : 'bg-white/[0.02] border-white/10 text-slate-400 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white truncate">
                        {node.label}
                      </span>
                      {node.group === 'live_event' && (
                        <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-200">
                          LIVE
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-300/80 mt-0.5 truncate">
                      {node.sub}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Active Trace Path */}
      {selectedNode && (
        <div className="bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-cyan-300 font-semibold">
            Selected: {selectedNode.label}
          </span>
          <span className="text-slate-500">|</span>
          {connectedEdges.length === 0 ? (
            <span className="text-slate-400">No linked edges</span>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              {connectedEdges.map((edge, idx) => {
                const fromLabel = nodes.find((n) => n.id === edge.from)?.label || edge.from;
                const toLabel = nodes.find((n) => n.id === edge.to)?.label || edge.to;
                return (
                  <span
                    key={`${edge.from}-${edge.to}-${idx}`}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] text-slate-300 font-mono"
                  >
                    {fromLabel} <span className="text-cyan-400">&rarr; {edge.label} &rarr;</span> {toLabel}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
