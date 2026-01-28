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
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, CircularProgress, Dialog, Modal, Switch, Tooltip, Typography } from "@mui/material";
import styles from "components/feature/LiveMeetingInsight/styles";
import PaymentPopup from "components/paymentpopup/paymentPopup";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import WhiteBoardMaxView from "components/common/WhiteBoardMaxView";
import WhiteBoard from "components/feature/WhiteBoard";
import SideSlider from "./sideSlider";
import BotChat from "./react-chat-component";
import { dropMessages } from "react-chat-widget";
import RoomForm from "components/feature/RoomForm";
import 'shepherd.js/dist/css/shepherd.css';
// import { useDispatch } from "react-redux";
import { tourData_1, tourData_2 } from "store/slices/user-slice";
import { useAppSelector, useAppDispatch } from "store/store-hooks";
import Shepherd from 'shepherd.js';
import Dropdown from "../../components/selectbox"

//
import { RoomService } from "services/roomservice";
import { NetworkError, NetworkResponse } from "types/network.types";
import { useMutation } from "@tanstack/react-query";
import { parseFinalSummaryAction } from "utils/functions";
import { secondTours, tour } from "components/tourguide/tourGuide";

import { AgendaTemplate } from "constants/whiteboardTemp";
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { HttpService } from "services/httpservice";
import { useNavigate } from "@reach/router";
import { TreeNetwork } from "gojs";
import InformationBox from "components/common/InformationBox";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import colors from "styles/color";
import { GetDashboardMenuItems, GetMenuItems } from "components/Menu-Items/menu-items";
import InterviewAssistant from "./interview-assistant";
import DashboardLayoutCard from "components/common/DashboardLayoutCard/dashboard-layout-cards";
import TranscriptList from "./transcript-list";
import routes from "router/routes";
import DocumentNavbar from "layout/CaseLibraryDashboard";

