import {
  JsonSchema,
  JsonSchemaProperty,
  ContractEvaluationResult,
  SchemaMismatchIssue,
  ContractStatus,
} from '../types/schema';
import { areTypesCompatible } from './schemaValidator';

/**
 * Deeply evaluates data contract compatibility between Source Node's Output Schema
 * and Target Node's Input Schema.
 * 
 * Rules:
 * 1. Target node's required fields must exist in Source output schema.
 * 2. If property exists in both, their types must be covariant (compatible).
 * 3. Nested object properties are evaluated recursively.
 * 4. Array item schemas must be compatible.
 * 5. Extra source properties are permitted (lenient / partial).
 */
export function evaluateContract(
  sourceSchema: JsonSchema | undefined,
  targetSchema: JsonSchema | undefined,
  sourceNodeId: string,
  targetNodeId: string
): ContractEvaluationResult {
  const issues: SchemaMismatchIssue[] = [];
  const matchedProperties: string[] = [];

  const src = sourceSchema || { type: 'object', properties: {} };
  const tgt = targetSchema || { type: 'object', properties: {} };

  const srcProps = src.properties || {};
  const tgtProps = tgt.properties || {};
  const tgtRequired = tgt.required || [];

  let missingRequiredCount = 0;
  let typeMismatchCount = 0;

  // 1. Check all target required fields
  for (const reqKey of tgtRequired) {
    if (!srcProps[reqKey]) {
      missingRequiredCount++;
      const tgtPropSchema = tgtProps[reqKey];
      const expectedType = tgtPropSchema?.type ? String(tgtPropSchema.type) : 'any';

      issues.push({
        id: `missing-req-${reqKey}`,
        path: reqKey,
        severity: 'error',
        type: 'MISSING_REQUIRED_FIELD',
        message: `Missing required field: "${reqKey}" (Expected type: ${expectedType})`,
        expectedType,
        expectedProperty: tgtPropSchema,
        suggestedFix: {
          action: 'ADD_PROPERTY_TO_SOURCE',
          description: `Add property "${reqKey}" (${expectedType}) to source output schema`,
          patchTarget: 'source',
          propertyName: reqKey,
          propertySchema: tgtPropSchema || { type: 'string', description: `Generated for ${reqKey}` },
        },
      });
    }
  }

  // 2. Check property-by-property compatibility
  for (const [key, tgtProp] of Object.entries(tgtProps)) {
    const srcProp = srcProps[key];

    if (srcProp) {
      // Both have this property: verify types
      evaluatePropertyDeepCompatibility(
        key,
        srcProp,
        tgtProp,
        tgtRequired.includes(key),
        issues,
        matchedProperties
      );
    }
  }

  // Count type mismatches
  typeMismatchCount = issues.filter((i) => i.type === 'TYPE_INCOMPATIBLE' || i.type === 'ARRAY_ITEM_MISMATCH').length;

  // Calculate overall status
  let status: ContractStatus = 'valid';
  const hasErrors = issues.some((i) => i.severity === 'error');
  const hasWarnings = issues.some((i) => i.severity === 'warning');

  if (hasErrors) {
    status = 'breaking';
  } else if (hasWarnings) {
    status = 'lenient';
  } else {
    status = 'valid';
  }

  const summary = generateSummary(status, issues, matchedProperties.length);

  return {
    status,
    sourceNodeId,
    targetNodeId,
    issues,
    matchedProperties,
    missingRequiredCount,
    typeMismatchCount,
    summary,
  };
}

