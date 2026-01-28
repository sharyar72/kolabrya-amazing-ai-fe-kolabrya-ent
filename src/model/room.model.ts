export interface Room {
  id: string;
  name: string;
  body: {
    id: string;
  };
}

export interface RoomData {
  roomId: number;
  roomUuid: string;
  userId: number;
  transcript: string | null;
  unMappedLength: number | null;
  mappedLength: number | null;
  actionItem: string | null;
  botStatus: "in_call_recording" | "done";
  meetingLink: string;
  title: string;
  agenda: string | null;
  otherContext: string | null;
  recordingUrl: string | null;
  summary: string | null;
  mindMap: string | null;
  botName: string;
  botId: string;
  jsonResponse: string;
  createdAt: string;
  updatedAt: string;
  finalSummary: string;
  plan : string;
  description : string;
  price : number;
  currency : string;
  stripeId : string;
  features : any ;
  transcriptStatus : any ; 
 }

export interface ApiResponse {
  code: number;
  codeMessage: string;
  message: string;
  body: RoomData[];
}