export const RoomSocketChild = (props: any) => {
  const [objData, setObjData] = useState([])
  const [meetingData, setMeetingData] = useState<any>([]);
  const [meetingStart, setMeetingStart] = useState(false)
  const [transcript, setTranscript] = useState("");
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const excalidrawRef = useRef<ExcalidrawAPIRefValue>({});
  const [mindmapData, setMindMapData] = useState<any>("");
  const [dbSummary, setDbSummary] = useState<any>("");
  const [dbTranscript, setDbTranscript] = useState<any>("");
  const [dbActionitems, setDbActionItems] = useState<any>("");
  const [whiteBoardData, setWhiteBoardData] = useState<any>([]);
  const [isActiveMeeting, setIsActiveMeeing] = useState<boolean>(true);
  const [paymentPopup, setPaymentPopup] = useState(false);
  const [suggestion, setSuggestion] = useState<any>();
  const [inconsistencies, setInconsistencies] = useState<any>();
  const [objectiveScore, setObjectiveScore] = useState<any>(

    // null
  )
  const [fileData, setFileData] = useState("")
  const showObjective = process.env.REACT_HISTORY_PAGE;
  const [bulb, setBulb] = useState(false);
  const [visualData, setVisualData] = useState(false)
  const [openWhiteBoardModal, setOpenWhiteBoardModal] =
    useState<boolean>(false);
  const [roomForm, setRoomForm] = useState(true)
  // socket.on("client-broadcast", (boardData: any) => {
  //   if (!excalidrawRef) return;

  //   excalidrawRef.current.readyPromise?.then((board) => {
  //     board.updateScene({ elements: boardData });
  //   });
  // });

  const { tour_status_1, tour_status_2, caseUuid } = useAppSelector(
    (state) => state.userReducer.value
  );

  const dispatch = useAppDispatch();

  const mutation = useMutation({
    mutationFn: () => RoomService.meetingHistory(),
    onSuccess: ({ data }: NetworkResponse) => {
      setMeetingData(data.body);
    },
    onError: ({ response }: NetworkError) => {
      console.log("error", response);
    },
  });

  useEffect(() => {
    mutation.mutate();
  }, []);

  // const secondTour = () => {


  //   // Start the tour when the component mounts
  //   // tour.start();

  //   if (!tour_status_2) {
  //     // Start the tour when the component mounts
  //     secondTours.start();
  //     // changing the status of second tour on start
  //     dispatch(tourData_2(true));
  //   }


  //   secondTours.on('complete', () => {
  //     setVisualData(false)
  //     // first tour it will be true on triggering the first step
  //     // dispatch(tourData_1(true));
  //   });

  //   // Cleanup the tour when the component unmounts
  //   return () => {
  //     secondTours.complete();
  //   };
  // }

  // console.log(suggestion, "suggestions of the message");

  // useEffect(() => {

  //   if (!tour_status_1) {
  //     // Start the tour when the component mounts
  //     tour.start();
  //     // changing the status of first tour on start
  //     dispatch(tourData_1(true));
  //   }
  //   tour.on('complete', () => {
  //     setVisualData(true)
  //   });
  //   return () => {
  //     tour.complete();
  //   };
  // }, []);

  // console.log({ visualData }, "datatata");
  const settingData = (data: any) => {
    setFileData(data)
  }
  useEffect(() => {
    if (props.roomObject) {
      setDbSummary(props.roomObject.summary);
      setDbTranscript(props.roomObject.transcript);
      setDbActionItems(props.roomObject.actionItem);
      setMindMapData(props.roomObject.mindMap);
      setIsActiveMeeing(!props.roomObject.endTime);
      setObjectiveScore(JSON.parse(props?.roomObject?.objectives))


      if (props?.roomObject?.whiteboard) {
        setWhiteBoardData(JSON.parse(props?.roomObject?.whiteboard));
      }
      // else {
      //   setWhiteBoardData(AgendaTemplate)
      // }
    }
  }, [props.roomObject]);




  const onMindMap = (mindMap: MindMapNode[]) => setMindMapData(mindMap);
  const newDate = new Date();
  const dateString = props?.roomObject?.startTime;
  const hours = dateString?.slice(11, 13);
  const minutes = dateString?.slice(14, 16);
  const meetingDate = `${hours}:${minutes}`;
  const navigate = useNavigate()
  const currentDateString = `${newDate.getHours()}:${newDate.getMinutes()}`;

  const getObjective = async (id: string) => {
    if (id) {
      try {
        const response = await HttpService.CoreApiGet(`interview/get-objectives/${id}`)

        const data = response?.data?.body
        const objectives = data.map((item: any) => item?.objective);
        setObjData(objectives)

      }
      catch (err) {

      }
    }
  }


  useEffect(() => {
    getObjective(props?.roomObject?.botId)
  }, [props?.roomObject?.botId])
  useEffect(() => {

    HttpService.CoreApiPost("agenda/redirect", {
      botId: props?.roomObject?.botId
    })
      .then((response) => {
        if (response?.data?.body?.roomUrl) {
          navigate(response?.data?.body?.roomUrl)
        }
      })
      .catch((error) => {
        console.log("API call error:", error);
      });
  }, [props?.roomObject?.botId]);



  useEffect(() => {

    socket.on("transcript", (message) => {
      const transcript = message;

      setTranscript((old) => transcript);
    });
    // socket.on("meetingfileinc", (message) => {
    //    const fileInc = message 
    //    console.log('meetingfileinc' , fileInc);

    //     setFileData(fileInc); // Update state with received data

    // });

    socket.on("objectives", (message) => {
      try {
        // setObjectiveScore()
        // console.log(message, "message objectives")
        // const str = JSON.stringify(message)
        // console.log("str", str)
        setObjectiveScore(JSON.parse(message))

      }
      catch (err) {
        console.log("err", err);

      }
    })

    socket.on("inconsistencies", (message) => {
      try {
        // setObjectiveScore()
        // console.log(JSON.parse(message), "message inconsistencies")
        setInconsistencies(JSON.parse(message))
        // const str = JSON.stringify(message)
        // console.log("str message inconsistencies", str)
        // setObjectiveScore(JSON.parse(message))
        // console.log("objectives message", JSON.parse(message))
      }
      catch (err) {
        console.log("err Inconsistencies ", err);

      }
    })

    socket.on("suggestions", (message) => {
      try {
        // setObjectiveScore()
        // console.log(JSON.parse(message), "message suggestion")
        setSuggestion(JSON.parse(message))
        // const str = JSON.stringify(message)
        // console.log("str  message suggestion 21212", str)
        // setObjectiveScore(JSON.parse(message))
        // console.log("objectives message", JSON.parse(message))
      }
      catch (err) {
        console.log("err suggestion ", err);

      }
    })

    return () => {

      socket.off("transcript");
      socket.off("objectives");
      socket.off("meetingfileinc")

    };
  }, []);






  // useEffect(() => {
  //   if (visualData && mindmapData) {
  //     console.log("true horha hai bro");
  //     secondTour()
  //   }
  // }, [mindmapData, visualData])
  // console.log({transcript});

  // useEffect(() => {
  //   console.log("message Inconsistencies")
  //   socket.on("inconsistencies", (message) => {
  //     try {
  //       // setObjectiveScore()
  //       console.log(message, "message inconsistencies")
  //       // const str = JSON.stringify(message)
  //       // console.log("str", str)
  //       // setObjectiveScore(JSON.parse(message))
  //       // console.log("objectives message", JSON.parse(message))
  //     }
  //     catch (err) {
  //       console.log("err Inconsistencies ", err);

  //     }
  //   })
  // }, [])
  const fetchSelectRoomData = (roomId: string) => {
    RoomService.GetRoomDataWithBot(roomId)
      .then((res) => {
        const whiteboardActionItems = parseFinalSummaryAction(res.data.body[0].finalSummary as string)
        var whiteBoardDataRest = whiteBoardData.filter((data: any) => {
          if (!data?.customElementtitle) {
            return true
          }
        })
        setWhiteBoardData([...whiteboardActionItems, ...whiteBoardDataRest]);
        // setprevWhiteboard([...prevWhiteboard, ...whiteboardActionItems])

      })
      .catch((error) => {
        console.log(error);
      });
  };
  const LayoutComponent = (props?.ia === 'true') ? DocumentNavbar : DashboardLayout;
  const menuItems = (props?.ia === 'true') ? GetDashboardMenuItems() : GetMenuItems();
  return (
    <Box id="dashboard">
      <LayoutComponent
        menuItems={menuItems}
        navigationBar={
          <Header
            onbulb={() => setBulb(true)}
            onMindMap={onMindMap}
            roomId={props.roomId}
            isActiveMeeting={isActiveMeeting}
            bulb={bulb}
            // onClose={()=>setPaymentPopup(true)}
            fetchRoomDataAndUpdate={props.fetchRoomDataAndUpdate}
            roomObject={props?.roomObject}
          />
        }
      >
        <DashboardLayoutCard startingContent={
          caseUuid ? <button onClick={() => navigate(`${routes?.interviewAnalysis.replace(":caseUuid", caseUuid)}`)} className={`bg-[${colors.button}] w-[200px] text-white rounded-md p-1`}>End Session </button> : null
        } padding={10} title="Interview Assistant" caseLibrary={true}>
          <Box display="flex" justifyContent="space-between">
            <Box display="flex" alignItems="center" mb={2}>
              <Typography className="text-yellow-600" variant="body1" sx={{ me: 2 }}>
                To generate the enhanced transcription, 1) remove Kolabrya from the meeting or end the meeting, wait a few seconds, and 2) click "End Session."
              </Typography>
              {/* <Button variant="outlined" color="error" size="small">
            Stop
          </Button>
          <Typography variant="body2" sx={{ ml: 1 }}>
            (Next update in 5 minutes)
          </Typography> */}
            </Box>
            {/* Toggle Switch */}
            {/* <Box display="flex" alignItems="center" mb={2}>
              <Typography variant="body2">Interview Summary</Typography>
              <Switch
                checked={meetingStart}
                onChange={() => setMeetingStart(!meetingStart)}
                color="primary"
              />
              <Typography variant="body2">Interview Analysis</Typography>
            </Box> */}
          </Box>
          {
            meetingStart ?
              <InterviewAssistant fileData={fileData} />
              :
              <ResizableDashboard
                screenOne={
                  <Box
                    sx={{
                      ".dropdown-menu-group": {
                        display: "none",
                      },
                      ".dropdown-menu-group + div": {
                        display: "none",
                      },
                      p:1, borderRadius: 2, boxShadow: 3 
                    }}
                    className="w-full h-[60vh] bg-[#eef5ff] overflow-y-auto flex flex-col relative p-2"
                  >
                    <Box className="p-1">
                      {/* <p className="text-lg font-semibold text-gray-800 mb-2">
                    Live Meeting Transcript
                  </p> */}
                      <PrimaryPane
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        mindmapData={mindmapData}
                        dbSummary={dbSummary}
                        dbTranscript={dbTranscript}
                        meetingCoachData={props?.roomObject?.participationLevel}
                        roomId={props?.roomId}
                      />
                    </Box>
                  </Box>


                }
                screenTwo={
                  <Box
                    sx={{
                      ".dropdown-menu-group": {
                        display: "none",
                      },
                      ".dropdown-menu-group + div": {
                        display: "none",
                      },
                    }}
                    className="w-full h-[60vh] overflow-y-auto flex flex-col relative"
                  >
                    <InterviewAssistant fileData={fileData} />
                    {/* <Box
                      sx={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent black background
                        display: "flex",
                        alignItems: "flex-end",
                        justifyContent: "center",
                        zIndex: 15,
                        pb: 10,
                      }}
                    >
                      <Typography
                        sx={{
                          color: "white",
                          fontWeight: "bold",
                          textAlign: "center",
                          padding: "20px",
                          backgroundColor: "#003864", // More opaque background for text
                          borderRadius: "8px",
                          margin: 2,
                        }}
                      >
                        The real-time interview analysis and real-time evidence cross-examination features are coming soon.
                      </Typography>
                    </Box> */}
                    {/* <TranscriptList/> */}
                    {/* Overlay */}
                    {/* <Box
                    sx={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent black background
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "center",
                      zIndex: 15,
                      pb: 10,

                    }}
                  >
                    <Typography
                      sx={{
                        color: "white",

                        fontWeight: "bold",
                        textAlign: "center",
                        padding: "20px",
                        backgroundColor: "#003864", // More opaque background for text
                        borderRadius: "8px",
                        margin: 2
                      }}
                    >
                      Insights will be available in the Kolabrya release scheduled for February 2025.
                    </Typography>
                  </Box> */}

                    {/* Main content */}
                    {/* <Box className="h-screen bg-white overflow-y-scroll">
                    <Box
                      sx={{
                        display: "flex",
                        p: "15px",
                        gap: "15px",
                        alignItems: "baseline",
                        position: "sticky",
                        top: 0,
                        background: '#f4f4f4', // Replace with your color variable like colors.secondary
                        zIndex: 10,
                      }}
                      className="w-full flex justify-between items-center"
                    >
                      <Box className="w-full flex items-center gap-4">
                        <Box
                          className="step-8"
                          sx={{ color: "black", fontWeight: "bold" }}
                        >
                          Insights
                        </Box>
                      </Box>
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
                        Interview Summary

                      </Typography>

                      {
                        showObjective ? <div className="mt-2">
                          {
                            objectiveScore?.objectives?.length > 0 ?
                              objectiveScore?.objectives.map((obj: any) => (
                                <div className="flex items-center gap-2 mt-3" key={obj?.objective}>
                                  <Accordion className="flex-grow">
                                    <AccordionSummary
                                      expandIcon={<ExpandMoreIcon />}
                                      aria-controls="panel1-content"
                                      id="panel1-header"
                                      className="mt-4"
                                    >
                                      {obj?.objective}
                                    </AccordionSummary>
                                    <AccordionDetails>
                                      <Box>
                                        <Typography sx={{ fontWeight: "bold" }}>
                                          Rationale
                                        </Typography>
                                        <Typography>
                                          {obj?.Productivity?.["Rationale for the score"]}
                                        </Typography>
                                      </Box>
                                      <Box mt={"20px"}>
                                        <Typography sx={{ fontWeight: "bold" }}>
                                          Ways to improve
                                        </Typography>
                                        <Typography>
                                          {obj?.Productivity?.["Questions to ask to further investigate and improve score"]}
                                        </Typography>
                                      </Box>
                                    </AccordionDetails>
                                  </Accordion>
                                  <Box>
                                    <Box className="relative flex items-center justify-center">
                                      <CircularProgress
                                        variant="determinate"
                                        value={parseFloat(obj?.Productivity?.["Score"])}
                                        size={40} // Smaller size for the progress bar
                                        thickness={4} // Thinner progress bar
                                        sx={{ color: '#4caf50' }}
                                      />
                                      <Box
                                        className="absolute flex items-center justify-center"
                                        sx={{ top: 0, left: 0, bottom: 0, right: 0 }}
                                      >
                                        <Typography variant="caption" component="div" color="textPrimary">
                                          {obj?.Productivity?.["Score"]}
                                        </Typography>
                                      </Box>
                                    </Box>
                                  </Box>
                                </div>
                              ))
                              :
                              objData?.length ? objData.map((e, index) => (
                                <div className="grid grid-cols-2 gap-3" key={index}>
                                  <div>
                                    <p className="text-lg mt-3">{e}</p>
                                  </div>
                                </div>
                              )) : null
                          }
                        </div> : null
                      }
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
                      <Typography sx={{ fontWeight: "bold !important" }}>
                        Proposed Follow Up Questions

                      </Typography>
                      {showObjective ? <div className="mt-2">
                        <Typography>
                          {suggestion?.length ? suggestion.map((e: any, index: number) => (
                            <li className="list-disc mt-3" key={index}>{e["suggestions"]}</li>
                          )) : null}
                        </Typography>
                      </div> : null}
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
                      <Typography sx={{ fontWeight: "bold !important" }}>
                        Inconsistencies
                      </Typography>
                      {
                        showObjective ? <div className="mt-2">
                          <Typography>
                            {inconsistencies?.length ? inconsistencies.map((e: any, index: number) => (
                              <li className="list-disc mt-3" key={index}>{e["inconsistencies"]}</li>
                            )) : null}
                          </Typography>
                        </div> : null
                      }
                    </Box>
                  </Box> */}
                  </Box>
                }
              // screenThree={
              //   <div className="w-full h-full bg-white row-span-2">
              //     {/* <Box sx={styles.heading}>Meeting Intelligence</Box>
              //   {!dbActionitems && (
              //     <p className="h-full flex justify-center items-center">
              //       The visuals will appear shortly
              //     </p>
              //   )} */}
              //     <LiveMeetingInsight
              //       botId={props?.roomObject?.botId}
              //       showHeading
              //       initialActionItem={dbActionitems}
              //     />
              //   </div>
              // }
              />
          }
        </DashboardLayoutCard>

        {/* <WhiteBoardMaxView
          openWhiteBoardModal={openWhiteBoardModal}
          setOpenWhiteBoardModal={setOpenWhiteBoardModal}
          whiteBoardData={whiteBoardData}
          setWhiteBoardData={setWhiteBoardData}
          roomId={props.roomId}
        /> */}
        {/* <BotChat roomID={props?.roomId} /> */}
        {< SideSlider bulb={bulb} click={() => setBulb(false)} />}
      </LayoutComponent>
    </Box>

  );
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
          {productivityScore && productivityScore["Questions to ask to further investigate and improve score"]}
          {/* 1. Assign specific roles or responsibilities to each participant to
        ensure equal participation and contribution. <br />
        2. Implement a structured agenda or meeting outline to maintain focus
        and encourage more productive collaboration. */}
        </Typography>
      </Box>
    )
  );
};
