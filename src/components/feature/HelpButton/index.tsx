import PowerSettingsNewOutlinedIcon from "@mui/icons-material/PowerSettingsNewOutlined";
import { Box, IconButton, Tooltip } from "@mui/material";
import { navigate } from "@reach/router";
import routes from "router/routes";
import { clearUserData } from "store/slices/user-slice";
import { useAppDispatch } from "store/store-hooks";
import { CustomStyles } from "types/common.types";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import HelpModal from "./HelpModal";
import { useState } from "react";
type LogoutButtonProps = {
  customStyles?: CustomStyles<"wrapper">;
};

const HelpButton = (props: LogoutButtonProps) => {
  const dispatch = useAppDispatch();
  const [isHelpPopupOpen, setIsHelpPopupOpen] = useState(false);
  return (
    <>
      <Tooltip title="Help">
        <Box
          onClick={() => setIsHelpPopupOpen(true)}
          sx={{
            backgroundColor: "#000",
            paddingY : "8px",
            borderRadius : "10px"
            
          }}
        >
          <HelpOutlineIcon
           sx={{
            color: "#fff",
            fontSize: "30px",
            display : "block",
            margin : "0 auto"
          }}
          />
        </Box>
      </Tooltip>
      <HelpModal open={isHelpPopupOpen} setOpen={setIsHelpPopupOpen} />
    </>
  );
};

export default HelpButton;
