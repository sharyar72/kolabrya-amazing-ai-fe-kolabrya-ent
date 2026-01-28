import GraphicEqIcon from "@mui/icons-material/GraphicEq";
import { Box, Modal } from "@mui/material";
import Dialog from "@mui/material/Dialog";
import { RouteComponentProps } from "@reach/router";
import Button from "components/common/Button";
import SessionForm from "components/feature/SessionForm";
import PaymentPopup from "components/paymentpopup/paymentPopup";
import DashboardLayout from "layout/DashboardLayout";
import { useState } from "react";
import { welcomePageStyles as styles } from "styles/pages.style";
import { useEffect } from 'react';
import { UserService } from "services/userservice";
import { GetMenuItems } from "components/Menu-Items/menu-items";


export const WelcomePage = (props: RouteComponentProps) => {
  const [openMeetingForm, setOpenMeetingForm] = useState(false);
  // const [paymentPopup, setPaymentPopup] = useState(false);

  // useEffect(() => {
  //   const token = UserService.GetAccessToken();
  //   const shouldShowPopup = localStorage.getItem('showPaymentPopup');
  //   console.log(shouldShowPopup);
  //   if (token && !shouldShowPopup) {
  //     localStorage.setItem('showPaymentPopup', 'false');
      
  //     setPaymentPopup(true);
  //   }
  // }, []);
  // const showPopup = () => {

   
  //   setPaymentPopup(false);
  // };




  return (
    <DashboardLayout menuItems={GetMenuItems()} customStyles={{ main: styles.layoutWrapper }}>
      <Box sx={styles.wrapper} id="welcome-dashboard">
        <Box sx={styles.heading}>Welcome to Kolabrya</Box>
        <Box sx={styles.description}>
          Leading tool for cross team collaboration and meeting intelligence
        </Box>
        <Box sx={styles.startSession}>
          <Box sx={styles.beginText}>
            Begin your session now with a single click
          </Box>
          <Button
            label="Start your session"
            endIcon={<GraphicEqIcon sx={{ marginLeft: "25px" }} />}
            onClick={() => setOpenMeetingForm(true)}
          />
        </Box>
        <Box sx={styles.imageWrapper}>
          <Box
            className="whiteboard"
            component="img"
            src="/images/whiteboard.png"
          />
          <Box className="circle" component="img" src="/images/circle.png" />
          <Box
            className="intelligence"
            component="img"
            src="/images/meeting-intelligence.png"
          />
        </Box>
      </Box>
      <Dialog
        open={openMeetingForm}
        container={() => document.getElementById("welcome-dashboard")}
      >
        <SessionForm onClose={() => setOpenMeetingForm(false)} />
      </Dialog>
      {/* <Dialog sx={{padding : "20px"}} open={paymentPopup}>
        <PaymentPopup onClose={() => showPopup()} />

      </Dialog> */}
    </DashboardLayout>
  );
};
