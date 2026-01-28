import { Styles } from "types/common.types";

const hideWaterMarkPortion = "185px";

const styles: Styles<StylesClasses> = {
  heading: {
    position: "sticky",
    // height: "60px",
    background: "white",
    inset: `0 0 auto 0`,
    fontSize: "16px",
    fontWeight: 600,
    letterSpacing: "-1.1px",
    mt : "8px"
    // padding: "15px",
  },
  wrapper: {
    height: "97%",
    padding: "0 0px 5px 0",
    width: `calc(99% + ${hideWaterMarkPortion})`,
    // overflow: "auto",
    marginLeft: `-${hideWaterMarkPortion}`,
    paddingBottom: "80px",
  },
  diagramContainer: { width: "100%", height: "100%", overflow: "hidden" },
  tabButtonSelected: {
    color: "textColor.dark",
    fontSize: "22px",
    fontWeight: 600,
    letterSpacing: " -1.1px",
    cursor: "default",
  },
};

type StylesClasses =
  | "heading"
  | "wrapper"
  | "diagramContainer"
  | "tabButtonSelected";

export default styles;
