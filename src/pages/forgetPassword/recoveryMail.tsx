import { Box } from "@mui/material";
import NavigateBeforeIcon from "@mui/icons-material/NavigateBefore";
import { emailVerificationStyles as styles } from "styles/pages.style";
import { navigate, useLocation } from "@reach/router";
import Button from "components/common/Button";



const RecoveryMsil = ()=>{
  const location = useLocation(); 
  
  
    return (
        <Box sx={styles.wrappers}>
          <Box sx={styles.backBtn} onClick={() => navigate(-1)}>
            <NavigateBeforeIcon /> Back
          </Box>
          <Box sx={styles.main}>
            <Box sx={styles.heading}>
            We have sent a recovery link to your registered email address
            </Box>
            <Box sx={styles.email}>Email Address: {(location?.state as any)?.email}</Box>

            
            <Box sx={{display : "flex" , justifyContent : "flex-end" }}  >
            <Box sx={styles.anotherImg} component="img" src="/images/forgetbanner.png" />

            </Box>
          </Box>
          
        </Box>
      );
}

export default RecoveryMsil;