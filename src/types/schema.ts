export type JsonSchemaTypeName =
  | 'string'
  | 'number'
  | 'integer'
  | 'boolean'
  | 'object'
  | 'array'
  | 'null';

export interface JsonSchemaProperty {
  type?: JsonSchemaTypeName | JsonSchemaTypeName[];
  description?: string;
  format?: string;
  enum?: (string | number | boolean | null)[];
  default?: any;
  items?: JsonSchema; // for array
  properties?: Record<string, JsonSchemaProperty>; // for object
  required?: string[];
  additionalProperties?: boolean | JsonSchemaProperty;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  example?: any;
}

export interface JsonSchema extends JsonSchemaProperty {
  $schema?: string;
  $id?: string;
  title?: string;
  type?: JsonSchemaTypeName | JsonSchemaTypeName[];
  required?: string[];
  properties?: Record<string, JsonSchemaProperty>;
}

export type ContractStatus = 'valid' | 'breaking' | 'lenient' | 'unknown';

export type MismatchSeverity = 'error' | 'warning' | 'info';

export interface SchemaMismatchIssue {
  id: string;
  path: string; // e.g. "orderId", "user.email", "items[0].price"
  severity: MismatchSeverity;
  type:
    | 'MISSING_REQUIRED_FIELD'
    | 'TYPE_INCOMPATIBLE'
    | 'ARRAY_ITEM_MISMATCH'
    | 'FORMAT_MISMATCH'
    | 'ENUM_MISMATCH'
    | 'EXTRA_PROPERTY'
    | 'NESTED_SCHEMA_MISMATCH';
  message: string;
  expectedType?: string;
  receivedType?: string;
  expectedProperty?: JsonSchemaProperty;
  suggestedFix?: {
    action: 'ADD_PROPERTY_TO_SOURCE' | 'REMOVE_REQUIRED_FROM_TARGET' | 'CHANGE_SOURCE_TYPE' | 'CHANGE_TARGET_TYPE' | 'ALIGN_ARRAY_ITEMS';
    description: string;
    patchTarget: 'source' | 'target';
    propertyName: string;
    propertySchema?: JsonSchemaProperty;
  };
}

export interface ContractEvaluationResult {
  status: ContractStatus;
  sourceNodeId: string;
  targetNodeId: string;
  issues: SchemaMismatchIssue[];
  matchedProperties: string[];
  missingRequiredCount: number;
  typeMismatchCount: number;
  summary: string;
}
