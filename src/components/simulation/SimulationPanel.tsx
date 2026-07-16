import React from 'react';
import {
  Play,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Code2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { usePipelineStore } from '../../store/usePipelineStore';

export const SimulationPanel: React.FC = () => {
  const {
    isSimulationRunning,
    simulationResult,
    runSimulation,
    nodes,
  } = usePipelineStore();

  return (
    <div className="space-y-4">
      {/* Run banner */}
      <div className="p-4 rounded-xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-brand-400" />
              Live Pipeline Simulation Runner
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Generates mock JSON payloads and traces execution across sequential steps.
            </p>
          </div>

          <button
            onClick={runSimulation}
            disabled={isSimulationRunning}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-glow-brand transition-all active:scale-95"
          >
            {isSimulationRunning ? (
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-white" />
            )}
            <span>{isSimulationRunning ? 'Executing...' : 'Run Test'}</span>
          </button>
        </div>

        {simulationResult && (
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Status:</span>
              <span
                className={`font-semibold ${
                  simulationResult.success ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {simulationResult.success ? 'All Steps Passed' : 'Pipeline Contract Failed'}
              </span>
            </div>
            <div className="flex items-center gap-1 text-slate-400 font-mono text-[11px]">
              <Clock className="w-3 h-3" />
              {simulationResult.totalDurationMs}ms total
            </div>
          </div>
        )}
      </div>

      {/* Steps List */}
      {simulationResult ? (
        <div className="space-y-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
            Execution Steps Trace ({simulationResult.steps.length})
          </span>

          <div className="space-y-2.5">
            {simulationResult.steps.map((step, idx) => {
              const isPassed = step.status === 'passed';
              return (
                <div
                  key={step.nodeId}
                  className={`p-3.5 rounded-xl border ${
                    isPassed
                      ? 'bg-slate-950/70 border-emerald-900/40 text-emerald-300'
                      : 'bg-rose-950/20 border-rose-800/50 text-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-800 text-[10px] font-mono font-bold flex items-center justify-center text-slate-300 border border-slate-700">
                        {idx + 1}
                      </span>
                      {isPassed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                      <span className="font-semibold text-xs text-slate-100">
                        {step.nodeTitle}
                      </span>
                    </div>

                    <span className="text-[10px] font-mono text-slate-500">
                      {step.durationMs}ms
                    </span>
                  </div>

                  {/* Validation errors if any */}
                  {step.validationErrors.length > 0 && (
                    <div className="mb-2 p-2 bg-rose-950/60 rounded-lg border border-rose-800/40 text-[11px] text-rose-300 space-y-1">
                      {step.validationErrors.map((err, errIdx) => (
                        <div key={errIdx} className="font-mono">
                          ✕ {err}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Payload previews */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] font-mono">
                    <div className="p-2 bg-slate-900/80 rounded-lg border border-slate-800 text-slate-300">
                      <span className="text-slate-500 block mb-1 uppercase font-bold text-[9px]">
                        Input Payload
                      </span>
                      <pre className="overflow-x-auto max-h-24 scrollbar-thin">
                        {JSON.stringify(step.inputData, null, 2)}
                      </pre>
                    </div>

                    <div className="p-2 bg-slate-900/80 rounded-lg border border-slate-800 text-slate-300">
                      <span className="text-slate-500 block mb-1 uppercase font-bold text-[9px]">
                        Output Payload
                      </span>
                      <pre className="overflow-x-auto max-h-24 scrollbar-thin">
                        {JSON.stringify(step.outputData, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="py-12 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-xl bg-slate-950/40 space-y-2">
          <Play className="w-6 h-6 mx-auto text-slate-600" />
          <p>No simulation run yet.</p>
          <p className="text-[11px] text-slate-600">
            Click "Run Test" above to trace mock payloads through the connected pipeline.
          </p>
        </div>
      )}
    </div>
  );
};
