import React, { useEffect, useRef, useState } from "react";

type NodeData = {
  id: string;
  originalId?: string;
  label: string;
  type: string;
  details: {
    summary?: string;
    role?: string;
    statement?: string;
    notes?: string;
  };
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

type Props = {
  node: NodeData;
  depth: number;
  reportPosition: (id: string, rect: NodeRect) => void;
  toggleCollapse: () => void;
  openModal: () => void;
  offset: { x: number; y: number };
};

const COLORS = ["#fef9c3", "#dcfce7", "#e0f2fe", "#fee2e2", "#f3e8ff"];

export default function TreeNode({
  node,
  depth,
  reportPosition,
  toggleCollapse,
  openModal,
  offset,
}: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState(offset);
  const [dragging, setDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [hasDragged, setHasDragged] = useState(false);
  const clickTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => setPos(offset), [offset]);

  // --- Drag logic ---
  const onMouseDown = (e: React.MouseEvent) => {
    setDragging(true);
    setHasDragged(false);
    setDragOffset({ x: e.clientX - pos.x, y: e.clientY - pos.y });
    e.stopPropagation();
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!dragging) return;
    setPos({ x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y });
    setHasDragged(true);
  };

  const onMouseUp = () => setDragging(false);

  useEffect(() => {
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  });

  useEffect(() => {
    if (!ref.current) return;
    reportPosition(node.id, {
      x: pos.x,
      y: pos.y,
      width: ref.current.offsetWidth,
      height: ref.current.offsetHeight,
    });
  }, [pos, node.id, reportPosition]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasDragged) {
      setHasDragged(false);
      return;
    }
    if (clickTimeout.current) clearTimeout(clickTimeout.current);
    clickTimeout.current = setTimeout(() => openModal(), 200);
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (clickTimeout.current) {
      clearTimeout(clickTimeout.current);
      clickTimeout.current = null;
    }
    toggleCollapse();
  };

  const bgColor = COLORS[node.colorIndex ?? 0];

  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        left: pos.x,
        top: pos.y,
        cursor: dragging ? "grabbing" : "grab",
        zIndex: depth + 10,
        minWidth: 220,
      }}
      onMouseDown={onMouseDown}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    >
      <div
        style={{
          background: bgColor,
          border: "2px solid #999",
          borderRadius: "8px",
        }}
        className="p-3 shadow-md select-none"
      >
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className="text-xl">
              {node.type === "case"
                ? "📁"
                : node.type === "violation"
                ? "⚠️"
                : node.type === "group"
                ? "👥"
                : node.type === "person" || node.type === "complainant" || node.type === "respondent"
                ? "👤"
                : "📄"}
            </span>
            <span className="font-bold truncate">{node.label}</span>
          </div>
          {node._children && node._children.length > 0 && (
            <div className="text-sm font-bold bg-gray-200 px-1.5 py-0.5 rounded text-gray-600">
              {node.collapsed ? "+" : "-"}
            </div>
          )}
        </div>
        <div className="text-xs text-gray-700 opacity-80">{node.details?.role}</div>
      </div>
    </div>
  );
}
