import { PipelineNode } from '../types/pipeline';
import { JsonSchema } from '../types/schema';
import yaml from 'yaml';

/**
 * Generates an OpenAPI 3.0.3 specification object representing the pipeline steps as API routes.
 */
export function generateOpenApiSpec(nodes: PipelineNode[], asYaml: boolean = false): string {
  const paths: Record<string, any> = {};
  const schemas: Record<string, any> = {};

  nodes.forEach((node) => {
    const slug = node.data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const pathKey = `/pipeline/${slug}`;
    const safeTitle = node.data.title.replace(/[^a-zA-Z0-9]/g, '');

    const inputRef = `${safeTitle}Request`;
    const outputRef = `${safeTitle}Response`;

    schemas[inputRef] = cleanSchemaForOpenApi(node.data.inputSchema);
    schemas[outputRef] = cleanSchemaForOpenApi(node.data.outputSchema);

    paths[pathKey] = {
      post: {
        summary: node.data.title,
        description: node.data.description || `Executes pipeline step: ${node.data.title}`,
        tags: [node.data.category],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: `#/components/schemas/${inputRef}`,
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Successful step execution and schema output',
            content: {
              'application/json': {
                schema: {
                  $ref: `#/components/schemas/${outputRef}`,
                },
              },
            },
          },
          '400': {
            description: 'Data Contract Validation Error (Schema mismatch)',
          },
        },
      },
    };
  });

  const spec = {
    openapi: '3.0.3',
    info: {
      title: 'SchemaFlow Verified Data Contract Pipeline',
      description: 'Auto-generated OpenAPI 3.0 specification from SchemaFlow visual graph.',
      version: '1.0.0',
    },
    servers: [
      {
        url: 'https://api.schemaflow.dev/v1',
        description: 'Production API Gateway',
      },
    ],
    paths,
    components: {
      schemas,
    },
  };

  if (asYaml) {
    return yaml.stringify(spec);
  }

  return JSON.stringify(spec, null, 2);
}

function cleanSchemaForOpenApi(schema: JsonSchema): any {
  const clone = JSON.parse(JSON.stringify(schema));
  delete clone.$schema;
  delete clone.$id;
  return clone;
}
