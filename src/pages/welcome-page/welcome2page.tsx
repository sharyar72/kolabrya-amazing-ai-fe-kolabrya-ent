import { Alert, AlertTitle, Box, CircularProgress, Snackbar, Stack, Tooltip, Typography } from "@mui/material";
import Dialog from "@mui/material/Dialog";
import { RouteComponentProps, navigate, useNavigate } from "@reach/router";
import { useLocation } from "@reach/router";
import DashboardLayout from "layout/DashboardLayout";
import { FormEvent, useEffect, useState } from "react";
import { welcomePageStyles as styles } from "styles/pages.style";
import Button from "@mui/material/Button";
import Input from "components/form/Input";
import { SessionForm } from "types/form.types";
import { useForm } from "react-hook-form";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { RoomService } from "services/roomservice";
import regex from "utils/regex";
import WarningIcon from "@mui/icons-material/Warning";
import { HttpService } from "services/httpservice";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { LocalStorageService } from "services/localstorageservice";
import { UserService } from "services/userservice";
import { tourData_3, updatedUserData, users_step_status } from "store/slices/user-slice";
import Loader from "components/common/Loader/loader";
import moment from "moment";
import CachedIcon from '@mui/icons-material/Cached';
import IntroductionPopUp from "./introductionPopup";
import CircleIcon from '@mui/icons-material/Circle';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import WeekHistory from "./week-history/weekHistory";
import { FourTourGuide, thirdTourGuide } from "components/tourguide/tourGuide";
import AddIcon from '@mui/icons-material/Add';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import { GetMenuItems } from "components/Menu-Items/menu-items";
import { toast } from "react-toastify";



