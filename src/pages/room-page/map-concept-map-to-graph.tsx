import {GraphNode} from "./graph-node";
import {GraphEdge} from "./graph-edge";
import {MindMapNode} from "./mind-map-node";

export function mapConceptMapToGraph(mindmap: MindMapNode[]) {
    const nodes: GraphNode[] = [];
    const edges: GraphEdge[] = [];

    function traverse(node: MindMapNode) {
        if (!node) return;
        nodes.push({
            id: `${node.id}`,
            data: {label: node.text},
            position: {x: 0, y: 0},
        });
        let children = node?.children ?? [];
        if (children.length > 0) {
            for (const child of node.children ?? []) {
                edges.push({
                    source: `${node.id}`,
                    target: `${child.id}`,
                    id: `${node.id}-${child.id}`,
                    type: "smoothstep",
                    animated : true,
                });
                traverse(child);
            }
        }
    }

    mindmap.forEach((node) => {
        traverse(node);
    });

    return {nodes, edges};
}
