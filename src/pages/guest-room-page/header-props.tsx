import { MindMapNode } from "./mind-map-node";

export interface HeaderProps {
  roomId: string;
  onMindMap: (transcript: MindMapNode[]) => void;
  fetchRoomDataAndUpdate: any;
  roomObject: any;
}
