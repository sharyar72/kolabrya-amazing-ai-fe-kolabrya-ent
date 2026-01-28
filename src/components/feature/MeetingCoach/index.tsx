import { Box } from "@mui/material";
import Chart from "react-google-charts";
import { Styles } from "types/common.types";
import { useEffect, useState } from "react";
import UserInput from "components/userInput/userInput";
const MeetingCoach = ({
  participationLevelChart,
  participationLevelHtml,
  participationLevel,
  modalView,
}: any) => {
  const options = {
    title: "Level of participation in meeting",
    pieHole: 0.4,
    is3D: true,
    titleTextStyle: {
      fontSize: modalView ? 16 : "auto",
    },
  };

  return (
    <Box sx={{ display: "flex", p: "20px 30px" }}>
      <Box>
        <Chart
          chartType="PieChart"
          width="100%"
          // height="400px"
          data={participationLevelChart}
          //   data={tempData}
          options={options}
          style={{ fontSize: "18px", color: "red" }}
        />
      </Box>
      <Box
        sx={{
          dd: {
            fontSize: modalView ? "14px" : "small",
            marginBottom: modalView ? "15px" : "0",
          },
          dt: {
            fontWeight: "700",
            fontSize: modalView ? "18px" : "auto",
          },
        }}
      >
        <div>{participationLevelHtml}</div>
        {/* <dl>
          <dt>Sarah</dt>
          <dd>
            - Great job initiating the conversation and keeping it going. Keep
            up the enthusiasm!
          </dd>
          <dt>Josh</dt>
          <dd>
            - Excellent engagement and active listening. Keep staying up-to-date
            with the latest advancements.
          </dd>
          <dt>John</dt>
          <dd>
            - Great participation and asking insightful questions. Keep up the
            curiosity and critical thinking.
          </dd>
        </dl> */}
      </Box>
    </Box>
  );
};

export default MeetingCoach;
