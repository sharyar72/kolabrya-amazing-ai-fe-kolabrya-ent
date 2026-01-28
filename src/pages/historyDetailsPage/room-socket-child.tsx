import { useEdgesState, useNodesState } from "reactflow";
import { useEffect, useRef, useState } from "react";
import { ExcalidrawAPIRefValue } from "@excalidraw/excalidraw/types/types";
import { socket } from "../common/socket";
import { Excalidraw } from "@excalidraw/excalidraw";
import { Header } from "./header";
import { PrimaryPane } from "./primary-pane";
import { MindMapNode } from "./mind-map-node";
import ResizableDashboard from "components/feature/ResizableBoards/ResizableBoards";
import { DashboardLayout } from "layout";
import LiveMeetingInsight from "components/feature/LiveMeetingInsight";
import { Box, Typography } from "@mui/material";
import styles from "components/feature/LiveMeetingInsight/styles";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import WhiteBoardMaxView from "components/common/WhiteBoardMaxView";
import WhiteBoard from "components/feature/WhiteBoard";
import InformationBox from "components/common/InformationBox";
import Loader from "components/common/Loader/loader";
import ProgressBar from "components/common/progressBar";
import DashboardLayoutCard from "components/common/DashboardLayoutCard/dashboard-layout-cards";
import { GetMenuItems } from "components/Menu-Items/menu-items";

