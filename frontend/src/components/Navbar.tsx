import React from 'react';
import { GitBranch, Cpu, BookOpen, Play, BarChart3, Home } from 'lucide-react';
import type { PageRoute } from '../types/graph';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  wasmReady: boolean;
  wasmError: string | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  wasmReady,
  wasmError,
}) => {
  const navItems: Array<{ id: PageRoute; label: string; icon: React.ReactNode }> = [
    { id: 'landing', label: 'Overview', icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'visualizer', label: 'Visualizer', icon: <Play className="w-3.5 h-3.5" /> },
    { id: 'compare', label: 'Compare', icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { id: 'learn', label: 'Learn DSA', icon: <BookOpen className="w-3.5 h-3.5" /> },
  ];

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-slate-800/80 bg-[#090d16]/90 backdrop-blur-md">
      <div className="max-w-[1600px] mx-auto h-full px-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 text-left group focus:outline-none"
          aria-label="RouteWise Home"
        >
          <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:border-indigo-400/60 transition-colors">
            <GitBranch className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-slate-100 leading-none">
              RouteWise
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 hidden sm:block">
              C++17 + WebAssembly
            </div>
          </div>
        </button>

        <nav className="flex items-center gap-1 bg-slate-900/80 border border-slate-800/90 rounded-lg p-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  active
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border ${
              wasmError
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                : wasmReady
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            }`}
            title={wasmError ?? (wasmReady ? 'C++17 WebAssembly engine initialized' : 'Loading WASM binary...')}
          >
            <Cpu className="w-3 h-3" />
            <span>
              {wasmError ? 'WASM Error' : wasmReady ? 'C++17 WASM Ready' : 'Loading WASM...'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
