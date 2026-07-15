import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import {
  Bot,
  Globe,
  Webhook,
  Workflow,
  Database,
  Bell,
  ShieldCheck,
  Code2,
  AlertTriangle,
  CheckCircle2,
  Layers,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { PipelineStepNodeData, NodeCategory } from '../../../types/pipeline';
import { usePipelineStore } from '../../../store/usePipelineStore';

const categoryIcons: Record<NodeCategory, React.ElementType> = {
  'ai-agent': Bot,
  'api-endpoint': Globe,
  'webhook': Webhook,
  'transformer': Workflow,
  'database': Database,
  'notification': Bell,
  'validator': ShieldCheck,
  'custom': Code2,
};

const categoryBadgeStyles: Record<NodeCategory, { bg: string; text: string; border: string }> = {
  'ai-agent': { bg: 'bg-purple-950/60', text: 'text-purple-300', border: 'border-purple-500/40' },
  'api-endpoint': { bg: 'bg-sky-950/60', text: 'text-sky-300', border: 'border-sky-500/40' },
  'webhook': { bg: 'bg-amber-950/60', text: 'text-amber-300', border: 'border-amber-500/40' },
  'transformer': { bg: 'bg-indigo-950/60', text: 'text-indigo-300', border: 'border-indigo-500/40' },
  'database': { bg: 'bg-emerald-950/60', text: 'text-emerald-300', border: 'border-emerald-500/40' },
  'notification': { bg: 'bg-pink-950/60', text: 'text-pink-300', border: 'border-pink-500/40' },
  'validator': { bg: 'bg-cyan-950/60', text: 'text-cyan-300', border: 'border-cyan-500/40' },
  'custom': { bg: 'bg-slate-800/60', text: 'text-slate-300', border: 'border-slate-600/40' },
};

export const PipelineStepNode = memo(({ id, data, selected }: NodeProps<PipelineStepNodeData>) => {
  const { setSelectedNode, selectedNodeId } = usePipelineStore();
  const IconComponent = categoryIcons[data.category] || Code2;
  const badgeStyle = categoryBadgeStyles[data.category] || categoryBadgeStyles.custom;

  const isCurrentSelected = selected || selectedNodeId === id;

  const inputProps = Object.keys(data.inputSchema?.properties || {});
  const inputRequired = data.inputSchema?.required || [];
  const outputProps = Object.keys(data.outputSchema?.properties || {});
  const outputRequired = data.outputSchema?.required || [];

  return (
    <div
      onClick={() => setSelectedNode(id)}
      className={`relative w-80 rounded-xl border backdrop-blur-xl transition-all duration-200 cursor-pointer shadow-2xl ${
        isCurrentSelected
          ? 'border-brand-500 shadow-glow-brand bg-slate-900/95 ring-2 ring-brand-500/50'
          : data.status === 'error'
          ? 'border-rose-500/80 shadow-glow-breaking bg-slate-900/90'
          : data.status === 'running'
          ? 'border-indigo-400 shadow-glow-brand bg-slate-900/90 animate-pulse-slow'
          : 'border-slate-800/80 bg-slate-950/85 hover:border-slate-700 hover:bg-slate-900/90'
      }`}
    >
      {/* Top Header */}
      <div className="p-3.5 pb-2.5 border-b border-slate-800/60">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-lg border ${badgeStyle.bg} ${badgeStyle.border}`}>
              <IconComponent className={`w-4 h-4 ${badgeStyle.text}`} />
            </div>
            <span className="font-semibold text-sm text-slate-100 tracking-tight truncate max-w-[140px]">
              {data.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${badgeStyle.bg} ${badgeStyle.text} ${badgeStyle.border}`}>
              {data.category}
            </span>
            {data.version && (
              <span className="text-[9px] font-mono text-slate-400 bg-slate-800/80 px-1.5 py-0.5 rounded border border-slate-700/50">
                v{data.version}
              </span>
            )}
          </div>
        </div>

        {data.description && (
          <p className="text-[11px] text-slate-400 line-clamp-1 leading-relaxed">
            {data.description}
          </p>
        )}
      </div>

      {/* Node Body: Ports & Schemas preview */}
      <div className="p-3 grid grid-cols-2 gap-2 text-xs">
        {/* Left: Input Port & Properties */}
        <div className="relative pl-1 pr-2 py-1.5 bg-slate-900/50 rounded-lg border border-slate-800/40">
          <Handle
            type="target"
            position={Position.Left}
            id="input-handle"
            className="!-left-3 !w-3.5 !h-3.5 !bg-indigo-500 !border-2 !border-slate-900 !rounded-full transition-transform hover:scale-125"
          />
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-400">
              Input Schema
            </span>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1 rounded">
              {inputProps.length} props
            </span>
          </div>
          <div className="space-y-1 max-h-20 overflow-hidden">
            {inputProps.slice(0, 3).map((prop) => {
              const isReq = inputRequired.includes(prop);
              const propType = data.inputSchema.properties?.[prop]?.type || 'any';
              return (
                <div key={prop} className="flex items-center justify-between text-[11px] font-mono text-slate-300">
                  <span className="truncate max-w-[70px]">
                    {prop}
                    {isReq && <span className="text-rose-400 font-bold ml-0.5">*</span>}
                  </span>
                  <span className="text-[9px] text-slate-500">{String(propType)}</span>
                </div>
              );
            })}
            {inputProps.length > 3 && (
              <div className="text-[9px] text-slate-500 text-center font-mono">
                +{inputProps.length - 3} more...
              </div>
            )}
            {inputProps.length === 0 && (
              <div className="text-[10px] text-slate-500 italic">No input required</div>
            )}
          </div>
        </div>

        {/* Right: Output Port & Properties */}
        <div className="relative pr-1 pl-2 py-1.5 bg-slate-900/50 rounded-lg border border-slate-800/40 text-right">
          <Handle
            type="source"
            position={Position.Right}
            id="output-handle"
            className="!-right-3 !w-3.5 !h-3.5 !bg-emerald-500 !border-2 !border-slate-900 !rounded-full transition-transform hover:scale-125"
          />
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1 rounded">
              {outputProps.length} props
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400">
              Output Schema
            </span>
          </div>
          <div className="space-y-1 max-h-20 overflow-hidden">
            {outputProps.slice(0, 3).map((prop) => {
              const isReq = outputRequired.includes(prop);
              const propType = data.outputSchema.properties?.[prop]?.type || 'any';
              return (
                <div key={prop} className="flex items-center justify-between text-[11px] font-mono text-slate-300">
                  <span className="text-[9px] text-slate-500">{String(propType)}</span>
                  <span className="truncate max-w-[70px]">
                    {prop}
                    {isReq && <span className="text-emerald-400 font-bold ml-0.5">*</span>}
                  </span>
                </div>
              );
            })}
            {outputProps.length > 3 && (
              <div className="text-[9px] text-slate-500 text-center font-mono">
                +{outputProps.length - 3} more...
              </div>
            )}
            {outputProps.length === 0 && (
              <div className="text-[10px] text-slate-500 italic">No output declared</div>
            )}
          </div>
        </div>
      </div>

      {/* Execution Status Footer */}
      {data.status && data.status !== 'idle' && (
        <div
          className={`px-3 py-1.5 border-t text-[11px] flex items-center justify-between rounded-b-xl ${
            data.status === 'success'
              ? 'bg-emerald-950/40 border-emerald-800/40 text-emerald-300'
              : data.status === 'error'
              ? 'bg-rose-950/40 border-rose-800/40 text-rose-300'
              : 'bg-indigo-950/40 border-indigo-800/40 text-indigo-300'
          }`}
        >
          <div className="flex items-center gap-1.5 truncate">
            {data.status === 'success' ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : data.status === 'error' ? (
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-spin shrink-0" />
            )}
            <span className="truncate">
              {data.status === 'error' ? data.lastExecutionError || 'Schema contract error' : `Step ${data.status}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
});

PipelineStepNode.displayName = 'PipelineStepNode';
