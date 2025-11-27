import { Styles } from "types/common.types";

const styles: Styles<StylesClasses> = {
  wrapper: {
    display: "flex",
    backgroundColor: "black",
    borderRadius: "27px",
    alignItems: "center",
    // pr: "20px",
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
};

type StylesClasses = "wrapper" | "button";

export default styles;
