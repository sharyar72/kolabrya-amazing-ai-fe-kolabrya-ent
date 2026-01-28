import React, { useContext, useEffect, useState } from "react";
import { Socket } from "socket.io-client";
import { SocketContext } from "./room-page";
import { TranscriptComponentProps } from "./transcript-component-props";
import { MindMapNode } from "./mind-map-node";
import TranscriptionButton from "components/feature/TranscriptionButton";

export const TranscriptComponent = (props: TranscriptComponentProps) => {
  const socket = useContext(SocketContext) as Socket;

  useEffect(() => {
    socket.on("error", () => {
      console.log("Socket connection error error");
    });

    socket.on("mindmap", (payload: MindMapNode[]) => {
      props.onMindMap(payload);
    });
    socket.on("pong", (payload: string) => {

    });

    return () => {
      socket.off("error");
      socket.off("pong");

      socket.off("mindmap");
    };
  });

  return <TranscriptionButton isStarted disabled />;
};
