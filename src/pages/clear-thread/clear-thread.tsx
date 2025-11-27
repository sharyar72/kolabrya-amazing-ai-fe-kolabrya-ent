import { Alert, Box, Button, CircularProgress, FormControl, Snackbar, Tooltip, Typography } from "@mui/material";
import { DashboardLayout } from "layout";
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { RouteComponentProps, useNavigate } from "@reach/router";
import { FormEvent, RefObject, useEffect, useRef, useState } from "react";
import { RoomService } from "services/roomservice";
import DownloadIcon from '@mui/icons-material/Download';
import ReactMarkdown from 'react-markdown';
import { HttpService } from "services/httpservice";
import { GetMenuItems } from "components/Menu-Items/menu-items";
const ClearThread = ({
  botId,
}: RouteComponentProps<{ botId: string }>) => {
  const navigate = useNavigate()
  const [chatData, setChatData] = useState("");
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const getData = () => {
    setLoading(true);
    RoomService.clearThread(botId || "")
      .then((response) => {
        if (response?.data?.body?.status === 0) {
          setTimeout(() => {
            getData();
          }, 10000);
        } else if (Object.keys(response?.data?.body).length !== 0) {
          setChatData(response?.data?.body);
        }
      })
      .catch((err) => {
  
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const downloadTranscript = async () => {
    try {
      const response = await HttpService.CoreApiGet(`access/download-transcript/${botId}`);
      if (response.status === 200) {
      
        navigate(`${process.env.REACT_APP_CORE_BASE_VIDEO_URL}/transcription/${response?.data?.body?.fileName}`)
        
      } else {
        console.error("Unexpected response status:", response.status);
      }
    } catch (err) {
      console.error("Error downloading transcript:", err);
    }
  };
  
  useEffect(() => {
    getData();
}, []);
 
  return (
    <DashboardLayout menuItems={GetMenuItems()}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "100%",
          gridTemplateRows: "auto 1fr",
          justifyContent: "center",
          height: "85vh",
          alignItems: "flex-end",
          width: "100%",
        }}
      >
        <Box
          sx={{
            bgcolor: "#ffffff",
            width: "60%",
            height: "80vh",
            overflowY: "auto",
            mx: "auto",
            pb: "10px",
            borderRadius: "6px",
            boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
          }}
          ref={chatContainerRef}
        >
          <Box
            sx={{
              bgcolor: "#0b5fff",
              display: "flex",
              justifyContent: "space-between",
              position: "sticky",
              width: "100%",
              top: 0,
              left: 0,
              padding: "15px",
            }}
          >
            <Typography className="text-white">Meeting Transcript</Typography>
            <Button disabled={!chatData} sx={{ color: "#fff" }}>
              <DownloadIcon onClick={downloadTranscript}  sx={{ color: "#fff" }} />
            </Button>

          </Box>

          <div className="mt-2 px-[25px]">
            {loading ? (
              <div className="loading ">...</div>
            ) : !(chatData === "") ? (
              <div className="mt-2 ">
                <p className="text-sm mt-2 [&_ul]:!list-disc  [&_ul]:!list-inside">

                  <ReactMarkdown>
                    {chatData?.replace(/"/g, "")?.replace(/\\n/g, "\n")}
                  </ReactMarkdown>
                </p>
              </div>
            ) : (
              <p className="text-xl text-center font-semibold">
                No Record Found
              </p>
            )}
          </div>
        </Box>
      </Box>
    </DashboardLayout>
  );
};



export default ClearThread;
