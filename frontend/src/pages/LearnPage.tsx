import React, { useState } from 'react';
import { BookOpen, Clock, Cpu, Globe, Terminal } from 'lucide-react';
import { LEARN_TOPICS } from '../algorithms/metadata';

export const LearnPage: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(LEARN_TOPICS[0].id);
  const activeTopic = LEARN_TOPICS.find((t) => t.id === activeId) ?? LEARN_TOPICS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-mono mb-3">
          <BookOpen className="w-3.5 h-3.5" />
          <span>DSA Reference Guide</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
          Learn Data Structures & Graph Algorithms
        </h1>
        <p className="text-sm text-slate-400 mt-1.5 max-w-2xl">
          Understand the core data structures, asymptotic complexity bounds, and real-world routing systems behind RouteWise.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Topic Selector */}
        <aside className="lg:col-span-4 space-y-1.5">
          {LEARN_TOPICS.map((topic) => {
            const active = topic.id === activeTopic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setActiveId(topic.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-all flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-indigo-500/15 border-indigo-500/40 text-slate-100'
                    : 'bg-[#0d1322] border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <span className="text-xs font-medium">{topic.title}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 shrink-0">
                  {topic.badge}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Topic Detail */}
        <main className="lg:col-span-8">
          <div className="rounded-xl border border-slate-800 bg-[#0d1322] p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div>
                <span className="text-[11px] font-mono text-indigo-400 uppercase tracking-wider">
                  {activeTopic.badge}
                </span>
                <h2 className="text-xl font-semibold text-slate-100 mt-0.5">
                  {activeTopic.title}
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  Time: {activeTopic.timeComplexity}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300">
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                  Space: {activeTopic.spaceComplexity}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Concept Explanation
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">{activeTopic.concept}</p>
            </div>

            <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 p-4 space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                Visual Intuition
              </h3>
              <p className="text-xs text-slate-300 font-mono leading-relaxed">
                {activeTopic.visualExample}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span>Pseudocode / C++17 Pattern</span>
              </div>
              <pre className="rounded-lg border border-slate-800 bg-[#070b12] p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
                <code>{activeTopic.pseudocode}</code>
              </pre>
            </div>

            <div className="rounded-lg border border-slate-800/80 bg-slate-900/40 p-4 flex items-start gap-3">
              <Globe className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-semibold text-slate-200">Real-World Application</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{activeTopic.realWorld}</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
