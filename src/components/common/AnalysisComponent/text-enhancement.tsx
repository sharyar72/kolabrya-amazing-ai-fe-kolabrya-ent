import { Box, CircularProgress, Tooltip, Typography } from '@mui/material'
import AudioRecorder from 'components/voice-recorder';
import { DashboardLayout } from 'layout';
import React, { useEffect, useRef, useState } from 'react'
import { FaArrowRight } from 'react-icons/fa';
import ReactMarkdown from 'react-markdown';
import { handleKeyPress, projectName } from 'utils/functions';
import DashboardLayoutCard from '../DashboardLayoutCard/dashboard-layout-cards';
import { useParams } from '@reach/router';
import { GetDashboardMenuItems, GetMenuItems } from 'components/Menu-Items/menu-items';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
import { toast } from 'react-toastify';
import { RefObject } from '@fullcalendar/core/preact';
import { HttpService } from 'services/httpservice';
import { RoomService } from 'services/roomservice';
import ProgressBar from '../progressBar';
import TextTyper from '../TextTyper/text-typer';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import rehypeRaw from 'rehype-raw';
import { delete_loader_status } from 'store/slices/user-slice';
import colors from 'styles/color';
import DocumentNavbar from 'layout/CaseLibraryDashboard';
interface TextEnhancementProps {





}
const TextEnhancement: React.FC<TextEnhancementProps> = ({ }) => {
    const { caseuuid } = useParams();

    const chatContainerRef = useRef<HTMLDivElement>(null);
    const [question, setQuestion] = useState('');
    const [chatData, setChatData] = useState([]);
    const [streamingText, setStreamingText] = useState(false);
    const dispatch = useAppDispatch()
    const { email: userName, deleteChatLoader, concate_step } = useAppSelector(
        (state) => state?.userReducer?.value
    );
    const loadingRef: RefObject<HTMLDivElement> = useRef(null);
    const [buttonDisable, setButtonDisable] = useState(false);
    const scrollToLoadingSection = () => {
        setTimeout(() => {
            if (loadingRef.current) {
                loadingRef.current.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);

    }
    const { closeSideBar } = useAppSelector(
        (state) => state?.userReducer?.value
    );


    const sendingResponse = async () => {
        try {
            if (!question) {
                toast.success("Please Provide Instruction to Kolabrya")
            }
            else {
                setButtonDisable(true);
                setQuestion('');
                scrollToLoadingSection();
                let payload = { request: question };
                let endPoint = 'action/8r2p7w4x';
                const response = await HttpService.CoreApiPost(endPoint, payload);
                await handleResponse(response);

            }
        } catch (error) {

        }

    }
    const waitForDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
    const handleResponse = async (response: any) => {
        const checkStatus = async (): Promise<any> => {
            try {
                setButtonDisable(true); // Start loader here
                const endpoint = `action/${response?.data?.body?.textFormatterUuid}`


                const getResponse = await HttpService.CoreApiGet(endpoint);
                ;
                return getResponse?.data?.body;
            } catch (err: any) {
              

                if (err?.response?.data?.body?.retry === true) {
                
                    await waitForDelay(15000); // Wait for 15 seconds before retrying
                    return await checkStatus(); // Call retry again
                } else {
                    toast.error(err?.response?.data?.message || "something went wrong");
                    setButtonDisable(false); // Stop loader
                    getData();
                }

                return null;
            }
        };

        const retry = async () => {

            try {
                const statusData = await checkStatus();
               

                if (statusData && statusData.status === 0) {
                  
                    await waitForDelay(15000); // 15-second delay before retrying


                    await retry(); // Recursive call

                } else {
                

                    setStreamingText(true);
                    await setChatData(statusData);
                    scrollToBottom();

                    setButtonDisable(false);

                }
            } catch (err: any) {
                console.error("Error checking status:", err);
                setButtonDisable(false); // Stop loader on error
               
                await waitForDelay(15000);

              
                await retry();

            }

        };


        await retry(); // Start retry process
    };
    const scrollToBottom = () => {
        if (chatContainerRef.current) {
            const lastMessage = chatContainerRef.current.lastElementChild;
            if (lastMessage) {
                lastMessage.scrollIntoView({ behavior: "smooth" });
            }
        }

    };
    const getData = async () => {
        try {
            let response = await RoomService.textFormattingResponse(caseuuid);
            setChatData(response?.data?.body);

            scrollToBottom();
        } catch (error) {

        }
    }
    useEffect(() => {
        getData();
    }, [])
    const settingRecordQuestion = (value: string) => {
        setQuestion(value)
    }
    const deleteChat = () => {
        const endPoint = "action/clear";
        dispatch(delete_loader_status(true))


        HttpService.CoreApiGet(endPoint).then((success) => {

            getData();

            setButtonDisable(false);



        }).catch((err) => {
            console.error(err); // Handle error appropriately
        }).finally(() => {
            dispatch(delete_loader_status(false))
        });
    };
    
    const LayoutComponent = caseuuid ? DocumentNavbar : DashboardLayout;
    const menuItems = caseuuid ? GetDashboardMenuItems() : GetMenuItems();

    return (
        <LayoutComponent menuItems={menuItems}>
            {/* <DashboardLayoutCard buttonContent={ <Tooltip title="Clear">
                                <RestartAltIcon onClick={deleteChat} fontSize="large" sx={{ color: "#ffffff", cursor: "pointer" }} />
                            </Tooltip>} padding={10} title='Text Enhancement'> */}
            <Box className="rounded-md h-full flex flex-col">

                <Box sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "90%",
                        sm: "45% 53%",
                        md: "40% 58%",
                        lg: closeSideBar ? "38% 60%" : "34% 64%",
                    },
                    gap: 2,
                    height: "100vh",
                    width: "100%",
                    alignItems : "baseline"
                }}>
                    <Box className='w-full h-full  flex flex-col py-[17px] bg-[#ffffff]  rounded-xl shadow-lg'>
                        <Box className={`bg-[${colors.secondary}] flex justify-between items-center p-4 rounded-t-xl`}>
                            <Typography
                                sx={{
                                    textAlign: "left",
                                    fontSize: "20px",
                                    fontWeight: 600,
                                    color: "#fff",
                                    width: "auto", // Ensure full width when centering
                                }}
                            >
                                Text Enhancement
                            </Typography>
                        </Box>
                        <Box sx={{ padding: "12px", borderRadius: "10px", marginX: "12px", marginTop: "30px" , border : "1px solid " }} >
                            <textarea  onKeyPress={(e) => handleKeyPress(e, sendingResponse)} disabled={buttonDisable} onChange={(e) => setQuestion(e.target.value)} className="w-full outline-none p-2" rows={13} value={question} placeholder="Here, you can enter text along with specific instructions. For example, you might ask to revise a paragraph and make it more concise "></textarea>
                            <Box sx={{ display: "flex", justifyContent: "space-between", paddingY: 1 }}>
                                <button type="button" disabled={buttonDisable} >
                                    <AudioRecorder buttonDisable={buttonDisable} settingRecordQuestion={settingRecordQuestion} />
                                </button>
                                <button onClick={sendingResponse} type="button" disabled={buttonDisable}>
                                    <FaArrowRight
                                        size={36}

                                        className={`${!buttonDisable
                                            ? 'cursor-pointer text-[#0090FF]'
                                            : 'cursor-not-allowed text-[#939393]'
                                            }`}

                                    />
                                </button>

                            </Box>
                        </Box>
                    </Box>

                    <Box className="w-full h-full  flex flex-col py-2 bg-[#ffffff]  rounded-xl shadow-lg">
                        <Box className={`bg-[${colors.secondary}] flex justify-between items-center p-4 rounded-t-xl`}>
                            <Typography className="text-white flex gap-2 font-semibold text-xl " sx={{ fontSize: "18px" }} >
                                Kolabrya's Output
                            </Typography>
                            <Box>
                                <Tooltip title="Clear">
                                    <RestartAltIcon onClick={deleteChat} fontSize="large" sx={{ color: "#ffffff", cursor: "pointer" }} />
                                </Tooltip>
                            </Box>
                        </Box>
                        <Box sx={{ height: "70vh", overflowY: "hidden" }}>
                            {deleteChatLoader ? (
                                <div className="flex justify-center items-center py-48">
                                    <CircularProgress size={100} />
                                </div>
                            ) : (
                                <Box ref={chatContainerRef} sx={{ height: "60vh", overflowY: "auto", mt: 2 }}>
                                    {chatData?.length
                                        ? chatData.map((data: any, index) => {
                                            const answerText = data?.answer || data?.response;
                                            return (
                                                <div className="mt-2 px-[25px]" key={data?.id}>
                                                    <Box sx={{ padding: "12px", background: "#CED1D830", borderRadius: "8px" }}>
                                                        <Box component={"span"} sx={{ color: "#0A5FFF", fontWeight: "600" }}>
                                                            {userName?.split("@")[0] || "You"}
                                                        </Box>
                                                        <Typography fontWeight={"500"} mt="10px">
                                                            {data.userQuery || data.question}
                                                        </Typography>
                                                    </Box>

                                                    <Box sx={{ padding: "12px", background: "#EEF4FF", borderRadius: "8px" }} className="text-sm mt-2">
                                                        <Box component={"span"} sx={{ color: "#000", fontWeight: "600" }}>
                                                            {projectName}
                                                        </Box>
                                                        <Box className="text-box mt-2" style={{ userSelect: "text" }}>
                                                            {streamingText && index === chatData.length - 1 ? (

                                                                <TextTyper text={answerText || ""} interval={1} chatContainerRef={chatContainerRef} />

                                                            ) : (
                                                                <ReactMarkdown rehypePlugins={[rehypeRaw]} className="mt-5">
                                                                    {answerText
                                                                        ?.replace(/\n{2,}-/g, "\n\n•")
                                                                        .replace(/\n{2,}/g, "\n\n")
                                                                        .replace(/\^([^\^]+)\^/g, "<sup>$1</sup>")
                                                                        .replace(/---/g, '<hr className="h-[2px] bg-black my-2" />')}
                                                                </ReactMarkdown>
                                                            )}
                                                        </Box>
                                                    </Box>
                                                </div>
                                            );
                                        })
                                        : null}
                                    {/* {errorMessage ? <p className="text-red-600 text-sm m-3">{errorMessage}</p> : null} */}
                                    {buttonDisable ?
                                        <Box ref={loadingRef} sx={{ padding: "15px" }}>
                                            <Typography sx={{ fontSize: 16, color: 'black' }}>{`${projectName} is analyzing text`}</Typography>
                                            <ProgressBar />
                                        </Box>
                                        : ""}
                                </Box>
                            )}
                        </Box>
                    </Box>


                </Box>
            </Box>
            {/* </DashboardLayoutCard> */}
        </LayoutComponent>
    )
}

export default TextEnhancement
