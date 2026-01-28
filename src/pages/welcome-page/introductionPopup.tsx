import { Box, Button, Dialog, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Tooltip, Typography } from "@mui/material";
import React, { useState } from "react";
import DoneIcon from '@mui/icons-material/Done';
import CircleIcon from '@mui/icons-material/Circle';
import { RoomService } from "services/roomservice";
import { useNavigate } from "@reach/router";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { users_step_status } from "store/slices/user-slice";

interface IntroductionPopUpProps {
    step: number,
    onStepChange: () => void,
    onClose: () => void,
    onLater: () => void



}


const IntroductionPopUp: React.FC<IntroductionPopUpProps> = ({ step, onStepChange, onClose, onLater }) => {
    const { users_step } = useAppSelector(
        (state) => state.userReducer.value
    );
    const dispatch = useAppDispatch()
    const [list, setList] = useState([
        {
            title: "Pre-Meeting Collaboration:",
            description: "Set your  agenda and purpose , ensuring every participant is on the same page before the meeting starts."
        },
        {
            title: "In-Meeting Assistance:",
            description: "Kolabrya joins your meetings as a participant, creating real-time visuals. Experience an innovative meeting map and Kanban board, automatically generated for streamlined discussion."
        },
        {
            title: "Intelligent Meeting Insights: ",
            description: "Track and view past meeting action items. Gain insights from your meetings to make future collaborations more effective."
        },
        {
            title: "Seamless Sharing: ",
            description: "Share meeting links with others, allowing them to follow along and contribute to the conversation in real-time."
        },
        {
            title: "Post-Meeting Continuity: ",
            description: " After your meeting concludes, all notes and visuals are securely saved. Continue your collaborative efforts using an interactive whiteboard, accessible to all participants."
        },
    ])
    const [secondList, setSecondList] = useState([
        {
            title: "Pre-Meeting Email:",
            description: " You'll receive an email with a link to an easy-to-use collaboration board. Set your agenda and context, then share the link for  input."
        },
        {
            title: "Meeting Reminder:",
            description: " Just before your meeting, Kolabrya sends a reminder with the link to real-time visuals and more."
        },
        {
            title: "Post-Meeting Summary:",
            description: "After the meeting, you'll get a summary via email. You can edit this summary before sharing it for effective follow-up."
        },

    ])

    const navigate = useNavigate()
    const handleGoogleAuth = (productKey: string) => {
      

        RoomService.googleAuth(productKey)
            .then((res) => {
                if (res?.data?.body) {
                  
                    navigate(res?.data?.body);
                    if (!users_step) {
                        dispatch(users_step_status(true))
                    }
                    onClose()
                }
            })
            .catch((err) => {});
    };
    const changeMayBeLater = () => {
        onClose()
        onLater()
    }
    return (
        <Box sx={{ padding: "30px", overflowY: "auto", maxHeight: "90vh" }}>

            {step == 1 ? <Box className="">
                <Box>
                    <Typography sx={{ fontSize: "24px", fontWeight: "700" }}>
                        Welcome to Kolabrya!
                    </Typography>
                    <Typography sx={{ fontSize: "24px", fontWeight: "700" }}>
                        Kolabrya is more than just a meeting tool; it's a productivity platform that transforms how you collaborate and communicate. Get ready to experience meetings like never before!
                    </Typography>
                </Box>
                <Box sx={{ display: "grid", gridTemplateColumns: "60%  40%", justifyContent: "space-between" }}>
                    <Box>
                        {list?.map((element: any) => {
                            return (
                                <Box>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 3, mt: "5px" }}>
                                        {/* <DoneIcon fontSize="medium" sx={{ color: "#3563E9" }} /> */}
                                        <Typography sx={{ fontSize: "14px", fontWeight: 700 }}>{element?.title}</Typography>
                                    </Box>
                                    <Box sx={{ display: "flex", gap: 1, alignItems: "baseline", ml: "20px", mt: "5px" }}>
                                        <CircleIcon sx={{ fontSize: "12px" }} />
                                        <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>{element?.description}</Typography>
                                    </Box>
                                </Box>
                            )
                        })}
                    </Box>
                    <Box sx={{ marginLeft: "auto" , width : "90%"}} component="img" src="/images/introductionImage.png" />


                </Box>
                <Button onClick={onStepChange} sx={{ display: "block", mx: "auto", mt: "20px", padding: "10px", paddingX: "30px" }} variant="contained">
                    Next
                </Button>
            </Box> :
                step == 2 ?
                    <Box>

                        <Box sx={{ display: "grid", gridTemplateColumns: "60%  40%", justifyContent: "space-between" }}>
                            <Box>
                                <Box>

                                    <Typography sx={{ fontSize: "24px", fontWeight: "700" }}>
                                        Maximizing Collaboration with Kolabrya: 3 Touchpoints for Every Meeting
                                    </Typography>
                                </Box>
                                {secondList?.map((element: any, index: number) => {
                                    return (
                                        <Box sx={{ mt: 5 }}>
                                            <Box sx={{ display: "flex", alignItems: "baseline", gap: 2, mt: "5px" }}>
                                                <Box>{index + 1}</Box>
                                                <Typography sx={{ fontSize: "20px", fontWeight: 700 }}>{element?.title} <span className="font-semibold text-lg"> {element?.description}</span></Typography>
                                            </Box>

                                        </Box>
                                    )
                                })}
                            </Box>
                            <Box sx={{ marginLeft: "auto" }} component="img" src="/images/introductionImage.png" />


                        </Box>
                        <Button onClick={onStepChange} sx={{ display: "block", mx: "auto", mt: "20px", padding: "10px", paddingX: "30px" }} variant="contained">
                            Get Started
                        </Button>
                    </Box> : step == 3 ?
                        <Box>
                            <Typography sx={{ fontSize: "18px", fontWeight: "700", color: "#3D5278" }}>
                                TO GET STARTED
                            </Typography>
                            <Typography sx={{ fontSize: "24px", fontWeight: "700", color: "#000", textAlign: "center", mt: "20px" }}>
                            Sync Your  Calendar With Kolabrya
                            </Typography>
                            <Typography sx={{ fontSize: "18px", fontWeight: "500", color: "#000", textAlign: "center", opacity: "60%", mt: "20px", mx: "auto", width: "67%", }}>
                                Syncing  your calendar is your first step towards more effective meetings and inviting Kolabrya to join automatically.


                            </Typography>
                            <Box sx={{ display: "flex", justifyContent: "center", gap: 2, alignItems: "center", mt: "20px" }}>
                                <img src="/images/line.png" alt="" />
                                <p className="text-sm font-semibold opacity-50">Connect Securely With</p>
                                <img src="/images/line.png" alt="" />
                            </Box>
                            <Box sx={{ display: "flex", gap: 3, justifyContent: "center", mt: 5 }}>
                                <Box className="border border-opacity-50 p-10 rounded-md" >
                                    <img className="w-14 h-14 mx-auto" src="/images/microsoft.png" />
                                    <p className="text-center mt-5 ">Outlook Calendar</p>
                                    <Button onClick={() => handleGoogleAuth("outlook")} sx={{ display: "block", mx: "auto", mt: "20px", padding: "10px", paddingX: "30px" }} variant="contained">
                                       Sync
                                    </Button>
                                </Box>
                                <Box className="border border-opacity-50 p-10 rounded-md" >
                                    <img className="w-14 h-14 mx-auto" src="/images/google.png" />
                                    <p className="text-center mt-5 ">Google Calendar</p>
                                    <Button onClick={() => handleGoogleAuth("google")} sx={{ display: "block", mx: "auto", mt: "20px", padding: "10px", paddingX: "30px" }} variant="contained">
                                       Sync
                                    </Button>
                                </Box>

                            </Box>
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 4 }}>
                                <Tooltip sx={{ bgcolor: "white", color: "black" }} title={
                                    <div >
                                        <p className=" text-sm font-semibold">Sync Your Calendar for Seamless Meetings:</p>
                                        <p className="text-xs">Automatically receive tailored pre-meeting, in-meeting, and post-meeting resources from Kolabrya, enhancing meeting preparation, engagement, and follow-up. Enjoy the ease of having Kolabrya join your meetings seamlessly for optimal collaboration.

                                            Your IT department may need to give permission for Calendar linking.</p>
                                    </div>
                                }>
                                    <Typography className="cursor-default underline">
                                        Why do I need to  sync  my calendar?
                                    </Typography>
                                </Tooltip>
                                <Typography onClick={() => changeMayBeLater()} className="underline cursor-pointer">
                                    Maybe Later
                                </Typography>
                            </Box>
                        </Box> : null
            }
        </Box>
    );
};

export default IntroductionPopUp;
