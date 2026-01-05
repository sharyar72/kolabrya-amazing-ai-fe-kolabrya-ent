import { Box } from "@mui/material";
import React, { ReactNode } from "react";
import { CustomStyles } from "types/common.types";
import defaultStyles, { StylesClasses } from "./styles";
import { getStyles } from "utils/common";
// import colors from "styles/color"; // Not needed in this simple layout

type AuthLayoutProps = {
  children: ReactNode;
  customStyles?: CustomStyles<StylesClasses>;
  // The 'image' and 'design' props are now unused for this centered layout, 
  // but kept for compatibility if needed elsewhere.
  image?: string; 
  design?: string;
};

const AuthLayout = ({
  children,
  customStyles,
  // image, // Commented out unused props
  // design, // Commented out unused props
}: AuthLayoutProps) => {
  const styles = getStyles<StylesClasses>(defaultStyles, customStyles);

  return (
    <Box
      sx={{
        // Mimic the overall light blue/grey background of the image
        background: '#eef3fa',
        // background: 'linear-gradient(135deg, #f0f4ff 0%, #d9e2f3 40%, #c5d6f7 100%)', // Original gradient if preferred
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column", // Stack logo and content vertically
        alignItems: "center",
        justifyContent: "flex-start", // Start from the top
        pt: 5, // Padding top for the logo
        pb: 5, // Padding bottom
      }}
      className={`w-full`}
    >
      {/* NOTE: The Logo and Title are now handled directly inside the LoginPage
        to ensure they stay above the centered card (Paper).
        This AuthLayout now only centers the content passed to it (which is the Login Form Paper).
      */}
      
      {/* Content wrapper: This box ensures the content (the form) is rendered */}
      <Box className="" {...styles("content")}>
        {children}
      </Box>
    </Box>
  );
};

export default AuthLayout;