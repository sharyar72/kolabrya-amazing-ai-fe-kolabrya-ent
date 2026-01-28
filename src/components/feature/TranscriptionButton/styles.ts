import { Styles } from "types/common.types";

const styles: Styles<StylesClasses> = {
  wrapper: {
    display: "flex",
    backgroundColor: "black",
    borderRadius: "27px",
    alignItems: "center",
    pr: "20px",
  },

  button: {
    margin: "5px",
    padding: "10px 20px",
    borderRadius: "24px",
    fontSize: "16px",
    fontWeight: 600,
    letterSpacing: "-0.05em",
    maxWidth: "200px",
    minWidth: "200px",
    whiteSpace: "nowrap",
    transition: "background-color 0.5s",
  },

  session: { display: "flex", gap: "10px", alignItems: "center" },

  iconBtn: {
    display: "none", // remove this to enable it again
    background: "rgb(248 248 248 / 20%)",
    "&:hover": {
      background: "rgb(248 248 248 / 40%)",
    },
  },

  icon: { color: "white" },

  time: { color: "white", width: "90px", textAlign: "center" },
};

type StylesClasses =
  | "wrapper"
  | "button"
  | "session"
  | "icon"
  | "iconBtn"
  | "time";

export default styles;
