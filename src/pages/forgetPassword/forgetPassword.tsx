import { Box, Paper, Typography } from "@mui/material";
import { Link, navigate } from "@reach/router";
import Button from "components/common/Button";
import Input from "components/form/Input";
import { AuthLayout } from "layout";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { forgetPassword } from "types/form.types";
import { HttpService } from "services/httpservice";
import routes from "router/routes";

const ForgetPassword = () => {
  const { handleSubmit, control } = useForm<forgetPassword>({
    mode: "onTouched",
  });
  const [loader, setLoader] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleForgetPassword = async (email: string) => {
    try {
      setLoader(true);
      const response = await HttpService.CoreApiPost("forgot", { email });

      if (response.status >= 200 && response.status < 300) {
        navigate(routes.recovery, {
          state: { email: email },
        });
      } else if (response.status === 400) {
        setError("Invalid request. Please check your email format.");
      } else {
        setError(
          `Error during password reset. Server response: ${response.status}`
        );
      }
    } catch (error) {
      setError("An unexpected error occurred.");
      console.error("Unexpected error during password reset:", error);
    } finally {
      setLoader(false);
    }
  };

  return (
    <AuthLayout image="/images/forgetBanner.png" design="h-[650px] w-full">
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2, maxWidth: 500, mx: "auto", textAlign: "center" }}>
        <Typography variant="h4" fontWeight="bold">Forgot Password</Typography>
        <Typography variant="body1" mt={1}>
          Please enter your email address for which you have forgotten the password.
        </Typography>
        <form onSubmit={handleSubmit((data) => handleForgetPassword(data.email))} style={{ marginTop: "20px" }}>
          <Input
            label="Email"
            name="email"
            control={control}
            rules={{ required: "Email is required" }}
            sx={{ width: "100%" }}
          />
          <Button
            label="Next"
            type="submit"
            loading={loader}
            sx={{ width: "100%", mt: 3, fontSize: "18px" }}
          />
        </form>
        {error && (
          <Typography color="error" mt={2}>{error}</Typography>
        )}
        <Typography mt={3}>
          Click <Link to={routes.login} style={{ color: "#1069C4", textDecoration: "underline" }}>here</Link> to go back to Sign in.
        </Typography>
      </Paper>
    </AuthLayout>
  );
};

export default ForgetPassword;
