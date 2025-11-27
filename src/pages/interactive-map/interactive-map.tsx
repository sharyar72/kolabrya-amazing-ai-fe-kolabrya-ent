import React, { useState, useMemo } from "react";
import Tree from "react-d3-tree";
import Modal from "react-modal";
// @ts-ignore
import { step as stepPath } from 'd3-shape'; // Line path ke liye d3-shape se step function use karein
import { line, curveStep } from "d3-shape";
import TreeLayout from "./TreeLayout";
import TreeArea from "./TreeLayout";
import DocumentNavbar from "layout/CaseLibraryDashboard";
import { GetDashboardMenuItems } from "components/Menu-Items/menu-items";
import { useParams } from "@reach/router";

Modal.setAppElement("#root");

interface NodeDetails {
  summary: string;
  role: string;
  statement: string;
  notes: string;
}

interface NodeData {
  id: string;
  label: string;
  type: string;
  details: NodeDetails;
  children: string[];
}

// --- Data Definition (Aapka JSON Data) ---
const data: NodeData[] = [
  {
    id: "case_001",
    label: "Workplace Harassment Investigation",
    type: "case",
    details: {
      summary: "Investigation into allegations of harassment at the company.",
      role: "",
      statement: "",
      notes: "",
    },
    children: ["complainant_001", "respondent_001", "allegation_001"],
  },
  {
    id: "complainant_001",
    label: "Alice Smith",
    type: "complainant",
    details: {
      summary: "Employee who filed the complaint.",
      role: "complainant",
      statement: "I experienced unwelcome comments and behavior from my supervisor.",
      notes: "",
    },
    children: ["statement_001"],
  },
  {
    id: "respondent_001",
    label: "Bob Johnson",
    type: "respondent",
    details: {
      summary: "Supervisor accused of harassment.",
      role: "respondent",
      statement: "I did not intend to offend or harass anyone.",
      notes: "",
    },
    children: ["statement_002"],
  },
  {
    id: "allegation_001",
    label: "Allegation: Verbal Harassment",
    type: "allegation",
    details: {
      summary: "Allegation of inappropriate comments made by Bob Johnson towards Alice Smith.",
      role: "",
      statement: "",
      notes: "",
    },
    children: ["evidence_001", "violation_001"],
  },
  {
    id: "evidence_001",
    label: "Email Correspondence",
    type: "evidence",
    details: {
      summary: "Email thread containing potentially harassing language.",
      role: "",
      statement: "",
      notes: "Collected during the investigation.",
    },
    children: [],
  },
  {
    id: "violation_001",
    label: "Company Policy Violation",
    type: "violation",
    details: {
      summary: "Potential violation of company code of conduct.",
      role: "",
      statement: "",
      notes: "Review required by HR.",
    },
    children: [],
  },
  {
    id: "statement_001",
    label: "Alice's Statement",
    type: "statement",
    details: {
      summary: "Complainant's detailed recollection of incidents.",
      role: "complainant",
      statement: "Bob made unwelcome comments during staff meetings.",
      notes: "",
    },
    children: [],
  },
  {
    id: "statement_002",
    label: "Bob's Statement",
    type: "statement",
    details: {
      summary: "Respondent's defense and explanation.",
      role: "respondent",
      statement: "Comments were intended as jokes, not harassment.",
      notes: "",
    },
    children: [],
  },
];

// --- Node Colors (Image ke mutabiq) ---
const nodeColors: Record<string, string> = {
  case: "#F7C873",        // Yellow (Root Incident)
  complainant: "#B28DFF",  // Purple (Party)
  respondent: "#B28DFF",  // Purple (Party)
  allegation: "#E8A2A2",    // Red (Alert)
  violation: "#FF6B6B",     // Red (Alert)
  evidence: "#89CFF0",      // Blue (Detail)
  statement: "#89CFF0",     // Blue (Detail)
};

// Data ko react-d3-tree ke format mein badalne ka function
const transformData = (flatData: NodeData[]) => {
  const dataMap = new Map(flatData.map((node) => [node.id, { ...node }]));

  const buildTree = (nodeId: string): any => { // Return type ko any rakha hai taake library ke structure se match ho
    const node = dataMap.get(nodeId);
    if (!node) return null;

    const children = node.children
      .map(buildTree)
      .filter((child) => child !== null);

    return {
      name: node.label,
      attributes: {
        id: node.id,
        type: node.type,
      },
      details: node.details,
      children: children.length > 0 ? children : [],
    };
  };

  return buildTree("case_001");
};

// Custom node element jo style aur click handle karega
const renderCustomNodeElement = (rd3tProps: any) => {
  const { nodeDatum, toggleNode } = rd3tProps;
  const type = nodeDatum.attributes?.type;
  const color = nodeColors[type] || "#grey";

  // Node ke details ko nikalnay ke liye function (click ke liye)
  const handleNodeClick = (e: React.MouseEvent) => {
    // Double-click ko expand/collapse ke liye use karein
    if (e.detail === 2) {
      toggleNode();
    }
    // Single-click ko modal ke liye use karein
    else {
      if (nodeDatum.details) {
        // Iss function ko access karne ke liye hum isse parent component mein bejhenge
        // Lekin for the sake of working code, hum click logic ko yahan se hata kar 
        // onNodeClick prop mein daalenge jaisa ke neeche kiya gaya hai.
      }
    }
  };

  return (
    <g onClick={handleNodeClick}>
      {/* Collapse/Expand button (circle) */}
      {nodeDatum.children && (
        <circle
          r={12}
          fill="#555"
          cx={0}
          cy={-30}
        />
      )}

      {/* Custom Node Rect */}
      <rect
        width={220}
        height={60}
        x={-110}
        y={-10}
        fill={color}
        strokeWidth={2}
        stroke="rgba(0,0,0,0.15)"
        rx={12}
      />

      {/* Node Text */}
      <text
        fill="#222"
        stroke="none"
        fontSize={14}
        fontWeight={500}
        textAnchor="middle"
        y={25}
      >
        {nodeDatum.name}
      </text>
    </g>
  );
};

const customPathFunc = (
  link: { source: { x: number; y: number }; target: { x: number; y: number } },
  orientation: "vertical" | "horizontal"
): string => {
  const start = link.source;
  const end = link.target;

  const generator = line<{ x: number; y: number }>()
    .x((d) => d.x)
    .y((d) => d.y)
    .curve(curveStep); // ✅ Correct usage

  const path = generator([
    { x: start.x, y: start.y },
    { x: start.x, y: start.y + 70 },
    { x: end.x, y: end.y - 70 },
    { x: end.x, y: end.y },
  ]);

  return path || "";
};


const InteractiveMap: React.FC = () => {
  const [modalData, setModalData] = useState<NodeDetails | null>(null);
  const {caseuuid } = useParams();

  const treeData = useMemo(() => transformData(data), [data]);

  // Yeh function Modal kholay ga
  const handleNodeClick = (node: any) => {
    if (node.details) {
      setModalData(node.details);
    }
    // Note: Expand/Collapse ab Custom Node Element mein double-click se hoga
  };

  if (!treeData) {
    return <div>Loading data...</div>;
  }

  return (
    <DocumentNavbar menuItems={GetDashboardMenuItems()}>
      <TreeArea id={caseuuid}/>
    
    </DocumentNavbar>
  );
};

export default InteractiveMap;