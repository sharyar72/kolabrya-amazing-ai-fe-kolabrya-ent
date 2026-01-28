import { createContext, useEffect, useState } from "react";
import "reactflow/dist/style.css";
import { socket } from "../common/socket";
import "../../App.css";
import { RoomProps } from "./room-props";
import { RoomSocketChild } from "./room-socket-child";
import { RoomService } from "../../services/roomservice";
import { RoomData } from "../../model/room.model";
import { useAppDispatch } from "store/store-hooks";
import { updateSessionData } from "store/slices/session-slice";


//TODO: this whole page needs a CSS overhaul, the layout is messy

export const SocketContext = createContext({});

export const HistoryDetailPage = (props: RoomProps) => {
  const [roomObject, setRoomObject] = useState<RoomData | null>(null);
  const [isLoading,setIsLoading] = useState(false)
  const dispatch = useAppDispatch();
 
  const fetchRoomDataAndUpdate = async () => {
    try {
      // Fetch room data
      const res = await RoomService.GetRoomDataWithBot(props.roomId);
      const roomData = res.data.body[0];
      
  
      // Check transcript status
      if (roomData?.transcriptStatus === 1) {
        setRoomObject(roomData);

        setIsLoading(false); // Stop loader
        return; // Stop further execution
      }
  
      // If transcript status is not ready, poll again in 15 seconds
      if (roomData?.transcriptStatus === 0 || roomData?.transcriptStatus === undefined) {

        // Poll again after 15 seconds
        setTimeout(fetchRoomDataAndUpdate, 15000);
      }
  
      // Check bot call status and update Redux
      const isCallOngoing = roomData?.botStatus === "in_call_recording";
      dispatch(updateSessionData({ beginSession: isCallOngoing }));
    } catch (error) {
      console.error("Error fetching room data:", error);
      setIsLoading(false); // Stop loader on error
    }
  };
  
  const handleFetchRoomData = () => {
    if (!isLoading && roomObject?.transcriptStatus !== 1) {
      setIsLoading(true); // Start loader
      fetchRoomDataAndUpdate(); // Initial API call
    }
    else{
      setIsLoading(false)
    }
  };
  
  useEffect(() => {
    if (!roomObject || roomObject?.transcriptStatus !== 1) {
      handleFetchRoomData(); // Trigger the API call if transcriptStatus is not 1
    }
  }, []); // Empty dependency array ensures this effect runs only once when the component mounts
  // Dependencies array ensures this effect is only run when `roomObject` changes
  
  
  
  return (
    <SocketContext.Provider value={socket}>
      <RoomSocketChild
        {...props}
        roomObject={roomObject}
        
        fetchRoomDataAndUpdate={fetchRoomDataAndUpdate}
        isLoading={isLoading}
      />
    </SocketContext.Provider>
  );
};
