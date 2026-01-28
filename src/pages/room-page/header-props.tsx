import { MindMapNode } from "./mind-map-node";

export interface HeaderProps {
  roomId: string;
  onMindMap: (transcript: MindMapNode[]) => void;
  fetchRoomDataAndUpdate: any;
  isActiveMeeting: boolean;
  onbulb : () => void
  bulb : boolean
  roomObject : any
  // onClose: () => void; 
}
