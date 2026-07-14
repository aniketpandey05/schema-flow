import { JsonSchema, JsonSchemaProperty } from '../types/schema';
import { PipelineNode } from '../types/pipeline';

/**
 * Converts a JSON Schema into clean TypeScript interface syntax.
 */
export function jsonSchemaToTypeScript(schema: JsonSchema, interfaceName: string = 'GeneratedType'): string {
  const lines: string[] = [];
  lines.push(`export interface ${interfaceName} {`);

  const props = schema.properties || {};
  const req = schema.required || [];

  if (Object.keys(props).length === 0) {
    lines.push('  [key: string]: any;');
  } else {
    for (const [key, prop] of Object.entries(props)) {
      const isRequired = req.includes(key);
      const optMark = isRequired ? '' : '?';
      const tsType = propertyToTsType(prop, 1);
      const desc = prop.description ? `  /** ${prop.description} */\n` : '';
      lines.push(`${desc}  ${key}${optMark}: ${tsType};`);
    }
  }

  lines.push('}');
  return lines.join('\n');
}

function propertyToTsType(prop: JsonSchemaProperty, indentLevel: number): string {
  const indent = '  '.repeat(indentLevel);
  const type = Array.isArray(prop.type) ? prop.type : [prop.type || 'any'];

  const typeStrings = type.map((t) => {
    switch (t) {
      case 'string':
        if (prop.enum) {
          return prop.enum.map((e) => JSON.stringify(e)).join(' | ');
        }
        return 'string';
      case 'number':
      case 'integer':
        return 'number';
      case 'boolean':
        return 'boolean';
      case 'null':
        return 'null';
      case 'array':
        if (prop.items) {
          return `Array<${propertyToTsType(prop.items, indentLevel)}>`;
        }
        return 'any[]';
      case 'object': {
        if (prop.properties && Object.keys(prop.properties).length > 0) {
          const nested: string[] = ['{'];
          const nestedReq = prop.required || [];
          for (const [k, p] of Object.entries(prop.properties)) {
            const isReq = nestedReq.includes(k);
            nested.push(`${indent}  ${k}${isReq ? '' : '?'}: ${propertyToTsType(p, indentLevel + 1)};`);
          }
          nested.push(`${indent}}`);
          return nested.join('\n');
        }
        return 'Record<string, any>';
      }
      default:
        return 'any';
    }
  });

  return typeStrings.join(' | ');
}

/**
 * Generates all TypeScript interfaces for all nodes in a pipeline.
 */
export function generatePipelineTypeScriptDefinitions(nodes: PipelineNode[]): string {
  const parts: string[] = [
    '/**',
    ' * Auto-generated TypeScript Data Contracts from SchemaFlow',
    ` * Generated on ${new Date().toISOString()}`,
    ' */',
    '',
  ];

  for (const node of nodes) {
    const safeTitle = node.data.title.replace(/[^a-zA-Z0-9]/g, '');
    parts.push(`// ==================== [Step] ${node.data.title} ====================`);
    parts.push(jsonSchemaToTypeScript(node.data.inputSchema, `${safeTitle}Input`));
    parts.push('');
    parts.push(jsonSchemaToTypeScript(node.data.outputSchema, `${safeTitle}Output`));
    parts.push('');
  }

  return parts.join('\n');
}
