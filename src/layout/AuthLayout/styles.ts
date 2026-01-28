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
    height: "80vh",
    display: "flex",
    padding : "10px"
  },
  backgroundSection: {
    position: "relative",
    // overflow: "hidden",
    // flexBasis: "45%",
    backgroundColor: "primary.main",
    color: "#FFF",
    padding: " 10px",
    // padding: "80px 0",
    // margin: "20px",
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
    // maxHeight: "50vh",
    position: "absolute",
    inset: "auto 0 0 0",
    zIndex: 1,
  },

  content: {
    flexBasis: "55%",
    padding: "2% 5%",
  },
};

export default styles;
