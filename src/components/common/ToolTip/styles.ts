import { Styles } from "types/common.types";

export type StylesClasses = "main" | "tooltip" | "tooltipContainer";

const styles: Styles<StylesClasses> = {
  main: {
    position: "relative",
  },
  tooltipContainer: {
    position: "absolute",
    zIndex: 200,
  },
  tooltip: {
    backgroundColor: "#0F1827",
    boxShadow: "0px 4px 10px 0px rgba(0, 0, 0, 0.15)",
    borderRadius: "12px",
    color: "white",
    padding: "12px",
    transition: "all 1s",
    marginTop: "5px",
    marginInline: "auto",
    width: "max-content",
    maxWidth: "500px",
  },
};

export default styles;
