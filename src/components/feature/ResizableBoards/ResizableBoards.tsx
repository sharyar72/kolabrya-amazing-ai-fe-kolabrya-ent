import DragHandleIcon from "@mui/icons-material/DragHandle";
import { Box } from "@mui/material";
import React, { ReactNode } from "react";
import { ResizableBox } from "react-resizable";
import styles from "./styles";
import useWindowDimensions from "hooks/useWindowDimensions";

const ResizableDashboard = ({
  screenOne,
  screenTwo,
  // screenThree,
}: {
  screenOne: ReactNode;
  screenTwo: ReactNode;
  // screenThree: ReactNode;
}) => {
  const [{ width }] = useWindowDimensions();
  const maxWidth = 900 - (1440 - width);
  return (
    <Box sx={styles.wrapper}>
      <Box sx={styles.main}>
        <ResizableBox
          style={styles.leftScreen}
          width={500}
          handle={<></>}
          axis="x"
        >
          <ResizableBox
            style={styles.box}
            height={200}
            axis="y"
            resizeHandles={["s"]}
            minConstraints={[200, 10]}
            maxConstraints={[maxWidth, 1200]}
          // handle={
          //   <Box sx={styles.dragHorizontal}>
          //     <DragHandleIcon />
          //   </Box>
          // }
          >
            {screenOne}
          </ResizableBox>
          {/* <ResizableBox
            height={200}
            axis="y"
            style={styles.box}
            handle={<></>}
            minConstraints={[200, 100]}
            maxConstraints={[maxWidth, 1200]}
          >
            {screenThree}
          </ResizableBox> */}
        </ResizableBox>
        <ResizableBox
          width={600}
          className="step-2"
          resizeHandles={["w"]}
          minConstraints={[50, 50]}
          maxConstraints={[maxWidth, 900]}
          style={styles.rightScreen}
          // handle={
          //   <Box sx={styles.dragVertical}>
          //     <DragHandleIcon sx={{ transform: "rotate(90deg)" }} />
          //   </Box>
          // }
          axis="x"
        >
          {screenTwo}
        </ResizableBox>
      </Box>
    </Box>
  );
};

export default ResizableDashboard;
