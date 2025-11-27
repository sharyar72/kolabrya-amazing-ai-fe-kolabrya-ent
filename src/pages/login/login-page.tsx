import { Box, Paper, Typography } from "@mui/material";
import { Link, navigate, useParams } from "@reach/router";
import Button from "components/common/Button";
import UserForm from "components/feature/UserForm";
import { AuthLayout } from "layout";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAppDispatch } from "store/store-hooks";
import { UserDetailsForm } from "types/form.types";
import { AuthService } from "../../services/authservice";
import ExternalAuthIntegration from "components/feature/ExternalAuthIntegration";
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import routes from "router/routes";

export const LoginPage = () => {
  const [err, setErr] = useState<string>('');
  const socailLogin = process.env.REACT_APP_SOCIAL_LOGIN;
  const [loader, setLoader] = useState<boolean>(false);
  const { register, handleSubmit, control } = useForm<UserDetailsForm>({
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });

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
    <AuthLayout  image="/images/login.png" design="h-[650px] w-full">
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2, maxWidth: 500, mx: "auto", textAlign: "center" }}>
        <Box display="flex" alignItems="center" gap={2} justifyContent="center">
          <img src="/images/kolabryaLogo.png" alt="Kolabrya Logo" height={40} />
          <Typography variant="h4" fontWeight="bold">Kolabrya</Typography>
        </Box>
        <Box className='mt-5 flex justify-center'>  {socailLogin ? <ExternalAuthIntegration userType={userType} settingError={setErr} type="login" /> : null}</Box>
        {/* <Typography variant="h5" fontWeight="bold" mt={2}>Sign in</Typography> */}

        <Typography variant="body1" mt={2}>Welcome back to Kolabrya.</Typography>
        <form onSubmit={handleSubmit(loginHandler)} style={{ marginTop: "20px" }}>
          <UserForm control={control} />
          <Typography
            sx={{ cursor: "pointer", textDecoration: "underline", mt: 2, fontWeight: 600 }}
            onClick={() => navigate(routes.forgetPassword)}
          >
            Forgot Password
          </Typography>
          <Button
            label="Sign in"
            type="submit"
            loading={loader}
            sx={{ width: "100%", mt: 3, fontSize: "18px" }}
          />
        </form>
        {err && (
          <Box display="flex" alignItems="center" gap={1} color="red" mt={2}>
            <ErrorOutlineIcon color="error" />
            <Typography color="error">{err}</Typography>
          </Box>
        )}
        <Typography mt={3}>
          Need an account? <Link to={routes.signUpWithoutParam} style={{ color: "#1069C4", textDecoration: "underline" }}>Sign up</Link> today.
        </Typography>
        <Typography variant="caption" mt={2}>
          By using Kolabrya you agree to the {" "}
          <Box component="a" fontWeight={500} sx={{ cursor: "pointer", color: "#1069C4" }} href="https://www.kolabrya.com/terms-conditions" target="_blank">Terms of Service</Box>{" "}
          and {" "}
          <Box component="a" fontWeight={500} sx={{ cursor: "pointer", color: "#1069C4" }} href="https://www.kolabrya.com/privacy-policy" target="_blank">Privacy Policy</Box>.
        </Typography>
      </Paper>
    </AuthLayout>
  );
};