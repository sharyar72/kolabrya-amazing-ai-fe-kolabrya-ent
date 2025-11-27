import { Excalidraw } from "@excalidraw/excalidraw";
import { ExcalidrawAPIRefValue } from "@excalidraw/excalidraw/types/types";
import { Box } from "@mui/material";
import { socket } from "pages/common/socket";
import React, { useState, useRef, useEffect } from "react";
import { UserService } from "services/userservice";

const WhiteBoard = ({ roomId, whiteBoardData, setWhiteBoardData }: any) => {
  const excalidrawRef = useRef<ExcalidrawAPIRefValue>({});

  socket.on("client-broadcast", (boardData: any) => {
    if (!excalidrawRef) return;

    excalidrawRef.current.readyPromise?.then((board) => {
      board.updateScene({ elements: boardData });
    });
  });

  const handleUpdate = (pointerData: any) => {
    excalidrawRef.current.readyPromise?.then((board) => {
      let payload = board.getSceneElements();
      if (!payload || payload.length === 0) return;
     
      setWhiteBoardData(payload);
      // console.log("bodytoSend white", {
      //   roomId: roomId,
      //   payload,
      //   socketId: socket.id,
      //   token: UserService.GetAccessToken(),
      // });
      socket.emit("whiteboard-updated", {
        roomId: roomId,
        payload,
        socketId: socket.id,
        token: UserService.GetAccessToken(),
      });
    });
  };

  useEffect(() => {
    excalidrawRef.current.readyPromise?.then((board) => {
      board.updateScene({ elements: whiteBoardData });
    });
  }, [whiteBoardData]);


  return (
    <Excalidraw
      ref={excalidrawRef}

      onPointerUpdate={handleUpdate}
      initialData={{
        elements: whiteBoardData,
      }}

    />
  );
};

export default WhiteBoard;