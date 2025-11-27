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
} from "@mui/material";
import PasswordChecklist from "react-password-checklist";
import { validatePassword } from "components/validate-password/validate-password";
import ExternalAuthIntegration from "components/feature/ExternalAuthIntegration";
import { RoomService } from "services/roomservice"; // Still imported

export const SignUpPage = () => {
    const [loader, setLoader] = useState(false);
    const { userType } = useParams();

    const socailLogin = process.env.REACT_APP_SOCIAL_LOGIN;
    
    // Set default subscriptionType to 1 (Lawyer/Investigator) as requested.
    const DEFAULT_SUBSCRIPTION_TYPE = 1; 

    const { handleSubmit, control, setError, watch, setValue, formState: { errors } } = useForm<UserDetailsForm>({
        defaultValues: {
            email: "",
            password: "",
            subscriptionType: DEFAULT_SUBSCRIPTION_TYPE, // Default value set here
        },
        mode: "onTouched",
    });
    const [err, setErr] = useState<string>('');
    
    const passwordState = watch("password");
    
    // Simplifed handleSignup to use the default subscriptionType
    const handleSignup = async (login: UserDetailsForm) => {
        try {
            setLoader(true);
            if (!validatePassword(login.password)) {
                setLoader(false);
                setError("password", { message: "Password does not meet all requirements." });
                return;
            }
            
            // Use the login object which contains the defaulted subscriptionType
            const { data }: NetworkResponse<{ token: string; email: string }> =
                await AuthService.signup(login.email, login.password, login.subscriptionType); 
                
            navigate(routes.verifyEmail.replace(":emailId", data.body.email));
        } catch (error: any) {
            setLoader(false);
            setError("email", { message: error?.response?.data?.message || "An error occurred" });
        }
    };

    // This is the direct rendering of the former Step 2 content
    const renderSignUpForm = () => (
        <Box sx={{ py: 1 }}>
            <Typography variant="h5" fontWeight={700} gutterBottom textAlign="center" sx={{ mb: 1 }}>
                Create Your Account
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center", mb: 3 }}>
                Register for your Kolabrya AI workspace.
            </Typography>

            {/* {socailLogin && (
                <>
                    <Box display="flex" justifyContent="center" mb={1}>
                        
                        <ExternalAuthIntegration userType={userType} settingError={setErr} type="registration" />
                    </Box>
                    <Divider sx={{ my: 2 }}>
                        <Typography variant="caption" color="text.secondary">OR</Typography>
                    </Divider>
                </>
            )} */}

            <form onSubmit={handleSubmit(handleSignup)} style={{ display: "flex", flexDirection: "column", gap: '16px' }}>
                {/* UserForm includes email/password fields */}
                <UserForm control={control} /> 

                <Box mt={1}>
                    {/* Password Checklist */}
                    <PasswordChecklist
                        rules={["minLength", "specialChar", "number", "capital"]}
                        minLength={8}
                        value={passwordState}
                        onChange={() => { }}
                        style={{ fontSize: "12px", textAlign: 'left' }}
                    />
                    {errors.password && (
                        <Typography variant="caption" color="error.main" sx={{ mt: 1, display: 'block' }}>
                           {errors.password.message}
                        </Typography>
                    )}
                </Box>

                <Button
                    label="Sign up"
                    type="submit"
                    loading={loader}
                    disabled={!validatePassword(passwordState)}
                    sx={{
                        mt: 2,
                        fontSize: "16px",
                        width: "100%",
                        py: 1.5,
                        borderRadius: "8px",
                        background: "#1069C4",
                    }}
                />
            </form>
        </Box>
    );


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
                // Enable scrolling on the main container
                overflowY: 'auto', 
            }}
          >
            
            {/* --- Logo and Title Section (FIXED HEADER) --- */}
            <Box 
                display="flex" 
                flexDirection="row"  
                sx={{ 
                    gap: 2, 
                    bgcolor: "white", 
                    width: "100%", 
                    padding: 2, 
                    justifyContent: "center",
                    // === Fixed Header Styles ===
                    position: 'fixed', 
                    top: 0, 
                    zIndex: 1000, 
                    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                    // ===========================
                }}
            >
              <img src="/images/kolabryaLogo.png" alt="Kolabrya AI" height={40} width={70} />
              <Box>
                <Typography  sx={{  fontWeight: 600, color: '#003864' , fontSize : 20}}>
                  Kolabrya AI
                </Typography>
                <Typography  className="text-gray-400 !text-sm mt-1" sx={{ fontWeight: 500}}>
                  Intelligent Legal Case Management
                </Typography>
              </Box>
            </Box>
            
            {/* --- Form Container (SCROLLABLE CONTENT) --- */}
            <Paper elevation={5} sx={{
                p: 4,
                mt: "130px",
                maxWidth: 450,
                width: '90%',
                mx: "auto",
                borderRadius: 2,
                background: "white",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)",
                // Add margin-top to position below the fixed header
              
                // Add margin-bottom for spacing when scrolling ends
                mb: 4, 
            }}>

                {renderSignUpForm()}

                <Divider sx={{ my: 3 }} />

                {/* Footer Links */}
                <Typography variant="body2" textAlign="center">
                    Already have an account?
                    <Link to={routes.login} style={{ color: "#1069C4", fontWeight: 600, marginLeft: 5, textDecoration: 'none' }}>
                        Sign in here
                    </Link>
                </Typography>

                <Typography variant="caption" mt={2} display="block" textAlign="center" sx={{ fontSize: "11px", color: 'text.secondary' }}>
                    By using Kolabrya, you agree to the
                    <Box component="a" href="https://www.kolabrya.com/terms-conditions" target="_blank" sx={{ color: "#1069C4", fontWeight: 500, mx: 0.5, textDecoration: 'none' }}>
                        Terms of Service
                    </Box>
                    and
                    <Box component="a" href="https://www.kolabrya.com/privacy-policy" target="_blank" sx={{ color: "#1069C4", fontWeight: 500, mx: 0.5, textDecoration: 'none' }}>
                        Privacy Policy
                    </Box>.
                </Typography>
            </Paper>
        </Box>
    );
};