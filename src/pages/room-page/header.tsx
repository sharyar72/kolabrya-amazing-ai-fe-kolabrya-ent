import { Box, Typography } from "@mui/material";
import InformationBox from "components/common/InformationBox";
import CopyLink from "components/feature/CopyLink";
import { HeaderProps } from "./header-props";
import { TranscriptComponent } from "./transcript-manager";
import { socket } from "pages/common/socket";
import { useEffect, useState } from "react";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { bulbOff } from "store/slices/keywordSuggestion-slice";
import CustomTooltip from "components/common/ToolTip";

export const Header = (props: HeaderProps) => {
  const [productivityScore, setProductivityScore] = useState<any>("");
  const [isBlinking, setIsBlinking] = useState(false);
  const [bulbColor, setBulbColor] = useState("grey");

  const { isBulbOn } = useAppSelector((state) => state.keywordSuggestionSlice);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (isBulbOn) {
      let interval = setInterval(() => {
        setBulbColor((prevColor) =>
          prevColor === "#FFA500" ? "grey" : "#FFA500"
        );
      }, 1000);

      return () => {
        clearInterval(interval);
      };
    } else {
      setBulbColor("grey");
    }
  }, [isBulbOn]);

  useEffect(() => {
    socket.on("ProductivityScore-item", (data: any) => {
      // try {
      //   
      //   const feedback: any = {};
      //   let currentKey = "";
      //   data.split("\n").forEach((line: any) => {
      //     if (line.trim() !== "") {
      //       if (line.includes(" is ")) {
      //         currentKey = line.split(" is ")[0];
      //         feedback[currentKey] = line.split(" is ")[1].replace(/"/g, "");
      //       } else if (line.startsWith("Rationale for the score: ")) {
      //         feedback[`Rationale for the score ${currentKey}`] = line.replace(
      //           "Rationale for the score: ",
      //           ""
      //         );
      //       }
      //     }
      //   });
      //  
      //   setProductivityScore(feedback);
      // } catch (error) {
      //  
      // }
      try {
        if (data) {
         
          let scoreData = JSON.parse(data || "");
        
          setProductivityScore(scoreData);
        }
      } catch (error) {
      
      }
    });
  }, []);

  useEffect(() => {
    if (props?.roomObject) {
      // try {
      //   let data = props?.roomObject?.productivityScores;
      //   
      //   const feedback: any = {};
      //   let currentKey = "";
      //   data.split("\n").forEach((line: any) => {
      //     if (line.trim() !== "") {
      //       if (line.includes(" is ")) {
      //         currentKey = line.split(" is ")[0];
      //         feedback[currentKey] = line.split(" is ")[1].replace(/"/g, "");
      //       } else if (line.startsWith("Rationale for the score: ")) {
      //         feedback[`Rationale for the score ${currentKey}`] = line.replace(
      //           "Rationale for the score: ",
      //           ""
      //         );
      //       }
      //     }
      //   });
      //   setProductivityScore(feedback);
     
      // } catch (error) {
      //
      // }

      try {
        let data = JSON.parse(props?.roomObject?.productivityScores);
        setProductivityScore(data);
      } catch (error) {
       
      }
    }
  }, [props?.roomObject?.productivityScores]);
  
  return (
    <div className="bg-white p-2 flex flex-row items-center h-20">
      <Box
        sx={{
          display: "none",
          gap: "12px",
        }}
      >
        <InformationBox
          label="Collaboration Score"
          value={
            productivityScore && productivityScore["Collaboration"]["Score"]
          }
          info={{
            heading: "Collaboration Score",
            //   description:
            //     productivityScore &&
            //     productivityScore["Collaboration"]["Rationale for the score"],
            // }
            description: (
              <InfoDesc
                productivityScore={
                  productivityScore && productivityScore["Collaboration"]
                }
              />
            ),
          }}
          infoDescription="A gauge of participant engagement and collective contribution."
          waysToImprove={
            productivityScore &&
            productivityScore["Collaboration"]["Ways to improve"]
          }
          type={productivityScore && "detailed"}
        />
        <InformationBox
          label="Productivity Score"
          type={productivityScore && "detailed"}
          value={
            productivityScore && productivityScore["Productivity"]["Score"]
          }
          info={{
            heading: "Productivity Score",
            description: (
              <InfoDesc
                productivityScore={
                  productivityScore && productivityScore["Productivity"]
                }
              />
            ),
          }}
          infoDescription="A measure of a meeting's efficiency and goal-achievement."
          waysToImprove={
            productivityScore &&
            productivityScore["Productivity"]["Ways to improve"]
          }
        />
      </Box>
      <span className="grow"></span>

      <span className="m-3 flex items-center gap-2">
        <Box sx={{ visibility: "collapse" }} >
          <TranscriptComponent
            isActiveMeeting={props.isActiveMeeting}
            roomId={props.roomId}
            onMindMap={props.onMindMap}
            fetchRoomDataAndUpdate={props.fetchRoomDataAndUpdate}
          />
        </Box>
        {/* <Box>
          <CustomTooltip
            title="Throwbacks to topics"
            description="View similar topics discussed in past meetings."
          >
            <div className="py-1  cursor-pointer" >
              <LightbulbIcon
                onClick={() => {
                  props.onbulb();
                  isBulbOn && dispatch(bulbOff());
                }}
                sx={{ color: bulbColor, fontSize: `${30}px` }}
              />
            </div>
          </CustomTooltip>
        </Box> */}

        {process.env.COPY_LINK && <CopyLink />}
      </span>
    </div>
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
