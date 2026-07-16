import React, { useState } from 'react';
import {
  X,
  Layers,
  Code2,
  Play,
  FileText,
  ChevronRight,
  ChevronLeft,
  Sliders,
  Sparkles,
  ArrowDownCircle,
  ArrowUpCircle,
} from 'lucide-react';
import { usePipelineStore } from '../../store/usePipelineStore';
import { VisualSchemaTree } from './VisualSchemaTree';
import { RawJsonSchemaEditor } from './RawJsonSchemaEditor';
import { NodeMetadataEditor } from './NodeMetadataEditor';
import { SimulationPanel } from '../simulation/SimulationPanel';

export const SchemaInspectorPanel: React.FC = () => {
  const {
    selectedNode,
    isInspectOpen,
    setInspectOpen,
    activeTab,
    setActiveTab,
    updateNodeSchema,
  } = usePipelineStore();

  const [schemaSubTab, setSchemaSubTab] = useState<'output' | 'input'>('output');

  if (!isInspectOpen) {
    return (
      <button
        onClick={() => setInspectOpen(true)}
        className="absolute top-4 right-4 z-10 p-2.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-300 hover:text-white shadow-2xl backdrop-blur-md transition-all active:scale-95 flex items-center gap-2 text-xs font-semibold"
        title="Open Schema Inspector Panel"
      >
        <ChevronLeft className="w-4 h-4 text-brand-400" />
        <span>Inspector</span>
      </button>
    );
  }

  return (
    <div className="w-full md:w-[460px] lg:w-[500px] h-full bg-slate-950/95 border-l border-slate-800/90 flex flex-col shadow-2xl backdrop-blur-2xl z-30 transition-all">
      {/* Top Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-brand-950/80 border border-brand-500/40 text-brand-400">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100 truncate max-w-[240px]">
              {selectedNode ? selectedNode.data.title : 'Pipeline Inspector'}
            </h3>
            <span className="text-[11px] text-slate-400 font-mono">
              {selectedNode ? `ID: ${selectedNode.id}` : 'Select a node on canvas'}
            </span>
          </div>
        </div>

        <button
          onClick={() => setInspectOpen(false)}
          className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-900 transition-colors"
          title="Collapse inspector"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Tabs Navigation */}
      <div className="px-4 border-b border-slate-800 flex items-center gap-2 bg-slate-900/40 text-xs">
        <button
          onClick={() => setActiveTab('visual')}
          className={`py-3 px-2 font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'visual'
              ? 'border-brand-500 text-brand-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Visual Builder
        </button>

        <button
          onClick={() => setActiveTab('json')}
          className={`py-3 px-2 font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'json'
              ? 'border-brand-500 text-brand-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          Raw JSON Schema
        </button>

        <button
          onClick={() => setActiveTab('simulation')}
          className={`py-3 px-2 font-medium border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'simulation'
              ? 'border-brand-500 text-brand-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Play className="w-3.5 h-3.5" />
          Simulation
        </button>
      </div>

      {/* Panel Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {selectedNode ? (
          <>
            {activeTab !== 'simulation' && (
              <>
                {/* Node Metadata editor banner */}
                <NodeMetadataEditor node={selectedNode} />

                {/* Sub-tab: Input vs Output Schema switch */}
                <div className="flex items-center p-1 bg-slate-900 rounded-xl border border-slate-800">
                  <button
                    onClick={() => setSchemaSubTab('input')}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                      schemaSubTab === 'input'
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <ArrowDownCircle className="w-3.5 h-3.5" />
                    Input Schema
                  </button>

                  <button
                    onClick={() => setSchemaSubTab('output')}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                      schemaSubTab === 'output'
                        ? 'bg-emerald-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <ArrowUpCircle className="w-3.5 h-3.5" />
                    Output Schema
                  </button>
                </div>
              </>
            )}

            {/* Visual Builder Tab */}
            {activeTab === 'visual' && (
              <VisualSchemaTree
                schema={
                  schemaSubTab === 'input'
                    ? selectedNode.data.inputSchema
                    : selectedNode.data.outputSchema
                }
                onChange={(updated) =>
                  updateNodeSchema(
                    selectedNode.id,
                    schemaSubTab === 'input' ? 'inputSchema' : 'outputSchema',
                    updated
                  )
                }
                title={schemaSubTab === 'input' ? 'Input Contract' : 'Output Contract'}
                badgeColor={
                  schemaSubTab === 'input'
                    ? 'bg-indigo-950/60 text-indigo-300 border-indigo-700/50'
                    : 'bg-emerald-950/60 text-emerald-300 border-emerald-700/50'
                }
              />
            )}

            {/* Raw JSON Code Tab */}
            {activeTab === 'json' && (
              <RawJsonSchemaEditor
                schema={
                  schemaSubTab === 'input'
                    ? selectedNode.data.inputSchema
                    : selectedNode.data.outputSchema
                }
                onChange={(updated) =>
                  updateNodeSchema(
                    selectedNode.id,
                    schemaSubTab === 'input' ? 'inputSchema' : 'outputSchema',
                    updated
                  )
                }
                title={schemaSubTab === 'input' ? 'Input' : 'Output'}
              />
            )}

            {/* Simulation Tab */}
            {activeTab === 'simulation' && <SimulationPanel />}
          </>
        ) : (
          <div className="py-20 text-center space-y-3 text-slate-500">
            <Layers className="w-8 h-8 mx-auto text-slate-600" />
            <p className="text-sm font-medium text-slate-400">No node selected</p>
            <p className="text-xs text-slate-600 max-w-xs mx-auto">
              Click on any pipeline step on the canvas to inspect its schema contracts and properties.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
