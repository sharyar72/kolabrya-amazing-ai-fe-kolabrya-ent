import { Styles } from "types/common.types";

const styles: Styles<StylesClasses> = {
  wrapper: {},
  icon: {
    backgroundColor: "primary.main",
    borderRadius: "4px",

    "&:hover": {
      backgroundColor: "primary.main",
      boxShadow: "-1px 1px 3px 1px #0000003b",
    },
  },
  popover: {
    background: "transparent",
  },
  modalWrapper: {
    padding: "16px",
  },
  heading: {
    fontSize: "18px",
    my: "10px",
    color: "custom.heading",
    fontWeight: "600",
  },
  description: { letterSpacing: "-0.05em", mb: "20px" },
  link: {
    color: "#0F1826",
    fontSize: "16px",
    fontWeight: 600,
    letterSpacing: "-0.8px",
    padding: "10px 18px",
    borderRadius: "4px",
    border: "1px solid #EEF2F9",
    maxWidth: "350px",
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
  },
  copyBtn: {
    width: "100%",
    height: "50px",
    mt: "15px",
    fontSize: "16px",
    fontWeight: "600",
  },
};

type StylesClasses =
  | "wrapper"
  | "icon"
  | "popover"
  | "modalWrapper"
  | "heading"
  | "description"
  | "link"
  | "copyBtn";

export default styles;
