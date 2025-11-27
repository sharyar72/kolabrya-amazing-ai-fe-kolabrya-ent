import { SxProps } from "@mui/material";
import { CSSProperties } from "react";

const draggableStyles: SxProps = {
  position: "absolute",
  background: "#ebebeb",
  zIndex: 50,
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
};

const styles: Record<
  "wrapper" | "main" | "dragVertical" | "dragHorizontal",
  SxProps
> &
  Record<"leftScreen" | "rightScreen" | "box", CSSProperties> = {
  wrapper: {
    height: "100%",
    padding: "10px",
    maxHeight: "calc(100vh - 90px)",
  },
  main: {
    height: "100%",
    display: "flex",
    flexWrap: "nowrap",
    borderRadius: "4px",
    overflow: "hidden",
    gap: "10px"
  },
  leftScreen: {
    flexGrow: 1,
    display: "flex",
    flexDirection: "column",
    minHeight: "95%",
    height: "100%",
    position: "relative",
  },
  box: {
    flexGrow: "1",
    width: "100%",
    position: "relative",
  },
  rightScreen: {
    flexGrow: 1,
    position: "relative",
  },
  dragVertical: {
    ...draggableStyles,
    inset: "0 0 0 0",
    width: "10px",
    height: "100%",
    cursor: "w-resize",
  },
  dragHorizontal: {
    ...draggableStyles,
    inset: "auto 0 0 0",
    width: "100%",
    height: "10px",
    cursor: "s-resize",
  },
};

export default styles;
