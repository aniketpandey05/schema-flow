import React from 'react';
import {
  X,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  FileCheck,
} from 'lucide-react';
import { usePipelineStore } from '../../store/usePipelineStore';

export const ContractReportModal: React.FC = () => {
  const {
    isReportOpen,
    setReportOpen,
    edges,
    nodes,
    contractStats,
    autoFixContract,
  } = usePipelineStore();

  if (!isReportOpen) return null;

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const breakingEdges = edges.filter((e) => e.data?.evaluation?.status === 'breaking');

  const healthScore =
    edges.length === 0
      ? 100
      : Math.round((contractStats.valid / edges.length) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={() => setReportOpen(false)}
    >
      <div
        className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-brand-950/60 border border-brand-500/30 text-brand-400">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Pipeline Data Contract Audit Report
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Full static analysis & schema covariance evaluation for all connected steps.
              </p>
            </div>
          </div>
          <button
            onClick={() => setReportOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Health Score Summary Banner */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/40 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Health Score</span>
            <div
              className={`text-2xl font-bold font-mono mt-1 ${
                healthScore === 100
                  ? 'text-emerald-400'
                  : healthScore > 50
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              {healthScore}%
            </div>
          </div>

          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-emerald-400">Valid Contracts</span>
            <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
              {contractStats.valid}
            </div>
          </div>

          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-rose-400">Breaking Contracts</span>
            <div className="text-2xl font-bold font-mono text-rose-400 mt-1">
              {contractStats.breaking}
            </div>
          </div>

          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Steps</span>
            <div className="text-2xl font-bold font-mono text-slate-200 mt-1">
              {nodes.length}
            </div>
          </div>
        </div>

        {/* Audit Details */}
        <div className="p-5 overflow-y-auto space-y-4">
          {edges.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-xs">
              No edge connections between nodes to audit yet.
            </div>
          ) : (
            <div className="space-y-3">
              {edges.map((edge) => {
                const evalData = edge.data?.evaluation;
                const src = nodeMap.get(edge.source);
                const tgt = nodeMap.get(edge.target);
                const status = evalData?.status || 'unknown';

                return (
                  <div
                    key={edge.id}
                    className={`p-4 rounded-xl border ${
                      status === 'valid'
                        ? 'bg-slate-950/50 border-emerald-900/30'
                        : status === 'breaking'
                        ? 'bg-rose-950/20 border-rose-800/40'
                        : 'bg-amber-950/20 border-amber-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {status === 'valid' && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        )}
                        {status === 'breaking' && (
                          <AlertTriangle className="w-4 h-4 text-rose-400" />
                        )}
                        {status === 'lenient' && (
                          <AlertCircle className="w-4 h-4 text-amber-400" />
                        )}
                        <span className="font-semibold text-xs text-slate-200">
                          {src?.data.title || 'Source'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                        <span className="font-semibold text-xs text-slate-200">
                          {tgt?.data.title || 'Target'}
                        </span>
                      </div>

                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                          status === 'valid'
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-700/50'
                            : status === 'breaking'
                            ? 'bg-rose-950 text-rose-300 border-rose-700/50'
                            : 'bg-amber-950 text-amber-300 border-amber-700/50'
                        }`}
                      >
                        {status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mb-2">
                      {evalData?.summary || 'Contract evaluated.'}
                    </p>

                    {evalData?.issues && evalData.issues.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-800/80 space-y-1.5">
                        {evalData.issues.map((issue) => (
                          <div
                            key={issue.id}
                            className="text-[11px] font-mono text-rose-300 flex items-center justify-between"
                          >
                            <span>• {issue.message}</span>
                            {status === 'breaking' && (
                              <button
                                onClick={() => autoFixContract(edge.id, issue)}
                                className="text-[10px] text-brand-400 hover:text-brand-300 underline font-sans"
                              >
                                Auto-fix
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-mono">
            {breakingEdges.length === 0
              ? '✓ All pipeline edges meet strict data contract integrity.'
              : `⚠️ ${breakingEdges.length} breaking contract(s) need resolution before deployment.`}
          </span>

          <button
            onClick={() => setReportOpen(false)}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
