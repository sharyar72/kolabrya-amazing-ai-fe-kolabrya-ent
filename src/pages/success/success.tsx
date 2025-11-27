import { Box, Modal, Typography } from "@mui/material";
import styles from "./style";
import Button from "components/common/Button";
import useTimer from "hooks/useTimer";
import { navigate } from "@reach/router";
import routes from "router/routes";
import { useEffect } from 'react';



const Success = () => {
  const [resultTime, reset, isTimedOut] = useTimer(30);
  useEffect(() => {
    if (isTimedOut ) navigate(routes.home);
  }, [isTimedOut]);
    return (
      <Box sx={styles.wrapper}>
        <>
      <Box sx={styles.heading}>Payment Method has been Successfully Verified</Box>
      <Box sx={styles.email}>
        Redirecting to home page in <b>{resultTime.sec} seconds</b>
      </Box>
      <Button
        label="Go to Home"
        severity="secondary"
        onClick={() => navigate(routes.home)}

      />
      <Box sx={styles.bgImg} component="img" src="/images/theme-image.png" />
    </>
      </Box>
    );
};

export default Success;
