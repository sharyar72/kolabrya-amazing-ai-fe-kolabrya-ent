import { useEdgesState, useNodesState } from "reactflow";
import React, { useEffect, useRef, useState } from "react";
import { ExcalidrawAPIRefValue } from "@excalidraw/excalidraw/types/types";
import { socket } from "../common/socket";
import { Excalidraw } from "@excalidraw/excalidraw";
import { Header } from "./header";
import { mapConceptMapToGraph } from "./map-concept-map-to-graph";
import { PrimaryPane } from "./primary-pane";
import { ChatComponent } from "./chat-component";
import dagre from "dagre";
import { MindMapNode } from "./mind-map-node";
import ResizableDashboard from "components/feature/ResizableBoards/ResizableBoards";
import { DashboardLayout } from "layout";
import LiveMeetingInsight from "components/feature/LiveMeetingInsight";
import { Box, Typography } from "@mui/material";
import styles from "components/feature/LiveMeetingInsight/styles";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import WhiteBoard from "components/feature/WhiteBoard";
import WhiteBoardMaxView from "components/common/WhiteBoardMaxView";
import { HttpService } from "services/httpservice";
import InformationBox from "components/common/InformationBox";
import { GetMenuItems } from "components/Menu-Items/menu-items";

export const RoomSocketChild = (props: any) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [objData, setObjData] = useState([])
  const excalidrawRef = useRef<ExcalidrawAPIRefValue>({});
  const [mindmapData, setMindMapData] = useState<any>("");
  const [dbSummary, setDbSummary] = useState<any>("");
  const [dbTranscript, setDbTranscript] = useState<any>("");
  const [dbActionitems, setDbActionItems] = useState<any>("");
  const [objectiveScore, setObjectiveScore] = useState<any>(null)
  const [openWhiteBoardModal, setOpenWhiteBoardModal] =
    useState<boolean>(false);
  const [whiteBoardData, setWhiteBoardData] = useState<any>([]);
  const guestFeature = process.env.GUEST_PAGE_SOME_FEATURE;
  useEffect(() => {
    if (props.roomObject) {

      setDbSummary(props.roomObject.summary);
      setDbTranscript(props.roomObject.transcript);
      setDbActionItems(props.roomObject.actionItem);
      setMindMapData(props.roomObject.mindMap);
      setObjectiveScore(JSON.parse(props?.roomObject?.objectives))
      if (props?.roomObject?.whiteboard) {
        setWhiteBoardData(JSON.parse(props?.roomObject?.whiteboard));
      }
    }
  }, [props.roomObject]);

  const onMindMap = (mindMap: MindMapNode[]) => {
    setMindMapData(mindMap);
  };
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
  
  const getObjective = async (id: string) => {
    try {
      const response = await HttpService.CoreApiGet(`interview/get-objectives/${id}`)

      const data = response?.data?.body
      const objectives = data.map((item: any) => item?.objective);
      setObjData(objectives)





    }
    catch (err) {

    }
  }
  useEffect(() => {

    socket.on("objectives", (message) => {
      

      setObjectiveScore(JSON.parse(message))

    })

    return () => {
      socket.off("objectives");

    };
  }, []);
  return (
    <DashboardLayout
    menuItems={GetMenuItems()}
      navigationBar={
        <Header
          onMindMap={onMindMap}
          roomId={props.roomId}
          fetchRoomDataAndUpdate={props.fetchRoomDataAndUpdate}
          roomObject={props?.roomObject}
        />
      }
    >
      <ResizableDashboard
        screenOne={
          <div className="w-full h-full bg-white row-span-2">
            <PrimaryPane
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              mindmapData={mindmapData}
              dbSummary={dbSummary}
              dbTranscript={dbTranscript}
            />
          </div>
        }
        screenTwo={
       <Box>
        <div className="h-screen bg-white p-5 overflow-y-scroll   align-center">
                <p className="text-xl font-semibold">Objectives</p>

                {
                  objectiveScore && objectiveScore?.objectives?.length ?
                    objectiveScore?.objectives?.map((object: any, index: any) => {
                      return (
                        <div className="grid grid-cols-2 gap-3 my-3" key={index} >
                          {/* <Tooltip placement="top-start" title={<Box sx={{
                            color: "textColor.white",
                            fontWeight: 800,
                            fontSize: "16px",
                          }} > {object?.Productivity?.Score || "0%"} </Box>} > */}
                          <div>
                            <p className="text-lg mt-2">{object?.objective || object["Objective/Question"]}</p>
                          </div>
                          {/* </Tooltip> */}
                          {/* <div className="bg-[#E1EEF9] flex mt-3 ">
                            <p className="text-lg mt-2">{index + 1}</p>
                            <button>Get Insight</button>
                          </div> */}
                          <InformationBox
                            label="Productivity Score"
                            // type={"productivityScore" && "detailed"}
                            type="detailed"
                            value={
                              object?.Productivity?.Score || "0%"
                            }
                            info={{
                              heading: "Productivity Score",
                              description: (
                                <InfoDesc
                                  productivityScore={
                                    object && object.Productivity
                                  }
                                />
                              ),
                            }}
                            infoDescription="A measure of a meeting's efficiency and goal-achievement."
                            waysToImprove={
                              "productivityScore"
                              // &&
                              // productivityScore["Productivity"]["Ways to improve"]
                            }
                          />
                        </div>
                      )
                    })
                    : objData?.length ? objData?.map((e, index) => {
                      return (
                        <div className="grid grid-cols-2 gap-3" key={index} >
                          <div>
                            <p className="text-lg mt-2">{e}</p>
                          </div>
                          <div className=" flex mt-3 ">
                            {/* <p className="text-lg mt-2">{index + 1}</p> */}
                            <Box sx={{
                              position: "relative",
                              backgroundColor: "#EEF2F9",
                              borderRadius: "8px",
                              // width: "100%"
                            }}
                            >
                              <Box sx={{
                                borderRadius: "4px",
                                border: " 1px solid #E1EEF9",
                                padding: "15px 20px",
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                cursor: "pointer",
                              }}>

                                <Box
                                  component={"button"}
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
                                    // width: "100%",
                                  }}
                                // onClick={() => {
                                //   setInsightToggle(!insightToggle);
                                //   show();
                                // }}
                                >
                                  Get Insights
                                </Box>
                              </Box>
                            </Box>

                          </div>
                        </div>
                      )

                    }) : null
                }


                {/* {  objData?.length ? objData?.map((e, index) => {
                  return (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-lg mt-2">{e}</p>
                      </div>
                      <div className="bg-[#E1EEF9] flex mt-3 ">
                        <p className="text-lg mt-2">{index + 1}</p>
                        <button>Get Insight</button>
                      </div>
                    </div>
                  )

                }) : null} */}


                {/* <div className="header-whiteboard">
                  <span className="text-basic font-semibold whiteboard step-5">Whiteboard</span>
                  <Dropdown data={meetingData} fetchSelectRoomData={fetchSelectRoomData} />
                  <Tooltip title="Select a past meeting to view action items below the agenda template." >
                    <Box sx={{ ml: "5px" }} >
                      <InfoOutlinedIcon fontSize="small" />
                    </Box>
                  </Tooltip>
                </div>
                <Box
                  className="cursor-pointer"
                  onClick={() => setOpenWhiteBoardModal(true)}
                >
                  <FullscreenIcon />
                </Box> */}
              </div>
        { guestFeature &&   
        <Box
        className="w-full h-full bg-blue-300 flex flex-col"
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
          setWhiteBoardData={setWhiteBoardData}
        />
      </Box>}
       </Box>
        }
        // screenThree={
        //   <div className="w-full h-full bg-white">
        //     {/* <ChatComponent roomId={props.roomId} /> */}
        //     <LiveMeetingInsight showHeading initialActionItem={dbActionitems} />
        //   </div>
        // }
      />
      <WhiteBoardMaxView
        openWhiteBoardModal={openWhiteBoardModal}
        setOpenWhiteBoardModal={setOpenWhiteBoardModal}
        whiteBoardData={whiteBoardData}
        setWhiteBoardData={setWhiteBoardData}
        roomId={props.roomId}
      />
    </DashboardLayout>
  );
};
