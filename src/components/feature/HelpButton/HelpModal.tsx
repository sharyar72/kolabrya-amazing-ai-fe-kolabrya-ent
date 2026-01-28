import * as React from "react";
import Backdrop from "@mui/material/Backdrop";
import Box from "@mui/material/Box";
import Modal from "@mui/material/Modal";
import Fade from "@mui/material/Fade";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
// import Ss from "";
import CloseIcon from "@mui/icons-material/Close";

const style = {
  position: "absolute" as "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "80%",
  bgcolor: "background.paper",
  boxShadow: 24,
  py: 4,
  px: 6,
  outline: "none",
  height: "90vh",
  overflow: "auto",
  borderRadius: "12px",
};

export default function HelpModal({ open, setOpen }: any) {
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  return (
    <div>
      <Modal
        aria-labelledby="transition-modal-title"
        aria-describedby="transition-modal-description"
        open={open}
        onClose={handleClose}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{
          backdrop: {
            timeout: 500,
          },
        }}
      >
        <Fade in={open}>
          <Box sx={style}>
            <Box
              component={"h2"}
              onClick={() => setOpen(!open)}
              sx={{
                position: "absolute",
                right: "25px",
                top: "25px",
                cursor: "pointer",
              }}
            >
              <CloseIcon />
            </Box>
            <Box>
              <Typography component="h2" className="!font-semibold !text-2xl">
                Hey👋,
              </Typography>
              <Typography component="h2" className="!font-semibold !text-2xl">
                Let's get started with some basics.
              </Typography>
            </Box>
            <Box sx={{ my: "20px" }}>
              <Grid container columnSpacing={3} rowSpacing={3}>
                {FeatureObj.map((feature, index) => {
                  return (
                    <FeatureBox
                      key={index}
                      text={feature.text}
                      feature={feature.title}
                      image={feature.image}
                    />
                  );
                })}
              </Grid>
            </Box>
          </Box>
        </Fade>
      </Modal>
    </div>
  );
}

const FeatureBox = ({ text, image, feature }: any) => {
  return (
    <Grid item md={4}>
      <Box
        sx={{
          borderRadius: "8px",
          px: 2,
          py: 2,
          display: "flex",
          flexDirection: "column",
          height: "350px",
          boxShadow: `rgba(0, 0, 0, 0.24) 0px 3px 8px`,
          transition: "all 0.6s ease",
          background: "white",
          zIndex: 1,
          ":hover": {
            cursor: "pointer",
            transform: "scale(1.05)",
          },
        }}
      >
        <Box className={`imageContainer`} sx={{ flex: 1 }}>
          <Box
            component={"img"}
            width={"100%"}
            height={"150px"}
            src={image}
           
            alt="feature-screenshot"
          />
        </Box>
        <Box sx={{ flex: 1, mt: "10px" }}>
          <Typography  sx={{fontSize : "14px"}}>
            <b>{feature}</b> {text}
          </Typography>
        </Box>
      </Box>
    </Grid>
  );
};

const FeatureObj = [
  {
    title: "Live Meeting Map",
    text: "is your visual meeting map. It updates every few minutes and presents a grouping of key discussion points. Use it to stay on track.",
    image: "/screenshot/mindmap.png",
  },
  {
    title: "Live Meeting Insights",
    text: "serves as your real-time meeting minutes. It updates every few minutes and creates a common understanding of everything that is discussed in real-time.",
    image: "/screenshot/kanbanboard.png",
  },
  {
    title: "Live Meeting Coach",
    text: "shows engagement levels and is exclusively accessible to admin users. Its light touch coaching tips are designed to help you and your team enhance participation.",
    image: "/screenshot/coach.png",
  },
  {
    title: "Live Meeting Intelligence",
    text: "available only to admin users, acts as your Meeting Agent. You can ask any questions related to the meeting or internet queries as the meeting progresses and receive immediate responses.",
    image: "/screenshot/meetingIntelligence.png",
  },
  {
    title: "Whiteboard",
    text: "is equipped with all the essential tools you need for brainstorming ideas, solving problems, and collaborating with your team.",
    image: "/screenshot/whiteboard.png",
  },
  {
    title: "Productivity & Collaboration Scores",
    text: "provide a scale ranging from “Needs Improvement” to “Medium” to “High” complete with rationale and suggestions to improve.",
    image: "/screenshot/scoreUI.png",
  },
  {
    title: "Meeting Summary",
    text: "is produced and emailed to you after the meeting is finished.",
    image: "/screenshot/meetingsummary.png",
  },
  {
    title: "Meeting History",
    text: "After meeting is finished, Meeting History stores all visuals, including the meeting summary. A Meeting Title is generated for you, which you can edit if you wish. Deleting a meeting will remove all meeting records from our systems.",
    image: "/screenshot/meetinghistory.png",
  },
  {
    title: "Sharing Link",
    text: "enables your team to collaborate. As guest users, they can only access Whiteboard, Live Meeting Map, Live Meeting Intelligence, and Collaboration and Productivity Scores.",
    image: "/screenshot/sharelink.png",
  },
];
