import { JsonSchema, JsonSchemaProperty } from '../types/schema';

/**
 * Automatically generates realistic mock payload data matching a JSON Schema.
 */
export function generateMockPayload(schema?: JsonSchema | JsonSchemaProperty): any {
  if (!schema) return {};

  const type = Array.isArray(schema.type) ? schema.type[0] : schema.type;

  if (schema.example !== undefined) return schema.example;
  if (schema.default !== undefined) return schema.default;
  if (schema.enum && schema.enum.length > 0) return schema.enum[0];

  switch (type) {
    case 'string':
      if (schema.format === 'email') return 'developer@schemaflow.dev';
      if (schema.format === 'uri' || schema.format === 'url') return 'https://api.schemaflow.dev/v1/resource';
      if (schema.format === 'uuid') return 'a3b890f1-4c12-4d8e-9081-081e7d82f3a1';
      if (schema.format === 'date-time') return new Date().toISOString();
      return 'sample_text_value';

    case 'number':
      return schema.minimum !== undefined ? schema.minimum + 19.99 : 99.5;

    case 'integer':
      return schema.minimum !== undefined ? schema.minimum + 1 : 42;

    case 'boolean':
      return true;

    case 'null':
      return null;

    case 'array': {
      if (schema.items) {
        return [generateMockPayload(schema.items), generateMockPayload(schema.items)];
      }
      return ['item_1', 'item_2'];
    }

    case 'object':
    default: {
      const obj: Record<string, any> = {};
      if (schema.properties) {
        for (const [key, prop] of Object.entries(schema.properties)) {
          obj[key] = generateMockPayload(prop);
        }
      }
      return obj;
    }
  }
}
