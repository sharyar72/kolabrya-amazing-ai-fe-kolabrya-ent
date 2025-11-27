import { Styles } from "types/common.types";

export type StylesClasses =
  | "wrapper"
  | "backgroundSection"
  | "heading"
  | "description"
  | "image"
  | "content";

const styles: Styles<StylesClasses> = {
  
  wrapper: {
    // height: "100vh",
    display: "flex",
    // alignItems : "center"
  },
  backgroundSection: {
    position: "relative",
    overflow: "hidden",
    flexBasis: "50%",
    backgroundColor: "primary.main",
    color: "#FFF",
    padding: "100px 35px",
    margin: "20px",
    borderRadius: "12px",
  },
  heading: {
    fontSize: "52px",
    fontWeight: 600,
    letterSpacing: "-3px",
    lineHeight: "55px",
    marginBottom: "20px",
  },
  description: {
    fontSize: "24px",
    fontWeight: 400,
    lineHeight: "30px",

    letterSpacing: "-1.6px",
  },
  image: {
    maxHeight: "50vh",
    display : "block",
    margin : "0 auto",
    // position: "absolute",
    // inset: "auto 0 0 0",
    zIndex: 1,
  },

  content: {
    flexBasis: "50%",
    padding: "10% 5%",
  },
};

export default styles;
