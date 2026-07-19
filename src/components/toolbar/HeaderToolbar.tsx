import React, { useRef } from 'react';
import {
  Workflow,
  Sparkles,
  Play,
  Download,
  Upload,
  LayoutGrid,
  FileCheck,
  ChevronDown,
  Layers,
  ShieldCheck,
  Cpu,
  Github,
} from 'lucide-react';
import { usePipelineStore } from '../../store/usePipelineStore';
import { PRESETS } from '../../presets';
import { ExportModal } from './ExportModal';
import { ContractReportModal } from './ContractReportModal';

export const HeaderToolbar: React.FC = () => {
  const {
    activePresetId,
    loadPreset,
    setExportOpen,
    setReportOpen,
    layoutPipeline,
    runSimulation,
    isSimulationRunning,
    contractStats,
  } = usePipelineStore();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (parsed.nodes && parsed.edges) {
          loadPreset({
            id: `custom-import-${Date.now()}`,
            name: 'Imported Pipeline',
            description: 'Custom imported JSON pipeline flow',
            badge: 'Custom',
            category: 'AI Pipeline',
            nodes: parsed.nodes,
            edges: parsed.edges,
          });
        }
      } catch (err) {
        alert('Invalid pipeline JSON format');
      }
    };
    reader.readAsText(file);
  };

  return (
    <>
      <header className="h-14 bg-slate-950/95 border-b border-slate-800/90 px-4 flex items-center justify-between z-40 backdrop-blur-xl shadow-lg">
        {/* Left: Brand & Logo */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 shadow-glow-brand text-white">
              <Workflow className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-100 tracking-tight">
                  Schema<span className="text-brand-400">Flow</span>
                </span>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 bg-brand-950/90 text-brand-300 border border-brand-500/40 rounded-full">
                  v1.0 Studio
                </span>
              </div>
            </div>
          </div>

          {/* Preset Selector Dropdown */}
          <div className="relative flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium hidden sm:inline">
              Preset Pipeline:
            </span>
            <div className="relative">
              <select
                value={activePresetId}
                onChange={(e) => {
                  const selected = PRESETS.find((p) => p.id === e.target.value);
                  if (selected) loadPreset(selected);
                }}
                className="pl-3 pr-8 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-brand-500 cursor-pointer font-medium appearance-none"
              >
                {PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name} ({preset.badge})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Right: Actions (Simulation, Report, Export, Import) */}
        <div className="flex items-center gap-2">
          {/* Contract Audit button with live badge */}
          <button
            onClick={() => setReportOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold rounded-xl border border-slate-800 transition-colors"
            title="Open Data Contract Audit Report"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-brand-400" />
            <span className="hidden md:inline">Contract Audit</span>
            {contractStats.breaking > 0 ? (
              <span className="px-1.5 py-0.2 bg-rose-500 text-white rounded-full text-[10px] font-mono font-bold animate-pulse">
                {contractStats.breaking}
              </span>
            ) : (
              <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full text-[10px] font-mono font-bold">
                OK
              </span>
            )}
          </button>

          {/* Import JSON */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportJson}
            accept=".json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-800 transition-colors"
            title="Import Pipeline (.json)"
          >
            <Upload className="w-4 h-4" />
          </button>

          {/* Export Modal Trigger */}
          <button
            onClick={() => setExportOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl shadow-glow-brand transition-all active:scale-95 border border-brand-400/30"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Pipeline</span>
          </button>
        </div>
      </header>

      {/* Modals */}
      <ExportModal />
      <ContractReportModal />
    </>
  );
};
