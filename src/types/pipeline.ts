import { Node, Edge } from '@xyflow/react';
import { JsonSchema, ContractEvaluationResult } from './schema';

export type NodeCategory =
  | 'ai-agent'
  | 'api-endpoint'
  | 'webhook'
  | 'transformer'
  | 'database'
  | 'notification'
  | 'validator'
  | 'custom';

export interface PipelineStepNodeData extends Record<string, unknown> {
  title: string;
  category: NodeCategory;
  description: string;
  version?: string;
  inputSchema: JsonSchema;
  outputSchema: JsonSchema;
  sampleInput?: Record<string, any>;
  sampleOutput?: Record<string, any>;
  status?: 'idle' | 'running' | 'success' | 'error';
  executionTimeMs?: number;
  lastExecutionError?: string;
}

export type PipelineNode = Node<PipelineStepNodeData>;

export interface ContractEdgeData extends Record<string, unknown> {
  evaluation?: ContractEvaluationResult;
  selected?: boolean;
}

export type PipelineEdge = Edge<ContractEdgeData>;

export interface PresetPipeline {
  id: string;
  name: string;
  description: string;
  badge: string;
  category: 'AI Pipeline' | 'E-Commerce' | 'Diagnostics' | 'Event Stream';
  nodes: PipelineNode[];
  edges: PipelineEdge[];
}

export interface SimulationStepResult {
  nodeId: string;
  nodeTitle: string;
  status: 'passed' | 'failed' | 'skipped';
  inputData: any;
  outputData: any;
  durationMs: number;
  validationErrors: string[];
}

export interface SimulationRunResult {
  success: boolean;
  totalDurationMs: number;
  steps: SimulationStepResult[];
  timestamp: string;
}
