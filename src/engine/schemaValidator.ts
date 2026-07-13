import { JsonSchema, JsonSchemaProperty, JsonSchemaTypeName } from '../types/schema';

/**
 * Validates whether a raw data value adheres to a given JSON Schema Property definition.
 */
export function validateDataAgainstSchema(
  value: any,
  schema: JsonSchemaProperty,
  path: string = ''
): string[] {
  const errors: string[] = [];

  if (value === undefined) {
    return errors;
  }

  // Type check
  if (schema.type) {
    const expectedTypes = Array.isArray(schema.type) ? schema.type : [schema.type];
    const actualType = getJsonType(value);

    const isMatch = expectedTypes.some((expected) => {
      if (expected === 'number' && actualType === 'integer') return true;
      if (expected === actualType) return true;
      return false;
    });

    if (!isMatch) {
      errors.push(
        `Field '${path || 'root'}': Expected type ${expectedTypes.join(' | ')}, received ${actualType}`
      );
      return errors; // Skip deep checks if primitive type fails
    }
  }

  // Object check
  if (getJsonType(value) === 'object' && typeof value === 'object' && value !== null) {
    // Required properties
    if (schema.required && Array.isArray(schema.required)) {
      for (const reqKey of schema.required) {
        if (value[reqKey] === undefined) {
          const reqPath = path ? `${path}.${reqKey}` : reqKey;
          errors.push(`Missing required field: '${reqPath}'`);
        }
      }
    }

    // Property deep validation
    if (schema.properties) {
      for (const [propKey, propSchema] of Object.entries(schema.properties)) {
        if (value[propKey] !== undefined) {
          const propPath = path ? `${path}.${propKey}` : propKey;
          errors.push(...validateDataAgainstSchema(value[propKey], propSchema, propPath));
        }
      }
    }
  }

  // Array check
  if (Array.isArray(value)) {
    if (schema.items) {
      value.forEach((item, index) => {
        const itemPath = `${path}[${index}]`;
        errors.push(...validateDataAgainstSchema(item, schema.items!, itemPath));
      });
    }
  }

  // Enum check
  if (schema.enum && Array.isArray(schema.enum)) {
    if (!schema.enum.includes(value)) {
      errors.push(
        `Field '${path || 'root'}': Value '${value}' is not in allowed enum [${schema.enum.join(', ')}]`
      );
    }
  }

  // Number range checks
  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) {
      errors.push(`Field '${path || 'root'}': Value ${value} is less than minimum ${schema.minimum}`);
    }
    if (schema.maximum !== undefined && value > schema.maximum) {
      errors.push(`Field '${path || 'root'}': Value ${value} exceeds maximum ${schema.maximum}`);
    }
  }

  // String checks
  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push(`Field '${path || 'root'}': Length is less than minLength ${schema.minLength}`);
    }
    if (schema.maxLength !== undefined && value.length > schema.maxLength) {
      errors.push(`Field '${path || 'root'}': Length exceeds maxLength ${schema.maxLength}`);
    }
  }

  return errors;
}

export function getJsonType(val: any): JsonSchemaTypeName {
  if (val === null) return 'null';
  if (Array.isArray(val)) return 'array';
  const t = typeof val;
  if (t === 'string') return 'string';
  if (t === 'boolean') return 'boolean';
  if (t === 'number') {
    return Number.isInteger(val) ? 'integer' : 'number';
  }
  if (t === 'object') return 'object';
  return 'string';
}

/**
 * Checks if a type string or array of types is compatible with target type.
 */
export function areTypesCompatible(
  sourceType?: JsonSchemaTypeName | JsonSchemaTypeName[],
  targetType?: JsonSchemaTypeName | JsonSchemaTypeName[]
): boolean {
  if (!sourceType || !targetType) return true; // Flexible/any type

  const srcList = Array.isArray(sourceType) ? sourceType : [sourceType];
  const tgtList = Array.isArray(targetType) ? targetType : [targetType];

  return srcList.some((src) =>
    tgtList.some((tgt) => {
      if (src === tgt) return true;
      if (tgt === 'number' && src === 'integer') return true; // Integer is a subtype of Number
      return false;
    })
  );
}
