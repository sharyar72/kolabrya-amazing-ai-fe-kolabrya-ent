import { Box, CircularProgress } from "@mui/material";
import React from "react";

const Loader = ()=>{
    return(
        <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              width: "100%",
              padding: "16%",
            }}
          >
            <CircularProgress size={100} />
          </Box>
    )
}
export default Loader;