import { Styles } from "types/common.types";

const styles: Styles<StylesClasses> = {
  wrapper: {
    // display: "flex",
    // gap: "20px",
    padding: "18px 20px",
    width: "70vw",
    height: "85vh",
  
  },

  image: {
    width: "45%",
    objectFit: "cover",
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
};

type StylesClasses = "wrapper" | "image" | "heading" | "form" | "description";

export default styles;
