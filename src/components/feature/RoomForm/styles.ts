import { Styles } from "types/common.types";

const styles: Styles<StylesClasses> = {
  wrapper: {
    display: "flex",
    gap: "20px",
    padding: "15px 10px",
    width: "60vw",
    borderRadius : "4px",
    position: "relative",
    // justifyContent : "center",
    // height: "95vh",
    backgroundColor : "#fff"
  },

  image: {
    width: "45%",
    objectFit: "cover",
    borderRadius : "6.74px"
  },

  form: {
    width: "45%",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },

  heading: {
    fontSize: "32px",
    fontWeight: 600,
    letterSpacing: " -0.05em",
    lineHeight: "44.8px",
  },

  description: {
    fontSize: "18px",
    fontWeight: 400,
    letterSpacing: " -0.05em",
    lineHeight: "27.9px",
  },
  line : {
    borderBottom : "0.5px solid #293445",
    width : "205px",
    marginTop : "10px"
  }
};

type StylesClasses = "wrapper" | "image" | "heading" | "form" | "description" | "line";

export default styles;
