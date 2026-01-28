import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Switch,
  Grid,
  Divider,
  Chip,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import { socket } from "pages/common/socket";


interface InterviewAssistantProps {
  fileData: any
}
const InterviewAssistant: React.FC<InterviewAssistantProps> = ({ fileData }) => {
  const [expandedItems, setExpandedItems] = useState<{ [key: string]: boolean }>({});
  const [interviewItems, setInterviewItems] = useState([]);
  const [interviewData, setInterviewData] = useState('')

  // Toggle Details Visibility
  const toggleDetails = (key: string) => {
    setExpandedItems((prev) => ({
      ...prev,
      [key]: !prev[key], // Toggle based on unique key
    }));
  };



  useEffect(() => {
    const handleMeetingFileInc = (message: any) => {
      const interview = message
      if (interview) {
        setInterviewData(interview);
      }
    };

    socket.on("meetingfileinc", handleMeetingFileInc);



    return () => {
      socket.off("meetingfileinc", handleMeetingFileInc);
    };
  }, []);





  useEffect(() => {

    if (interviewData) {
      const interviewFile = JSON.parse(interviewData)
      setInterviewItems(interviewFile)
    }



  }, [interviewData])
  return (
    <Box  >
      <Box className="grid grid-cols-1 ">
        {/* <div>
          {fileData}
        </div> */}
        {/* Left Column - Case File Cross Examination */}
        {interviewItems?.length ? (
          <Box className="h-full" sx={{ p: 3, boxShadow: 3, borderRadius: 2, border: "1px solid #ddd"}}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
            📂 Case File Cross Examination
            </Typography>
            <Box className="flex flex-col gap-3 mt-3">
              {interviewItems?.map((caseItem :any , index) => (
                <Card key={index} sx={{ mb: 2, p: 2, borderRadius: 2, boxShadow: 3 }}>
                  <CardContent>
                    {caseItem?.isNew === "true" && (
                      <Chip label="New" color="error" variant="outlined" sx={{ fontWeight: "bold", margin: 1 }} />
                    )}

                    {caseItem?.Matches?.length > 0 ? caseItem?.Matches?.map((match : any , i : number) => {
                      const key = `match_${i}`;
                      return (
                        <Box key={key} mb={2}>
                          <Box display="flex" alignItems="center">
                            <CheckCircleIcon sx={{ color: "#4CAF50" }} />
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ ml: 1 }}>
                              {match?.Reference || "No Reference Available"}
                            </Typography>
                          </Box>
                          {expandedItems[key] && (
                            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                              {match?.Summary || "No Summary Available"}
                            </Typography>
                          )}
                          <Button size="small" onClick={() => toggleDetails(key)} sx={{ textTransform: "none" }}>
                            {expandedItems[key] ? "Hide details" : "Show more detail"}
                          </Button>
                        </Box>
                      );
                    }) : (
                      null
                      // <Typography variant="body2" color="textSecondary">No Matches Found</Typography>
                    )}

                    {caseItem?.Inconsistencies?.length > 0 ? caseItem?.Inconsistencies?.map((inconsistency : any, i : number) => {
                      const key = `inconsistency_${i}`;
                      return (
                        <Box key={key} mb={2}>
                          <Box display="flex" alignItems="center">
                            <ErrorIcon sx={{ color: "red" }} />
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ ml: 1 }}>
                              {inconsistency?.Reference || "No Reference Available"}
                            </Typography>
                          </Box>
                          <Typography variant="body2" sx={{ mt: 1 }}>
                                <span className="font-bold">Follow-up:</span> {inconsistency?.["Follow-Up Question"] || "No Follow-up Available"}
                              </Typography>
                          {expandedItems[key] && (
                            <>
                              <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                                {inconsistency?.Summary || "No Summary Available"}
                              </Typography>
                           
                            </>
                          )}
                          <Button size="small" onClick={() => toggleDetails(key)} sx={{ textTransform: "none" }}>
                            {expandedItems[key] ? "Hide details" : "Show more detail"}
                          </Button>
                        </Box>
                      );
                    }) : (
                      null
                      // <Typography variant="body2" color="textSecondary">No Inconsistencies Found</Typography>
                    )}
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Box>
        ) : (
          <Card className="h-full" sx={{ p: 3, boxShadow: 3, borderRadius: 2, border: "1px solid #ddd", height : "60vh"}}>
            <Typography variant="h6" fontWeight="bold" display="flex" alignItems="center">
              📂 Case File Cross Examination
            </Typography>
            <CardContent className="h-full flex justify-center items-center flex-col" sx={{ display: "flex", flexDirection: "column", alignItems: "center", mt: 2, color: "gray" }}>
              <InsertDriveFileIcon sx={{ fontSize: 40, color: "lightgray" }} />
              <Typography variant="body2" mt={1}>
                Analysis will appear as the interview progresses...
              </Typography>
            </CardContent>
          </Card>
        )}

        {/* Right Column - Interview Inconsistencies */}
        {/* {!interviewInconsistencies?.length ?      <Box sx={{ boxShadow: 'rgba(17, 17, 26, 0.05) 0px 1px 0px, rgba(17, 17, 26, 0.1) 0px 0px 8px', padding: 3, borderRadius: "10px" }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Interview Inconsistencies
          </Typography>
          {interviewInconsistencies?.map((item) => {
            const itemKey = `interview_${item.id}`;
            return (
              <Card key={itemKey} sx={{ mb: 2, p: 1 }}>
                <CardContent>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {item.title}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    <strong>Follow-up:</strong> {item.followUp}
                  </Typography>

                 
                  {expandedItems[itemKey] && (
                    <Typography variant="body2" sx={{ mt: 1, color: "gray" }}>
                      <strong>Details:</strong> {item.details}
                    </Typography>
                  )}

                  
                  <Typography
                    variant="body2"
                    color="primary"
                    sx={{ mt: 1, cursor: "pointer" }}
                    onClick={() => toggleDetails(itemKey)}
                  >
                    {expandedItems[itemKey] ? "Show less" : "Show more detail"}
                  </Typography>
                </CardContent>
              </Card>
            );
          })}
        </Box> : <Card className="h-[55vh]" sx={{ p: 3, boxShadow: 3, borderRadius: 2, border: "1px solid #ddd" }}>
            <Typography variant="h6" fontWeight="bold" display="flex" alignItems="center">
            🔍 Interview Inconsistencies
            </Typography>
            <CardContent className="h-full flex justify-center items-center flex-col" sx={{ display: "flex", flexDirection: "column", alignItems: "center", mt: 2, color: "gray" }}>
              <InsertDriveFileIcon sx={{ fontSize: 40, color: "lightgray" }} />
              <Typography variant="body2" mt={1}>
                Analysis will appear as the interview progresses...
              </Typography>
            </CardContent>
          </Card>} */}
      </Box>
    </Box>
  );
}

export default InterviewAssistant
