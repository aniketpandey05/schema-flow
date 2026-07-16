import React from 'react';
import { PipelineNode, NodeCategory } from '../../types/pipeline';
import { usePipelineStore } from '../../store/usePipelineStore';
import { Sliders, Trash2, Tag } from 'lucide-react';

interface NodeMetadataEditorProps {
  node: PipelineNode;
}

const categories: { label: string; value: NodeCategory }[] = [
  { label: 'AI Agent / Prompt', value: 'ai-agent' },
  { label: 'REST API Endpoint', value: 'api-endpoint' },
  { label: 'Webhook Ingestion', value: 'webhook' },
  { label: 'Schema Transformer', value: 'transformer' },
  { label: 'Contract Validator', value: 'validator' },
  { label: 'Database / Vector Sink', value: 'database' },
  { label: 'Notification / Alert', value: 'notification' },
  { label: 'Custom Step', value: 'custom' },
];

export const NodeMetadataEditor: React.FC<NodeMetadataEditorProps> = ({ node }) => {
  const { updateNodeData, deleteNode } = usePipelineStore();

  return (
    <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800/80 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-brand-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Node Configuration
          </span>
        </div>

        <button
          onClick={() => deleteNode(node.id)}
          className="flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300 transition-colors px-2 py-1 bg-rose-950/30 hover:bg-rose-950/50 border border-rose-800/40 rounded-lg"
        >
          <Trash2 className="w-3 h-3" />
          Delete Step
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Title */}
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-slate-400">Step Name</label>
          <input
            type="text"
            value={node.data.title}
            onChange={(e) => updateNodeData(node.id, { title: e.target.value })}
            className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-brand-500"
          />
        </div>

        {/* Category */}
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-slate-400">Category</label>
          <select
            value={node.data.category}
            onChange={(e) =>
              updateNodeData(node.id, { category: e.target.value as NodeCategory })
            }
            className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-brand-500"
          >
            {categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Description */}
      <div className="space-y-1">
        <label className="text-[11px] font-medium text-slate-400">Description</label>
        <textarea
          value={node.data.description || ''}
          onChange={(e) => updateNodeData(node.id, { description: e.target.value })}
          rows={2}
          className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-brand-500 resize-none"
          placeholder="Purpose of this pipeline step..."
        />
      </div>
    </div>
  );
};
