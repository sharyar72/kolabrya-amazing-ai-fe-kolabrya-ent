import { Box } from "@mui/material";
import React, { ReactNode } from "react";
import { CustomStyles } from "types/common.types";
import defaultStyles, { StylesClasses } from "./styles";
import { getStyles } from "utils/common";
import colors from "styles/color";
// import loginBg from "../../assets/login.svg"

type AuthLayoutProps = {
  children: ReactNode;
  customStyles?: CustomStyles<StylesClasses>;
  image: string;
  design: string;
};

const AuthLayout = ({
  children,
  customStyles,
  image,
  design,
}: AuthLayoutProps) => {
  const styles = getStyles<StylesClasses>(defaultStyles, customStyles);


  return (
    <Box
    sx={{
      background: 'linear-gradient(135deg, #f0f4ff 0%, #d9e2f3 40%, #c5d6f7 100%)',
    }}
      className={` flex justify-center items-center  w-full min-h-[100vh]`}
    // style={{  backgroundImage: `url(${loginBg})`, backgroundPosition: "center" }}
    >


      {/* <Box className="col-span-2"  {...styles("backgroundSection")}> */}
      {/* <Box {...styles("heading")}> */}
      {/* <Box sx={{ marginTop: -10, marginLeft: -2, fontSize: 32, letterSpacing: 0, lineHeight: 1.2 }}>
            AI for Workplace <br /> Investigators & Lawyers

          </Box> */}
      {/* Make your meetings easier and more productive */}
      {/* </Box> */}
      {/* <Box {...styles("description")}>
          Get insights about your meetings through state of the art artificial
          intelligence
        </Box> */}
      {/* <Box
          // className={design}
          // // sx={{mt:5}}
          // // {...styles("image")}
          component="img"
          src={image}
          alt="login-preview"
        /> */}
      {/* <Box component={"img"} sx={{ width: "100%", height: "100%" }} src="/assets/Frame 38241.png" /> */}
      {/* </Box> */}
      <Box className=""  {...styles("content")}>{children}</Box>
    </Box>
  );
};

export default AuthLayout;
