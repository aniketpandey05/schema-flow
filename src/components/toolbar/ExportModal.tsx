import React, { useState } from 'react';
import {
  X,
  Download,
  Copy,
  Check,
  FileCode,
  FileJson,
  Image,
  Sparkles,
} from 'lucide-react';
import { usePipelineStore } from '../../store/usePipelineStore';
import { generateOpenApiSpec } from '../../engine/openApiGen';
import { generatePipelineTypeScriptDefinitions } from '../../engine/typeScriptGen';
import { toPng, toSvg } from 'html-to-image';

export const ExportModal: React.FC = () => {
  const { isExportOpen, setExportOpen, nodes, edges } = usePipelineStore();
  const [format, setFormat] = useState<'openapi-json' | 'openapi-yaml' | 'typescript' | 'json' | 'image'>('openapi-yaml');
  const [copied, setCopied] = useState(false);
  const [isExportingImage, setIsExportingImage] = useState(false);

  if (!isExportOpen) return null;

  let codeContent = '';
  let filename = 'schemaflow-pipeline';
  let mimeType = 'application/json';

  if (format === 'openapi-json') {
    codeContent = generateOpenApiSpec(nodes, false);
    filename = 'openapi-spec.json';
    mimeType = 'application/json';
  } else if (format === 'openapi-yaml') {
    codeContent = generateOpenApiSpec(nodes, true);
    filename = 'openapi-spec.yaml';
    mimeType = 'text/yaml';
  } else if (format === 'typescript') {
    codeContent = generatePipelineTypeScriptDefinitions(nodes);
    filename = 'data-contracts.d.ts';
    mimeType = 'text/typescript';
  } else if (format === 'json') {
    codeContent = JSON.stringify({ nodes, edges }, null, 2);
    filename = 'schemaflow-pipeline.json';
    mimeType = 'application/json';
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(codeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([codeContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportImage = async (type: 'png' | 'svg') => {
    const flowElement = document.querySelector('.react-flow') as HTMLElement;
    if (!flowElement) return;

    setIsExportingImage(true);
    try {
      const dataUrl = type === 'png' ? await toPng(flowElement) : await toSvg(flowElement);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `schemaflow-diagram.${type}`;
      a.click();
    } catch (err) {
      console.error('Image export failed:', err);
    } finally {
      setIsExportingImage(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={() => setExportOpen(false)}
    >
      <div
        className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-brand-950/60 border border-brand-500/30 text-brand-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Export Data Contracts & Pipeline
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Generate standard OpenAPI specifications, TypeScript definitions, or canvas diagrams.
              </p>
            </div>
          </div>
          <button
            onClick={() => setExportOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Format Selector Pills */}
        <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/50 flex flex-wrap gap-2 text-xs">
          <button
            onClick={() => setFormat('openapi-yaml')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
              format === 'openapi-yaml'
                ? 'bg-brand-600 text-white shadow-glow-brand'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            OpenAPI 3.0 (YAML)
          </button>

          <button
            onClick={() => setFormat('openapi-json')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
              format === 'openapi-json'
                ? 'bg-brand-600 text-white shadow-glow-brand'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <FileJson className="w-3.5 h-3.5" />
            OpenAPI 3.0 (JSON)
          </button>

          <button
            onClick={() => setFormat('typescript')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
              format === 'typescript'
                ? 'bg-brand-600 text-white shadow-glow-brand'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            TypeScript Interfaces (.d.ts)
          </button>

          <button
            onClick={() => setFormat('json')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
              format === 'json'
                ? 'bg-brand-600 text-white shadow-glow-brand'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <FileJson className="w-3.5 h-3.5" />
            Pipeline JSON State
          </button>

          <button
            onClick={() => setFormat('image')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
              format === 'image'
                ? 'bg-brand-600 text-white shadow-glow-brand'
                : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Image className="w-3.5 h-3.5" />
            Diagram Export
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 flex-1 overflow-y-auto">
          {format !== 'image' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>{filename}</span>
                <span>{nodes.length} pipeline steps included</span>
              </div>
              <pre className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-indigo-300 font-mono text-xs overflow-x-auto max-h-96 leading-relaxed">
                {codeContent}
              </pre>
            </div>
          ) : (
            <div className="py-12 text-center space-y-4">
              <Image className="w-12 h-12 text-brand-400 mx-auto" />
              <div>
                <h4 className="text-sm font-semibold text-slate-200">
                  Export High-Resolution Canvas Diagram
                </h4>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  Renders current visual flow with nodes, schema handles, and glowing edge contracts.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => handleExportImage('png')}
                  disabled={isExportingImage}
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-glow-brand transition-all flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  {isExportingImage ? 'Exporting...' : 'Download PNG'}
                </button>

                <button
                  onClick={() => handleExportImage('svg')}
                  disabled={isExportingImage}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-all flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  {isExportingImage ? 'Exporting...' : 'Download SVG'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {format !== 'image' && (
          <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-mono">
              Ready to import into Swagger, Postman, or TypeScript projects.
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied to Clipboard</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>

              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold rounded-xl shadow-glow-brand transition-all active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download File</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
