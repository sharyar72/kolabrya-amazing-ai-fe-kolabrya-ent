import { Styles, SxProps } from "types/common.types";

const stickStyles = (at: "top" | "bottom"): SxProps => {
  const isTop = at === "top";
  return {
    position: "sticky",
    height: "60px",
    background: "white",
    inset: `${isTop ? "0" : "auto"} 0 ${isTop ? "auto" : "0"} 0`,
  };
};

const styles: Styles<StylesClasses> = {
  wrapper: {
    height: "100%",
    overflow: "auto",
    position: "relative",
  },
  heading: {
    ...stickStyles("top"),
    fontSize: "22px",
    fontWeight: 600,
    letterSpacing: "-1.1px",
    padding: "15px",
  },

  messages: {
    minHeight: "63%",
  },

  messageWrapper: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    padding: "15px",
    fontSize: "14px",
    fontWeight: 400,
    letterSpacing: "-0.7px",
  },

  icon: {
    width: "30px",
    height: "30px",
  },

  messageForm: {
    ...stickStyles("bottom"),
    padding: "0 10px 10px",
    "& .MuiFormControl-root": {
      boxShadow: "0px 0px 20px 0px rgba(0, 0, 0, 0.10)",
    },
    "& .MuiInputBase-root": {
      mt: 0,
    },
  },
};

type StylesClasses =
  | "wrapper"
  | "heading"
  | "icon"
  | "messages"
  | "messageWrapper"
  | "messageForm";

export default styles;
