import React, { JSX, useCallback, useEffect, useRef, useState } from "react";
import TreeNode from "./TreeNode";
import { HttpService } from "services/httpservice";

// Types
type NodeData = {
  id: string;
  originalId?: string; // backend id
  label: string;
  type: string;
  details: {
    summary?: string;
    role?: string;
    statement?: string;
    notes?: string;
  };
  children?: string[];
  _children?: NodeData[];
  collapsed?: boolean;
  colorIndex?: number;
};

type NodeRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

interface InteractiveMapProps {
  id: string;
}

const COLORS = ["#fef9c3", "#dcfce7", "#e0f2fe", "#fee2e2", "#f3e8ff"];

const TreeArea: React.FC<InteractiveMapProps> = ({ id }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [nodes, setNodes] = useState<NodeData[]>([]);
  const [positions, setPositions] = useState<Map<string, NodeRect>>(new Map());
  const [modalNode, setModalNode] = useState<NodeData | null>(null);

  // --- Build tree with cloned instances ---
  const buildTree = (nodesData: any[]): NodeData[] => {
    const nodeMap = new Map(nodesData.map((n) => [n.id, { ...n, collapsed: true }]));

    const cloneNode = (nodeId: string, colorIndex: number, suffix = ""): NodeData => {
      const original = nodeMap.get(nodeId)!;
      const newNode: NodeData = {
        ...original,
        _children: [],
        colorIndex,
        id: original.id + suffix, // unique per instance
        originalId: original.id,
      };

      if (original.children?.length) {
        newNode._children = original.children.map((cid : any, idx : any) =>
          cloneNode(cid, (colorIndex + idx + 1) % COLORS.length, suffix + "-" + idx)
        );
      }
      return newNode;
    };

    const childIds = new Set(nodesData.flatMap((n) => n.children || []));
    const rootNode = nodesData.find((n) => !childIds.has(n.id));
    return rootNode ? [cloneNode(rootNode.id, 0)] : [];
  };

  // --- Fetch API data ---
  useEffect(() => {
    const getData = async () => {
      try {
        const response = await HttpService.CoreApiGet(`intelligent-map/${id}`);
        const apiData = response?.data?.body[0]?.response;

        if (!apiData?.nodes || apiData.nodes.length === 0) return;
        const tree = buildTree(apiData.nodes);
        setNodes(tree);
      } catch (error) {
        console.error("Error fetching tree data", error);
      }
    };

    getData();
  }, [id]);

  const reportPosition = useCallback((id: string, rect: NodeRect) => {
    setPositions((prev) => new Map(prev.set(id, rect)));
  }, []);

  const toggleCollapse = (node: NodeData) => {
    node.collapsed = !node.collapsed;
    setNodes([...nodes]);
  };

  const openModal = (node: NodeData) => {
    setModalNode(node);
  };

  // --- Render tree recursively ---
  const renderTree = (
    node: NodeData,
    depth = 0,
    offsetX = 0,
    offsetY = 0
  ): JSX.Element[] => {
    const elements: JSX.Element[] = [];
    elements.push(
      <TreeNode
        key={node.id}
        node={node}
        depth={depth}
        reportPosition={reportPosition}
        toggleCollapse={() => toggleCollapse(node)}
        openModal={() => openModal(node)}
        offset={{ x: offsetX, y: offsetY }}
      />
    );

    if (!node.collapsed && node._children?.length) {
      const H_SPACING = 300;
      const V_SPACING = 170;
      const startX = offsetX - (node._children.length - 1) * (H_SPACING / 2);
      node._children.forEach((child, i) => {
        const childX = startX + i * H_SPACING;
        const childY = offsetY + V_SPACING;
        elements.push(...renderTree(child, depth + 1, childX, childY));
      });
    }
    return elements;
  };

  // --- Render connections ---
  const renderConnections = () => {
    const lines: JSX.Element[] = [];
    const drawn = new Set<string>();

    const findPairs = (node: NodeData) => {
      if (drawn.has(node.id) || !node._children || node.collapsed) return;
      drawn.add(node.id);
      const parentRect = positions.get(node.id);
      if (!parentRect) return;
      const pX = parentRect.x + parentRect.width / 2;
      const pY = parentRect.y + parentRect.height;

      node._children.forEach((child) => {
        const childRect = positions.get(child.id);
        if (!childRect) return;
        const cX = childRect.x + childRect.width / 2;
        const cY = childRect.y;
        lines.push(
          <path
            key={`${node.id}-${child.id}`}
            d={`M ${pX} ${pY} L ${cX} ${cY}`}
            stroke="#c7c7c7"
            strokeWidth={2}
            fill="none"
          />
        );
        findPairs(child);
      });
    };

    nodes.forEach(findPairs);
    return lines;
  };

  const initialOffsetX = containerRef.current
    ? containerRef.current.clientWidth / 2 - 120
    : 400;

  return (
    <div
      className="w-full h-[100vh] bg-[#f7f7f9] overflow-auto relative"
      ref={containerRef}
    >
      <svg
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          zIndex: 1,
          pointerEvents: "none",
        }}
      >
        {renderConnections()}
      </svg>

      {nodes.map((node) => renderTree(node, 0, initialOffsetX, 40))}

      {modalNode && (
        <div
          onClick={() => setModalNode(null)}
          className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white p-6 rounded-lg max-w-md w-full shadow-lg"
          >
            <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
              <span className="text-2xl">
                {modalNode.type === "case"
                  ? "📁"
                  : modalNode.type === "violation"
                  ? "⚠️"
                  : modalNode.type === "group"
                  ? "👥"
                  : modalNode.type === "person" || modalNode.type === "complainant" || modalNode.type === "respondent"
                  ? "👤"
                  : "📄"}
              </span>
              {modalNode.label}
            </h2>
            <p className="text-gray-700">{modalNode.details?.summary}</p>
            <button
              onClick={() => setModalNode(null)}
              className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TreeArea;
