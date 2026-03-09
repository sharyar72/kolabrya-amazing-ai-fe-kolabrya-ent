import { Box, Paper, Typography, TextField } from "@mui/material";
import { useParams, useNavigate } from "@reach/router";
import Button from "components/common/Button";
import { AuthLayout } from "layout";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { AuthService } from "services/authservice";
import { UserService } from "services/userservice";
import { updatedUserData } from "store/slices/user-slice";
import { useAppDispatch } from "store/store-hooks";
import { socket } from "pages/common/socket";
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import KeyboardReturnIcon from '@mui/icons-material/KeyboardReturn';

const OTP = () => {
    // NOTE: @reach/router's useParams returns values directly, but if you switch
    // to react-router-dom, you must use destructuring: const { email, otpUuid } = useParams();
    const { email, otpUuid } = useParams() as { email: string; otpUuid: string; };
    const navigate = useNavigate();

    const [loader, setLoader] = useState(false);
    const [otpId, setOtpId] = useState(otpUuid);
    const dispatch = useAppDispatch();
    const [code, setCode] = useState(['', '', '', '']);
    const [time, setTime] = useState(300); // 5 minutes
    const [isDisabled, setIsDisabled] = useState(false); // Timer starts enabled

    // Effect to handle the countdown timer
    useEffect(() => {
        if (time > 0) {
            const timer = setInterval(() => {
                setTime((prevTime) => prevTime - 1);
            }, 1000);
            return () => clearInterval(timer);
        } else {
            setIsDisabled(false); // Allow resend when time runs out
        }
    }, [time]);

    // Effect to reset the timer when resend is successful (otpId changes)
    useEffect(() => {
        if (otpId) {
            // Reset code state and timer state upon receiving a new OTP ID
            setCode(['', '', '', '']);
            setTime(300);
            setIsDisabled(true); // Disable resend button immediately after resend
        }
    }, [otpId]);

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        const { value } = e.target;
        // Only allow a single digit
        const digit = value.length > 0 ? value.slice(-1) : '';

        const newCode = [...code];
        newCode[index] = digit;

        setCode(newCode);

        // Move focus to the next input field
        if (digit !== '' && index < code.length - 1) {
            const nextInput = document.getElementById(`digit-${index + 1}`);
            if (nextInput) {
                (nextInput as HTMLInputElement).focus();
            }
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData("text").trim();
        if (/^\d{4}$/.test(pasteData)) {
            setCode(pasteData.split(""));
            // Optionally move focus to the submit button or end of inputs
            const submitButton = document.getElementById('otp-submit-button');
            if (submitButton) {
                submitButton.focus();
            }
        }
    };

    // Function to handle keyboard navigation (optional improvement)
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === 'Backspace' && code[index] === '' && index > 0) {
            const prevInput = document.getElementById(`digit-${index - 1}`);
            if (prevInput) {
                (prevInput as HTMLInputElement).focus();
            }
        }
    };

    const handleSubmit = async () => {
        if (code.every(char => char.trim() !== '')) {
            const newCode = Number(code.join(''));
            setLoader(true);
            try {
                const { data } = await AuthService.otpVerify(otpId, newCode);
                setLoader(false);

                UserService.SaveAccessToken(data?.body?.token);

                // Reconnect socket with new token
                Promise.resolve().then(() => {
                    if (socket.connected) {
                        socket.disconnect();
                    }
                    (socket as any).auth.token = data?.body?.token;
                    socket.connect();
                });
                console.log({ data });


                dispatch(updatedUserData({
                    initials: data?.body?.email.slice(0, 2),
                    auto_join: data?.body?.auto_join !== 0,
                    email: data?.body?.email,
                    userType: data?.body?.userType,
                    subscription: Boolean(data?.body?.subscription),
                    subscriptionType: data?.body?.subscriptionType,
                    refreshToken: data?.body?.refreshToken,
                    refreshTokenExpiry: data?.body?.refreshTokenExpiry,
                    tokenExpiry: data?.body?.tokenExpiry,
                    logo: data?.body?.logo
                }));

                // Redirect to homepage after successful verification
                navigate('/');
            } catch (error) {
                setLoader(false);
                toast.error('OTP verification failed. Please try again.');
            }
        } else {
            toast.error('Please enter the complete 4-digit code.');
        }
    };

    const handleResend = async () => {
        // Only proceed if the resend button is enabled (time is 0)
        if (time === 0) {
            try {
                const response = await AuthService.otpResend(email);
                setOtpId(response?.data?.body?.otpUuid); // This triggers the useEffect to reset the timer
                toast.success(response?.data?.message);
            } catch (error: any) {
                toast.error(error?.response?.data?.message || 'Failed to resend OTP.');
                setIsDisabled(false); // Re-enable if API fails to resend
            }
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
            <Box display="flex" flexDirection="row" sx={{ mb: 4, gap: 2, bgcolor: "white", width: "100%", padding: 2, justifyContent: "center" }}>
                <img src="/images/kolabryaLogo.png" alt="Kolabrya AI" height={40} width={70} />
                <Box>
                    <Typography sx={{ fontWeight: 600, color: '#003864', fontSize: 20 }}>
                        Kolabrya AI
                    </Typography>
                    <Typography className="text-gray-400 !text-sm mt-1" sx={{ fontWeight: 500 }}>
                        Intelligent Legal Case Management
                    </Typography>
                </Box>
            </Box>
            <Paper
                elevation={5}
                sx={{
                    p: 4,
                    borderRadius: 3,
                    maxWidth: 450,
                    width: '90%',
                    mx: "auto",
                    textAlign: "center",
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
                }}
            >

                <Typography variant="h5" fontWeight="bold" sx={{ mb: 1 }}>
                    Verify Your Email
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, breakWord: 'break-word' }}>
                    We've sent a 4-digit code to <b>{email}</b>. Please enter the code below to sign in.
                </Typography>

                {/* --- OTP Inputs --- */}
                <Box sx={{ textAlign: 'left', mb: 3 }}>
                    <Typography variant="body1" fontWeight="medium" sx={{ mb: 1 }}>
                        Enter Code
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: "5px", mt: 4 }}>
                        {code.map((digit, index) => (
                            <TextField
                                key={index}
                                id={`digit-${index}`}
                                type="tel" // Use tel for mobile numeric keyboard
                                placeholder="-"
                                variant="outlined"
                                onPaste={handlePaste}
                                onKeyDown={(e: any) => handleKeyDown(e, index)}
                                value={digit}
                                onChange={(e) => handleChange(e as React.ChangeEvent<HTMLInputElement>, index)}
                                inputProps={{
                                    maxLength: 1,
                                    style: { textAlign: 'center', fontSize: '1rem', padding: '10px 0' }
                                }}
                                sx={{
                                    width: '18%', // Adjust width for 4 inputs
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '8px',
                                        backgroundColor: '#f5f7fa',
                                        '& fieldset': { borderColor: '#d0d0d0' },
                                        '&:hover fieldset': { borderColor: '#1069C4' },
                                        '&.Mui-focused fieldset': { borderColor: '#1069C4' },
                                    },
                                }}
                            />
                        ))}
                    </Box>
                </Box>

                {/* --- Timer and Resend --- */}
                <Box sx={{ textAlign: 'left', mb: 4 }}>
                    <Box display="flex" alignItems="center" sx={{ color: time > 0 ? 'text.secondary' : 'text.primary', mb: 1 }}>
                        <AccessTimeIcon fontSize="small" sx={{ mr: 1 }} />
                        <Typography variant="caption">
                            You can resend the code in <b>{formatTime(time)}</b>
                        </Typography>
                    </Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
                        Check your spam/junk folders if you don’t see the email.
                    </Typography>

                    <Typography variant="body2" sx={{ mt: 2 }}>
                        Didn’t get an email?
                        <Button
                            onClick={handleResend}
                            disabled={time > 0} // Disabled while timer is running
                            label={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    Resend Code
                                    <KeyboardReturnIcon fontSize="small" sx={{ ml: 0.5 }} />
                                </Box>
                            }
                            sx={{
                                ml: 1,
                                p: 0,
                                minWidth: 0,
                                textTransform: 'none',
                                color: time > 0 ? 'text.disabled' : '#1069C4',
                                backgroundColor: 'transparent',
                                '&:hover': {
                                    backgroundColor: 'transparent',
                                    textDecoration: time === 0 ? 'underline' : 'none'
                                },
                            }}
                            variant="text"
                        />
                    </Typography>
                </Box>


                {/* --- Submit Button --- */}
                <Button
                    id="otp-submit-button"
                    loading={loader}
                    onClick={handleSubmit}
                    label="Verify and Sign In"
                    sx={{
                        width: "100%",
                        py: 1.5,
                        fontSize: "1rem",
                        backgroundColor: '#1069C4',
                        '&:hover': { backgroundColor: '#084D91' },
                        borderRadius: '8px',
                    }}
                />
            </Paper>
        </Box>
    );
};

export default OTP;