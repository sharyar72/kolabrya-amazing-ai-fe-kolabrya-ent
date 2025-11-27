import {
  Box,
  Button,
  IconButton,
  Tooltip,
  ButtonBase,
  Typography,
} from "@mui/material";
import InformationBox from "components/common/InformationBox";
import { HeaderProps } from "./header-props";
import { useEffect, useState } from "react";
import CustomTooltip from "components/common/ToolTip";
import styles from "./styles";
import SummaryModal from "components/common/SummaryModal";

export const Header = (props: HeaderProps) => {
  const [productivityScore, setProductivityScore] = useState<any>("");
  const [open, setOpen] = useState<boolean>(false);
  const [finalSummary, setFinalSummaryData] = useState<any>("");
  
  const historyFeature =  process.env.HISTORY_PAGE_SOME_FEATURE
  useEffect(() => {
    if (props?.roomObject) {
      // try {
      //   let data = props?.roomObject?.productivityScores;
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
      //   console.log("feedback score", feedback);
      // } catch (error) {
      //   console.log("error", error);
      // }
      

      try {
        // console.log(props?.roomObject?.summary , "room object sumarry");
        
        let data = JSON.parse(props?.roomObject?.productivityScores);
     
        setProductivityScore(data);
      } catch (error) {
        // console.log(error, "error new");
      }
    }
  }, [props?.roomObject?.productivityScores]);

  useEffect(()=>{
    if(props?.roomObject){
      setFinalSummaryData(props?.roomObject?.finalSummary)
    }
  },[props?.roomObject?.finalSummary])
  return (
    <div className="bg-white p-2 flex flex-row items-center h-20">
     {historyFeature &&  <Box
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
      </Box>}
      <span className="grow"></span>
      {historyFeature && <GetSummaryBtn setOpen={setOpen} />}

      {historyFeature && <SummaryModal
        setFinalSummaryData={setFinalSummaryData}
        finalSummary={finalSummary}
        open={open}
        setOpen={setOpen}
        modalHeading="Meeting summary"
        botID={props.roomId}
        isEditAble={true}
      />}
    </div>
  );
};

type GetSummaryBtn = {
  setOpen: any;
};

const GetSummaryBtn = ({ setOpen }: GetSummaryBtn) => {
  return (
    <Box sx={{ ...styles.wrapper }}>
      <ButtonBase
        sx={{
          ...styles.button,
          backgroundColor: "#EEF2F9",
          color: "black",
          zoom: 0.8,
        }}
        onClick={() => setOpen(true)}
      >
        Get Summary
      </ButtonBase>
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
