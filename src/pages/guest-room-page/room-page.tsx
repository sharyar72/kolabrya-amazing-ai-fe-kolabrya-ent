import React, { createContext, useEffect, useState } from "react";
import "reactflow/dist/style.css";
import { socket } from "../common/socket";
import "../../App.css";
import { RoomProps } from "./room-props";
import { RoomSocketChild } from "./room-socket-child";
import { RoomService } from "../../services/roomservice";
import { RoomData } from "../../model/room.model";
import { dropMessages } from "react-chat-widget";

//TODO: this whole page needs a CSS overhaul, the layout is messy

export const SocketContext = createContext({});

export const GuestRoomPage = (props: RoomProps) => {
  const [roomObject, setRoomObject] = useState<RoomData | null>(null);

  useEffect(() => {
    socket.connect();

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
  });
  const fetchRoomDataAndUpdate = () => {

    RoomService.GetRoomDataWithBot(props.roomId)
      .then((res) => {

        setRoomObject(res.data.body[0]);
      })
      .catch((error) => {
        console.log(error);
      });
  };
  useEffect(() => {
    if (roomObject === null) {
      fetchRoomDataAndUpdate();
    }
  }, [roomObject]);
  return (
    <SocketContext.Provider value={socket}>
      <RoomSocketChild
        {...props}
        roomObject={roomObject}
        fetchRoomDataAndUpdate={fetchRoomDataAndUpdate}
      />
    </SocketContext.Provider>
  );
};
