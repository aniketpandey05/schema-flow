import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  NodeChange,
  EdgeChange,
  Connection,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
} from '@xyflow/react';
import dagre from '@dagrejs/dagre';
import confetti from 'canvas-confetti';
import { PipelineNode, PipelineEdge, PresetPipeline, SimulationRunResult, SimulationStepResult, NodeCategory } from '../types/pipeline';
import { JsonSchema, ContractEvaluationResult, SchemaMismatchIssue } from '../types/schema';
import { evaluateContract } from '../engine/contractEvaluator';
import { applyAutoFix, applyAllAutoFixes } from '../engine/autoFixer';
import { generateMockPayload } from '../engine/mockDataGen';
import { validateDataAgainstSchema } from '../engine/schemaValidator';
import { PRESETS, PRESET_AI_CHAINING } from '../presets';

export interface PipelineState {
  nodes: PipelineNode[];
  edges: PipelineEdge[];
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  activePresetId: string;
  isSimulationRunning: boolean;
  simulationResult: SimulationRunResult | null;
  isInspectOpen: boolean;
  isPaletteOpen: boolean;
  isExportOpen: boolean;
  isReportOpen: boolean;
  activeTab: 'visual' | 'json' | 'docs' | 'simulation';
  history: { nodes: PipelineNode[]; edges: PipelineEdge[] }[];
  historyIndex: number;
}

// Global in-memory singleton for cross-component subscription
let listeners: Array<() => void> = [];
let state: PipelineState = {
  nodes: PRESET_AI_CHAINING.nodes,
  edges: PRESET_AI_CHAINING.edges,
  selectedNodeId: PRESET_AI_CHAINING.nodes[0]?.id || null,
  selectedEdgeId: null,
  activePresetId: PRESET_AI_CHAINING.id,
  isSimulationRunning: false,
  simulationResult: null,
  isInspectOpen: true,
  isPaletteOpen: false,
  isExportOpen: false,
  isReportOpen: false,
  activeTab: 'visual',
  history: [{ nodes: PRESET_AI_CHAINING.nodes, edges: PRESET_AI_CHAINING.edges }],
  historyIndex: 0,
};

function notify() {
  listeners.forEach((listener) => listener());
}

function updateState(updater: Partial<PipelineState> | ((prev: PipelineState) => Partial<PipelineState>)) {
  const next = typeof updater === 'function' ? updater(state) : updater;
  state = { ...state, ...next };
  notify();
}

/**
 * Re-evaluates all edges in the pipeline and updates their evaluation data
 */
export function reEvaluateEdges(nodes: PipelineNode[], edges: PipelineEdge[]): PipelineEdge[] {
  const nodeMap = new Map<string, PipelineNode>(nodes.map((n) => [n.id, n]));

  return edges.map((edge) => {
    const srcNode = nodeMap.get(edge.source);
    const tgtNode = nodeMap.get(edge.target);

    if (!srcNode || !tgtNode) {
      return edge;
    }

    const evaluation = evaluateContract(
      srcNode.data.outputSchema,
      tgtNode.data.inputSchema,
      edge.source,
      edge.target
    );

    return {
      ...edge,
      data: {
        ...edge.data,
        evaluation,
      },
    };
  });
}

// Initial evaluation
state.edges = reEvaluateEdges(state.nodes, state.edges);