function evaluatePropertyDeepCompatibility(
  propPath: string,
  srcProp: JsonSchemaProperty,
  tgtProp: JsonSchemaProperty,
  isRequiredInTarget: boolean,
  issues: SchemaMismatchIssue[],
  matchedProperties: string[]
) {
  // Check primitive type compatibility
  const isCompatible = areTypesCompatible(srcProp.type, tgtProp.type);

  if (!isCompatible) {
    const srcTypeStr = Array.isArray(srcProp.type) ? srcProp.type.join(' | ') : String(srcProp.type || 'any');
    const tgtTypeStr = Array.isArray(tgtProp.type) ? tgtProp.type.join(' | ') : String(tgtProp.type || 'any');

    issues.push({
      id: `type-mismatch-${propPath}`,
      path: propPath,
      severity: isRequiredInTarget ? 'error' : 'warning',
      type: 'TYPE_INCOMPATIBLE',
      message: `Type mismatch on "${propPath}": expected ${tgtTypeStr}, received ${srcTypeStr}`,
      expectedType: tgtTypeStr,
      receivedType: srcTypeStr,
      suggestedFix: {
        action: 'CHANGE_SOURCE_TYPE',
        description: `Change source property "${propPath}" type from ${srcTypeStr} to ${tgtTypeStr}`,
        patchTarget: 'source',
        propertyName: propPath,
        propertySchema: { ...srcProp, type: tgtProp.type },
      },
    });
    return;
  }

  // If both are objects, inspect nested properties recursively
  if (srcProp.type === 'object' && tgtProp.type === 'object') {
    const srcNested = srcProp.properties || {};
    const tgtNested = tgtProp.properties || {};
    const tgtNestedReq = tgtProp.required || [];

    // Check nested required
    for (const nestedReqKey of tgtNestedReq) {
      if (!srcNested[nestedReqKey]) {
        const fullPath = `${propPath}.${nestedReqKey}`;
        const tgtSubSchema = tgtNested[nestedReqKey];
        issues.push({
          id: `nested-missing-${fullPath}`,
          path: fullPath,
          severity: 'error',
          type: 'MISSING_REQUIRED_FIELD',
          message: `Missing nested required field: "${fullPath}"`,
          expectedType: tgtSubSchema?.type ? String(tgtSubSchema.type) : 'any',
          expectedProperty: tgtSubSchema,
          suggestedFix: {
            action: 'ADD_PROPERTY_TO_SOURCE',
            description: `Add nested property "${fullPath}" to source schema`,
            patchTarget: 'source',
            propertyName: fullPath,
            propertySchema: tgtSubSchema || { type: 'string' },
          },
        });
      }
    }

    // Check matching nested properties
    for (const [subKey, subTgtProp] of Object.entries(tgtNested)) {
      if (srcNested[subKey]) {
        evaluatePropertyDeepCompatibility(
          `${propPath}.${subKey}`,
          srcNested[subKey],
          subTgtProp,
          tgtNestedReq.includes(subKey),
          issues,
          matchedProperties
        );
      }
    }
  }

  // If both are arrays, inspect array item schemas
  if (srcProp.type === 'array' && tgtProp.type === 'array') {
    if (srcProp.items && tgtProp.items) {
      const itemsCompatible = areTypesCompatible(srcProp.items.type, tgtProp.items.type);
      if (!itemsCompatible) {
        issues.push({
          id: `array-item-mismatch-${propPath}`,
          path: `${propPath}[]`,
          severity: isRequiredInTarget ? 'error' : 'warning',
          type: 'ARRAY_ITEM_MISMATCH',
          message: `Array item type mismatch on "${propPath}": expected item type ${tgtProp.items.type}, received ${srcProp.items.type}`,
          expectedType: String(tgtProp.items.type),
          receivedType: String(srcProp.items.type),
          suggestedFix: {
            action: 'ALIGN_ARRAY_ITEMS',
            description: `Align source array item type for "${propPath}" to ${tgtProp.items.type}`,
            patchTarget: 'source',
            propertyName: propPath,
            propertySchema: { ...srcProp, items: tgtProp.items },
          },
        });
        return;
      }
    }
  }

  // If no error, mark as matched
  matchedProperties.push(propPath);
}

function generateSummary(
  status: ContractStatus,
  issues: SchemaMismatchIssue[],
  matchedCount: number
): string {
  if (status === 'valid') {
    return `Data Contract Verified. All ${matchedCount} schema properties satisfied with exact types.`;
  }
  if (status === 'breaking') {
    const errorCount = issues.filter((i) => i.severity === 'error').length;
    return `Breaking Data Contract: ${errorCount} blocking schema issue(s) detected. Pipeline step will fail in production.`;
  }
  return `Lenient Contract: ${issues.length} minor warning(s) or optional mismatches detected.`;
}
