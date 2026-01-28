import { Box, Modal, Typography } from "@mui/material";
import styles from "./style";
import Button from "components/common/Button";
import useTimer from "hooks/useTimer";
import { navigate } from "@reach/router";
import routes from "router/routes";
import { useEffect } from 'react';



const Failure = () => {
  const [resultTime, reset, isTimedOut] = useTimer(30);
  useEffect(() => {
    if (isTimedOut ) navigate(`${routes.settings}/plan`);
  }, [isTimedOut]);
    return (
      <Box sx={styles.wrapper}>
        <>
      <Box sx={styles.heading}>Payment Method Fail</Box>
      <Box sx={styles.email}>
        Redirecting to Payment Page in <b>{resultTime.sec} seconds</b>
      </Box>
      <Button
        label="Try Again"
        severity="secondary"
        onClick={() => navigate(`${routes.settings}/plan`)}

      />
      <Box sx={styles.bgImg} component="img" src="/images/theme-image.png" />
    </>
      </Box>
    );
};

export default Failure;
