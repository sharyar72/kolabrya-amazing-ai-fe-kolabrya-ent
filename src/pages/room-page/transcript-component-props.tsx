import { MindMapNode } from "./mind-map-node";

export interface TranscriptComponentProps {
  roomId: string;
  onMindMap: (transcript: MindMapNode[]) => void;
  fetchRoomDataAndUpdate: any;
  isActiveMeeting: boolean
}
