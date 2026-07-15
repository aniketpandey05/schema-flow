import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Wrench,
  Sparkles,
  ArrowRight,
  X,
  FileCode,
} from 'lucide-react';
import { ContractEvaluationResult, SchemaMismatchIssue } from '../../types/schema';
import { usePipelineStore } from '../../store/usePipelineStore';

interface PopoverProps {
  edgeId: string;
  evaluation: ContractEvaluationResult;
  onClose: () => void;
}

export const ContractMismatchPopover: React.FC<PopoverProps> = ({
  edgeId,
  evaluation,
  onClose,
}) => {
  const { autoFixContract, nodes } = usePipelineStore();

  const srcNode = nodes.find((n) => n.id === evaluation.sourceNodeId);
  const tgtNode = nodes.find((n) => n.id === evaluation.targetNodeId);

  const statusColors = {
    valid: 'text-emerald-400 border-emerald-500/30 bg-emerald-950/40',
    breaking: 'text-rose-400 border-rose-500/30 bg-rose-950/40',
    lenient: 'text-amber-400 border-amber-500/30 bg-amber-950/40',
    unknown: 'text-slate-400 border-slate-700 bg-slate-900',
  }[evaluation.status];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl border ${statusColors}`}>
              {evaluation.status === 'valid' && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
              {evaluation.status === 'breaking' && <AlertTriangle className="w-5 h-5 text-rose-400" />}
              {evaluation.status === 'lenient' && <AlertCircle className="w-5 h-5 text-amber-400" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-slate-100">
                  Data Contract Verification
                </h3>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-mono uppercase font-bold border ${statusColors}`}
                >
                  {evaluation.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {srcNode?.data.title || 'Source'} <ArrowRight className="inline w-3 h-3 mx-1 text-slate-500" /> {tgtNode?.data.title || 'Target'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contract Summary */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 leading-relaxed">
            {evaluation.summary}
          </div>

          {/* Issues List */}
          {evaluation.issues.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Detected Discrepancies ({evaluation.issues.length})
                </span>
                {evaluation.status === 'breaking' && (
                  <button
                    onClick={() => {
                      autoFixContract(edgeId);
                      onClose();
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold shadow-glow-brand transition-all active:scale-95"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Auto-Fix All Issues
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {evaluation.issues.map((issue) => (
                  <div
                    key={issue.id}
                    className={`p-3.5 rounded-xl border ${
                      issue.severity === 'error'
                        ? 'bg-rose-950/20 border-rose-800/40 text-rose-200'
                        : 'bg-amber-950/20 border-amber-800/40 text-amber-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        {issue.severity === 'error' ? (
                          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <span className="font-mono font-semibold text-xs text-slate-100">
                          {issue.path}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 bg-slate-800/80 rounded border border-slate-700 text-slate-300">
                        {issue.type.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 ml-6 mb-2">{issue.message}</p>

                    {issue.suggestedFix && (
                      <div className="ml-6 flex items-center justify-between pt-2 border-t border-slate-800/80">
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Wrench className="w-3 h-3 text-brand-400" />
                          {issue.suggestedFix.description}
                        </span>
                        <button
                          onClick={() => {
                            autoFixContract(edgeId, issue);
                            onClose();
                          }}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-indigo-200 text-[11px] font-semibold rounded border border-slate-700 transition-colors"
                        >
                          Apply Fix
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-6 text-center text-slate-400 space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <p className="text-sm font-medium text-slate-200">
                All Output Schema properties are fully covariant!
              </p>
              <p className="text-xs text-slate-500">
                {evaluation.matchedProperties.length} properties strictly verified with no type incompatibilities.
              </p>
            </div>
          )}

          {/* Matched Properties section */}
          {evaluation.matchedProperties.length > 0 && (
            <div className="pt-2 border-t border-slate-800">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                Matched & Verified Properties ({evaluation.matchedProperties.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {evaluation.matchedProperties.map((prop) => (
                  <span
                    key={prop}
                    className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 bg-emerald-950/30 text-emerald-300 border border-emerald-800/40 rounded"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    {prop}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-end gap-2 bg-slate-950/50">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-colors"
          >
            Close Diagnostics
          </button>
        </div>
      </div>
    </div>
  );
};