export const RoomSocketChild = (props: any) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [objData, setObjData] = useState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [mindmapData, setMindMapData] = useState<any>("");
  const [dbSummary, setDbSummary] = useState<any>("");
  const [whiteBoardData, setwhiteBoardData] = useState<any>("");
  const [dbTranscript, setDbTranscript] = useState<any>("");
  const [dbActionitems, setDbActionItems] = useState<any>("");
  const [objectiveScore, setObjectiveScore] = useState<any>(null)
  const [isActiveMeeting, setIsActiveMeeing] = useState<boolean>(true);
  const showObjective = process.env.REACT_HISTORY_PAGE;
  const [openWhiteBoardModal, setOpenWhiteBoardModal] =
    useState<boolean>(false);
  console.log(props?.coreTranscript , "core transcript");
  
  const InfoDesc = ({ productivityScore }: any) => {
    return (
      productivityScore && (
        <Box>
          <Typography sx={{ fontSize: "14px", fontWeight: "700", mb: "8px" }}>
            Rationale
          </Typography>
          <Typography
            sx={{ fontSize: "12px", color: "#6B6C7E", fontWeight: "500" }}
          >
            {productivityScore && productivityScore["Rationale for the score"]}
          </Typography>

          <Typography
            sx={{ fontSize: "14px", fontWeight: "700", mb: "8px", mt: "16px" }}
          >
            Suggestions
          </Typography>
          <Typography
            sx={{ fontSize: "12px", color: "#6B6C7E", fontWeight: "500" }}
          >
            {productivityScore && productivityScore["Ways to improve"]}
            {/* 1. Assign specific roles or responsibilities to each participant to
            ensure equal participation and contribution. <br />
            2. Implement a structured agenda or meeting outline to maintain focus
            and encourage more productive collaboration. */}
          </Typography>
        </Box>
      )
    );
  };

  useEffect(() => {
    if (props.roomObject) {
      setDbSummary(props.roomObject.summary);
      setDbTranscript(props.roomObject.transcript);
      setDbActionItems(props.roomObject.actionItem);
      setMindMapData(props.roomObject.mindMap);
      setIsActiveMeeing(!props.roomObject.endTime);
      setObjectiveScore(JSON.parse(props?.roomObject?.objectives))


      if (props?.roomObject?.whiteboard) {
        setwhiteBoardData(JSON.parse(props?.roomObject?.whiteboard));
      }
    }
  }, [props.roomObject]);

  const onMindMap = (mindMap: MindMapNode[]) => setMindMapData(mindMap);



  const historyFeature = process.env.HISTORY_PAGE_SOME_FEATURE
  return (
    <DashboardLayout
      menuItems={GetMenuItems()}
      navigationBar={
        <Header
          onMindMap={onMindMap}
          roomId={props.roomId}
          isActiveMeeting={isActiveMeeting}
          fetchRoomDataAndUpdate={props.fetchRoomDataAndUpdate}
          roomObject={props?.roomObject}
        />
      }
    >
       <div className="w-full h-full">
            <PrimaryPane
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              mindmapData={mindmapData}
              loadingTranscript={props?.isLoading}
              fetchRoomDataAndUpdate={props?.fetchRoomDataAndUpdate}
              dbSummary={dbSummary}
              roomObject={props?.roomObject}
              dbTranscript={dbTranscript}
              meetingCoachData={props?.roomObject?.participationLevel}
              roomId={props?.roomId}
            />


          </div>
      {/* <ResizableDashboard
        screenOne={
          <div className="w-full h-full row-span-2 ">
            <PrimaryPane
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              mindmapData={mindmapData}
              loadingTranscript={props?.isLoading}
              fetchRoomDataAndUpdate={props?.fetchRoomDataAndUpdate}
              dbSummary={dbSummary}
              roomObject={props?.roomObject}
              dbTranscript={dbTranscript}
              meetingCoachData={props?.roomObject?.participationLevel}
              roomId={props?.roomId}
            />


          </div>
        }
        screenTwo={
          <Box>
            <Box>
              Overlay
              <Box
                sx={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  backgroundColor: "rgba(0, 0, 0, 0.5)",
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  zIndex: 15,
                  pb: 10
                }}
              >
                <Typography
                  sx={{
                    color: "white",

                    fontWeight: "bold",
                    textAlign: "center",
                    padding: "20px",
                    backgroundColor: "#003864",
                    borderRadius: "8px",
                    margin: 2,
                    marginTop: 5
                  }}
                >
                  Insights will be available in the Kolabrya release scheduled for July 2025.
                </Typography>
              </Box>

              <div className="h-screen bg-white p-5 overflow-y-scroll align-center">

                <div>
                  <p className="text-xl font-semibold">Insights</p>
                  {
                    showObjective ? (
                      <>
                        {objectiveScore?.objectives?.length ? (
                          objectiveScore.objectives.map((object: any, index: number) => (
                            <div className="grid grid-cols-2 gap-3 my-3" key={index}>
                              <div>
                                <p className="text-lg mt-2">
                                  {object?.objective || object["Objective/Question"]}
                                </p>
                              </div>
                              <InformationBox
                                label="Productivity Score"
                                type="productivityScore" 
                                value={object?.Productivity?.Score || "0%"}
                                info={{
                                  heading: "Productivity Score",
                                  description: (
                                    <InfoDesc productivityScore={object?.Productivity} />
                                  ),
                                }}
                                infoDescription="A measure of a meeting's efficiency and goal-achievement."
                                waysToImprove="productivityScore"
                              />
                            </div>
                          ))
                        ) : objData?.length ? (
                          objData.map((e, index) => (
                            <div className="grid grid-cols-2 gap-3 my-3" key={index}>
                              <div>
                                <p className="text-lg mt-2">{e}</p>
                              </div>
                              <div className="flex mt-3">
                                <Box
                                  sx={{
                                    position: "relative",
                                    backgroundColor: "#EEF2F9",
                                    borderRadius: "8px",
                                  }}
                                >
                                  <Box
                                    sx={{
                                      borderRadius: "4px",
                                      border: "1px solid #E1EEF9",
                                      padding: "15px 20px",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "12px",
                                      cursor: "pointer",
                                    }}
                                  >
                                    <Box
                                      component="button"
                                      sx={{
                                        background: "#0B5FFF",
                                        color: "white",
                                        fontFamily: "Inter",
                                        fontSize: "12px",
                                        fontStyle: "normal",
                                        fontWeight: "400",
                                        lineHeight: "140%",
                                        letterSpacing: "-0.48px",
                                        borderRadius: "4px",
                                        padding: "4px 8px",
                                      }}
                                    >
                                      Get Insights
                                    </Box>
                                  </Box>
                                </Box>
                              </div>
                            </div>
                          ))
                        ) : null}
                      </>
                    ) : null
                  }

                  <Box className="mt-10  items-center">
                    <Box
                      sx={{
                        background: "white",
                        border: "1px solid #C2C2C2",
                        borderRadius: "8px",
                        padding: "20px",
                        m: "20px",
                      }}
                      className="shadow-md"
                    >
                      <Typography
                        sx={{
                          fontWeight: "bold !important",
                        }}
                      >
                        Interview Summary

                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        background: "white",
                        border: "1px solid #C2C2C2",
                        borderRadius: "8px",
                        padding: "20px",
                        m: "20px",
                      }}
                      className="shadow-md"
                    >
                      <Typography
                        sx={{
                          fontWeight: "bold !important",
                        }}
                      >
                        Proposed Follow Up Questions

                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        background: "white",
                        border: "1px solid #C2C2C2",
                        borderRadius: "8px",
                        padding: "20px",
                        m: "20px",
                      }}
                      className="shadow-md"
                    >
                      <Typography
                        sx={{
                          fontWeight: "bold !important",
                        }}
                      >
                        Inconsistencies

                      </Typography>
                    </Box>
                    <Box className="text-center mt-3 border p-3 w-[70%] text-blue-700 border-blue-700">
                              No Objectives Found
                            </Box>
                  </Box>

                </div>

              </div>
              {historyFeature && (
                <Box
                  sx={{
                    ".dropdown-menu-group": {
                      display: "none",
                    },
                    ".dropdown-menu-group + div": {
                      display: "none",
                    },
                    ".sidebar-trigger": {
                      display: "none",
                    },
                    ".excalidraw-modal-container": {
                      zIndex: "100",
                    },
                  }}
                  className="w-full h-full bg-blue-300 flex flex-col"
                >
                  <div className="h-20 bg-white p-4 flex justify-between">
                    <span className="text-xl font-semibold">Whiteboard</span>
                    <Box
                      className="cursor-pointer"
                      onClick={() => setOpenWhiteBoardModal(true)}
                    >
                      <FullscreenIcon />
                    </Box>
                  </div>
                  <WhiteBoard
                    roomId={props.roomId}
                    whiteBoardData={whiteBoardData}
                    setWhiteBoardData={setwhiteBoardData}
                  />
                </Box>
              )}
            </Box>:
            {historyFeature
              &&
              <Box
                sx={{
                  ".dropdown-menu-group": {
                    display: "none",
                  },
                  ".dropdown-menu-group + div": {
                    display: "none",
                  },
                  ".sidebar-trigger": {
                    display: "none",
                  },
                  ".excalidraw-modal-container": {
                    zIndex: "100",
                  },
                }}
                className="w-full h-full bg-blue-300 flex flex-col"
              >
                <div className="h-20 bg-white p-4 flex justify-between">
                  <span className="text-xl font-semibold">Whiteboard</span>
                  <Box
                    className="cursor-pointer"
                    onClick={() => setOpenWhiteBoardModal(true)}
                  >
                    <FullscreenIcon />
                  </Box>
                </div>
                <WhiteBoard
                  roomId={props.roomId}
                  whiteBoardData={whiteBoardData}
                  setWhiteBoardData={setwhiteBoardData}
                />
              </Box>
            }
          </Box>
        }
      screenThree={
        <div className="w-full h-full bg-white">
          <LiveMeetingInsight showHeading initialActionItem={dbActionitems} />
        </div>
      }
      /> */}
      <WhiteBoardMaxView
        openWhiteBoardModal={openWhiteBoardModal}
        setOpenWhiteBoardModal={setOpenWhiteBoardModal}
        whiteBoardData={whiteBoardData}
        setWhiteBoardData={setwhiteBoardData}
        roomId={props.roomId}
      />
    </DashboardLayout>
  );
};
