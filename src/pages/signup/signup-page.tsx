import { useEffect, useState } from "react";
import { Link, navigate, useParams } from "@reach/router";
import Button from "components/common/Button";
import UserForm from "components/feature/UserForm";
import { AuthLayout } from "layout";
import { useForm } from "react-hook-form";
import { UserDetailsForm } from "types/form.types";
import { NetworkResponse } from "types/network.types";
import { AuthService } from "../../services/authservice";
import routes from "router/routes";
import {
  Box,
  Typography,
  Paper,
  Divider,
  useTheme,
} from "@mui/material";
import PasswordChecklist from "react-password-checklist";
import { validatePassword } from "components/validate-password/validate-password";
import ExternalAuthIntegration from "components/feature/ExternalAuthIntegration";
import { Button as MuiButton } from "@mui/material";
import { IoArrowBackCircleOutline } from "react-icons/io5";
import { FaArrowLeftLong, FaLeftLong } from "react-icons/fa6";
import { RoomService } from "services/roomservice";
interface KolabryaSection {
  title: string;
  id: string;
}
export const SignUpPage = () => {
  const theme = useTheme();
  const [loader, setLoader] = useState(false);
  const [step, setStep] = useState<number>(1);
  const { userType } = useParams();
  console.log( "userType" );

//  useEffect(() => {
//   const normalizedType = userType?.trim().toLowerCase();
//   if (normalizedType === 'law' || normalizedType === 'investigation') {
//     setStep(2);
//     console.log("yeh chal rha hai law");
    
//   } else if (normalizedType) {
//     setStep(1);
//        console.log("yeh chal rha hai law nhi");
//   }
// }, [userType]);





  const socailLogin = process.env.REACT_APP_SOCIAL_LOGIN;
  const { handleSubmit, control, setError, watch, setValue } = useForm<UserDetailsForm>({
    defaultValues: {
      email: "",
      password: "",
      subscriptionType: 0,
    },
    mode: "onTouched",
  });
  const [err, setErr] = useState<string>('');
  const [buttonPrompt, setButtonPrompts] = useState<KolabryaSection[]>([])
  const passwordState = watch("password");
  const getLawPrompt = async () => {
    try {
      const response = await RoomService.GetButtonPrompts()
      console.log(response?.data?.body);

      setButtonPrompts(response?.data?.body)

    } catch (error) {

    }
  }

  useEffect(() => {
    getLawPrompt()
  }, [])

  // useEffect(() => {
  //   if (buttonPrompt?.length ) {
  //     setValue("subscriptionType", Number(buttonPrompt[buttonPrompt.length - 1]?.id));
  //   }
  // }, [buttonPrompt]);
  //   useEffect(()=>{
  //   Number(buttonPrompt[buttonPrompt.length - 1]?.id)
  //    if(userType === "law"){
  //     setValue("subscriptionType" ,Number(buttonPrompt[buttonPrompt.length - 1]?.id))
  //   }else if(userType === "investigation"){
  //     setValue("subscriptionType" , Number(buttonPrompt[0]?.id))
  //   }
  // },[userType,buttonPrompt])
  const handleSignup = async (login: UserDetailsForm) => {
    try {
      setLoader(true);
      if (!validatePassword(login.password)) {
        setLoader(false);
        return;
      }
      const { data }: NetworkResponse<{ token: string; email: string }> =
        await AuthService.signup(login.email, login.password, login.subscriptionType);
      navigate(routes.verifyEmail.replace(":emailId", data.body.email));
    } catch (error: any) {
      setError("email", { message: error?.response?.data?.message || "An error occurred" });
    } finally {
      setLoader(false);
    }
  };

  const loginHandler = async (login: UserDetailsForm) => {
    setLoader(true);
    try {
      const response = await AuthService.login(login.email, login.password);
      setLoader(false);
      navigate(
        routes.otp.replace(":email", response?.data?.body?.email).replace(":otpUuid", response?.data?.body?.otpUuid)
      );
    } catch (error: any) {
      setLoader(false);
      setErr(error?.response?.data?.message || 'An unexpected error occurred');
    }
  };


  const renderStepOne = () => (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      gap={4}

    >
      {/* Main Heading */}
      <Typography
        variant="h6"
        fontWeight={700}
        sx={{ color: "#111827", textAlign: "center", mb: 2, mt: 2 }}
      >
        Sign Up for Kolabrya AI
      </Typography>

      {/* Subheading */}
      <Typography
        variant="body2"
        fontWeight={500}
        sx={{
          color: "#1F2937",
          fontSize: "14px",
          textAlign: "center",
          mb: 2,
        }}
      >
        Choose Your Kolabrya AI Module
      </Typography>

      {/* Role Selection Buttons */}
      <Box width="100%" display="flex" flexDirection="column" gap={1.5}>
        {buttonPrompt.map((section : KolabryaSection) => {
          const isSelected = watch("subscriptionType") === Number(section.id);

          return (
            <MuiButton
              key={section.id}
              size="small"
              onClick={() => setValue("subscriptionType", Number(section.id))}
              variant={isSelected ? "contained" : "outlined"}
              sx={{
                textTransform: "none",
                fontSize: "14px",
                py: 1.2,
                borderRadius: "10px",
                background: isSelected ? "#1069C4" : "white",
                color: isSelected ? "white" : "#111827",
                borderColor: "#d1d5db",
                '&:hover': {
                  background: isSelected ? "#0f5bb2" : "#f3f4f6",
                },
              }}
            >
              {section.title}
            </MuiButton>
          );
        })}
      </Box>


      {/* Continue Button */}
      <Button
        label="Continue"
        type="button"
        onClick={() => setStep(2)}
        sx={{
          mt: 5,
          fontSize: "15px",
          width: "100%",
          py: 1.2,
          borderRadius: "10px",

          color: "white",
          '&:hover': {
            background: "#4B5563",
          },
          transition: "all 0.3s ease-in-out",
        }}
      />
    </Box>
  );



  const renderStepTwo = () => (
    <>


      <Typography variant="h6" mt={"3px"} fontWeight={600} gutterBottom textAlign="center">
        Sign up for Kolabrya
      </Typography>

      {socailLogin && (
        <>

          <Box display="flex" justifyContent="center">
            <ExternalAuthIntegration userType={userType} settingError={setErr} type="login" />
          </Box>
          <Divider sx={{ my: "5px" }}>or</Divider>
        </>
      )}

      <form onSubmit={handleSubmit(handleSignup)} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <UserForm control={control} />

        <Box mt={1}>
          <PasswordChecklist
            rules={["minLength", "specialChar", "number", "capital"]}
            minLength={5}
            value={passwordState}
            onChange={() => { }}
            style={{ fontSize: "11px" }}
          />
        </Box>

        <Button
          label="Sign up"
          type="submit"
          loading={loader}
          disabled={!validatePassword(passwordState)}
          sx={{ mt: 2, fontSize: "15px", width: "100%" }}
        />
      </form>


    </>
  );


  return (
    <Box sx={{
      background: 'linear-gradient(to bottom right, #f5f7fa, #c3cfe2)',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      p: 2,
    }}>
      <AuthLayout image="/images/legal-background.jpg" design="h-[650px] w-full">
        <Paper elevation={4} sx={{
          p: 4,
          maxWidth: 480,
          mx: "auto",
          borderRadius: 4,
          background: "#ffffffee",
          boxShadow: "0 8px 24px rgba(0,0,0,0.1)"
        }}>

          {/* {step == 2 && !(userType === "law") && !(userType === "investigation") ? <FaArrowLeftLong onClick={() => setStep(1)} className="text-lg cursor-pointer" /> : null} */}
          {step == 2  ? <FaArrowLeftLong onClick={() => setStep(1)} className="text-lg cursor-pointer" /> : null}

          <Box display="flex" alignItems="center" gap={1} justifyContent="center" mb={1}>
            <img src="/images/kolabryaLogo.png" alt="Kolabrya Logo" height={30} />
            <Typography variant="h6" fontWeight="bold">Kolabrya</Typography>
          </Box>

          {step === 1 ? renderStepOne() : renderStepTwo()}

          <Typography variant="body2" mt={3} textAlign="center">
            Already have an account?
            <Link to={routes.login} style={{ color: "#1069C4", fontWeight: 500, marginLeft: 5 }}>
              Sign in here
            </Link>
          </Typography>

          <Typography variant="caption" mt={2} display="block" textAlign="center" sx={{ fontSize: "11px" }}>
            By using Kolabrya, you agree to the
            <Box component="a" href="https://www.kolabrya.com/terms-conditions" target="_blank" sx={{ color: "#1069C4", fontWeight: 500, mx: 0.5 }}>
              Terms of Service
            </Box>
            and
            <Box component="a" href="https://www.kolabrya.com/privacy-policy" target="_blank" sx={{ color: "#1069C4", fontWeight: 500, mx: 0.5 }}>
              Privacy Policy
            </Box>.
          </Typography>
        </Paper>
      </AuthLayout>
    </Box>
  );
};
