import { describe, expect, it } from 'vitest';
import {
  GRAPH_PRESETS,
  generateRandomGraph,
  validateGraphJson,
} from '../graph/presets';

describe('Graph Presets & Validation', () => {
  it('provides all 7 required graph presets with valid source and destination', () => {
    expect(GRAPH_PRESETS.length).toBe(7);
    for (const preset of GRAPH_PRESETS) {
      const nodeIds = new Set(preset.graph.nodes.map((n) => n.id));
      expect(nodeIds.has(preset.defaultSource)).toBe(true);
      expect(nodeIds.has(preset.defaultDestination)).toBe(true);
      for (const edge of preset.graph.edges) {
        expect(nodeIds.has(edge.from)).toBe(true);
        expect(nodeIds.has(edge.to)).toBe(true);
      }
    }
  });

  it('validates well-formed graph JSON and rejects malformed payloads', () => {
    const valid = validateGraphJson(GRAPH_PRESETS[0].graph);
    expect(valid.valid).toBe(true);

    const dupNode = validateGraphJson({
      directed: false,
      nodes: [
        { id: 'A', label: 'A', x: 10, y: 10 },
        { id: 'A', label: 'A', x: 20, y: 20 },
      ],
      edges: [],
    });
    expect(dupNode.valid).toBe(false);

    const badEdgeRef = validateGraphJson({
      directed: true,
      nodes: [{ id: 'A', label: 'A', x: 10, y: 10 }],
      edges: [{ id: 'e1', from: 'A', to: 'Z', weight: 5 }],
    });
    expect(badEdgeRef.valid).toBe(false);
  });

  it('generates random graphs with expected vertex counts', () => {
    const g = generateRandomGraph(6, 0.5, true, false);
    expect(g.nodes.length).toBe(6);
    expect(g.directed).toBe(true);
  });
});
