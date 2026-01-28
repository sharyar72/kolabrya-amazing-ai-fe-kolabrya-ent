import MeetingIntelligence from "components/feature/MeetingIntelligence";
import { useContext, useEffect, useState } from "react";
import { Socket } from "socket.io-client";
import { Message, MessageAuthor } from "types/meetings.types";
import { SocketContext } from "./historyDetailsPage";
import { SessionTypes } from "constants/common";

export const ChatComponent = (props: any) => {
  const socket = useContext(SocketContext) as Socket;
  const submitQuestion = (question: string) => {
    socket.emit("question", { question, roomId: props.roomId });
  };
  useEffect(() => {
    socket.on("answer", (payload) => {
      setMessages((messages) => [
        ...messages,
        { author: MessageAuthor.SERVER, content: payload.answer },
      ]);
    });
    return () => {
      socket.off("answer");
    };
  });

  const [messages, setMessages] = useState<Message[]>([]);

  return (
    <MeetingIntelligence
      roomID={props.roomId}
      sessionType={SessionTypes.ROOM}
      // messages={messages}
      // onSend={(question) => {
      //   submitQuestion(question);
      //   setMessages((messages) => [
      //     ...messages,
      //     { author: MessageAuthor.USER, content: question },
      //   ]);
      // }}
    />
  );
};
