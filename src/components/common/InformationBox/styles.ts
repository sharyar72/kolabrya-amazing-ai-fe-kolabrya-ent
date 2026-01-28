import { Styles } from "types/common.types";

export type StylesClasses =
  | "mainWrapper"
  | "wrapper"
  | "label"
  | "value"
  | "infoIcon"
  | "infoWrapper"
  | "infoWrapperWhite"
  | "heading"
  | "description"
  | "getInsightBtn";

const styles: Styles<StylesClasses> = {
  mainWrapper: {
    position: "relative",
    // ":hover": {
    backgroundColor: "#EEF2F9",
    borderRadius: "8px",
    width :"max-content"
    // },
  },
  wrapper: {
    borderRadius: "4px",
    border: " 1px solid #E1EEF9",
    padding: "15px 20px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    cursor: "pointer",
  },
  label: {
    color: "#27292C",
    fontSize: "16px",
    fontWeight: 500,
    letterSpacing: " -0.64px",
  },
  value: {
    color: "textColor.dark",
    fontWeight: 800,
    fontSize: "16px",
  },
  infoIcon: {
    color: "#323232",
    fontSize: "16px",
    ml: "-8px",
  },
  infoWrapper: {
    zIndex: 200,
    position: "absolute",
    backgroundColor: "#0F1827",
    color: "white",
    padding: "12px",
    borderRadius: "4px",
    boxShadow: "0px 4px 10px 0px rgba(0, 0, 0, 0.15)",
    transition: "all 1s",
    width: "420px",
    WebkitBorderRadius: "12px",
  },
  infoWrapperWhite: {
    zIndex: 200,
    position: "absolute",
    backgroundColor: "white",
    padding: "12px",
    borderRadius: "4px",
    border: "1px solid #EEF2F9",
    transition: "all 1s",
    width: "420px",
    color: "black",
    WebkitBorderRadius: "12px",
    boxShadow: "rgba(100, 100, 111, 0.2) 0px 7px 29px 0px",
    // add new key
    left: "-160px !important"
  },
  heading: {
    fontSize: "14px",
    fontWeight: 700,
    letterSpacing: " -0.5px",
  },
  description: {
    fontSize: "12px",
    letterSpacing: "0.25px",
  },
  getInsightBtn: {
    color: "#000",
    fontFamily: "Inter",
    fontSize: "12px",
    fontStyle: "normal",
    fontWeight: "400",
    lineHeight: "140%",
    letterSpacing: "-0.48px",
    borderRadius: "4px",
    background: "#EEF2F9",
    padding: "4px 8px",
  },
};

export default styles;
