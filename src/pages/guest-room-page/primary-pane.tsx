import React, { useEffect, useRef, useState } from "react";
import { socket } from "../common/socket";
import { MindMap } from "./mind-map";
import { ListOfTasks } from "./list-of-tasks";
import { Summary } from "./summary";
import { Box } from "@mui/material";
import { Styles } from "types/common.types";
import LiveMeetingInsight from "components/feature/LiveMeetingInsight";
import { KanbanDataModel } from "components/feature/LiveMeetingInsight/data";
import MindMapMaxView from "components/common/MindMapMaxView";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import { RefObject } from "@fullcalendar/core/preact";

export const PrimaryPane = (props: any) => {
  enum Tab {
    // MindMap = "Live Meeting Map",
    // ListOfTasks = "List of Tasks",
    // Summary = "Summary",
    Transcript = "Transcript",
    // LiveMeetingInsight = "Live Meeting Insight",
  }
  const [openMindMapModal, setOpenMindMapModal] = useState<boolean>(false);
  const [tab, setTab] = useState(Tab.Transcript);
  const [actionItems, setActionItems] = useState();
  const [transcript, setTranscript] = useState("");
  const [summary, setSummary] = useState("");
  const loadingRef: RefObject<HTMLDivElement> = useRef(null);

  useEffect(() => {
    // socket.on("action-item", (payload) => {
    //   //   console.log("got action items:", payload);
    //   setActionItems(payload);
    // });
    socket.on("transcript", (message) => {
      const transcript = message;
      setTranscript((old) => transcript);
    });
    return () => {
      // socket.off("action-item");
      socket.off("summary");
      socket.off("transcript");
    };
  }, []);
  useEffect(() => {
    socket.on("summary", (payload) => {
      setSummary(payload);
    });
  }, []);
  useEffect(() => {

    if (props.dbSummary) {
      setSummary(props.dbSummary);
    }
    if (props.dbTranscript) {
      setTranscript(props.dbTranscript);
    }
    // if (props.dbActionitems) {
    //   setActionItems(props.dbActionitems);
    // }
  }, [
    props.dbSummary,
    props.dbTranscript,
    // props.dbActionitems
  ]);
  const extractTranscript = (transcript: string): React.ReactNode => {
    const dialoguePattern = /\[([^:]+)\]:\s([^[]+)/g;

    const matches = Array.from(transcript.matchAll(dialoguePattern));

    return (
      <div>
        {matches.map((match, index) => (
          <div className="p-2" key={index}>
            <strong>{match[1]}:</strong> {match[2]}
          </div>
        ))}
      </div>
    );
  };
  const scrollToLoadingSection = () => {
    if (loadingRef.current) {
      loadingRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  };
  
  
  useEffect(() => {
    scrollToLoadingSection();
  }, [transcript, loadingRef]);
  return (
    <div className="h-full flex flex-col">
  
        <Box
          sx={styles.tabButtonWrapper}
          className="w-full flex justify-between items-center"
        >
          {Object.values(Tab).map((value) => {

            return (
              <Box
                sx={tab === value ? styles.tabButtonSelected : styles.tabButton}
                onClick={() => {
                  setTab(value);
                }}
              >
                {value}
              </Box>
            );
          })}
          <Box
            className="cursor-pointer"
            onClick={() => setOpenMindMapModal(true)}
          >
            <FullscreenIcon />
          </Box>
        </Box>
      
      <div>
        {/* {!props.mindmapData && (
          <div>
            <img width="100%" src="/images/livemap.png" />
          </div>
        )} */}
      </div>
      <div ref={loadingRef} className="h-full overflow-auto">
        {
          {
            // [Tab.MindMap]: (
            //   <MindMap mindmapData={props.mindmapData} {...props} />
            // ),
            // // [Tab.LiveMeetingInsight]: (
            //   // <ListOfTasks className="h-full px-8" actionItems={actionItems} />
            //   <LiveMeetingInsight actionItems={actionItems} />
            // ),
            // [Tab.Summary]: (
            //   <Summary className="h-full px-8" summary={summary} />
            // ),
            [Tab.Transcript]: (
              <div className=" p-3">
                {extractTranscript(transcript)}
              </div>
              // <Summary className="h-full px-8" summary={transcript} />
            ),
          }[tab]
        }
      </div>
      <MindMapMaxView
        openMindMapModal={openMindMapModal}
        setOpenMindMapModal={setOpenMindMapModal}
        mindmapData={props.mindmapData}
      />
    </div>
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
    fontSize: "22px",
    fontWeight: 600,
    letterSpacing: " -1.1px",
    cursor: "default",
  },
};
