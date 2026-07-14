import { JsonSchema, SchemaMismatchIssue } from '../types/schema';

/**
 * Applies automated patches to either the Source Output Schema or Target Input Schema
 * to instantly resolve detected contract violations.
 */
export function applyAutoFix(
  sourceSchema: JsonSchema,
  targetSchema: JsonSchema,
  issue: SchemaMismatchIssue
): { updatedSourceSchema: JsonSchema; updatedTargetSchema: JsonSchema } {
  const newSource = JSON.parse(JSON.stringify(sourceSchema)) as JsonSchema;
  const newTarget = JSON.parse(JSON.stringify(targetSchema)) as JsonSchema;

  if (!newSource.properties) newSource.properties = {};
  if (!newTarget.properties) newTarget.properties = {};
  if (!newSource.required) newSource.required = [];
  if (!newTarget.required) newTarget.required = [];

  const fix = issue.suggestedFix;
  if (!fix) return { updatedSourceSchema: newSource, updatedTargetSchema: newTarget };

  switch (fix.action) {
    case 'ADD_PROPERTY_TO_SOURCE': {
      const propKey = fix.propertyName;
      // Handle nested property path e.g. "user.email"
      if (propKey.includes('.')) {
        const parts = propKey.split('.');
        let curr: any = newSource.properties;
        for (let i = 0; i < parts.length - 1; i++) {
          const p = parts[i];
          if (!curr[p]) {
            curr[p] = { type: 'object', properties: {}, required: [] };
          }
          if (!curr[p].properties) curr[p].properties = {};
          curr = curr[p].properties;
        }
        curr[parts[parts.length - 1]] = fix.propertySchema || { type: 'string' };
      } else {
        newSource.properties[propKey] = fix.propertySchema || {
          type: 'string',
          description: `Auto-generated property for ${propKey}`,
        };
        if (!newSource.required.includes(propKey)) {
          newSource.required.push(propKey);
        }
      }
      break;
    }

    case 'CHANGE_SOURCE_TYPE': {
      const propKey = fix.propertyName;
      if (newSource.properties[propKey] && fix.propertySchema) {
        newSource.properties[propKey] = {
          ...newSource.properties[propKey],
          type: fix.propertySchema.type,
        };
      }
      break;
    }

    case 'REMOVE_REQUIRED_FROM_TARGET': {
      const propKey = fix.propertyName;
      newTarget.required = newTarget.required.filter((k) => k !== propKey);
      break;
    }

    case 'ALIGN_ARRAY_ITEMS': {
      const propKey = fix.propertyName;
      if (newSource.properties[propKey] && fix.propertySchema?.items) {
        newSource.properties[propKey].items = fix.propertySchema.items;
      }
      break;
    }

    case 'CHANGE_TARGET_TYPE': {
      const propKey = fix.propertyName;
      if (newTarget.properties[propKey] && fix.propertySchema) {
        newTarget.properties[propKey] = {
          ...newTarget.properties[propKey],
          type: fix.propertySchema.type,
        };
      }
      break;
    }
  }

  return {
    updatedSourceSchema: newSource,
    updatedTargetSchema: newTarget,
  };
}

/**
 * Auto-fixes ALL issues in one click!
 */
export function applyAllAutoFixes(
  sourceSchema: JsonSchema,
  targetSchema: JsonSchema,
  issues: SchemaMismatchIssue[]
): { updatedSourceSchema: JsonSchema; updatedTargetSchema: JsonSchema } {
  let currentSource = JSON.parse(JSON.stringify(sourceSchema)) as JsonSchema;
  let currentTarget = JSON.parse(JSON.stringify(targetSchema)) as JsonSchema;

  for (const issue of issues) {
    const result = applyAutoFix(currentSource, currentTarget, issue);
    currentSource = result.updatedSourceSchema;
    currentTarget = result.updatedTargetSchema;
  }

  return {
    updatedSourceSchema: currentSource,
    updatedTargetSchema: currentTarget,
  };
}
