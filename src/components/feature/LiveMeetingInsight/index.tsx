import {
  Box,
  Dialog,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
} from "@mui/material";
import { socket } from "pages/common/socket";
import { useEffect, useState, useRef } from "react";
import { KanbanDataModel } from "./data";
import useMeetingInsight from "./kanban";
import styles from "./styles";
import FullscreenExitIcon from "@mui/icons-material/FullscreenExit";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import { HttpService } from "services/httpservice";

type LiveMeetingInsightProps = {
  showHeading: boolean;
  initialActionItem: any;
  botId?: string;
};

const LiveMeetingInsight = ({
  initialActionItem,
  showHeading = false,
  botId,
}: LiveMeetingInsightProps) => {
  const meetingInsight = useMeetingInsight("myDiagramDiv");

  const [actionItems, setActionItems] = useState();
  const [openKanbanModal, setOpenKanbanModal] = useState<boolean>(false);
  const [meetingType, setMeetingType] = useState("General");
  const [botIds, setBotId] = useState("");
  const [projectMeeting,setProjectMeeting] = useState(false)
  useEffect(() => {
    socket.on("action-item", (payload) => {
     
      setActionItems(payload);
   
    });

    return () => {
      socket.off("action-item");
    };
  }, []);

  useEffect(() => {
    if (initialActionItem) setActionItems(initialActionItem);
  }, [initialActionItem]);

  useEffect(() => {
    // Only execute if actionItem is there.
    if (actionItems && meetingInsight) {
      try {
        const data: KanbanDataModel = JSON.parse(actionItems);
        if (data?.class === "go.GraphLinksModel" && data?.nodeDataArray) {
          meetingInsight.load(data);
        } else {
          console.error(
            "Invalid Data: Either data does not have go.GraphLinksModel class or nodeDataArray data"
          );
        }
      } catch {
        console.error(
          "Json Parse Error: Error in processing the meeting insight response"
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionItems, meetingInsight]);
  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
   
    setMeetingType(e.target.value);
    try {
      const response = await HttpService.CoreApiPost("rooms/updateByBotId", {
        botId: botId,
        obj: {
          meetingType: e.target.value,
        },
      });
   
    } catch (error) {
      console.error("Error during payment checkout:", error);
    }
  
  };
  const handleKanabnModal = () => {
    setOpenKanbanModal(true);
  };





  return (
    <div className="hidden">
     
        <Box className="flex justify-between items-start p-[15px]">
          <Box sx={{ display: "flex", alignItems: "start", gap: 1 }}>
            <Box className="step-9" sx={styles.heading}>Live Meeting Insights</Box>
            <FormControl onChange={handleChange} style={{ display: 'flex' }}>
              <RadioGroup
                aria-labelledby="demo-radio-buttons-group-label"
                value={meetingType}
                name="radio-buttons-group"
                style={{ display: 'flex', flexDirection: 'row', }}
              >
                <FormControlLabel
                  value="General"
                  control={<Radio sx={{ '&.Mui-checked': { fontSize: '12px' } }} />}
                  label={<span style={{ fontSize: '12px' }}>General Meeting</span>}
                />
                
               <Box sx={{position : "relative"}}>
               <FormControlLabel
                  onMouseOver={()=>setProjectMeeting(true)}
                  onMouseOut={()=>setProjectMeeting(false)}
                  value="Project"
                  control={<Radio sx={{ '&.Mui-checked': { fontSize: '12px' } }} />}
                  label={<span style={{ fontSize: '12px' }}>Project Meeting</span>}
                />
                {projectMeeting &&
                  <Box sx={{ position: "absolute", fontSize: 12, width: "300px", background: "#0F1827", color: "#fff", zIndex: 200, borderRadius: "4px", padding: "10px" }}>
                    <span
                      style={{ fontSize: "14px", fontWeight: 600, color: "#fff", }}
                    >Project Meeting Mode: </span>
                    This mode is best suited for project status updates, planning, or other project-related meetings. It will take effect a few minutes after selection.
                  </Box>
                }
               </Box>
              </RadioGroup>
            </FormControl>
          </Box>


          <Box
            onClick={() => handleKanabnModal()}
            className="cursor-pointer mt-1"
          >
            <FullscreenIcon />
          </Box>
        </Box>
      
      {!actionItems && (
        <div>
          <img width="100%" src="/images/liveinsight.png" />
        </div>
      )}
      <Box sx={{ ...styles.wrapper, display: actionItems ? "block" : "none" }}>
        <Box id="myDiagramDiv" sx={styles.diagramContainer}>
          {/* GoJS diagram will be rendered here */}
        </Box>
      </Box>
      <KanbanMaxView
        meetingType={meetingType}
        actionItems={actionItems}
        openKanbanModal={openKanbanModal}
        setOpenKanbanModal={setOpenKanbanModal}
        botId={botId}
        setMeetingType={setMeetingType}
      />
    </div>
  );
};

const KanbanMaxView = ({
  openKanbanModal,
  setOpenKanbanModal,
  actionItems,
  botId,
  meetingType,
  setMeetingType
}: any) => {
  const [projectMeeting,setProjectMeeting] = useState(false)
  const meetingInsight = useMeetingInsight("myDiagramDiv3");
 
  useEffect(() => {
    // Only execute if actionItem is there.
    setTimeout(() => {
      if (actionItems && meetingInsight) {
        try {
          const data: KanbanDataModel = JSON.parse(actionItems);
          if (data?.class === "go.GraphLinksModel" && data?.nodeDataArray) {
            meetingInsight?.load(data);
          } else {
            console.error(
              "Invalid Data: Either data does not have go.GraphLinksModel class or nodeDataArray data"
            );
          }
        } catch {
          console.error(
            "Json Parse Error: Error in processing the meeting insight response"
          );
        }
      }
    }, 1000);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionItems, meetingInsight]);
  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    
    setMeetingType(e.target.value);
    try {
      const response = await HttpService.CoreApiPost("rooms/updateByBotId", {
        botId: botId,
        obj: {
          meetingType: e.target.value,
        },
      });
  
    } catch (error) {
      console.error("Error during payment checkout:", error);
    }
   
  };

  return (
    <Box
      sx={{
        background:
          "linear-gradient(116.57deg, rgba(89, 91, 92, 0.6) -9.43%, rgba(39, 142, 255, 0.114) 99.12%)",
        width: "100%",
        position: "fixed",
        top: "0",
        left: "0",
        height: "100vh",
        zIndex: 900,
        transition: "opacity 225ms cubic-bezier(0.4, 0, 0.2, 1) 0ms",
        opacity: openKanbanModal ? 1 : 0,
        visibility: openKanbanModal ? "visible" : "collapse",
      }}
    >
      <Box
        sx={{
          width: "90vw",
          height: "90vh",
          padding: "35px",
          overflow: "hidden",
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 100000,
          background: "white",
          opacity: 1,
          transition: "opacity 225ms cubic-bezier(0.4, 0, 0.2, 1) 0ms",
        }}
      >
        <Box
          // sx={styles.tabButtonWrapper}
          className="w-full flex justify-between items-center mb-[50px]"
        >
          <Box>
            <Box sx={styles.tabButtonSelected}>Live Meeting Insights</Box>
            <FormControl onChange={handleChange} style={{ display: "flex" }}>
              <RadioGroup
                aria-labelledby="demo-radio-buttons-group-label"
                value={meetingType}
                name="radio-buttons-group"
                style={{ display: "flex", flexDirection: "row" }}
              >
                <FormControlLabel
                  value="General"
                  control={<Radio />}
                  label="General Meeting"
                />
                <Box>
                <FormControlLabel
                  onMouseOver={()=>setProjectMeeting(true)}
                  onMouseOut={()=>setProjectMeeting(false)}
                  value="Project"
                  control={<Radio />}
                  label="Project Meeting"
                />
                {projectMeeting &&
                  <Box sx={{ position: "absolute", fontSize: 12, width: "300px", background: "#0F1827", color: "#fff", zIndex: 200, borderRadius: "4px", padding: "10px" }}>
                    <span
                      style={{ fontSize: "14px", fontWeight: 600, color: "#fff", }}
                    >Project Meeting Mode: </span>
                    This mode is best suited for project status updates, planning, or other project-related meetings. It will take effect a few minutes after selection.
                  </Box>
                }
                </Box>
              </RadioGroup>
            </FormControl>
          </Box>
          <Box
            onClick={() => setOpenKanbanModal(false)}
            className="cursor-pointer"
          >
            <FullscreenExitIcon />
          </Box>
        </Box>
        {!actionItems && (
          <div>
            <img width="100%" src="/images/liveinsight.png" />
          </div>
        )}
        <Box
          sx={{
            height: "97%",
            padding: "0 0px 5px 0",
            overflow: "auto",
            mt: "50px",
          }}
        >
          <Box
            sx={{ ...styles.wrapper, display: actionItems ? "block" : "none" }}
          >
            <Box id="myDiagramDiv3" sx={styles.diagramContainer}></Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default LiveMeetingInsight;
