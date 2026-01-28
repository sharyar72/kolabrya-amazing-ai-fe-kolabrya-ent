import { Box, CircularProgress, Dialog, IconButton, InputAdornment, Snackbar, Typography } from "@mui/material";
import { DashboardLayout } from "layout"
import LockIcon from '@mui/icons-material/Lock';
import Input from "components/form/Input";
import Button from "components/common/Button";
import { changeUserPassword } from "types/form.types";
import { useForm } from "react-hook-form";
import { Button as Buttons } from "@mui/material";
import { useEffect, useState } from "react";
import { HttpService } from "services/httpservice";
import { error } from "console";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Visibility from "@mui/icons-material/Visibility";
import { UserService } from "services/userservice";
import TrainKolabrya from "./train-kolabrya";
import ReactPasswordChecklist from "react-password-checklist";
import { validatePassword } from "components/validate-password/validate-password";
import { toast } from "react-toastify";
import colors from "styles/color";
import LanguageDropdown from "./language-dropdown";
import { GetMenuItems } from "components/Menu-Items/menu-items";
interface CaseDetail {
    fileName: string;
    fileUuid: string;
}

interface SampleItem {
    sampleUuid: string,
    sampleDetails: CaseDetail[]
}

const UserProfile = () => {
    const [isDelete, setIsDelete] = useState(false);
    const trainKolabrya = process.env.REACT_TRAIN_KOLABRYA ;
    const [buttonLoading, setButtonLoading] = useState(false);
    const [response, setResponse] = useState('');
    const [success, setSuccess] = useState(false);
    // const [sampletranscript, setSampleTranscript] = useState<SampleItem[]>([]);
    const [err, setErr] = useState(false)
    const [loader, setLoader] = useState<boolean>(false);
    const { handleSubmit, control, watch, reset } = useForm<changeUserPassword>({
        defaultValues: {
            currPassword: "",
            newPassword: "",
            assistantName: ""
        },
        mode: "onTouched",
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const currPassword = watch('currPassword', '');
    const newPassword = watch('newPassword', '');


    const handleClickShowPassword = () => setShowPassword((show) => !show);
    const handleClickShowNewPassword = () => setShowNewPassword((show) => !show);

    const deleteCalendar = async () => {
     
        setButtonLoading(true);
        try {
            const deleteResponse = await HttpService.CoreApiPostWithoutBody('users/calendar/delete')
         
            if (deleteResponse.data.code == 200) {
                setIsDelete(false);
                setButtonLoading(false);
            } else {
                setButtonLoading(false);
            }
        } catch (error) {
            console.log("error", error);

        }
    };
    const changePasswordHandler = async (obj: any) => {
        const object = {
            currPassword: obj.currPassword,
            newPassword: obj.newPassword,
        };

        try {
            setLoader(true);
            const response = await HttpService.CoreApiPost(
                "users/updatePassword",
                object
            );
            if (response ) {
                setResponse(response?.data?.message)
               
                // setSuccess(true)
                toast.success(response?.data?.message || "Password Updated Successfully")
                reset()
            } 
        }
        catch (error: any) {

            if (error.response && error.response.data && error.response.data.message) {
                toast.error(error?.response?.data?.message || "Password not updated")
                // setResponse(error.response.data.message);
                setLoader(false)
            } else {

                console.error("Unexpected error during password reset:", error);
            }
        } finally {
            setLoader(false)
        }

    };



    const assistantNameState = watch("assistantName")
    const [assistantLoader, setAssistantLoader] = useState(false)
    const handleAssistantName = async () => {
        try {
            if (!assistantNameState) {
                return
            }
       
            setAssistantLoader(true)
            const data = await UserService.changeAssistantName(assistantNameState)
            setAssistantLoader(false)


        } catch (error) {
            setAssistantLoader(false)
            console.log("error", error)
        }


    }

    useEffect(() => {
        (async () => {
            try {
                const response = await UserService.getAssistantName()
               
                reset({
                    assistantName: response?.data?.body[0]?.botName
                })
            } catch (error) {

            }
        })()

    }, [])

    return (
        <DashboardLayout menuItems={GetMenuItems()} heading="Settings">
            <Snackbar
                open={success ? success : err}
                autoHideDuration={10}
                message={response ? response : null}
            />
          <Box className='h-[85vh] px-4 overflow-y-scroll'>
          <Box sx={{ paddingY: "20px" }}>
            {trainKolabrya ? <TrainKolabrya /> : null}
            {/* <LanguageDropdown/> */}
                
            </Box>
            <Box >
                <Box sx={{ backgroundColor: "#ffffff", borderRadius: "10px" }}>
                    <Box sx={{ backgroundColor: colors.secondary, padding: "10px", borderRadius: "10px 10px 0 0" }}>
                        <Typography sx={{ fontSize: "24px", fontWeight: "700", color: "#ffffff" }}>
                            Profile & Settings
                        </Typography>
                    </Box>
                    {/* <Typography sx={{ fontSize: "24px", fontWeight: "700" }}>
                        Profile & Settings
                    </Typography> */}
                    <Box sx={{ padding: "20px" }}>
                        <Typography sx={{ display: "flex", gap: 1, alignItems: "center", fontSize: "20px", fontWeight: 700, mt: 1 }}>
                            <LockIcon />
                            Change Password
                        </Typography>
                        <form
                            onSubmit={handleSubmit((data) => changePasswordHandler(data))}
                            className="flex flex-col w-[50%]"
                        >
                            <Box
                                sx={{
                                    alignItems: "center",
                                    position: "relative",
                                    "& label": {
                                        border: "none",
                                    },
                                    "& input": {
                                        border: "0px solid #ccc",
                                        borderRadius: "4px",
                                        paddingLeft: "8px",
                                        flex: 1,
                                    },

                                }}
                            >
                                <Input
                                    label=""
                                    name="currPassword"
                                    control={control}
                                    placeholder="Enter your Current Password"
                                    rules={{ required: "Current Password is required" }}
                                    type={showPassword ? "text" : "password"}
                                    className="mt-5"
                                    sx={{ width: "70%" }}
                                    endicon={
                                        <InputAdornment position="end">
                                            <IconButton
                                                aria-label="toggle password visibility"
                                                onClick={handleClickShowPassword}
                                                //   onMouseDown={handleMouseDownPassword}
                                                edge="end"
                                            >
                                                {showPassword ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    }

                                />
                                <Input
                                    label=""
                                    name="newPassword"
                                    control={control}
                                    placeholder="Enter your New Password"
                                    rules={{ required: "New Password is required" }}
                                    type={showNewPassword ? "text" : "password"}
                                    className="mt-5"
                                    sx={{ width: "70%" }}
                                    endicon={
                                        <InputAdornment position="end">
                                            <IconButton
                                                aria-label="toggle password visibility"
                                                onClick={handleClickShowNewPassword}
                                                //   onMouseDown={handleMouseDownPassword}
                                                edge="end"
                                            >
                                                {showNewPassword ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    }

                                />
                                
                                  <Box className='mt-5'>
                                  <ReactPasswordChecklist
                                        rules={["minLength", "specialChar", "number", "capital"]}
                                        minLength={5}
                                        value={newPassword}
                                        onChange={(isValid) => { }}
                                    />
                                  </Box>
                                


                            </Box>
                            <Button
                                label="Change Password"
                                type="submit"
                                disabled={!validatePassword(newPassword)}
                                loading={loader}
                                sx={{
                                    alignSelf: "self-start",
                                    mt: 3,
                                    width: "70%",
                                    fontSize: "12px",
                                    background: "#0090FF",
                                    ":hover": {
                                        background: "#0090FF"
                                    }
                                }}
                            />
                        </form>
                    </Box>



                </Box>

                {/* //Bot name */}
                <Box sx={{ backgroundColor: "#ffffff", padding: "20px", borderRadius: "10px", mt: "20px" }}>
                    <Typography sx={{ fontSize: "24px", fontWeight: "700" }}>
                        Name your Assistant
                    </Typography>
                    <Box my={"20px"} >
                        <Input
                            label=""
                            name="assistantName"
                            control={control}
                            placeholder="Example: Sarah’s note taker"
                            // rules={{ required: "New Password is required" }}
                            // type={showNewPassword ? "text" : "password"}
                            sx={{ width: "50%" }}
                        />
                    </Box>
                    <Button variant="contained" onClick={handleAssistantName} loading={assistantLoader} label="Ok"
                        sx={{
                            background: "#0090FF",
                            ":hover": {
                                background: "#0090FF"
                            }
                        }}
                    />
                </Box>

{/* 
                <Box sx={{ backgroundColor: "#ffffff", padding: "20px", borderRadius: "10px", mt: "20px" }}>
                    <Typography sx={{ fontSize: "24px", fontWeight: "700" }}>
                        Unsync Calendar
                    </Typography>
                    <Typography sx={{ fontSize: "14px", color: "#637381", mt: 1 }}>
                        By unsyncing your calendar, Kolabrya will no longer auto-join your meetings or send you pre-meeting and in-meeting reminder emails.

                    </Typography>
                    <Buttons onClick={() => setIsDelete(true)} sx={{
                        mt: 2,
                        background: "#0090FF",
                        ":hover": {
                            background: "#0090FF"
                        }
                    }} variant="contained">Unsync</Buttons>

                </Box> */}
                <Box sx={{ backgroundColor: "#ffffff", padding: "20px", borderRadius: "10px", mt: "20px" }}>
                    <Typography sx={{ fontSize: "24px", fontWeight: "700" }}>
                        Contact us
                    </Typography>
                    <Typography sx={{ fontSize: "14px", color: "#637381", mt: 1 }}>
                        Send us an email.  We’ll respond within 24 hours. <br />
                        <a className="font-semibold" href="mailto:info@kolabrya.com">info@kolabrya.com</a>


                    </Typography>


                </Box>
            </Box>
            <Dialog open={isDelete} >
                <Box sx={{ padding: "24px", width: "431px", borderRadius: "12px" }}>
                    <Box sx={{ fontSize: "24px", fontWeight: 600, color: "#0F1826" }}>
                        Are you sure you want to <br /> disconnect your calendar?
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: "20px" }}>
                        <Buttons
                            disabled={buttonLoading}
                            onClick={deleteCalendar} sx={{
                                border: "1px solid #D2D6DB",
                                padding: "10px 18px",
                                color: "#333333",
                                fontSize: 16,
                                gap: 2
                            }}>Yes {buttonLoading ? <CircularProgress size={20} /> : ""}</Buttons>
                        <Buttons onClick={() => setIsDelete(false)} sx={{
                            // border : "1px solid #D2D6DB",
                            padding: "10px 18px",
                            color: "#fff",
                            fontSize: 16,
                            bgcolor: "#0B5FFF",
                            "&:hover": {
                                backgroundColor: "#fff",
                                color: "#0b5fff",
                                border: "1px solid #0b5fff"
                            }
                        }}>No</Buttons>

                    </Box>
                </Box>
            </Dialog>
          </Box>
        </DashboardLayout>
    )
}
export default UserProfile;