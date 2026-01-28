import { Box, Input } from "@mui/material";
import SendIcon from '@mui/icons-material/Send';
import { useEffect, useRef, useState } from "react";
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import "./style.css";
import { HttpService } from "services/httpservice";
import ReactMarkdown from 'react-markdown';
import { toast } from "react-toastify";
import { FaArrowRight, FaCircle } from "react-icons/fa";
import Draggable from 'react-draggable';
import AudioRecorder from "components/voice-recorder";
import useAudioRecorder from "components/voice-recorder/voiceRecorder";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { agent_chat_prompt } from "store/slices/user-slice";
import { projectName } from "utils/functions";

const AgentAi = () => {
    const [recordQuestion, setRecordQuestion] = useState('');
    const [prompt, setPrompt] = useState([]);
    const { bubblePopup, agentChatPrompt } = useAppSelector(state => state.userReducer.value);
    const dispatch = useAppDispatch();
    const [imageShow, setImageShow] = useState(true);
    const [question, setQuestion] = useState('');
    const [buttonDisable, setButtonDisable] = useState(false);
    const [data, setData] = useState([]);
    const chatContainerRef = useRef<HTMLDivElement | null>(null);
    const loadingRef = useRef<HTMLDivElement | null>(null);

    const scrollToBottom = () => {
        setTimeout(() => {
            if (chatContainerRef.current) {
                const lastMessage = chatContainerRef.current.lastElementChild;
                if (lastMessage) {
                    lastMessage.scrollIntoView({ behavior: "smooth" });
                }
            }
        }, 100);
    };

    const scrollToLoadingSection = () => {
        setTimeout(() => {
            if (loadingRef.current) {
                loadingRef.current.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    }

    const getData = async () => {
        try {
            const response = await HttpService.CoreApiGet('access/agent');
            scrollToBottom();
            setData(response?.data?.body);
        } catch (error) {
            console.error(error);
        }
    }
    const getPromptData = async () => {
        try {
            const response = await HttpService.CoreApiGet('users/getPromptByType/13');

            setPrompt(JSON.parse(response?.data?.body[0]?.prompt));
        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {
        getData();
        getPromptData();
    }, []);

    useEffect(() => {
        if (recordQuestion) {
            postQuestion(false);
        }
    }, [recordQuestion]);

    const settingRecordQuestion = (value: string) => {
        setRecordQuestion(value);
    }

    const postQuestion = async (image: boolean, option?: number | 0) => {
        try {
            let response: any;
            if (!image && !question && !recordQuestion) {
                toast.error("Question is required");
                return;
            }

            setButtonDisable(true);
            scrollToLoadingSection();
            setQuestion('');
            if (question || recordQuestion) {
                response = await HttpService.CoreApiPost('access/agent', {
                    "agent": true,
                    "userQuery": question || recordQuestion,
                    "question": question || recordQuestion
                });
            } else {
                response = await HttpService.CoreApiPost('access/agent', {
                    "agent": true,
                    "userQuery": '',
                    "question": '',
                    "option": 0
                });
            }

            const checkStatus = async () => {
                try {
                    const getResponse = await HttpService.CoreApiGet(`access/agent/${response?.data?.body?.requestUuid}`);
                    return getResponse?.data?.body;
                } catch (err: any) {
                    return err?.response?.data?.body;
                }
            };

            const waitForDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

            const retry = async () => {
                try {
                    const statusData = await checkStatus();
                    if ((statusData && statusData.status === 0) || statusData?.retry) {
                        await waitForDelay(10000);
                        await retry();
                    } else {
                        setData(statusData);
                        getData();
                        setButtonDisable(false);
                    }
                } catch (error) {
                    console.error(error);
                    setButtonDisable(false);
                }
            };

            await retry();
        } catch (error) {
            console.error(error);
            setButtonDisable(false);
        }
    };

    const imageClick = () => {
        setImageShow(false);
        getPromptData();
        dispatch(agent_chat_prompt(""));
        getData();
        // postQuestion(true);
    }

    return (
        <Draggable defaultClassName={`${!imageShow ? "100%" : ""}`} cancel=".text-selectable ">
            <Box sx={{ zIndex: 5, position: 'absolute', left: { xs: "10px", md: "500px" }, top: { xs: "10px", md: "5px" } }}>
                {
                    imageShow ?
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                            {agentChatPrompt ? <div className="bg-[#0090ff] max-w-[350px] p-2 rounded-s-xl rounded-tr-xl text-white">{agentChatPrompt}</div> : 
                            bubblePopup ? <div className="bg-[#0090ff] p-2 rounded-s-xl rounded-tr-xl text-white">How can I help you? </div> : 
                            null}
                            <div onClick={imageClick} className={` relative cursor-pointer glow-container z-50 `}>
                                <img
                                    src="/images/agent.svg"
                                    alt={projectName}
                                    className={`${agentChatPrompt ? "w-[60px] h-[60px]" : "w-[60px] h-[60px]" } relative z-50 rounded-full border-2 border-white`}
                                />
                            </div>
                        </Box>
                        :
                        <>
                            <Box sx={{ display: "flex", justifyContent: "end", mb: 1 }}>
                                <CancelOutlinedIcon className="cursor-pointer text-[#0068B4]" onClick={() => { setImageShow(true) }} fontSize="small" />
                            </Box>
                            <Box className='shadow-2xl' sx={{ background: "#fff", borderRadius: "30px", border: "1px solid #CECECE", padding: 2, backgroundColor: "#F6F7F9" }}>
                                <Box ref={chatContainerRef} className="text-selectable scrollbar-hide  w-[400px]" sx={{ backgroundColor: "#F6F7F9", color: '#fff', height: "250px", width: "380px", borderTopRightRadius: "30px", borderTopLeftRadius: "30px", padding: 2, overflowY: "scroll" }}>
                                    {data?.length ? data.map((item: any) => {
                                        const response = item?.agentResponse ? JSON.parse(item?.answer) : item?.answer;
                                
                                        
                                        return(
                                            <div className="w-full" key={item?.userQuery}>
                                                {item?.userQuery ? 
                                                    <div className="flex justify-end mb-4 text-selectable">
                                                        <div className="bg-blue-500 text-white p-4 rounded-lg max-w-[70%]">
                                                            <p className="text-xs">{item?.userQuery}</p>
                                                        </div>
                                                    </div>
                                                 : null}
                                                <div className="flex justify-start mb-4 text-selectable">
                                                    <div className="bg-[#0068B4] p-4 text-white rounded-lg max-w-[70%]">
                                                       {
                                                        item?.agentResponse ? 
                                                        <div>
                                                           <span className="text-sm">Additional Consideration</span> : 
                                                            {response["Additional Consideration"]?.map((e:string)=>{
                                                                return(
                                                                    <p className="text-xs">{e}</p>
                                                                )
                                                            })}
                                                             <p className="text-xs"><span className="text-sm">Next Prompt</span> : <br/>{response["Next Prompt"]}</p>

                                                        </div>
                                                        :
                                                        <ReactMarkdown className="text-xs">
                                                        { response?.replace(/"/g, "")?.replace(/\\n/g, "\n")}
                                                    </ReactMarkdown>
                                                       }
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    }) : null}

                                    {buttonDisable ?
                                        <div ref={loadingRef} className="bg-[#0068B4] text-white p-4 rounded-lg max-w-[70%]">
                                            <p className="dots">
                                                <span><FaCircle size={"3px"} /></span>
                                                <span><FaCircle size={"3px"} /></span>
                                                <span><FaCircle size={"3px"} /></span>
                                                <span><FaCircle size={"3px"} /></span>
                                            </p>
                                        </div> :
                                        null
                                    }
                                </Box>
                                {/* <Box className='flex justify-center w-full  bg-[#F6F7F9]'>
                                    <Box className="flex gap-2 flex-wrap justify-center my-2">
                                        {prompt?.length ? prompt?.map((e: any, index: number) => {
                                            return (
                                                <>
                                                    {index == 2 ? null : <button disabled={buttonDisable} onClick={() => postQuestion(true, index + 1)} className="bg-[#e5eeff] p-2 text-[#1d4ba6] rounded-md">{e?.label}</button>}
                                                </>
                                            )
                                        }) : null}
                                    </Box>
                                </Box> */}
                                <Input disabled={buttonDisable} value={question} onChange={(e) => setQuestion(e.target.value)} className="border w-full rounded-lg  p-1" placeholder="Type your question here.." endAdornment={<div className="flex gap-2 items-center">
                                    <button disabled={buttonDisable}>
                                        <AudioRecorder buttonDisable={buttonDisable} settingRecordQuestion={settingRecordQuestion} />
                                    </button>
                                    <button disabled={buttonDisable}>
                                        <FaArrowRight size={20} onClick={() => postQuestion(false)}
                                            className={`${!buttonDisable ? 'cursor-pointer text-[#0090ff]' : 'cursor-not-allowed text-[#939393]'}`} />
                                    </button>
                                </div>} />
                                <div className="absolute left-[-75px] top-24">
                                    <div className="relative glow-container">
                                        <img
                                            src="/images/agent.svg"
                                            alt={projectName}
                                            className="w-[60px] h-[60px] rounded-full border-2 border-white"
                                        />
                                    </div>
                                </div>
                            </Box>
                        </>
                }
            </Box>
        </Draggable>
    );
}

export default AgentAi;
