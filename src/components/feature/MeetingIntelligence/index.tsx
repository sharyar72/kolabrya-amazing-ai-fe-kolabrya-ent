import { Box, IconButton } from "@mui/material";
import Input from "components/form/Input";
import { SessionTypes } from "constants/common";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Message, MessageAuthor } from "types/meetings.types";
import styles from "./styles";
import { useMutation } from "@tanstack/react-query";
import { RoomService } from "services/roomservice";
import { NetworkError } from "types/network.types";

type MeetingIntelligenceProps = {
  sessionType?: SessionTypes;
  roomID: string;
};

type FormData = {
  message: string;
};

const MeetingIntelligence = ({
  sessionType = SessionTypes.ROOM,
  roomID,
}: MeetingIntelligenceProps) => {
  const isGuest = sessionType === SessionTypes.GUEST_ROOM;
  const ref = useRef<HTMLElement | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);

  const { reset, handleSubmit, control } = useForm<FormData>({
    defaultValues: {
      message: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (meetingIntelligenceObject: any) => {
      
      return RoomService.meetingIntelligence(meetingIntelligenceObject);
    },
    onSuccess: ({ data }: any) => {
     
      setMessages((messages) => [
        ...messages,
        { author: MessageAuthor.SERVER, content: data?.answer },
      ]);

      setTimeout(() => {
        if (ref?.current) {
          ref.current.scrollTop = ref.current.scrollTop + 1000;
        }
      }, 300);
    },
    onError: ({ response, message }: NetworkError) => {
      
    },
  });

  const handleSendMessage = (data: FormData) => {
    if (data.message) {
      onSend(data.message);
      reset({ message: "" });
      messages.length &&
        setTimeout(() => {
          if (ref?.current) {
            ref.current.scrollTop = ref.current.scrollTop + 1000;
          }
        }, 300);
    }
  };

  const onSend = (question: string) => {
    submitQuestion(question);
    setMessages((messages) => [
      ...messages,
      { author: MessageAuthor.USER, content: question },
    ]);
  };

  const submitQuestion = async (question: string) => {
    const objToSend = {
      roomID: roomID,
      query: question,
    };
    mutation.mutate(objToSend);
  };

  return (
    <Box
      sx={{
        ...styles.wrapper,
        pointerEvents: isGuest ? "none" : "auto",
      }}
      ref={ref}
    >
      <Box sx={styles.heading}>Meeting Intelligence</Box>
      <Box sx={styles.messages}>
        {messages
          // .slice(0)
          // .reverse()
          .map((message, idx) => (
            <Box
              sx={{
                ...styles.messageWrapper,
                backgroundColor:
                  message.author === MessageAuthor.SERVER
                    ? "custom.chatBg"
                    : "transparent",
              }}
            >
              <Box
                component="img"
                src="/svg/meeting-assistance.svg"
                sx={{
                  ...styles.icon,
                  opacity: message.author === MessageAuthor.SERVER ? 1 : 0,
                }}
              />
              <Box>{message.content}</Box>
            </Box>
          ))}
      </Box>
      <Box
        sx={styles.messageForm}
        component="form"
        onSubmit={handleSubmit(handleSendMessage)}
      >
        <Input
          control={control}
          name="message"
          label=""
          placeholder="Hello and welcome! Type your questions about meeting right here..."
          endAdornment={
            <IconButton type="submit">
              <Box component="img" src="/svg/send.svg"></Box>
            </IconButton>
          }
        />
      </Box>
    </Box>
  );
};

export default MeetingIntelligence;
