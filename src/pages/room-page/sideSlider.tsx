import { Button, Typography } from "@mui/material";
import { Box, flexbox } from "@mui/system";
import { socket } from "pages/common/socket";
import React, { useEffect, useState } from "react";
import { bulbOn } from "store/slices/keywordSuggestion-slice";
import { useAppDispatch } from "store/store-hooks";
type sidebarProps = {
  click: () => void;
  bulb: any;
};
const SideSlider = ({ click, bulb }: sidebarProps) => {
  const [keywordsSuggestionData, setKeywordsSuggestionData] = useState<any>([]);

  const dispatch = useAppDispatch();

  useEffect(() => {

    socket.on("keywordsSuggestion", (data: any) => {

      
      try {

        if (data) {
          manageData(data);

          
        }
      } catch (error) {
        console.log(error, "error keywordsSuggestion");
      }
    });
  }, []);

  const manageData = (data: any) => {
    if (data) {
    
      
      const parseData = JSON.parse(data);
      setKeywordsSuggestionData((prev: any) => [...parseData, ...prev]);
      dispatch(bulbOn());
    }
  };

  
  return (
    <Box
      sx={{
        background: "#EEF2F9",
        boxShadow: "0px 4px 10px 0px rgba(0, 0, 0, 0.25)",
        position: "absolute",
        top: "80px",
        right: "10px",
        padding: "24px",
        height: "calc(100vh - 80px)",
        zIndex: 9999,
        overflowY: "scroll",
        width: "40%",
        visibility: bulb ? "visible" : "collapse",
        opacity: bulb ? 1 : 0,
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <Box
          sx={{
            fontSize: 22,
            fontWeight: 600,
          }}
        >
          Throwbacks to topics
        </Box>
        <Button
          sx={{
            padding: "2px 19px",
            border: "1px solid #000",
            textAlign: "center",
            borderRadius: "12px",
            color: "black",
          }}
          onClick={() => click()}
        >
          Close
        </Button>
      </Box>
      {keywordsSuggestionData && keywordsSuggestionData?.length ? (
        Array.isArray(keywordsSuggestionData) ? (
          keywordsSuggestionData?.map((suggestion: any, index) => {
            return (
              <Box
                sx={{
                  bgcolor: "white",
                  padding: "11px 12px",
                  borderRadius: "4px",
                  marginTop: "20px",
                }}
                key={index}
              >
                <Box
                  sx={{
                    display: "flex",
                    padding: "4px 8px",
                    alignItems: "flex-start",
                    gap: "10px",
                    background: "#CFE0FF",
                    color: "#0B5FFF",
                    width: "max-content",
                  }}
                >
                  {suggestion?.keywords}
                </Box>
                <Typography
                  sx={{
                    color: "#27292C",
                    fontSize: "12px",
                    marginTop: "15px",
                    textTransform: "capitalize",
                  }}
                >
                  {suggestion?.createdAt || new Date().toDateString()}
                </Typography>
                <Typography
                  sx={{
                    color: "#27292C",
                    fontSize: "12px",
                    marginTop: "5px",
                    textTransform: "capitalize",
                    fontWeight: 700,
                  }}
                >
                  {suggestion?.text}
                </Typography>
              </Box>
            );
          })
        ) : (
          <Box
            sx={{
              width: "100%",
              height: "calc(100vh - 180px)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Typography>No keyword suggestions</Typography>
          </Box>
        )
      ) : (
        <Box
          sx={{
            width: "100%",
            height: "calc(100vh - 180px)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Typography>No keyword suggestions</Typography>
        </Box>
      )}
    </Box>
  );
};

export default SideSlider;
