import { Box, TextField } from "@mui/material";
import { useParams } from "@reach/router";
import Button from "components/common/Button";
import { AuthLayout } from "layout";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { AuthService } from "services/authservice";
import { UserService } from "services/userservice";
import { updatedUserData } from "store/slices/user-slice";
import { useAppDispatch } from "store/store-hooks";
import { socket } from "pages/common/socket";

const OTP = () => {
    const { email, otpUuid } = useParams();
    const [loader, setLoader] = useState(false);
    const [otpId, setOtpId] = useState(otpUuid);
    const dispatch = useAppDispatch();
    const [code, setCode] = useState(['', '', '', '']);
    const [time, setTime] = useState(300);
    const [isDisabled, setIsDisabled] = useState(true);

    useEffect(() => {
        if (isDisabled) {
            setTime(300);
        }
    }, [isDisabled]);

    useEffect(() => {
        if (time > 0) {
            const timer = setInterval(() => {
                setTime((prevTime) => prevTime - 1);
            }, 1000);
            return () => clearInterval(timer);
        } else {
            setIsDisabled(false);
        }
    }, [time]);

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        const { value } = e.target;
        const newCode = [...code];
        newCode[index] = value;

        setCode(newCode);

        // Move focus to the next input field
        if (index < code.length - 1 && value !== '') {
            const nextInput = document.getElementById(`digit-${index + 1}`);
            if (nextInput) {
                nextInput.focus();
            }
        }
    };
    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData("text").trim();
        if (/^\d{4}$/.test(pasteData)) {
            setCode(pasteData.split(""));
        }
    };

    const handleSubmit = async () => {
        if (code.every(char => char.trim() !== '')) {
            const newCode = Number(code.join(''));
            setLoader(true);
            try {
                const { data } = await AuthService.otpVerify(otpId, newCode);
                setLoader(false);
                console.log({data});
                
                UserService.SaveAccessToken(data?.body?.token);
                // Ensure socket uses the new token after it is set in localStorage/Redux
                Promise.resolve().then(() => {
                  if (socket.connected) {
                    socket.disconnect();
                  }
                  (socket as any).auth.token = data?.body?.token;
                  socket.connect();
                });
                dispatch(updatedUserData({
                    initials: data?.body?.email.slice(0, 2),
                    auto_join: data?.body?.auto_join !== 0,
                    email: data?.body?.email,
                    userType: data?.body?.userType,
                    subscription: Boolean(data?.body?.subscription),
                    subscriptionType : data?.body?.subscriptionType,
                    refreshToken: data?.body?.refreshToken,
                    refreshTokenExpiry: data?.body?.refreshTokenExpiry,
                    tokenExpiry : data?.body?.tokenExpiry
                }));
                console.log({data});
                
                window.location.href = '/';
            } catch (error) {
                setLoader(false);
                toast.error('OTP verification failed. Please try again.');
            }
        } else {
            toast.error('Write a valid code');
        }
    };

    const handleResend = async () => {
        setIsDisabled(true);
        try {
            const response = await AuthService.otpResend(email);
            setOtpId(response?.data?.body?.otpUuid);
            toast.success(response?.data?.message);
        } catch (error: any) {
            toast.error(error?.data?.message);
        }
    };

    return (
        <AuthLayout image="/images/login.png" design="h-[650px] w-full">
            <Box className="border border-gray-300 shadow-md min-h-[90vh] p-6 bg-white max-w-md mx-auto mt-10 rounded-lg">
                <div className="flex items-center gap-2">
                    <img src="/images/kolabryaLogo.png" alt="Kolabrya Logo" className="h-10" />
                    <h1 className="text-2xl font-bold">Kolabrya</h1>
                </div>
                <h2 className="text-3xl font-bold mt-5">Sign in</h2>
                <p className="text-lg mt-3 break-words">We’ve sent a one-time code to {email}. Please enter the code below.</p>
                <p className="font-bold mt-6">Enter Code</p>
                <Box className="flex justify-center gap-2 mt-4">
                    {code.map((digit, index) => (
                        <TextField
                            key={index}
                            id={`digit-${index}`}
                            type="text"
                            placeholder="-"
                            onPaste={handlePaste}
                            value={digit}
                            onChange={(e) => handleChange(e as React.ChangeEvent<HTMLInputElement>, index)}
                            inputProps={{ maxLength: 1, style: { textAlign: 'center' } }}
                            sx={{ width: '4em', mx: 1 }}
                        />
                    ))}
                </Box>
                <p className="text-sm mt-3">You will be able to resend the code in {formatTime(time)}</p>
                <p className="text-sm mt-3">Check your spam/junk folders if you don’t see the email.</p>
                <p className="text-sm mt-3">Didn’t get an email? <button disabled={isDisabled} className={isDisabled ? 'text-gray-500 cursor-not-allowed' : 'text-blue-600 font-bold'} onClick={handleResend}>Resend</button></p>
                <Box className="flex justify-center mt-5">
                    <Button loading={loader} onClick={handleSubmit} label="Sign in" sx={{ width: "100%", fontSize: "20px" }} />
                </Box>
            </Box>
        </AuthLayout>
    );
};

export default OTP;
