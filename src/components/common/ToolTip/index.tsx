import { ReactNode, useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";
import defaultStyles, { StylesClasses } from "./styles";
import { getStyles } from "utils/common";
import { CustomStyles } from "types/common.types";

type TooltipProps = {
  children: ReactNode;
  title: string;
  description?: string;
  customStyles?: CustomStyles<StylesClasses>;
};

// tooltipMaxWidth value should be the same as in the styles.ts file
const tooltipMaxWidth = 500;
const extraSpacing = 20;
const totalTooltipSpace = tooltipMaxWidth + extraSpacing;

const CustomTooltip = ({
  children,
  title,
  description,
  customStyles,
}: TooltipProps) => {
  const styles = getStyles<StylesClasses>(defaultStyles, customStyles);

  const [showTooltip, setShowTooltip] = useState<boolean>(false);
  const [tooltipLeftAligned, setTooltipLeftAligned] = useState<boolean>(true);
  const ref = useRef<HTMLDivElement | null>(null);

  const onLeave = () => setShowTooltip(false);
  const onEnter = () => setShowTooltip(true);

  useEffect(() => {
    const calculateSpace = () => {
      if (ref.current) {
        const rect = ref?.current?.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const spaceOnRight = viewportWidth - rect.right;
        const totalSpace = Math.abs(spaceOnRight) + rect.width;
        if (totalSpace < totalTooltipSpace) {
          setTooltipLeftAligned(false);
        }
      }
    };

    // Call the calculateSpace function initially and when the window resizes
    calculateSpace();
    window.addEventListener("resize", calculateSpace);

    // Cleanup the event listener when the component unmounts
    return () => {
      window.removeEventListener("resize", calculateSpace);
    };
  }, []);
  return (
    <Box {...styles("main")}>
      <Box onMouseEnter={onEnter} onMouseLeave={onLeave}>
        {children}
      </Box>

      <Box
        ref={ref}
        sx={{
          opacity: showTooltip ? 1 : 0,
          transition: ".4s all",
          zIndex: "400",
          position: "absolute",
          // right: tooltipLeftAligned ? "auto" : 0,
          right: "0",
        }}
      >
        <Box {...styles("tooltip")}>
          <Box sx={{ display: "inline", fontWeight: "700", fontSize: "14px" }}>
            {title}:{" "}
          </Box>

          <Box sx={{ display: "inline", fontSize: "12px" }}>{description}</Box>
        </Box>
      </Box>
    </Box>
  );
};

export default CustomTooltip;
