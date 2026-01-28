import { Styles } from "types/common.types";


const styles: Styles<StylesClasses>  = {
  wrapper: {
    position: "relative",
    height: "calc(100vh - 40px)",
    margin: "20px",
    padding: "8% 10%",
    borderRadius: "8px",
    color: "white",
    backgroundColor: "primary.main",
  },
  heading: {
    fontSize: "60px",
    fontWeight: 600,
    letterSpacing: "-0.05em",
    lineHeight: "72px",
  },
  email: {
    fontSize: "32px",
    fontWeight: 400,
    letterSpacing: "-0.05em",
  },
  bgImg: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: "50%",
  },
 
};
 type StylesClasses = "email" | "heading" | "bgImg" | "wrapper" ;


export default styles;
