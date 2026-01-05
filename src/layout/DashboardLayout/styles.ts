import colors from "styles/color";
import { Styles } from "types/common.types";

const headerHeight = "80px";

const styles: Styles<StylesClasses> = {
  wrapper: {
    // display: "flex",
    height: "100vh",
    position: "relative",
    bgcolor : "",
    // padding : "20px"

  },

  initials: {
    backgroundColor: colors.primary,
    fontWeight: "bold",
    fontSize: "22px",
    textTransform: "uppercase",
    padding: "10px",
    borderRadius: "50%",
    color: "custom.label",
    height: "52px",
    width: "52px",
    textAlign: "center",
  },

  yNav: {
    width: "300px",
    // display: "flex",
    // flexDirection: "column",
    alignItems: "center",
   
    // borderRadius : "16px",
    position: "relative",
    // minHeight : "70vh",
    // height : "85vh",
    // boxShadow: "4px 75px 8px -7px #b5b5b559",
    padding: "10px",
    // marginTop : "100px",
    // backgroundColor : "white",
     paddingY: "20px",
  },

  container: {
    flexGrow: 1,
  },

  xNav: {
    position: "fixed",
    height: `${headerHeight}`,
    display: "flex",
    flexGrow : 1,
    alignItems: "center",
    padding: "0 20px",
    width : "100%",
    // marginBottom : '100px',
    boxShadow: "1px 7px 8px -7px #b5b5b559",
    zIndex : 20,
    backgroundColor :  'white'
  },

  main: {
    // backgroundColor: "custom.background",
    // height: `calc(100vh - ${headerHeight})`,
    overflow: "auto",
    padding: "10px",
    flexGrow: 1,
  },

  yNavItems: {
    display: "flex",
    
    flexDirection: "column",
    gap: "15px",
 
    "& img": {
      cursor: "pointer",
    },
  },

  expandArrow: {
    height: "40px",
    width: "40px",
    padding: "5px",
    backgroundColor: "custom.background",
    borderRadius: "4px",
    margin: "20px 0",
    cursor: "pointer",
  },

  xNavItems: {
    flexGrow: 1,
  },

  menuItem: {
    
    boxSizing: "content-box",
  },
  modalWrapper: {
    background: "white",
    width: "350px",
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    boxShadow: 24,
    p: "20px 30px",
    // borderRadius: "8px",
  },
  closeIcon: {
    position: "absolute",
    top: 5,
    right: 5,
  },
  mainContainer: {
   display : "flex", 
  //  paddingY : "100px" , 
  //  paddingX : "10px", 
   bgcolor : colors.primary ,
   gap : 1,
   height : "100vh",
   
  },
  childContainer : {
    height : "85vh",
    overflowY : "hidden",
    overflowX : "hidden",
    width : "100%"
  }
};

export type StylesClasses =
  | "wrapper"
  | "main"
  | "container"
  | "initials"
  | "xNav"
  | "yNav"
  | "xNavItems"
  | "yNavItems"
  | "expandArrow"
  | "menuItem"
  | "modalWrapper"
  | "closeIcon"
  | "mainContainer"
  | "childContainer"
  ;

export default styles;
