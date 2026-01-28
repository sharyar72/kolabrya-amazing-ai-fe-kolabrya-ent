import { useContext, useEffect, useState } from "react";
import { Socket } from "socket.io-client";
import { SocketContext } from "./room-page";
import { TranscriptComponentProps } from "./transcript-component-props";
import { MindMapNode } from "./mind-map-node";
import Dialog from "@mui/material/Dialog";
import { Backdrop, Box, CircularProgress, Typography } from "@mui/material";
import { useParams } from "@reach/router";
import TranscriptionButton from "components/feature/TranscriptionButton";
import { UserService } from "../../services/userservice";
import SummaryModal from "components/common/SummaryModal";

export const TranscriptComponent = (props: TranscriptComponentProps) => {
  const [stream, setStream] = useState<MediaStream>();
  const socket = useContext(SocketContext) as Socket;
  const [transcriptLength, setTranscriptLength] = useState(0);
  const [timerInterval, setTimerInterval] = useState<any>();
  const [summaryModal, setSummaryModal] = useState<boolean>(false);
  useEffect(() => {
    socket.on("error", () => {
     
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

  const startRecording = () => {
   
    setTimerInterval(
      setInterval(() => {
        const x = Math.floor(Math.random() * (50000 - 1 + 1)) + 1;
        socket.emit("ping", {
          roomId: props.roomId,
          socketId: socket.id,
          randomNumber: x,
        });
       
        // get transcription after 10 seconds
      }, 10000)
    );
  };

  const stopRecording = () => {
    // stream!.getTracks().forEach((track) => track.stop());
    setIsRecording(false);
    clearInterval(timerInterval);
    socket.emit("stop-transcript", {
      roomId: props.roomId,
      token: UserService.GetAccessToken(),
    });
    // window.location.reload()
    
    getFinalSummaryData();
  };

  const getFinalSummaryData = () => {
   
    setSummaryLoader(true);
    socket.on("FinalSummary-item", (finalSummary: any) => {
   
      setFinalSummaryData(finalSummary);
      setSummaryLoader(false);
      setSummaryModal(true);

      socket.off("FinalSummary-item", () => {
        
      });
    });
  };

  const [isRecording, setIsRecording] = useState(false);

  const formatRecordingDuration = (seconds: number): string => {
    return new Date(seconds * 1000).toISOString().slice(11, 19);
  };

  const { roomId } = useParams();
  const [summaryLoader, setSummaryLoader] = useState(false);
  const [finalSummaryData, setFinalSummaryData] = useState<any>("");

  return (
    <>
      <TranscriptionButton
        onEnd={stopRecording}
        onPause={stopRecording}
        onPlay={startRecording}
        onStart={startRecording}
        isActiveSession={props.isActiveMeeting}
      />
      <Box sx={{ zIndex: 100 }}>
        <Backdrop
          open={summaryLoader}
          sx={{
            flexDirection: "column",
          }}
        >
          <CircularProgress color="inherit" sx={{ color: "white" }} />
          <p className="text-white">
            Almost there! Your detailed summary is being crafted
          </p>
        </Backdrop>
      </Box>
      <Dialog
        open={summaryModal}
        // container={() => document.getElementById("summary-modal")}
        sx={{
          ".MuiPaper-root": {
            background: "white",
            boxShadow: "none",
          },
        }}
      >
        <SummaryModal
          finalSummary={finalSummaryData}
          setFinalSummaryData={setFinalSummaryData}
          open={summaryModal}
          setOpen={setSummaryModal}
          modalHeading="Meeting summary will be emailed to you shortly"
          botID={props.roomId}
          isEditAble={true}
        />
      </Dialog>
    </>
  );
};

// const SummaryModal = ({ setSummaryModal, finalSummary }: any) => {
//   return (
//     <Box
//       sx={{
//         width: "60vw",
//         height: "80vh",
//         padding: "35px",
//         position: "relative",
//         overflow: "hidden",
//       }}
//     >
//       <Box
//         component={"h2"}
//         className={"closeIconBtn"}
//         onClick={() => setSummaryModal(false)}
//       >
//         X
//       </Box>
//       <Box
//         sx={{
//           height: "75vh",
//           padding: "35px",
//           background: "white",
//         }}
//       >
//         <Box>
//           <Typography variant="h4" className={"summaryModalHeading"}>
//             Meeting summary will be emailed to you shortly
//           </Typography>
//         </Box>
//         <Box
//           sx={{
//             marginTop: "20px",
//             overflowY: "auto",
//             py: "20px",
//             pr: "10px",
//             mr: "-10px",
//             height: "90%",
//             // revert all the style override of basic html
//             "& *": {
//               all: "revert",
//             },
//           }}
//         
//         >{UserInput(finalSummary)}</Box>
//       </Box>
//     </Box>
//   );
// };
