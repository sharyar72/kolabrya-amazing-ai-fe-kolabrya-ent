import { Box, Typography } from "@mui/material";
import React, { ReactNode } from "react";
import defaultStyles, { StylesClasses } from "./style";
import { CustomStyles } from "types/common.types";
import { getStyles } from "utils/common";
type ForgetPasswordLayout = {
    children: ReactNode;
    customStyles?: CustomStyles<StylesClasses>;
};
const ForgetPasswordLayout = ({ children, customStyles }: ForgetPasswordLayout) => {
    const styles = getStyles<StylesClasses>(defaultStyles, customStyles);


    return (
        <Box sx={{width : "100%"}}>
            <Box {...styles("wrapper")}>
                <Box {...styles("backgroundSection")}>
                    <Box {...styles("heading")}>
                        Make your meetings easier and more productive
                    </Box>
                    <Box {...styles("description")}>
                        Get insights about your meetings through state of the art artificial
                        intelligence
                    </Box>
                    <Box
                        {...styles("image")}
                        component="img"
                        src="/images/forgetBanner.png"
                        alt="login-preview"
                    />
                </Box>
                <Box {...styles("content")}>{children}</Box>
            </Box>
           
        </Box>
    )
}
export default ForgetPasswordLayout;