interface InputValue {
    objective: string;
    id?: string;
}
export const Welcome2Page = (props: RouteComponentProps) => {
    const { auto_join } = useAppSelector((state) => state.userReducer.value);
    const [introduction, setIntroduction] = useState(true)
    const [step, setStep] = useState(0);
    const [inputValues, setInputValues] = useState<InputValue[]>([{
        objective: ""
    }]);
    const [disabledInviteBtn, setDisabledInviteBtn] = useState(false)
    const [user, setUser] = useState(false)
    const { tour_status_3 } = useAppSelector(
        (state) => state.userReducer.value
    );
    const { handleSubmit, control } = useForm<SessionForm>({
        mode: "onTouched",
    });
    const { users_step } = useAppSelector(
        (state) => state.userReducer.value
    );
    const [textErr, setTextErr] = useState('')
    const [openMeetingForm, setOpenMeetingForm] = useState(false);
    const [meetingInfo, setMeetingInfo] = useState(false);
    const [calender, setCalender] = useState(false);
    const [loading, setLoading] = useState<boolean>(false);
    const dispatch = useAppDispatch();
    const [model, setModel] = useState(false);
    const [calendarType, setCalendarType] = useState('');
    const location = useLocation();
    const [code, setCode] = useState("");
    const queryParams = new URLSearchParams(location?.search);
    const [meetingCalendarData, setMeetingCalendarData] = useState([]);
    const showDate = moment().format('dddd, MMMM DD');
    const [showingDate, setShowingDate] = useState(showDate)
    var momentformattedDate = moment().format('YYYY-MM-DD');
    const [formattedDate, setFormattedDate] = useState(momentformattedDate);
    const [filteredData, setFilteredData] = useState([]);
    const [isChecked, setIsChecked] = useState(auto_join);
    const [selectedDate, setSelectedDate] = useState('')
    const [isDelete, setIsDelete] = useState(false)
    const [agendaText, setAgendaText] = useState('')
    const [agenda, setAgenda] = useState(false)
    const [agendaRepeat, setAgendaRepeat] = useState(false)
    const [buttonLoading, setButtonLoading] = useState(false)
    const userDetail = LocalStorageService.Get<any>("userDetail");
    const id = userDetail?.user?.id;
    const navigate = useNavigate()
    const showObjective = process.env.REACT_HISTORY_PAGE;


    const handleCheckboxChange = async (e: any) => {
        try {
            setIsChecked(e.target.checked);
            const response = await UserService.autoJoinHandler(e.target.checked);
            dispatch(updatedUserData({ auto_join: e.target.checked }));
        } catch (error) {
            console.error("Error during payment checkout:", error);
        }
    };

    const postUser = () => {
        HttpService.CoreApiPost("users/set-pop-up", { newUser: false })
            .then((response) => {

                GetNewUserData()
            })
            .catch((error) => {


            })
    }
    const postCalendarEmail = () => {
        HttpService.CoreApiPostWithoutBody("agenda/sync-calender-email")
            .then((response) => {


            })
            .catch((error) => {

            })
    }
    const postAgenda = (meeting: any) => {


        HttpService.CoreApiPost("agenda/add-agenda", {
            meetingLink: meeting?.meetingLink,
            startTime: meeting?.startTime,
            endTime: meeting?.endTime,
            title: meeting?.title
        })
            .then((response) => {

                setAgendaText(response?.data?.message);
                setAgenda(true);


                navigate(response?.data?.body?.roomUrl)

                // Set agenda to false and agendaRepeat to true after 10 seconds
                setTimeout(() => {
                    setAgenda(false);
                    setAgendaRepeat(false);
                }, 10000);
            })
            .catch((error) => {

                setAgendaText(error?.response?.data?.message);

                navigate(error?.response?.data?.body?.roomUrl)
                setAgendaRepeat(true);
                setAgenda(false);

                setTimeout(() => {
                    setAgenda(false);
                    setAgendaRepeat(false);
                }, 10000);
            });
    }

    const FourTour = () => {

        FourTourGuide.start();
        FourTourGuide.on('complete', () => {
            postUser()
            dispatch(users_step_status(false))
        });
        thirdTourGuide.on('cancel', () => {
            postUser()
        })


        return () => {
            FourTourGuide.complete();
        };
    }
    const updatedValues = [...inputValues];
    const handleInputChange = (index: number, value: string, values: any) => {
        updatedValues[index].objective = value;
        if (values?.objectiveUuid) {
            updatedValues[index].id = values?.objectiveUuid;
        }
        setInputValues(updatedValues);
    };

    const handleAddInput = () => {
        setInputValues([...inputValues, { objective: "", id: "" }]);
    };


    const handleRemoveInput = async (index: number, value: any) => {
        if (value?.objectiveUuid) {
            try {
                const response = await HttpService.CoreApiPost('interview/delete-objectives', { delete_objective: value?.objectiveUuid });


                if (response?.status == 200) {
                    getObjective()
                }

            } catch (err) {
                // Handle the error
                console.error("Error deleting objective:", err);
            }
        }
        else {
            const updatedInputValues = [...inputValues];
            updatedInputValues.splice(index, 1);
            setInputValues(updatedInputValues);
        }
    }

    const submitObjective = async () => {
        if (inputValues?.length) {
            try {
                setDisabledInviteBtn(true);
                const response = await HttpService.CoreApiPost('interview/add-objectives', { add_objective: inputValues });

                setTextErr("Objective Added Successfully")
                setTimeout(() => {
                    setTextErr("");
                }, 5000);
                getObjective();

            } catch (err) {

            } finally {
                setDisabledInviteBtn(false);
            }
        }
    };
    const renderInputs = () => {
        return inputValues?.map((value, index) => (
            <div className="flex gap-2 items-center" key={index}>
                <Input

                    onChange={(e) => handleInputChange(index, e.target.value, value)}
                    sx={{
                        backgroundColor: "#fff",
                        mt: "10px !important",
                        border: "1px solid #B9D3FB",
                        ".MuiInputBase-input::placeholder": {
                            color: "#1C1B1F !important",
                        },
                    }}
                    name="objective"
                    placeholder="Enter Interview Objective"
                    value={value?.objective}
                />
                <Box
                    onClick={() => handleRemoveInput(index, value)}
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        mt: "10px",
                        cursor: "pointer"
                    }}>


                    <RemoveCircleIcon

                        sx={{
                            fontSize: "24px",
                            color: "#FF0000"
                        }} />
                </Box>

            </div>
        ));
    };


    const getObjective = async () => {
        try {

            const response = await HttpService.CoreApiGet('interview/get-objectives');


            if (Object.keys(response?.data?.body).length !== 0) {
                setDisabledInviteBtn(false);
                setInputValues(response?.data?.body);
            } else {
                // setDisabledInviteBtn(true);
                setInputValues([{ objective: '' }]);
            }
        } catch (err) {

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getObjective()
    }, [])

    useEffect(() => {
        const entries = Object.fromEntries(queryParams);
        let code = location.search.split('?code=')
        if (code.length === 2) {
            let codeVal = code[1]
            setLoading(true);

            HttpService.CoreApiPost("users/calendar/set", { code: codeVal })
                .then((response) => {
                    setCalendarEvents();

                    setCode(entries?.code);
                    // GetCalendarData();
                    postCalendarEmail()
                })
                .catch((error) => {
                    console.error("Error", error);
                    // GetCalendarData();
                })
                .finally(() => {
                    setLoading(false);
                });
        }
    }, []);

    const extractingDateAndTime = (createdAt: string) => {
        var currentTime = moment(createdAt);
        var formattedTime = currentTime.format('h:mm A');
        return formattedTime
    };

    const handleBeginMeeting = (e: FormEvent) => {
        e.preventDefault();
        try {
            handleSubmit(async (data) => {
                setLoading(true);
                try {
                    let response = await RoomService.createRoom(
                        data.title,
                        data.meetingLink,
                        data.otherContext,
                        data.agenda,
                        undefined,
                        new Date().toDateString(),
                        new Date().toTimeString()
                    );
                    if (response.status === 200) {
                        setLoading(false);
                        if (response.data) {
                            navigate(`/room/${response.data?.body?.id}/${false}`);
                            // dispatch(updateSessionData({ beginSession: true }));
                        }
                    }
                    if (response.status === 400) {
                        setLoading(false);
                        setModel(true);
                    }
                } catch (e: any) {
                    console.log({e});
                    setLoading(false);
                    toast.error(e?.response?.data?.body?.message || e?.response?.data?.message  || "Something went wrong")
                    
                }
            })();
        } catch (error) {

        }
    };

    // const GetCalendarData = () => {
    //     HttpService.CoreApiGet("users/calendar/get")
    //         .then((response) => {
    //             setLoading(true);

    //             if (response?.data?.code !== 200) {
    //                 setCalender(false);
    //                 setLoading(false);
    //                 return;
    //             }

    //             setMeetingCalendarData(response?.data?.body?.events);
    //             setCalendarType(response?.data?.body?.platform)
    //             setCalender(true);
    //             setLoading(false);
    //         })
    //         .catch((error) => {
    //             if (error?.response?.status !== 200) {
    //                 setCalender(false);
    //                 setLoading(false);
    //             }


    //         });
    // };
    const GetNewUserData = () => {
        HttpService.CoreApiGet("users/pop-up")
            .then((response) => {

                setUser(true)
                if (response?.data?.body?.newUser && !users_step) {
                    setStep(1)
                    setUser(response?.data?.body?.newUser)

                }
                else if (response?.data?.body?.newUser && users_step) {
                    // FourTour()
                }


            })
            .catch((error) => {



            });
    };
    useEffect(() => {
        GetNewUserData()
    }, [])
    useEffect(() => {
        const entries = Object.fromEntries(queryParams);
        if (!entries?.code) {
            setLoading(true);
            // GetCalendarData();

        }
    }, []);

    // const [paymentPopup, setPaymentPopup] = useState(false);

    // useEffect(() => {
    //   const token = UserService.GetAccessToken();
    //   const shouldShowPopup = localStorage.getItem('showPaymentPopup');
    //   console.log(shouldShowPopup);
    //   if (token && !shouldShowPopup) {
    //     localStorage.setItem('showPaymentPopup', 'false');

    //     setPaymentPopup(true);
    //   }
    // }, []);
    // const showPopup = () => {

    //   setPaymentPopup(false);
    // };


    const handleGoogleAuth = (productKey: string) => {


        RoomService.googleAuth(productKey)
            .then((res) => {
                if (res?.data?.body) {

                    navigate(res?.data?.body);
                }
            })
            .catch((err) => { });
    };

    useEffect(() => {

        const filteredMeetings = meetingCalendarData?.filter(
            (meeting: any) => {
                if (moment(meeting.startTime).format('YYYY-MM-DD') === formattedDate) {
                    return true
                }
            }
        );
        setFilteredData(filteredMeetings);
    }, [formattedDate, meetingCalendarData]);

    const setCalendarEvents = () => {
        HttpService.CoreApiPost("users/calendar/set-calendar-events", {})
            .then((response) => {
                // postCalendarEmail();
                // GetCalendarData();
                //    if (users_step && user){
                //     FourTour()
                //    }
            })
            .catch((error) => {
                // GetCalendarData();
            });
    };
    const handleClick = (date: any, dateString: string) => {
        setFormattedDate(dateString);
        const showDate = moment(date).format('dddd, MMMM DD')

        setShowingDate(showDate)

    }
    const ThirdTour = () => {

        thirdTourGuide.start();
        thirdTourGuide.on('cancel', () => {
            postUser()
        })

        thirdTourGuide.on('complete', () => {
            postUser()

        });
        return () => {
            thirdTourGuide.complete();
        };
    }

    const deleteCalendar = async () => {

        setButtonLoading(true);
        setLoading(true)
        try {
            const deleteResponse = await HttpService.CoreApiPostWithoutBody('users/calendar/delete')

            if (deleteResponse.data.code == 200) {
                setIsDelete(false);
                // GetCalendarData();
                setButtonLoading(false);
                setLoading(false)
            } else {
                setButtonLoading(false);
                setLoading(false)
            }
        } catch (error) {


        }
    };

    return (
        <DashboardLayout
            menuItems={GetMenuItems()}
            heading="Interview Assistant"
            customStyles={{ main: styles.layoutWrapper }}
        >

            {loading ?
                <Loader />
                :
                <Box
                    className='h-[85vh]  overflow-y-scroll'
                    sx={{
                        display: "flex",
                        gap: 2,
                        // padding: "30px",
                        width: "100%",
                        justifyContent: "space-between",
                    }}
                >
                    <Box sx={{
                        width: "65%",
                        // height: "80vh",
                        overflowY: filteredData?.length ? "auto" : "none",
                        // padding: "20px ",
                    }}>
                        <Box
                            sx={{ backgroundColor: "#fff", padding: "20px", borderRadius: "10px" }}
                        >
                            <Typography sx={{
                                fontSize: "17px", fontWeight: 700
                            }}>
                                Manually invite Kolabrya to a  meeting:
                            </Typography>
                            <Typography sx={{
                                fontSize: "14px", fontWeight: 500, mt: 2
                            }}>
                                Paste your meeting link:
                            </Typography>
                            <Box
                                className="step-11 step-14"
                                component="form"
                                sx={{
                                    mt: "15px",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 2,
                                }}
                                onSubmit={handleBeginMeeting}>
                                <Input

                                    // icon={<PersonalVideoIcon sx={{ color: "#1C1B1F" }} />}
                                    label=""

                                    sx={{
                                        backgroundColor: "#fff",
                                        mt: "0 !important",
                                        border: "1px solid #B9D3FB",
                                        ".MuiInputBase-input::placeholder": {
                                            color: "#1C1B1F !important",
                                        },
                                    }}
                                    name="meetingLink"
                                    control={control}
                                    placeholder="Example: https://zoom.us/meeting12345 "
                                    rules={{
                                        required: "Meeting link is required",
                                        pattern: {
                                            value: regex.zoomLink,
                                            message: "Please enter a valid meeting link",
                                        },
                                    }}
                                />
                                <Box>
                                    <Button
                                        type="submit"
                                        sx={{

                                            height: "48px",
                                            fontSize: "16px",
                                            fontWeight: 600,

                                            width: "100px",
                                            background: "#0090FF",
                                            ":hover": {
                                                background: "#0090FF"
                                            }
                                        }}
                                        variant="contained"

                                    // disabled={disabledInviteBtn}
                                    >

                                        <Box>Invite</Box>

                                    </Button>
                                </Box>
                            </Box>
                            <Typography sx={{
                                fontSize: "14px", fontWeight: 500, mt: 2
                            }}>
                                <span className="font-semibold"></span> <a target="_blank" className="underline " href="https://www.kolabrya.com/documentation">How to get meeting link</a>
                            </Typography>
                        </Box>
                        {showObjective ? <Box sx={{ bgcolor: "#ffffff", padding: "20px", mt: "10px", borderRadius: "10px" }}>
                            <Box sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center"
                            }}>
                                <Typography>Objectives</Typography>

                            </Box>
                            {renderInputs()}
                            <Box className="flex mt-3 justify-center items-center gap-2">
                                <Box
                                    onClick={handleAddInput}
                                    sx={{
                                        display: "flex",
                                        justifyContent: "center",
                                    }}>

                                    <Button
                                        disabled={disabledInviteBtn}
                                        sx={{

                                            background: "#0090FF",
                                            ":hover": {
                                                background: "#0090FF"
                                            }

                                        }}><AddIcon

                                            sx={{
                                                fontSize: "24px",
                                                color: "#ffffff",

                                            }} /></Button>
                                </Box>
                                <Box>
                                    <Button
                                        onClick={submitObjective}
                                        sx={{
                                            color: "white",
                                            background: "#0090FF",
                                            ":hover": {
                                                background: "#0090FF"
                                            }

                                        }}>Save</Button>
                                </Box>
                            </Box>

                        </Box>
                            : null}

                    </Box>
                    <Box className="h-screen" sx={{
                        width: "35%",
                        bgcolor: "#fff",
                        padding: "20px",
                        overflow: "auto",
                        // height: "80%",
                        marginLeft: "auto",  // Automatically push to the right
                    }} >
                        {!calender ? (
                            <Box sx={{ mt: "20px" }}>
                                <Box sx={{ width: "100%", position: "relative", padding: "20px" }}>
                                    {/* Calendar */}
                                    <FullCalendar
                                        plugins={[dayGridPlugin, interactionPlugin]}
                                        height={"300px"}
                                        initialView="dayGridMonth"
                                        headerToolbar={{
                                            left: "prev",
                                            center: "title",
                                            // right: "dayGridMonth,timeGridWeek,timeGridDay,listMonth",
                                            right: "next",
                                        }}
                                    />

                                    {/* Overlay with Text */}
                                    <Box sx={{ position: "absolute", top: 0, left: 0, width: "100%" }}>
                                        <Box sx={{ position: "relative", width: "100%", zIndex: "1" }}>
                                            {/* Overlay Image */}
                                            <Box component="img" src="/images/overlay.png" alt="Overlay Image" sx={{ width: "100%", height: "350px" }} />

                                            {/* Text on top of the overlay image */}
                                            <Box sx={{ zIndex: "9999", width: "95%", alignItems: "center", display: "flex", position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}>
                                                <Box sx={{ color: "#000", textAlign: "center", bgcolor: "#fff", border: 0, width: "100%", padding: 2, borderRadius: "20px", fontWeight: 700 }}>
                                                    Sync  your Google or Outlook Calendar
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Box>

                                <Box sx={{ fontSize: 24, fontWeight: 700, mt: 3 }}>
                                    Automate Kolabrya to join  meetings
                                </Box>

                                <div >
                                    <Box sx={{ display: "flex", mt: 2 }}>
                                        <Button
                                            sx={{
                                                display: "flex",
                                                gap: 1,
                                                alignItems: "center",
                                                border: "  2px solid rgba(42, 115, 255, 0.60);",
                                                padding: "15px 10px",
                                                borderRadius: "10px",
                                                marginTop: "10px",
                                                width: "100%",
                                                cursor: "pointer"
                                            }}
                                            onClick={() => handleGoogleAuth("google")}
                                        >
                                            <Box>
                                                <img src="/svg/meet-icon.svg" />
                                            </Box>
                                            <p className="text-[18px]">Sync Google Calendar </p>
                                        </Button>
                                    </Box>
                                    <Box sx={{ display: "flex" }}>
                                        <Button
                                            sx={{
                                                display: "flex",
                                                gap: 1,
                                                alignItems: "center",
                                                border: "  2px solid rgba(42, 115, 255, 0.60);",
                                                padding: "15px 10px",
                                                borderRadius: "10px",
                                                marginTop: "20px",
                                                width: "100%",
                                                cursor: "pointer"

                                            }}
                                            onClick={() => handleGoogleAuth("outlook")}
                                        >
                                            <Box>
                                                <img src="/svg/teams-icon.svg" />
                                            </Box>
                                            <p className="text-[18px] step-10 ">Sync Outlook Calendar </p>
                                        </Button>
                                    </Box>
                                </div>

                            </Box>
                        ) : (

                            <Box >
                                <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>

                                    {
                                        calendarType === 'microsoft_outlook' ?
                                            <>
                                                <img className="w-[35px]"
                                                    src="/images/outlookcalender.png"

                                                />
                                                <p className="text-[20px] font-semibold">Outlook Calendar Synced</p>
                                            </>
                                            :
                                            <>
                                                <img className="w-[35px]"
                                                    src="/images/googleCalender.png"

                                                />
                                                <p className="text-[20px] font-semibold">Google Calendar Synced</p>

                                            </>
                                    }

                                </Box>
                                {/* <Box>
                                    <p onClick={() => setIsDelete(true)} className="text-[16px] ml-2 cursor-pointer text-[#666] font-semibold">Disconnect Calendar</p>
                                </Box> */}
                                <Box sx={{
                                    border: "1px solid #DDDFE2",
                                    display: "block",
                                    margin: "0 auto",
                                    padding: "20px",
                                    width: "90%",
                                    bgcolor: "#F6F8FD",
                                    mt: "10px",
                                    borderRadius: "12px",
                                }}>
                                    <FullCalendar
                                        height={300}
                                        selectable={true}
                                        headerToolbar={{
                                            left: "prev",
                                            center: "title",
                                            // right: "dayGridMonth,timeGridWeek,timeGridDay,listMonth",
                                            right: "next",
                                        }}
                                        plugins={[dayGridPlugin, interactionPlugin]}
                                        initialView="dayGridMonth"
                                        // weekends={false}
                                        dateClick={(e) => handleClick(e.date, e.dateStr)
                                        }
                                        dragScroll={false}
                                    // events={[
                                    //   { title: " event 1 ", date: "2023-11-07" },
                                    //   { title: "event 2", date: "2023-11-17" },
                                    //   {
                                    //     title: "Kolaabrya standup ",
                                    //     date: "2023-12-08",
                                    //   },
                                    // ]}
                                    // events={meetingCalendarData}
                                    // eventContent={renderEventContent}
                                    />

                                </Box>
                                {calender ? (
                                    <Box
                                        sx={{
                                            width: "90%",
                                            display: "block",
                                            margin: "0 auto",
                                            mt: "20px",
                                            padding: "5px",

                                            // borderRadius: "20px",

                                            // padding: "10px",
                                            // width: "100%",
                                        }}
                                    >
                                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                            <Box sx={{ fontWeight: 600 }}>
                                                Upcoming Meetings
                                            </Box>

                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    gap: 1,
                                                    alignItems: "center",
                                                }}
                                            >
                                                <Typography
                                                    sx={{
                                                        fontSize: "16px",
                                                        fontWeight: 600,
                                                        color: "#000000",

                                                    }}
                                                >
                                                    Kolabrya Auto-Joining
                                                </Typography>

                                                <label className="relative inline-flex items-center cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        value=""
                                                        className="sr-only peer"
                                                        checked={isChecked}
                                                        onChange={handleCheckboxChange}
                                                    />
                                                    <div className="step-12 w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>

                                                </label>
                                            </Box>

                                        </Box>
                                        <Box sx={{
                                            // height: "300px",
                                            // overflowY: "auto",
                                            mt: "10px"
                                        }}>
                                            <Box sx={{ display: "flex", gap: 2, alignItems: "end", }}>
                                                <Typography sx={{
                                                    fontSize: 18,
                                                    fontWeight: 600,

                                                    mt: "10px",
                                                    color: "#666"
                                                }}>{showingDate}</Typography>
                                                <Tooltip title="Refresh your Events">
                                                    <CachedIcon className="cursor-pointer step-15"
                                                    //  onClick={GetCalendarData}
                                                      />
                                                </Tooltip>
                                            </Box>
                                            {filteredData?.length ? (
                                                <Box sx={{ height: "300px", overflowY: "auto" }}>
                                                    {filteredData?.map((meeting: any) => (
                                                        <Box
                                                            sx={{
                                                                color: "#666",
                                                                display: "flex",
                                                                alignItems: "baseline",
                                                                gap: 1, mt: "15px",
                                                                cursor: "default",

                                                            }}
                                                            key={meeting.id}
                                                        >
                                                            <CircleIcon sx={{ fontSize: "12px", color: "#666" }} />
                                                            <Box>
                                                                <Typography className=" mt-3 "> {meeting.title}</Typography>
                                                                <Typography className=" mt-3"> {extractingDateAndTime(meeting?.startTime)} - {extractingDateAndTime(meeting?.endTime)}</Typography>
                                                                <Tooltip title="
Prior to starting every meeting, add an agenda and objective and invite participants to add agenda items of their own.">
                                                                    <Typography onClick={() => postAgenda(meeting)} className="text-[#0b5fff] font-bold underline cursor-pointer step-13  mt-3">Set agenda, collaborate, and share
                                                                    </Typography>
                                                                </Tooltip>
                                                            </Box>




                                                        </Box>
                                                    ))}
                                                </Box>
                                            ) : (
                                                <Box sx={{
                                                    bgcolor: "#f4f0ff",
                                                    color: "#000",
                                                    padding: "5px",
                                                    mt: 2,
                                                    borderRadius: "5px"
                                                }}>
                                                    <Typography
                                                        sx={{
                                                            fontSize: 16,
                                                            fontWeight: 600,

                                                            textAlign: "center",



                                                        }}
                                                    >
                                                        No Meeting Day

                                                    </Typography>
                                                    {/* <SmartToyIcon sx={{ color: "#000000", display: "block", margin: "0 auto", fontSize: "50px" }} /> */}
                                                </Box>
                                            )}
                                        </Box>
                                    </Box>
                                ) :
                                    null


                                }
                            </Box>
                        )}


                    </Box>
                </Box>
            }
            {process.env.INTRODUCTION_TOUR && !(step == 0) ?
                <Dialog
                    open={introduction}
                    fullWidth={false}
                    PaperProps={{
                        sx: {
                            width: "80%"
                        }
                    }}
                >
                    {process.env.INTRODUCTION_TOUR && <IntroductionPopUp onLater={() => ThirdTour()} onClose={() => setStep(0)} step={step} onStepChange={() => setStep(step + 1)} />}
                </Dialog> : null}
            <Dialog open={isDelete} >
                <Box sx={{ padding: "24px", width: "431px", borderRadius: "12px" }}>
                    <Box sx={{ fontSize: "24px", fontWeight: 600, color: "#0F1826" }}>
                        Are you sure you want to <br /> disconnect your calendar
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: "20px" }}>
                        <Button
                            disabled={buttonLoading}
                            onClick={deleteCalendar} sx={{
                                border: "1px solid #D2D6DB",
                                padding: "10px 18px",
                                color: "#333333",
                                fontSize: 16,
                                gap: 2
                            }}>Yes {buttonLoading ? <CircularProgress size={20} /> : ""}</Button>
                        <Button onClick={() => setIsDelete(false)} sx={{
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
                        }}>No</Button>

                    </Box>
                </Box>
            </Dialog>
            <Snackbar
                autoHideDuration={1000}
                className="flex justify-end  w-[80%]"
                open={agenda ? agenda : agendaRepeat ? agendaRepeat : false}>
                <Alert sx={{ fontSize: "24px", alignItems: "center" }} severity={agenda ? "success" : agendaRepeat ? "error" : "info"}>{agendaText}</Alert>
            </Snackbar>

            <Dialog open={model}>
                <Box
                    sx={{
                        padding: 5,
                        fontSize: 20,
                        fontWeight: 600,
                        display: "flex",
                        gap: 1,
                        alignItems: "start",
                    }}
                >
                    <WarningIcon sx={{ color: "red" }} />
                    <Box>
                        Your package has been expired,
                        <br />
                        kindly contact to administrator
                    </Box>
                </Box>
            </Dialog>

            {/* <Dialog sx={{padding : "20px"}} open={paymentPopup}>
        <PaymentPopup onClose={() => showPopup()} />
    
      </Dialog> */}
            <Snackbar
                autoHideDuration={5000}
                className="flex justify-end w-[80%]"
                open={Boolean(textErr)}>
                <Alert sx={{ fontSize: "24px", alignItems: "center" }} severity={textErr ? "success" : "info"}>
                    {textErr}
                </Alert>
            </Snackbar>
        </DashboardLayout>
    );
};

function renderEventContent(eventInfo: any) {

    return (
        <Tooltip title={eventInfo.event.title}>
            <Box sx={{ overflow: "hidden" }}>
                <b
                    style={{
                        textOverflow: " ellipsis",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                    }}
                >
                    {eventInfo.timeText}
                </b>
                <i
                    style={{
                        textOverflow: " ellipsis",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                    }}
                >
                    {eventInfo.event.title}
                </i>
            </Box>
        </Tooltip>
    );
}