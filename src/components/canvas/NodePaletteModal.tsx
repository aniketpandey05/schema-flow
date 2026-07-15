import React, { useState } from 'react';
import {
  X,
  Bot,
  Globe,
  Webhook,
  Workflow,
  Database,
  Bell,
  ShieldCheck,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { NodeCategory } from '../../types/pipeline';
import { usePipelineStore } from '../../store/usePipelineStore';

interface NodeTemplate {
  category: NodeCategory;
  title: string;
  description: string;
  icon: React.ElementType;
  badge: string;
}

const templates: NodeTemplate[] = [
  {
    category: 'ai-agent',
    title: 'LLM Agent / Prompt Step',
    description: 'Executes reasoning prompt with structured JSON output formatting.',
    icon: Bot,
    badge: 'AI / LLM',
  },
  {
    category: 'api-endpoint',
    title: 'REST API Request',
    description: 'Calls external microservice or SaaS REST API endpoint.',
    icon: Globe,
    badge: 'HTTP / REST',
  },
  {
    category: 'webhook',
    title: 'Incoming Webhook Ingest',
    description: 'Listens for async third-party event payloads and webhooks.',
    icon: Webhook,
    badge: 'Ingress',
  },
  {
    category: 'transformer',
    title: 'Schema Normalizer / ETL',
    description: 'Maps, reshapes, and sanitizes payload fields between pipeline steps.',
    icon: Workflow,
    badge: 'Transform',
  },
  {
    category: 'validator',
    title: 'Data Contract Gatekeeper',
    description: 'Validates strict business rules, rate limits, and compliance.',
    icon: ShieldCheck,
    badge: 'Security',
  },
  {
    category: 'database',
    title: 'Database / Vector Store Sink',
    description: 'Persists verified documents into Postgres, MongoDB, or Pinecone.',
    icon: Database,
    badge: 'Storage',
  },
  {
    category: 'notification',
    title: 'Alert / Notification Sink',
    description: 'Broadcasts payloads to Slack channels, PagerDuty, or Email.',
    icon: Bell,
    badge: 'Alerts',
  },
];

export const NodePaletteModal: React.FC = () => {
  const { isPaletteOpen, setPaletteOpen, addNode } = usePipelineStore();
  const [search, setSearch] = useState('');

  if (!isPaletteOpen) return null;

  const filtered = templates.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={() => setPaletteOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-brand-950/60 border border-brand-500/30 text-brand-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Add Step to Pipeline Canvas
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Select a step template to insert with preconfigured Input & Output schemas.
              </p>
            </div>
          </div>
          <button
            onClick={() => setPaletteOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/50">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search pipeline node templates (e.g. AI Agent, Webhook, REST, DB)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-colors"
              autoFocus
            />
          </div>
        </div>

        {/* Templates Grid */}
        <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((tmpl) => {
            const Icon = tmpl.icon;
            return (
              <button
                key={tmpl.category + tmpl.title}
                onClick={() => addNode(tmpl.category, tmpl.title, tmpl.description)}
                className="group text-left p-4 rounded-xl border border-slate-800/80 bg-slate-950/60 hover:bg-slate-800/60 hover:border-brand-500/50 transition-all duration-150 flex flex-col justify-between hover:shadow-glow-brand"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 group-hover:border-brand-500/40 text-brand-400 group-hover:text-brand-300 transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-400 border border-slate-700">
                      {tmpl.badge}
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-slate-200 group-hover:text-white transition-colors">
                    {tmpl.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {tmpl.description}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-brand-400 group-hover:text-brand-300 font-medium">
                  <span>Add to Canvas</span>
                  <Plus className="w-3.5 h-3.5 transition-transform group-hover:rotate-90" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
