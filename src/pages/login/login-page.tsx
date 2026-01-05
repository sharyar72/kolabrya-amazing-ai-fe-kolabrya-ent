import {
  Box,
  Paper,
  Typography,
  TextField,
  Checkbox,
  FormControlLabel,
  InputAdornment,
  IconButton,
  Link,
} from "@mui/material";
// import { Link as RouterLink } from "react-router-dom";
import { useForm } from "react-hook-form";
import Button from "components/common/Button"; // Assuming this is your custom button
import { useState } from "react";
import { UserDetailsForm } from "types/form.types"; // Adjust path as needed
import { AuthService } from "../../services/authservice"; // Adjust path as needed
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useNavigate, useParams } from "@reach/router";
import UserForm from "components/feature/UserForm";
import routes from "router/routes";
import { useAppDispatch } from "store/store-hooks";
// Assuming 'routes' object is defined somewhere, if not, use hardcoded paths
// import routes from "router/routes"; 

// --- Custom Component for Stylized Input ---
// This component mimics the look of the inputs in your image:
// No border, light grey background, large padding, and rounded corners.


export const LoginPage = () => {
   const [err, setErr] = useState<string>('');
  const socailLogin = process.env.REACT_APP_SOCIAL_LOGIN;
  const [loader, setLoader] = useState<boolean>(false);
  const { register, handleSubmit, control } = useForm<UserDetailsForm>({
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });
  const navigate = useNavigate()
  const dispatch = useAppDispatch();
  const {userType} = useParams()
  const loginHandler = async (login: UserDetailsForm) => {
    setLoader(true);
    try {
      const response = await AuthService.login(login.email, login.password);
      setLoader(false);
      navigate(routes.otp.replace(":email", response?.data?.body?.email).replace(":otpUuid", response?.data?.body?.otpUuid));
    } catch (error: any) {
      setLoader(false);
      setErr(error?.response?.data?.message || 'An unexpected error occurred');
    }
  };


  return (
    <Box
      sx={{
        // Mimic the overall light blue/grey background of the image
        background: '#eef3fa', 
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
       
      }}
    >

      {/* --- Logo and Title Section (Top) --- */}
      <Box display="flex" flexDirection="row"  sx={{ mb: 4 , gap : 2 , bgcolor : "white" , width : "100%" , padding : 2 , justifyContent : "center" }}>
        <img src="/images/kolabryaLogo.png" alt="Kolabrya AI" height={40} width={70} />
       <Box>
         <Typography  sx={{  fontWeight: 600, color: '#003864' , fontSize : 20}}>
          Kolabrya AI
        </Typography>
         <Typography  className="text-gray-400 !text-sm mt-1" sx={{ fontWeight: 500}}>
          Intelligent Legal Case Management
        </Typography>
       </Box>
      </Box>

      {/* --- Login Form Container (Centered Paper) --- */}
      <Paper 
        elevation={5} 
        sx={{ 
          p: 4, 
          borderRadius: 3, 
          maxWidth: 450, 
          width: '100%', 
          mx: "auto", 
          textAlign: "center",
          // Add box shadow that resembles the image's subtle shadow
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)', 
        }}
      >
        <Typography variant="h5" fontWeight="bold" sx={{ mb: 1 }}>
          Welcome Back
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Sign in to access your Kolabrya workspace
        </Typography>

        <form onSubmit={handleSubmit(loginHandler)}>
          {/* Email Input */}
          <UserForm control={control} />

          <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mt: 2, mb: 4 }}>
            <FormControlLabel
              control={<Checkbox size="small" />}
              label={<Typography variant="body2">Remember me</Typography>}
              sx={{ '& .MuiFormControlLabel-label': { fontSize: '0.875rem' } }}
              // You would typically use react-hook-form's register here too
            />
            <Link
              component="button"
              variant="body2"
              onClick={() => navigate("/forgot-password")} // Adjust route
              sx={{ 
                textDecoration: "none", 
                fontWeight: 600, 
                color: '#1069C4', // Primary Blue
                cursor: 'pointer'
              }}
            >
              Forgot password?
            </Link>
          </Box>

          {/* Sign In Button */}
          <Button
            label={
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                    Sign In 
                    <Box component="span" sx={{ fontSize: '1.2rem' }}>→</Box>
                </Box>
            }
            type="submit"
            loading={loader}
            sx={{ 
                width: "100%", 
                py: 1.5, 
                fontSize: "1rem",
                backgroundColor: '#1069C4', // Primary Blue
                '&:hover': {
                    backgroundColor: '#084D91', // Darker blue on hover
                },
                borderRadius: '8px', // Match input styling
            }}
          />
        </form>

        {err && (
          <Box display="flex" alignItems="center"   gap={1} color="error.main" mt={2} justifyContent="center">
            <ErrorOutlineIcon color="error" fontSize="small" />
            <Typography variant="body2" color="error.main">{err}</Typography>
          </Box>
        )}

        {/* Sign Up Link */}
        <Typography variant="body2" sx={{ mt: 3 }}>
          Don't have an account?{" "}
          <p onClick={()=>navigate(routes.signUpWithoutParam)} style={{ textDecoration: 'none' }}>
             <Link
                component="span"
                sx={{ 
                    color: '#1069C4', 
                    fontWeight: 600, 
                    cursor: 'pointer'
                }}
            >
                Sign up here
            </Link>
          </p>
        </Typography>
      </Paper>
    </Box>
  );
};