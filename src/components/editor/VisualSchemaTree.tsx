import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  CheckSquare,
  Square,
  HelpCircle,
  Code2,
  Layers,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import {
  JsonSchema,
  JsonSchemaProperty,
  JsonSchemaTypeName,
} from '../../types/schema';

interface VisualSchemaTreeProps {
  schema: JsonSchema;
  onChange: (updatedSchema: JsonSchema) => void;
  title: string;
  badgeColor: string;
}

const typeOptions: JsonSchemaTypeName[] = [
  'string',
  'number',
  'integer',
  'boolean',
  'object',
  'array',
];

const typeColors: Record<JsonSchemaTypeName, string> = {
  string: 'text-sky-400 bg-sky-950/40 border-sky-800/40',
  number: 'text-amber-400 bg-amber-950/40 border-amber-800/40',
  integer: 'text-yellow-400 bg-yellow-950/40 border-yellow-800/40',
  boolean: 'text-purple-400 bg-purple-950/40 border-purple-800/40',
  object: 'text-pink-400 bg-pink-950/40 border-pink-800/40',
  array: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/40',
  null: 'text-slate-400 bg-slate-900 border-slate-800',
};

export const VisualSchemaTree: React.FC<VisualSchemaTreeProps> = ({
  schema,
  onChange,
  title,
  badgeColor,
}) => {
  const [newPropName, setNewPropName] = useState('');
  const [newPropType, setNewPropType] = useState<JsonSchemaTypeName>('string');
  const [newPropReq, setNewPropReq] = useState(true);

  const properties = schema.properties || {};
  const required = schema.required || [];

  const handleAddProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPropName.trim()) return;

    const trimmed = newPropName.trim().replace(/[^a-zA-Z0-9_]/g, '');
    if (!trimmed) return;

    const nextProps: Record<string, JsonSchemaProperty> = {
      ...properties,
      [trimmed]: {
        type: newPropType,
        description: `Property ${trimmed}`,
        ...(newPropType === 'array' ? { items: { type: 'string' } } : {}),
        ...(newPropType === 'object' ? { type: 'object', properties: {} } : {}),
      },
    };

    const nextRequired = newPropReq
      ? Array.from(new Set([...required, trimmed]))
      : required;

    onChange({
      ...schema,
      type: 'object',
      properties: nextProps,
      required: nextRequired,
    });

    setNewPropName('');
  };

  const handleRemoveProperty = (propKey: string) => {
    const nextProps = { ...properties };
    delete nextProps[propKey];

    const nextRequired = required.filter((k) => k !== propKey);

    onChange({
      ...schema,
      properties: nextProps,
      required: nextRequired,
    });
  };

  const handleTypeChange = (propKey: string, newType: JsonSchemaTypeName) => {
    const prop = properties[propKey] || {};
    const nextProps = {
      ...properties,
      [propKey]: {
        ...prop,
        type: newType,
        ...(newType === 'array' ? { items: prop.items || { type: 'string' } } : {}),
        ...(newType === 'object' ? { properties: prop.properties || {} } : {}),
      },
    };

    onChange({
      ...schema,
      properties: nextProps,
    });
  };

  const toggleRequired = (propKey: string) => {
    const isReq = required.includes(propKey);
    const nextRequired = isReq
      ? required.filter((k) => k !== propKey)
      : [...required, propKey];

    onChange({
      ...schema,
      required: nextRequired,
    });
  };

  const handleDescriptionChange = (propKey: string, desc: string) => {
    const prop = properties[propKey] || {};
    const nextProps = {
      ...properties,
      [propKey]: {
        ...prop,
        description: desc,
      },
    };

    onChange({
      ...schema,
      properties: nextProps,
    });
  };

  return (
    <div className="space-y-4">
      {/* Title Banner */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-brand-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            {title}
          </span>
        </div>
        <span
          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${badgeColor}`}
        >
          {Object.keys(properties).length} Fields
        </span>
      </div>

      {/* Property List */}
      <div className="space-y-2.5">
        {Object.entries(properties).map(([key, prop]) => {
          const isReq = required.includes(key);
          const currentType = (Array.isArray(prop.type) ? prop.type[0] : prop.type) || 'string';
          const typeBadge = typeColors[currentType] || typeColors.string;

          return (
            <div
              key={key}
              className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 hover:border-slate-700/90 transition-all space-y-2.5"
            >
              {/* Row 1: Key, Type Dropdown, Required, Delete */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  {/* Required checkbox toggle */}
                  <button
                    type="button"
                    onClick={() => toggleRequired(key)}
                    className="p-0.5 text-slate-400 hover:text-slate-200 transition-colors"
                    title={isReq ? 'Required field (click to make optional)' : 'Optional field (click to make required)'}
                  >
                    {isReq ? (
                      <CheckSquare className="w-4 h-4 text-brand-400" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-600 hover:text-slate-400" />
                    )}
                  </button>

                  <span className="font-mono text-xs font-semibold text-slate-100 truncate">
                    {key}
                  </span>

                  {isReq && (
                    <span className="text-[10px] text-rose-400 font-bold font-mono">
                      *req
                    </span>
                  )}
                </div>

                {/* Type Selector Dropdown */}
                <div className="flex items-center gap-2">
                  <select
                    value={currentType}
                    onChange={(e) => handleTypeChange(key, e.target.value as JsonSchemaTypeName)}
                    className={`text-[11px] font-mono font-medium px-2 py-1 rounded-lg border bg-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer ${typeBadge}`}
                  >
                    {typeOptions.map((t) => (
                      <option key={t} value={t} className="bg-slate-900 text-slate-200">
                        {t}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => handleRemoveProperty(key)}
                    className="p-1 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-900 transition-colors"
                    title="Delete property"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Row 2: Description input */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Property description or constraints..."
                  value={prop.description || ''}
                  onChange={(e) => handleDescriptionChange(key, e.target.value)}
                  className="w-full px-2.5 py-1 bg-slate-900/80 border border-slate-800 rounded-lg text-[11px] text-slate-300 placeholder-slate-600 focus:outline-none focus:border-brand-500/50"
                />
              </div>

              {/* Nested Object Preview */}
              {currentType === 'object' && (
                <div className="pl-3 border-l-2 border-slate-800 text-[11px] text-slate-400 italic">
                  Nested object properties can also be edited via Raw JSON tab.
                </div>
              )}
            </div>
          );
        })}

        {Object.keys(properties).length === 0 && (
          <div className="py-6 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl bg-slate-950/30">
            No properties declared yet. Use the form below to add fields.
          </div>
        )}
      </div>

      {/* Add New Property Form */}
      <form
        onSubmit={handleAddProperty}
        className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2.5"
      >
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
          Add New Field
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            placeholder="Field name (e.g. userId)"
            value={newPropName}
            onChange={(e) => setNewPropName(e.target.value)}
            className="sm:col-span-2 px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 font-mono"
          />

          <select
            value={newPropType}
            onChange={(e) => setNewPropType(e.target.value as JsonSchemaTypeName)}
            className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-brand-500 font-mono"
          >
            {typeOptions.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer">
            <input
              type="checkbox"
              checked={newPropReq}
              onChange={(e) => setNewPropReq(e.target.checked)}
              className="rounded bg-slate-900 border-slate-800 text-brand-500 focus:ring-0"
            />
            <span>Mark as Required</span>
          </label>

          <button
            type="submit"
            disabled={!newPropName.trim()}
            className="flex items-center gap-1 px-3 py-1.5 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-glow-brand transition-all active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Field
          </button>
        </div>
      </form>
    </div>
  );
};