export function usePipelineStore() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const listener = () => setTick((t) => t + 1);
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  const onNodesChange = useCallback((changes: NodeChange<PipelineNode>[]) => {
    const nextNodes = applyNodeChanges(changes as any, state.nodes as any) as PipelineNode[];
    updateState({ nodes: nextNodes });
  }, []);

  const onEdgesChange = useCallback((changes: EdgeChange<PipelineEdge>[]) => {
    const nextEdges = applyEdgeChanges(changes as any, state.edges as any) as PipelineEdge[];
    const evaluated = reEvaluateEdges(state.nodes, nextEdges);
    updateState({ edges: evaluated });
  }, []);

  const onConnect = useCallback((connection: Connection) => {
    const newEdge: PipelineEdge = {
      ...connection,
      id: `edge-${connection.source}-${connection.target}-${Date.now()}`,
      type: 'contractEdge',
    } as PipelineEdge;

    const nextEdges = addEdge(newEdge as any, state.edges as any) as PipelineEdge[];
    const evaluated = reEvaluateEdges(state.nodes, nextEdges);
    updateState({ edges: evaluated });
  }, []);

  const setSelectedNode = useCallback((nodeId: string | null) => {
    updateState({ selectedNodeId: nodeId, selectedEdgeId: null, isInspectOpen: true });
  }, []);

  const setSelectedEdge = useCallback((edgeId: string | null) => {
    updateState({ selectedEdgeId: edgeId, selectedNodeId: null });
  }, []);

  const loadPreset = useCallback((preset: PresetPipeline) => {
    const evaluated = reEvaluateEdges(preset.nodes, preset.edges);
    updateState({
      nodes: preset.nodes,
      edges: evaluated,
      activePresetId: preset.id,
      selectedNodeId: preset.nodes[0]?.id || null,
      selectedEdgeId: null,
      simulationResult: null,
    });
  }, []);

  const updateNodeData = useCallback((nodeId: string, partialData: Partial<PipelineNode['data']>) => {
    const nextNodes = state.nodes.map((node) => {
      if (node.id === nodeId) {
        return {
          ...node,
          data: { ...node.data, ...partialData },
        };
      }
      return node;
    });

    const evaluated = reEvaluateEdges(nextNodes, state.edges);
    updateState({ nodes: nextNodes, edges: evaluated });
  }, []);

  const updateNodeSchema = useCallback(
    (nodeId: string, schemaType: 'inputSchema' | 'outputSchema', newSchema: JsonSchema) => {
      const nextNodes = state.nodes.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              [schemaType]: newSchema,
            },
          };
        }
        return node;
      });

      const evaluated = reEvaluateEdges(nextNodes, state.edges);
      updateState({ nodes: nextNodes, edges: evaluated });
    },
    []
  );

  const addNode = useCallback((category: NodeCategory, title: string, description: string) => {
    const id = `node-${category}-${Date.now().toString(36)}`;
    const x = 200 + Math.random() * 200;
    const y = 150 + Math.random() * 150;

    const defaultInput: JsonSchema = {
      type: 'object',
      required: ['payload'],
      properties: {
        payload: { type: 'string', description: 'Input payload data' },
      },
    };

    const defaultOutput: JsonSchema = {
      type: 'object',
      required: ['result', 'status'],
      properties: {
        result: { type: 'string', description: 'Processed step result' },
        status: { type: 'string', default: 'success' },
      },
    };

    const newNode: PipelineNode = {
      id,
      type: 'pipelineStep',
      position: { x, y },
      data: {
        title,
        category,
        description,
        version: '1.0.0',
        inputSchema: defaultInput,
        outputSchema: defaultOutput,
      },
    };

    const nextNodes = [...state.nodes, newNode];
    updateState({ nodes: nextNodes, selectedNodeId: id, isPaletteOpen: false });
  }, []);

  const deleteNode = useCallback((nodeId: string) => {
    const nextNodes = state.nodes.filter((n) => n.id !== nodeId);
    const nextEdges = state.edges.filter((e) => e.source !== nodeId && e.target !== nodeId);
    const evaluated = reEvaluateEdges(nextNodes, nextEdges);
    updateState({
      nodes: nextNodes,
      edges: evaluated,
      selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
    });
  }, []);

  const autoFixContract = useCallback((edgeId: string, specificIssue?: SchemaMismatchIssue) => {
    const edge = state.edges.find((e) => e.id === edgeId);
    if (!edge) return;

    const srcNode = state.nodes.find((n) => n.id === edge.source);
    const tgtNode = state.nodes.find((n) => n.id === edge.target);
    if (!srcNode || !tgtNode) return;

    const evalResult = edge.data?.evaluation;
    if (!evalResult) return;

    let patchResult;
    if (specificIssue) {
      patchResult = applyAutoFix(srcNode.data.outputSchema, tgtNode.data.inputSchema, specificIssue);
    } else {
      patchResult = applyAllAutoFixes(srcNode.data.outputSchema, tgtNode.data.inputSchema, evalResult.issues);
    }

    const nextNodes = state.nodes.map((n) => {
      if (n.id === srcNode.id) {
        return {
          ...n,
          data: { ...n.data, outputSchema: patchResult.updatedSourceSchema },
        };
      }
      if (n.id === tgtNode.id) {
        return {
          ...n,
          data: { ...n.data, inputSchema: patchResult.updatedTargetSchema },
        };
      }
      return n;
    });

    const evaluated = reEvaluateEdges(nextNodes, state.edges);
    updateState({ nodes: nextNodes, edges: evaluated });

    // Trigger celebration confetti!
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#6366f1', '#38bdf8'],
      });
    } catch (_) {}
  }, []);

  const layoutPipeline = useCallback(() => {
    const g = new dagre.graphlib.Graph();
    g.setGraph({ rankdir: 'LR', nodesep: 70, ranksep: 120 });
    g.setDefaultEdgeLabel(() => ({}));

    state.nodes.forEach((node) => {
      g.setNode(node.id, { width: 320, height: 260 });
    });

    state.edges.forEach((edge) => {
      g.setEdge(edge.source, edge.target);
    });

    dagre.layout(g);

    const nextNodes = state.nodes.map((node) => {
      const nodeWithPosition = g.node(node.id);
      return {
        ...node,
        position: {
          x: nodeWithPosition.x - 160,
          y: nodeWithPosition.y - 130,
        },
      };
    });

    updateState({ nodes: nextNodes });
  }, []);

  const runSimulation = useCallback(async () => {
    updateState({ isSimulationRunning: true, simulationResult: null });

    const steps: SimulationStepResult[] = [];
    let isOverallSuccess = true;
    const startTime = Date.now();

    // Find root nodes (nodes without incoming edges)
    const targetSet = new Set(state.edges.map((e) => e.target));
    const rootNodes = state.nodes.filter((n) => !targetSet.has(n.id));

    // Linear chain execution for simulation
    const orderedNodes: PipelineNode[] = [];
    const visited = new Set<string>();

    function visit(nodeId: string) {
      if (visited.has(nodeId)) return;
      visited.add(nodeId);
      const node = state.nodes.find((n) => n.id === nodeId);
      if (node) orderedNodes.push(node);

      const outEdges = state.edges.filter((e) => e.source === nodeId);
      for (const edge of outEdges) {
        visit(edge.target);
      }
    }

    if (rootNodes.length > 0) {
      rootNodes.forEach((r) => visit(r.id));
    } else {
      state.nodes.forEach((n) => visit(n.id));
    }

    let previousOutputPayload: any = null;

    for (let i = 0; i < orderedNodes.length; i++) {
      const node = orderedNodes[i];

      // Visual pulse
      updateNodeData(node.id, { status: 'running' });
      await new Promise((res) => setTimeout(res, 400));

      const inputPayload = previousOutputPayload || generateMockPayload(node.data.inputSchema);
      const valErrors = validateDataAgainstSchema(inputPayload, node.data.inputSchema);

      const outputPayload = generateMockPayload(node.data.outputSchema);

      const stepPassed = valErrors.length === 0;
      if (!stepPassed) isOverallSuccess = false;

      updateNodeData(node.id, {
        status: stepPassed ? 'success' : 'error',
        lastExecutionError: stepPassed ? undefined : valErrors[0],
        sampleInput: inputPayload,
        sampleOutput: outputPayload,
      });

      steps.push({
        nodeId: node.id,
        nodeTitle: node.data.title,
        status: stepPassed ? 'passed' : 'failed',
        inputData: inputPayload,
        outputData: outputPayload,
        durationMs: 40 + Math.floor(Math.random() * 60),
        validationErrors: valErrors,
      });

      previousOutputPayload = outputPayload;
    }

    const totalDurationMs = Date.now() - startTime;
    const finalResult: SimulationRunResult = {
      success: isOverallSuccess,
      totalDurationMs,
      steps,
      timestamp: new Date().toLocaleTimeString(),
    };

    updateState({
      isSimulationRunning: false,
      simulationResult: finalResult,
      activeTab: 'simulation',
      isInspectOpen: true,
    });
  }, [updateNodeData]);

  const selectedNode = useMemo(
    () => state.nodes.find((n) => n.id === state.selectedNodeId) || null,
    [state.nodes, state.selectedNodeId]
  );

  const selectedEdge = useMemo(
    () => state.edges.find((e) => e.id === state.selectedEdgeId) || null,
    [state.edges, state.selectedEdgeId]
  );

  const contractStats = useMemo(() => {
    const total = state.edges.length;
    const valid = state.edges.filter((e) => e.data?.evaluation?.status === 'valid').length;
    const breaking = state.edges.filter((e) => e.data?.evaluation?.status === 'breaking').length;
    const lenient = state.edges.filter((e) => e.data?.evaluation?.status === 'lenient').length;
    return { total, valid, breaking, lenient };
  }, [state.edges]);

  return {
    nodes: state.nodes,
    edges: state.edges,
    selectedNode,
    selectedEdge,
    selectedNodeId: state.selectedNodeId,
    selectedEdgeId: state.selectedEdgeId,
    activePresetId: state.activePresetId,
    isSimulationRunning: state.isSimulationRunning,
    simulationResult: state.simulationResult,
    isInspectOpen: state.isInspectOpen,
    isPaletteOpen: state.isPaletteOpen,
    isExportOpen: state.isExportOpen,
    isReportOpen: state.isReportOpen,
    activeTab: state.activeTab,
    contractStats,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNode,
    setSelectedEdge,
    loadPreset,
    updateNodeData,
    updateNodeSchema,
    addNode,
    deleteNode,
    autoFixContract,
    layoutPipeline,
    runSimulation,
    setInspectOpen: (open: boolean) => updateState({ isInspectOpen: open }),
    setPaletteOpen: (open: boolean) => updateState({ isPaletteOpen: open }),
    setExportOpen: (open: boolean) => updateState({ isExportOpen: open }),
    setReportOpen: (open: boolean) => updateState({ isReportOpen: open }),
    setActiveTab: (tab: PipelineState['activeTab']) => updateState({ activeTab: tab }),
  };
}
