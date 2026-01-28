import { RoomData } from "../../model/room.model";

export interface RoomProps {
  roomId: string;
  path: string;
  roomObject: RoomData;
  botId : string 
}
