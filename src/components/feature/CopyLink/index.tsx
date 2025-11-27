import { Box, IconButton } from "@mui/material";
import { MouseEvent, useState } from "react";

import IosShareOutlinedIcon from "@mui/icons-material/IosShareOutlined";
import Popover from "@mui/material/Popover";
import Button from "components/common/Button";
import styles from "./styles";
import CustomTooltip from "components/common/ToolTip";

const CopyLink = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    setIsCopied(false);
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const url = window.location.href;
  const link = url.replace("room", "guest-room");

  const open = Boolean(anchorEl);
  const id = open ? "simple-popover" : undefined;

  const [isCopied, setIsCopied] = useState(false);

  const copyLink = async () => {
    await navigator.clipboard.writeText(link);
    setIsCopied(true);
  };

  return (
    <Box>
      <CustomTooltip
        title="Share link"
        description="Share app link with others."
      >
        <IconButton
          className="step-3"
          onClick={handleClick}
          aria-describedby={id}
          sx={styles.icon}
        >
          <IosShareOutlinedIcon sx={{ color: "white", fontSize: "25px" }} />
        </IconButton>
      </CustomTooltip>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        sx={styles.popover}
      >
        <Box sx={styles.modalWrapper}>
          {/* <Box component="img" src="/svg/link.svg" /> */}
          <Box sx={styles.heading}>Copy the link to the board</Box>
          <Box sx={styles.description}>
            Invite people to your meeting board to collaborate
          </Box>
          <Box sx={styles.link}>{link}</Box>
          <Button
            onClick={copyLink}
            sx={styles.copyBtn}
            label={isCopied ? "Link Copied" : "Copy Link"}
            severity={isCopied ? "primary" : "secondary"}
            variant="contained"
            inverse
          ></Button>
          ̦
        </Box>
      </Popover>
    </Box>
  );
};

export default CopyLink;
