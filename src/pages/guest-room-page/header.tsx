import { Box, Typography } from "@mui/material";
import InformationBox from "components/common/InformationBox";
import { HeaderProps } from "./header-props";
import { TranscriptComponent } from "./transcript-manager";
import { socket } from "pages/common/socket";
import { useEffect, useState } from "react";

export const Header = (props: HeaderProps) => {
  const [productivityScore, setProductivityScore] = useState<any>("");
  const guestFeature = process.env.GUEST_PAGE_SOME_FEATURE;
  useEffect(() => {
    socket.on("ProductivityScore-item", (data: any) => {
      try {
        if (data) {
          let scoreData = JSON.parse(data || "");

          setProductivityScore(scoreData);
        }
      } catch (error) {
        console.log(error, "error new");
      }
    });
  }, []);

  useEffect(() => {
    if (props?.roomObject) {
      try {
        let data = JSON.parse(props?.roomObject?.productivityScores);
        setProductivityScore(data);
      } catch (error) {
        console.log(error, "error new");
      }
    }
  }, [props?.roomObject?.productivityScores]);

  return (
    <div className="bg-white p-2 flex flex-row items-center h-20">
    {
      guestFeature &&   <Box
      sx={{
        display: "flex",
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
    }

      <span className="grow"></span>

      <span className="m-3">
        <Box sx={{ visibility: "collapse" }} >
          <TranscriptComponent
            roomId={props.roomId}
            onMindMap={props.onMindMap}
            fetchRoomDataAndUpdate={props.fetchRoomDataAndUpdate}
          />
        </Box>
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
