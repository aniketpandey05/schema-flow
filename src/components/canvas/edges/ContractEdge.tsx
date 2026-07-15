import React, { memo, useState } from 'react';
import {
  EdgeProps,
  getBezierPath,
  EdgeLabelRenderer,
} from '@xyflow/react';
import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { ContractEdgeData } from '../../../types/pipeline';
import { usePipelineStore } from '../../../store/usePipelineStore';
import { ContractMismatchPopover } from '../ContractMismatchPopover';

export const ContractEdge = memo(
  ({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
    selected,
  }: EdgeProps<ContractEdgeData>) => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const { setSelectedEdge, selectedEdgeId } = usePipelineStore();

    const [edgePath, labelX, labelY] = getBezierPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
    });

    const evaluation = data?.evaluation;
    const status = evaluation?.status || 'unknown';
    const isSelected = selected || selectedEdgeId === id;

    const edgeConfig = {
      valid: {
        stroke: '#10b981', // emerald-500
        glowColor: 'rgba(16, 185, 129, 0.4)',
        badgeBg: 'bg-emerald-950/90 border-emerald-500/50 text-emerald-300',
        badgeHover: 'hover:bg-emerald-900 hover:border-emerald-400',
        icon: CheckCircle2,
        label: 'Contract Valid',
        animated: true,
      },
      breaking: {
        stroke: '#f43f5e', // rose-500
        glowColor: 'rgba(244, 63, 94, 0.6)',
        badgeBg: 'bg-rose-950/95 border-rose-500/80 text-rose-200 animate-pulse',
        badgeHover: 'hover:bg-rose-900 hover:border-rose-400',
        icon: AlertTriangle,
        label: `${evaluation?.issues?.length || 1} Mismatches`,
        animated: true,
      },
      lenient: {
        stroke: '#f59e0b', // amber-500
        glowColor: 'rgba(245, 158, 11, 0.4)',
        badgeBg: 'bg-amber-950/90 border-amber-500/50 text-amber-300',
        badgeHover: 'hover:bg-amber-900 hover:border-amber-400',
        icon: AlertCircle,
        label: 'Lenient Match',
        animated: true,
      },
      unknown: {
        stroke: '#64748b', // slate-500
        glowColor: 'transparent',
        badgeBg: 'bg-slate-900 border-slate-700 text-slate-400',
        badgeHover: 'hover:bg-slate-800',
        icon: HelpCircle,
        label: 'Unchecked',
        animated: false,
      },
    }[status];

    const IconComp = edgeConfig.icon;

    return (
      <>
        {/* Glow Halo path */}
        <path
          d={edgePath}
          fill="none"
          stroke={edgeConfig.stroke}
          strokeWidth={isSelected ? 8 : 6}
          strokeOpacity={isSelected ? 0.35 : 0.18}
          className="transition-all duration-300"
          style={{ filter: `blur(4px)` }}
        />

        {/* Main Edge Path */}
        <path
          id={id}
          d={edgePath}
          fill="none"
          stroke={edgeConfig.stroke}
          strokeWidth={isSelected ? 2.5 : 2}
          strokeDasharray={status === 'breaking' ? '6 4' : undefined}
          className={`transition-all duration-200 ${
            status === 'valid' ? 'animate-flow-glow' : ''
          }`}
        />

        {/* Edge Interactive Badge (clickable for diagnostics popover) */}
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
            }}
            className="nodrag nopan z-20"
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedEdge(id);
                setIsPopoverOpen(true);
              }}
              className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-full border shadow-xl backdrop-blur-md text-[11px] font-mono font-medium transition-all duration-200 hover:scale-105 active:scale-95 ${
                edgeConfig.badgeBg
              } ${edgeConfig.badgeHover} ${
                isSelected ? 'ring-2 ring-brand-400' : ''
              }`}
              title="Click to inspect contract diagnostics"
            >
              <IconComp className="w-3.5 h-3.5 shrink-0" />
              <span>{edgeConfig.label}</span>
              {status === 'breaking' && (
                <span className="flex h-2 w-2 relative ml-0.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                </span>
              )}
            </button>
          </div>
        </EdgeLabelRenderer>

        {/* Diagnostics & Auto-Fix Popover Modal */}
        {isPopoverOpen && evaluation && (
          <ContractMismatchPopover
            edgeId={id}
            evaluation={evaluation}
            onClose={() => setIsPopoverOpen(false)}
          />
        )}
      </>
    );
  }
);

ContractEdge.displayName = 'ContractEdge';
