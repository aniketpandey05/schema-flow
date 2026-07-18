import React, { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  NodeTypes,
  EdgeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { PipelineStepNode } from './nodes/PipelineStepNode';
import { ContractEdge } from './edges/ContractEdge';
import { usePipelineStore } from '../../store/usePipelineStore';
import { NodePaletteModal } from './NodePaletteModal';
import {
  Plus,
  LayoutGrid,
  Maximize2,
  Sparkles,
  Play,
  FileCheck,
} from 'lucide-react';

const nodeTypes: NodeTypes = {
  pipelineStep: PipelineStepNode as any,
};

const edgeTypes: EdgeTypes = {
  contractEdge: ContractEdge as any,
};

export const PipelineCanvas: React.FC = () => {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNode,
    setSelectedEdge,
    layoutPipeline,
    setPaletteOpen,
    runSimulation,
    isSimulationRunning,
    setReportOpen,
    contractStats,
  } = usePipelineStore();

  return (
    <div className="relative w-full h-full bg-[#090d16] overflow-hidden select-none">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        minZoom={0.2}
        maxZoom={1.8}
        onPaneClick={() => {
          setSelectedNode(null);
          setSelectedEdge(null);
        }}
        className="dark-flow-canvas"
        defaultEdgeOptions={{
          type: 'contractEdge',
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1.2}
          color="#334155"
          className="opacity-40"
        />

        <Controls
          showInteractive={false}
          className="!bg-slate-900/90 !border !border-slate-800 !rounded-xl !shadow-2xl overflow-hidden !m-4"
        />

        <MiniMap
          nodeColor={(n: any) => {
            if (n.data?.status === 'error') return '#f43f5e';
            if (n.data?.status === 'running') return '#818cf8';
            if (n.data?.status === 'success') return '#10b981';
            return '#4f46e5';
          }}
          maskColor="rgba(9, 13, 22, 0.75)"
          className="!bg-slate-950 !border !border-slate-800 !rounded-xl !shadow-2xl !m-4"
          zoomable
          pannable
        />
      </ReactFlow>

      {/* Floating Canvas Action Toolbar */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
        <button
          onClick={() => setPaletteOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl shadow-glow-brand transition-all active:scale-95 border border-brand-400/30"
        >
          <Plus className="w-4 h-4" />
          Add Step
        </button>

        <button
          onClick={layoutPipeline}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900/90 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-medium rounded-xl border border-slate-800 shadow-xl backdrop-blur-md transition-all active:scale-95"
          title="Auto-organize nodes hierarchically"
        >
          <LayoutGrid className="w-3.5 h-3.5 text-indigo-400" />
          Auto Layout
        </button>

        <button
          onClick={runSimulation}
          disabled={isSimulationRunning}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border shadow-xl backdrop-blur-md transition-all active:scale-95 ${
            isSimulationRunning
              ? 'bg-indigo-950/80 border-indigo-500/50 text-indigo-300 animate-pulse'
              : 'bg-emerald-950/80 hover:bg-emerald-900/80 border-emerald-500/40 text-emerald-300 shadow-glow-valid'
          }`}
        >
          {isSimulationRunning ? (
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-emerald-400" />
          )}
          {isSimulationRunning ? 'Simulating Payload...' : 'Test Run Payload'}
        </button>
      </div>

      {/* Quick Status Pill (Bottom Left) */}
      <div className="absolute bottom-4 left-4 z-10 hidden sm:flex items-center gap-2 bg-slate-900/90 border border-slate-800/80 px-3.5 py-1.5 rounded-xl shadow-xl backdrop-blur-md text-[11px] font-mono">
        <button
          onClick={() => setReportOpen(true)}
          className="flex items-center gap-1.5 hover:text-white transition-colors"
        >
          <FileCheck className="w-3.5 h-3.5 text-brand-400" />
          <span className="text-slate-300">Contracts:</span>
        </button>
        <span className="text-emerald-400 font-bold">{contractStats.valid} Valid</span>
        <span className="text-slate-600">•</span>
        <span className="text-rose-400 font-bold">{contractStats.breaking} Breaking</span>
        {contractStats.lenient > 0 && (
          <>
            <span className="text-slate-600">•</span>
            <span className="text-amber-400 font-bold">{contractStats.lenient} Lenient</span>
          </>
        )}
      </div>

      {/* Modal Dialogs */}
      <NodePaletteModal />
    </div>
  );
};
