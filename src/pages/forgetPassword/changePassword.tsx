import { Box, IconButton, InputAdornment, Typography } from "@mui/material";
import { Link, RouteComponentProps, navigate } from "@reach/router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import ReactPasswordChecklist from "react-password-checklist";
import { useDispatch } from "react-redux";
import { AuthLayout } from "layout";
import { AuthService } from "../../services/authservice";
import { UserService } from "../../services/userservice";
import { HttpService } from "services/httpservice";
import Input from "components/form/Input";
import Button from "components/common/Button";
import routes from "router/routes";
import { validatePassword } from "components/validate-password/validate-password";
import { changePassword } from "types/form.types";
import { NetworkError, NetworkResponse } from "types/network.types";

const ChangePassword = ({ UUID }: RouteComponentProps<{ UUID: string }>) => {
  const [notValid, setNotValid] = useState(false);
  const [loader, setLoader] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();

  const obj = { id: UUID };
  
  const { mutate } = useMutation({
    mutationFn: ({ UUID }: { UUID: string }) => AuthService.verifyEmail(obj),
    onSuccess: (_res: NetworkResponse) => {
      UserService.SaveAccessToken(_res?.data.body.token);
    },
    onError: ({ response }: NetworkError) => {},
  });

  useEffect(() => {
    if (UUID) {
      mutate({ UUID });
    } else {
      setNotValid(true);
    }
  }, [UUID, mutate]);

  const { handleSubmit, control, watch } = useForm<changePassword>({
    defaultValues: { password: "" },
    mode: "onTouched",
  });

  const passwordState = watch("password");

  const changePasswordHandler = async (obj: any) => {
    const object = {
      password: obj.password,
      confirm_password: obj.password,
    };
    try {
      setLoader(true);
      const response = await HttpService.CoreApiPost("users/updateOpenPassword", object);

      if (response.status >= 200 && response.status < 300) {
        localStorage.clear();
      } else if (response.status === 400) {
        setError("Invalid request. Please check your email format.");
      } else {
        setError(`Error during password reset. Server response: ${response.status}`);
      }
    } catch (error) {
      setError("An unexpected error occurred.");
      console.error("Unexpected error during password reset:", error);
    } finally {
      setNotValid(true);
      setTimeout(() => {
        navigate(routes.login);
      }, 5000);
      setLoader(false);
    }
  };

  return (
    <AuthLayout image="/images/forgetBanner.png" design="w-full h-[350px] object-contain">
      {!notValid ? (
        <Box className="border border-gray-400 shadow-lg bg-white p-8 rounded-lg">
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Set up a new password
          </Typography>
          <form onSubmit={handleSubmit(changePasswordHandler)} className="flex flex-col gap-6 w-full">
            <Box>
              <Input
                label="New Password"
                name="password"
                control={control}
                placeholder="Enter your new password"
                rules={{ required: "Password is required" }}
                type={showPassword ? "text" : "password"}
                endicon={
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                }
              />
            </Box>

            <ReactPasswordChecklist
              rules={["minLength", "specialChar", "number", "capital"]}
              minLength={8}
              value={passwordState}
            />

            <Button
              label="Change Password"
              type="submit"
              disabled={!validatePassword(passwordState)}
              loading={loader}
              sx={{ fontSize: "18px", padding: "10px 20px" }}
            />
          </form>
          {error && <Typography color="error" mt={2}>{error}</Typography>}
          <Typography variant="body1" mt={3} className="text-center">
            Click <Link to={routes.login} className="text-blue-600 font-medium">here</Link> to go back to Sign in.
          </Typography>
        </Box>
      ) : (
        <Box className="border border-gray-400 shadow-lg bg-white p-8 rounded-lg text-center">
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Your Password has been updated!
          </Typography>
          <Typography variant="body1" className="mt-4">
            You are all set. Redirecting you to the Kolabrya dashboard in a few seconds...
          </Typography>
        </Box>
      )}
    </AuthLayout>
  );
};

export default ChangePassword;
