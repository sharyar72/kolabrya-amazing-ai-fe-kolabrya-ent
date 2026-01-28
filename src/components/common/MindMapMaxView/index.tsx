import React from "react";
import { Box, Dialog } from "@mui/material";
import FullscreenExitIcon from "@mui/icons-material/FullscreenExit";
import { Styles } from "types/common.types";
import { MindMap } from "pages/room-page/mind-map";

const MindMapMaxView = ({
  openMindMapModal,
  setOpenMindMapModal,
  mindmapData,
}: any) => {
  return (
    <Dialog
      open={openMindMapModal}
      sx={{
        ".MuiPaper-root": {
          background: "white",
          boxShadow: "none",
        },
      }}
      // onClose={() => setOpenMindMapModal(!openMindMapModal)}
    >
      <Box
        sx={{
          width: "90vw",
          height: "90vh",
          padding: "35px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box className="w-full flex justify-between items-center">
          <Box sx={styles.tabButtonSelected}>Live Meeting Map</Box>
          <Box
            onClick={() => setOpenMindMapModal(false)}
            className="cursor-pointer"
          >
            <FullscreenExitIcon />
          </Box>
        </Box>
        {mindmapData ? (
          <MindMap mindmapData={mindmapData} />
        ) : (
          <p className="h-full flex justify-center items-center">
            The visuals will appear shortly
          </p>
        )}
      </Box>
    </Dialog>
  );
};

const styles: Styles = {
  tabButtonWrapper: {
    display: "flex",
    p: "15px",
    gap: "15px",
    alignItems: "baseline",
    position: "sticky",
    top: 0,
  },
  tabButton: {
    color: "textColor.light",
    fontSize: "16px",
    fontWeight: 600,
    letterSpacing: "-0.8px",
    cursor: "pointer",
  },
  tabButtonSelected: {
    color: "textColor.dark",
    fontSize: "22px",
    fontWeight: 600,
    letterSpacing: " -1.1px",
    cursor: "default",
  },
};

export default MindMapMaxView;
