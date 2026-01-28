import { createContext, useEffect, useState } from "react";
import "reactflow/dist/style.css";
import { socket } from "../common/socket";
import "../../App.css";
import { RoomProps } from "./room-props";
import { RoomSocketChild } from "./room-socket-child";
import { RoomService } from "../../services/roomservice";
import { RoomData } from "../../model/room.model";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import type { RootState } from "store/store";
import { updateSessionData } from "store/slices/session-slice";
import { dropMessages } from "utils/chat";
import { useParams } from "@reach/router";

//TODO: this whole page needs a CSS overhaul, the layout is messy

export const SocketContext = createContext({});

export const RoomPage = (props: RoomProps) => {
  const [roomObject, setRoomObject] = useState<RoomData | null>(null);
  const {ia} = useParams();
  
  const token = useAppSelector((state: RootState) => state.authReducer.value.token);

  // Best practice: Update socket token and reconnect on token change
  useEffect(() => {
    if (token) {
      (socket as any).auth.token = token;
      if (socket.connected) {
        socket.disconnect();
      }
      socket.connect();
    }
  }, [token]);

  useEffect(() => {
    // Remove socket.connect() from here to avoid double connection
    socket.on("connect", () => {
      socket.emit("ConnectSocket", {
        roomId: props.roomId,
        socketId: socket.id,
      });
    });

    return () => {
      socket.off("connect");
      socket.emit("discon", { socketId: socket.id });
      socket.disconnect();
      dropMessages()
    };
  }, [props.roomId]);

  const dispatch = useAppDispatch();

  const fetchRoomDataAndUpdate = () => {
    RoomService.GetRoomDataWithBot(props.roomId)
      .then((res) => {
        setRoomObject(res.data.body[0]);
        const botStatus = res.data.body[0]?.botStatus
        if(botStatus === "in_call_recording"){
          dispatch(updateSessionData({ beginSession: true }));
        }else if(botStatus == null) {
          dispatch(updateSessionData({ beginSession: true }));
        }else{
          dispatch(updateSessionData({ beginSession: false }));
        }
        // const isCallOngoing =
        // botStatus === "in_call_recording";

      })
      .catch((error) => {
        console.log(error);
      });
  };

  useEffect(() => {
    if (roomObject == null) {
      fetchRoomDataAndUpdate();
    }
  }, [roomObject]);


  // useEffect(()=>{
  //   dispatch(updateSessionData({ beginSession: true }));
  // },[])

  return (
    <SocketContext.Provider value={socket}>
      <RoomSocketChild
      className="step-1"
        {...props}
        ia={ia}
        roomObject={roomObject}
        fetchRoomDataAndUpdate={fetchRoomDataAndUpdate}
      />
    </SocketContext.Provider>
  );
};
