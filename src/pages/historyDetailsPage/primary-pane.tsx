import React, { useEffect, useRef, useState } from "react";
import { socket } from "../common/socket";
import { MindMap } from "./mind-map";
import { ListOfTasks } from "./list-of-tasks";
import { Summary } from "./summary";
import { Box, Dialog, Typography } from "@mui/material";
import parse from "html-react-parser";
import { Styles } from "types/common.types";
import LiveMeetingInsight from "components/feature/LiveMeetingInsight";
import { KanbanDataModel } from "components/feature/LiveMeetingInsight/data";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import FullscreenExitIcon from "@mui/icons-material/FullscreenExit";
import { ChatComponent } from "./chat-component";
import { Chart } from "react-google-charts";
import EditIcon from '@mui/icons-material/Edit';
import MeetingCoach from "components/feature/MeetingCoach";
import { ParseMeetingCoachData } from "utils/functions";
import ReactQuill from "react-quill";
import { HttpService } from "services/httpservice";
import ReactMarkdown from 'react-markdown';
import { toast } from "react-toastify";
import colors from "styles/color";
import UserInput from "components/userInput/userInput";
import DashboardLayoutCard from "components/common/DashboardLayoutCard/dashboard-layout-cards";
import ProgressBar from "components/common/progressBar";
import TranscriptAudio from "components/common/TranscriptAudio/transcript-audio";

export const PrimaryPane = (props: any) => {
  const [isEdit, setIsEdit] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [alignedWords, setAlignedWords] = useState([]);
  const [videoSrc, setVideoSrc] = useState("");
  const [enableMedia, setEnableMedia] = useState(false);
  const [currentWordIndex, setCurrentWordIndex] = useState(-1);

  const [editValue, setEditValue] = useState<string>();
  const [tab, setTab] = useState("Transcript");
  const [transcript, setTranscript] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [summary, setSummary] = useState("");
  const [currentWord, setCurrentWord] = useState("");
  const [openMindMapModal, setOpenMindMapModal] = useState<boolean>(false);
  const [participationLevelChart, setParticipationLevelChart] = useState<any>("");
  const [participationLevelHtml, setParticipationLevelHtml] = useState<any>("");

  useEffect(() => {
    socket.on("summary", (payload) => {
      setSummary(payload);
    });
  }, []);

  const editingValue = (value: string) => {
    setEditValue(value);
  };

  useEffect(() => {
    if (props.dbSummary) {
      setSummary(props.dbSummary);
    }
    if (props.dbTranscript) {
      setTranscript(props.dbTranscript);
    }
  }, [props.dbSummary, props.dbTranscript]);

  useEffect(() => {
    if (!props?.roomObject) return;

    const { coreTranscript, botId, enableMedia ,videoUrl} = props.roomObject;

    if (coreTranscript && Array.isArray(coreTranscript)) {
      const flattenedWords: any = coreTranscript.flatMap((segment: any) => segment.words);
      if (flattenedWords.length > 0) {
        setAlignedWords(flattenedWords);
      }
    }
    if (botId) {
      setVideoSrc(videoUrl);
    }
    setEnableMedia(enableMedia || false);
  }, [props.roomObject]);

  const openEdit = () => {
    setEditValue(transcript);
    setIsEdit(true);
  };

  const updateTranscript = async () => {
    try {
      setEditLoading(true);
      const response = await HttpService.CoreApiPost('rooms/update/transcript', {
        botId: props?.roomId,
        transcript: editValue
      });
      toast.success(response?.data?.body?.message);
      setEditLoading(false);
      setIsEdit(false);
      props?.fetchRoomDataAndUpdate();
    } catch (error) {
      setEditLoading(false);
    }
  };

  return (
   <Box >
     <DashboardLayoutCard
      caseLibrary={true}
      buttonContent={
        <Box sx={{ display: "flex", gap: 1 }}>
          <EditIcon onClick={openEdit} className="cursor-pointer text-white" />
          <FullscreenIcon onClick={() => setOpenMindMapModal(true)} className="cursor-pointer text-white" />
        </Box>
      }
      height={80}
      title="Transcript"
    >
      {!props?.loadingTranscript ? (
        <div className="flex flex-col">
          {/* Tab control (if needed in future) */}

          {/* Transcript Content */}
          <div >
            {tab === "Transcript" && (
              <div>
                {/* 🧠 Transcript Display */}
                <div className="h-full">
                  {/* ✅ FIXED: Removed overflow-auto/relative from here */}
                  <div className="h-full">
                    {/* Optional: if you still want scrolling in a controlled box */}
                    <div 
                    // className="overflow-auto" style={{ maxHeight: 'calc(100vh - 200px)' }}
                    >

                      <TranscriptAudio
                        closeEditing={() => setIsEdit(false)}
                        editLoading={editLoading}
                        editValue={editValue}
                        isEdit={isEdit}
                        updateTranscript={updateTranscript}
                        editingValue={editingValue}
                        userInput={transcript}
                        videoUrl={videoSrc}
                        alignedTranscript={alignedWords}
                        enableMedia={enableMedia}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Dialog for Mind Map / Other Tabs */}
          <Dialog
            open={openMindMapModal}
            sx={{ ".MuiPaper-root": { background: "white", boxShadow: "none" } }}
          >
            <Box
              sx={{
                width: "90vw",
                height: "90vh",
                padding: "35px",
                position: "relative",
                overflow: "hidden"
              }}
            >
              <Box className="w-full flex justify-between items-center">
                <Box sx={styles.tabButtonSelected2}>{tab}</Box>
                <FullscreenExitIcon onClick={() => setOpenMindMapModal(false)} className="cursor-pointer" />
              </Box>
              <div>
                <UserInput userInput={transcript} />
              </div>
            </Box>
          </Dialog>
        </div>
      ) : (
        <Box sx={{ padding: "15px" }}>
          <Typography sx={{ fontSize: 16, color: 'black' }}>
            Transcript is Generating
          </Typography>
          <ProgressBar />
        </Box>
      )}
    </DashboardLayoutCard>
   </Box>
  );
};

const styles: Styles = {
  tabButtonWrapper: {
    display: "flex",
    p: "15px",
    gap: "15px",
    alignItems: "baseline",
    position: "sticky",
    top: 0,
  },
  tabButton: {
    color: "textColor.light",
    fontSize: "16px",
    fontWeight: 600,
    letterSpacing: "-0.8px",
    cursor: "pointer",
  },
  tabButtonSelected: {
    color: "textColor.dark",
    fontSize: "16px",
    fontWeight: 600,
    letterSpacing: " -1.1px",
    cursor: "default",
  },
  tabButtonSelected2: {
    color: "textColor.dark",
    fontSize: "22px",
    fontWeight: 600,
    letterSpacing: " -1.1px",
    cursor: "default",
  },
};
