import React, { useEffect, useRef, useState } from "react";
import { socket } from "../common/socket";
import { MindMap } from "./mind-map";
import { ListOfTasks } from "./list-of-tasks";
import { Summary } from "./summary";
import { Box, Dialog, Typography } from "@mui/material";
import { Styles } from "types/common.types";
import LiveMeetingInsight from "components/feature/LiveMeetingInsight";
import { KanbanDataModel } from "components/feature/LiveMeetingInsight/data";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import FullscreenExitIcon from "@mui/icons-material/FullscreenExit";
import MindMapMaxView from "components/common/MindMapMaxView";
import { ChatComponent } from "./chat-component";
import MeetingCoach from "components/feature/MeetingCoach";
import { ParseMeetingCoachData } from "utils/functions";
import { RefObject } from "@fullcalendar/core/preact";
import colors from "styles/color";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate } from "@reach/router";

export const PrimaryPane = (props: any) => {
  enum Tab {
    // MindMap = "Live Meeting Map",
    // LiveMeetingCoach = "Live Meeting Coach",
    // MeetingIntelligence = "Meeting Intelligence",
    // ListOfTasks = "List of Tasks",
    // Summary = "Summary",
    Transcript = "Transcript",
    // LiveMeetingInsight = "Live Meeting Insight",
  }
  const loadingRef = useRef(null);
  const fullScreenRef = useRef(null);
  const navigate = useNavigate()
  const [tab, setTab] = useState(Tab.Transcript);
  const [actionItems, setActionItems] = useState();
  const [transcript, setTranscript] = useState("");
  const [summary, setSummary] = useState("");
  const [openMindMapModal, setOpenMindMapModal] = useState<boolean>(false);
  const [participationLevelChart, setParticipationLevelChart] =
    useState<any>("");

  // ["Task", "Hours per Day"]
  // '[ [ "Task", "Hours per Day" ], [ "Jaffar Aman", 4 ], [ "Michelle Obama", 3 ], [ "Vince", 2 ] ]'
  // [ "Task", "Hours per Day" ]
  const [participationLevelHtml, setParticipationLevelHtml] = useState<any>("");
  const [participationLevel, setParticipationLevel] = useState<any>("");
 

  // "<dl> <dt>Jaffar Aman</dt> <dd> - Good participation, but could have contributed more actively to the conversation.</dd> <dt>Michelle Obama</dt> <dd> - Participated but could have shared more personal experiences or insights.</dd> <dt>Vince</dt> <dd> - Participated, but could have provided more examples or elaborated on his innovative ideas.</dd> </dl>"

  useEffect(() => {
    // socket.on("action-item", (payload) => {
    //   //   console.log("got action items:", payload);
    //   setActionItems(payload);
    // });
    socket.on("transcript", (message) => {
      const transcript = message;
      setTranscript((old) => transcript);
    });


  
    // socket.on("participationLevelChart", (message) => {
    //   const participationLevelChart = message;
    //   setParticipationLevelChart(JSON.parse(participationLevelChart || ""));
    //   console.log("participationLevelChart", participationLevelChart);
    // });

    // socket.on("participationLevelHtml", (message) => {
    //   const participationLevelHtml = message;
    //   setParticipationLevelHtml(participationLevelHtml);
    //   console.log("participationLevelHtml", participationLevelHtml);
    // });


    socket.on("participationLevel", (message) => {
      const participationLevel = message;
      if (participationLevel) {
        const coachResponse = ParseMeetingCoachData(participationLevel);
        setParticipationLevelChart(coachResponse.array);
        setParticipationLevelHtml(coachResponse.htmlString);
      }
    });

    return () => {
      // socket.off("action-item");
      socket.off("summary");
      socket.off("transcript");
      socket.off("meetingfileinc");
      // socket.off("participationLevelChart");
      // socket.off("participationLevelHtml");
      socket.off("participationLevel");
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
    if (props.meetingCoachData) {
      const coachResponse = ParseMeetingCoachData(props.meetingCoachData);
      setParticipationLevelChart(coachResponse.array);
      setParticipationLevelHtml(coachResponse.htmlString);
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
    const element = loadingRef.current as HTMLElement | null;
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  };
  const scrollToLoadingScreenSection = () => {
    const element = fullScreenRef.current as HTMLElement | null;
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  };


  useEffect(() => {
    if (transcript) {
      scrollToLoadingScreenSection();
      scrollToLoadingSection();

    }


  }, [transcript]);

  return (
    <Box  className={`space-y-4 p-4 bg-[#eef5ff] h-[60vh] rounded-lg  flex flex-col`}>
      {/* {props.mindmapData && ( */}
      <Box
      
        // sx={styles.tabButtonWrapper}
        className="w-full flex justify-between items-center"
      >
        <Box className="w-full flex items-center gap-4 ">
          {/* <FaArrowLeftLong onClick={() => navigate(-1)} className='text-white text-2xl cursor-pointer mr-4' /> */}
          {Object.values(Tab).map((value) => {
              
            return (
              <Typography onClick={() => {
                setTab(value);
              }} className="" variant="h6" fontWeight="bold" gutterBottom>
              
              Live {value} 
              </Typography>
            );
          })}
        </Box>

        {/* {tab !== "Meeting Intelligence" && ( */}
        {/* <Box
          className="cursor-pointer"
          onClick={() => setOpenMindMapModal(true)}
        >
          <FullscreenIcon />
        </Box> */}
        {/* )} */}
      </Box>
      {/* )} */}
      {/* <div>
        {!props.mindmapData && (
          <div>
            <img width="100%" src="/images/livemap.png" />
          </div>
        )}
      </div> */}
      <div className="h-full ">
        {
          {
            // [Tab.MindMap]: !props.mindmapData ? ( 
            //   <div>
            //     <div>
            //       <img width="100%" className="h-full" src="/images/livemap.png" />
            //     </div>
            //   </div>
            // ) : (
            //   <MindMap mindmapData={props.mindmapData} {...props} />
            // ),
            // [Tab.LiveMeetingCoach]:
            //   participationLevelChart || participationLevelHtml ? (
            //     <MeetingCoach
            //       participationLevelChart={participationLevelChart}
            //       participationLevelHtml={participationLevelHtml}
            //       participationLevel={participationLevel}
            //     />
            //   ) : (
            //     <div>
            //       <div>
            //         <img width="100%" src="/images/coachPlaceholder.png" />
            //       </div>
            //     </div>
            //   ),
            // [Tab.MeetingIntelligence]: <ChatComponent roomId={props?.roomId} />,
            // [Tab.LiveMeetingInsight]: (
            //   // <ListOfTasks className="h-full px-8" actionItems={actionItems} />
            //   <LiveMeetingInsight actionItems={actionItems} />
            // ),
            // [Tab.Summary]: (
            //   <Summary className="h-full px-8" summary={summary} />
            // ),

            [Tab.Transcript]: <div ref={loadingRef}>
              {extractTranscript(transcript)}
            </div>

          }[tab]
        }
      </div>

      <Dialog
        open={openMindMapModal}
        sx={{
          ".MuiPaper-root": {
            background: "white",
            boxShadow: "none",
          },
        }}
      // onClose={() => setOpenMindMapModal(!openMindMapModal)}
      >
        <Box

          sx={{
            width: "90vw",
            height: "90vh",
            overflowY: "auto",
            padding: "35px",
            position: "relative",

          }}
        >
          <Box className="w-full flex justify-between items-center">
            <Box sx={styles.tabButtonSelected2}>
              {/* Live Meeting Map */}
              {tab}
            </Box>
            <Box
              onClick={() => setOpenMindMapModal(false)}
              className="cursor-pointer"
            >
              <FullscreenExitIcon />
            </Box>
          </Box>
          {
            {
              // [Tab.MindMap]:
              //   //(

              //   //   <MindMap mindmapData={props.mindmapData} {...props} />
              //   // ),
              //   !props.mindmapData ? (
              //     <div className="mt-10">
              //       <div>
              //         <img width="100%" src="/images/livemap.png" />
              //       </div>
              //     </div>
              //   ) : (
              //     <MindMap mindmapData={props.mindmapData} {...props} />
              //   ),
              // [Tab.LiveMeetingCoach]:
              //   //  (
              //   //   <MeetingCoach
              //   //     participationLevelChart={participationLevelChart}
              //   //     participationLevelHtml={participationLevelHtml}
              //   //     modalView
              //   //   />
              //   // ),
              //   participationLevelChart || participationLevelHtml ? (
              //     <MeetingCoach
              //       participationLevelChart={participationLevelChart}
              //       participationLevelHtml={participationLevelHtml}
              //       participationLevel={participationLevel}
              //     />
              //   ) : (
              //     <div className="mt-10" >
              //       <div>
              //         <img width="100%" src="/images/coachPlaceholder.png" />
              //       </div>
              //     </div>
              //   ),
              // [Tab.MeetingIntelligence]: null,
              // <ChatComponent roomId={props?.roomId} />
              // [Tab.LiveMeetingInsight]: (
              //   // <ListOfTasks className="h-full px-8" actionItems={actionItems} />
              //   <LiveMeetingInsight actionItems={actionItems} />
              // ),
              // [Tab.Summary]: (
              //   <Summary className="h-full px-8" summary={summary} />
              // ),
              [Tab.Transcript]: (
                <div ref={fullScreenRef} >
                  {extractTranscript(transcript)}
                </div>
                // <Summary className="h-full px-8" summary={transcript} />
              ),
            }[tab]
          }

          {/* <Box className="w-full flex justify-between items-center">
            <Box sx={styles.tabButtonSelected}>Live Meeting Map</Box>
            <Box
              onClick={() => setOpenMindMapModal(false)}
              className="cursor-pointer"
            >
              <FullscreenExitIcon />
            </Box>
          </Box>
          {props.mindmapData ? (
            <MindMap mindmapData={props.mindmapData} />
          ) : (
            <p className="h-full flex justify-center items-center">
              The visuals will appear shortly
            </p>
          )} */}
        </Box>
      </Dialog>
      {/* <MindMapMaxView
        openMindMapModal={openMindMapModal}
        setOpenMindMapModal={setOpenMindMapModal}
        mindmapData={props.mindmapData}
      /> */}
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
    background: colors.secondary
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
