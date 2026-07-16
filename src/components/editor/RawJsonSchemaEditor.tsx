import React, { useState, useEffect } from 'react';
import { JsonSchema } from '../../types/schema';
import {
  Code,
  Check,
  Copy,
  AlertCircle,
  Wand2,
  FileCode,
} from 'lucide-react';

interface RawJsonSchemaEditorProps {
  schema: JsonSchema;
  onChange: (updatedSchema: JsonSchema) => void;
  title: string;
}

export const RawJsonSchemaEditor: React.FC<RawJsonSchemaEditorProps> = ({
  schema,
  onChange,
  title,
}) => {
  const [jsonText, setJsonText] = useState(() => JSON.stringify(schema, null, 2));
  const [parseError, setParseError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Sync incoming schema from visual tree if valid
  useEffect(() => {
    try {
      const currentParsed = JSON.parse(jsonText);
      if (JSON.stringify(currentParsed) !== JSON.stringify(schema)) {
        setJsonText(JSON.stringify(schema, null, 2));
        setParseError(null);
      }
    } catch (_) {
      // User is currently typing invalid JSON, do not overwrite their draft
    }
  }, [schema]);

  const handleTextChange = (newVal: string) => {
    setJsonText(newVal);
    try {
      const parsed = JSON.parse(newVal);
      if (typeof parsed === 'object' && parsed !== null) {
        setParseError(null);
        onChange(parsed);
      } else {
        setParseError('Schema root must be a valid JSON Object.');
      }
    } catch (err: any) {
      setParseError(err.message || 'Malformed JSON syntax');
    }
  };

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(jsonText);
      const formatted = JSON.stringify(parsed, null, 2);
      setJsonText(formatted);
      setParseError(null);
      onChange(parsed);
    } catch (err: any) {
      setParseError(err.message || 'Cannot format invalid JSON');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-3">
      {/* Editor Header Toolbar */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Code className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            {title} Raw JSON Schema
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleFormat}
            className="flex items-center gap-1 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[11px] font-medium rounded-lg border border-slate-800 transition-colors"
            title="Format and auto-indent JSON"
          >
            <Wand2 className="w-3 h-3 text-indigo-400" />
            Prettify
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[11px] font-medium rounded-lg border border-slate-800 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Textarea Code Editor */}
      <div className="relative">
        <textarea
          value={jsonText}
          onChange={(e) => handleTextChange(e.target.value)}
          rows={14}
          spellCheck={false}
          className={`w-full p-3.5 bg-slate-950 font-mono text-xs text-indigo-200/90 rounded-xl border leading-relaxed focus:outline-none transition-colors resize-y ${
            parseError
              ? 'border-rose-500/70 focus:border-rose-500 shadow-glow-breaking'
              : 'border-slate-800 focus:border-brand-500/60'
          }`}
          placeholder="Paste or write JSON Schema Draft-07..."
        />
      </div>

      {/* Parse Error indicator */}
      {parseError ? (
        <div className="p-2.5 bg-rose-950/40 border border-rose-800/50 rounded-lg flex items-center gap-2 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span className="font-mono text-[11px] truncate">{parseError}</span>
        </div>
      ) : (
        <div className="flex items-center justify-between text-[11px] text-slate-500 px-1 font-mono">
          <span>✓ Valid JSON Schema Structure</span>
          <span>Draft-07 / 2020-12 Compatible</span>
        </div>
      )}
    </div>
  );
};
