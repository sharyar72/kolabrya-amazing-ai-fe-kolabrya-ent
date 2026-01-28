import ReactFlow, { Background, ConnectionLineType, Controls } from "reactflow";
import React from "react";
import MindMapDiagram from "../mindMap/MindMap";

export const MindMap = (props: any) => {
  return (
    // <ReactFlow
    //     edges={props.edges}
    //     nodes={props.nodes}
    //     fitView
    //     connectionLineType={ConnectionLineType.SmoothStep}
    //     onNodesChange={props.onNodesChange}
    //     onEdgesChange={props.onEdgesChange}
    // >
    //     <Background />
    //     <Controls />
    // </ReactFlow>
    <MindMapDiagram mindmapData={props.mindmapData} />
  );
};
