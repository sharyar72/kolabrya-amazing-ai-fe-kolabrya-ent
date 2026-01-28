import { Box, Button, Input, Switch, Tooltip, Typography } from '@mui/material';
import StepComponent from 'components/common/StepComponent';
import React, { RefObject, useEffect, useState } from 'react'
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { FaArrowUp, FaCircle } from 'react-icons/fa';
import remarkGfm from 'remark-gfm';
import AudioRecorder from 'components/voice-recorder';
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import { WorkplaceInvestigationProps } from 'types/form.types';
import ReactMarkdown from 'react-markdown';
import { RoomService } from 'services/roomservice';
import { useAppSelector } from 'store/store-hooks';
import { toast } from 'react-toastify';
import colors from 'styles/color';

interface CaidiAssistantProps extends WorkplaceInvestigationProps {
    handleFormSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
    question: string;
    deleteCaidiChat: (state: number) => void;
    caidiData: any;
    caidiChatContainerRef: RefObject<HTMLDivElement | null>;
    caidiLoadingRef: RefObject<HTMLDivElement | null>;
    sendingResponse: (promptQuestion?: string, reWriteUuid?: any, query?: string) => void;
    caidiLoading: boolean;
    buttonDisable: boolean;
    handleKeyPressing: (event: React.KeyboardEvent<HTMLInputElement>) => void;
    settingRecordQuestion: (question: string) => void;
    uploadCase: (value: boolean) => void;
    setUi: (value: boolean) => void;
    gettingQuestion: (e: string) => void;
}

const CaidiAssistant: React.FC<CaidiAssistantProps> = ({ gettingQuestion, handleFormSubmit, uploadCase, showOldUi, setOldUi, changeComponent, currentComponent, question, postQuestion, deleteCaidiChat, caidiData, caidiChatContainerRef, sendingResponse, caidiLoading, buttonDisable, caidiLoadingRef, handleKeyPressing, settingRecordQuestion, setUi }) => {
    const [caidiButton, setCaidiButton] = useState<any[]>();
    const libraryName = useAppSelector(state => state.files.libraryCase);
    useEffect(() => {
        const getCaidiButtonPrompt = async () => {
            try {
                const response = await RoomService.GetCaidiButtonPrompts();

                setCaidiButton(JSON.parse(response.data.body[0].prompt))
            } catch (error) {

            }
        }
        getCaidiButtonPrompt();
    }, [])
    return (
        <Box sx={{
            bgcolor: "#ffffff",
            width: "100%",
            height: "85vh",
            overflowY: "scroll",
            // padding: "5px",
            borderRadius: "6px",
            position: "relative",
            boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px"
        }}>
            <form onSubmit={handleFormSubmit}>
                <Box sx={{ height: "70vh", display: 'flex', flexDirection: 'column' }}>
                    <Box className='rounded-t-md' sx={{
                        bgcolor: colors.secondary,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        position: "sticky",
                        width: "100%",
                        top: 0,
                        left: 0,
                        padding: "10px",
                        mb: "25px",
                        zIndex: 2,
                        // borderRadiusTop: "6px",
                    }} >
                        <Typography className="text-white " sx={{ fontSize: "18px" }} >
                            Ask Caidi
                        </Typography>
                        <div className="flex items-center">
                            <div >
                                <div className="flex justify-center items-center mr-2">
                                    <p className="text-[10px] text-white">Report Writing
                                    </p>
                                    <Switch
                                        size="small"
                                        checked={showOldUi}
                                        onChange={() => {

                                            setUi(!showOldUi);

                                        }}
                                        sx={{
                                            '& .MuiSwitch-switchBase': {
                                                '&.Mui-checked': {
                                                    color: '#0068B4',
                                                },
                                            },
                                            '& .MuiSwitch-track': {
                                                backgroundColor: '#fff',
                                            },
                                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                                backgroundColor: '#fff',
                                            },
                                        }}
                                    />
                                    <p className="text-[10px] text-white">Investigation
                                    </p>
                                </div>


                            </div>
                            <Tooltip title="clean"  >
                                <RestartAltIcon onClick={() => deleteCaidiChat(0)} fontSize="large" sx={{ color: "#ffffff", cursor: "pointer" }} />
                            </Tooltip>

                        </div>
                    </Box>

                    <Box  >

                        <Box className="text-selectable " sx={{ overflowY: "scroll", height: "50vh", mt: 1 }}>

                            {caidiData?.length > 0 ? caidiData.map((caidi: any, index: number) => {
                                // console.log(caidi?.messsage , "message");

                                // let messageContent;
                                // try {
                                //     const parsedAnswer = caidi?.message ? JSON.parse(caidi.message) : null;
                                //     messageContent = parsedAnswer?.Message;
                                // } catch (error) {
                                //     console.error("Invalid JSON:", error);
                                //     messageContent = "Invalid answer"; // Fallback message
                                // }

                                return (
                                    <div className="w-full p-3" key={index}>
                                        {/* User Query */}
                                        {/* <div className={`bg-[${colors.primary}] text-xs p-4 rounded-l-2xl rounded-tr-2xl w-[88%]`}>
                                        <div className="mt-5" style={{ whiteSpace: 'pre-line' }}>
  {`Based on the files you uploaded and the allegation you selected, I've gathered a more detailed list of related incidents. Please review the incidents below and let me know if you'd like to proceed or make any updates:

1. Incident at a cafe where the accused, under the influence of alcohol, engaged in anarchist propaganda, leading to a violent outburst and subsequent arrest.

2. Incident during a trial where the accused was portrayed as a victim of societal injustice, resulting in a maximum penalty.

3. Incident of being labeled as an anarchist, affecting employment opportunities and leading to further social isolation.

Please confirm if you would like to proceed with these incidents or make any changes.`}
</div>

                                        </div> */}



                                        {caidi.userQuery && (
                                            <div className="flex justify-end mb-4 text-selectable">
                                                <div className={`bg-[${colors.primary}] text-xs p-4 rounded-l-2xl rounded-tr-2xl w-[88%]`}>

                                                    <div style={{ whiteSpace: 'pre-line' }} >
                                                        {caidi.userQuery?.replace(/\n\n/g, "\n")}
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Agent Response */}
                                        {(caidi.message || caidi.prompt) && (
                                            <div ref={caidiChatContainerRef as React.Ref<HTMLDivElement>} className="flex items-end mb-4 text-selectable">
                                                <div className="w-[15%]">
                                                    <img
                                                        src="/images/agent.svg"
                                                        alt="Kolabrya"
                                                        className="rounded-full border-2 w-[50px] h-[50px]"
                                                    />
                                                </div>

                                                <div className="bg-[#0068B4] text-xs w-[80%] p-4 text-white rounded-r-2xl rounded-tl-2xl">

                                                    <ReactMarkdown className="whitespace-pre-wrap" >
                                                        {caidi?.message || caidi.prompt}

                                                    </ReactMarkdown>
                                                    {caidi?.prompt?.trim().length > 0 && caidi?.message?.trim().length > 0 && caidi?.scheme == "false" && (
                                                        <Button
                                                            size="small"
                                                            type="button"
                                                            disabled={buttonDisable || caidiLoading}
                                                            onClick={() => {
                                                                if (libraryName?.length) {
                                                                    if (caidi.prompt || caidi?.query) {
                                                                        postQuestion?.(2);

                                                                        sendingResponse(caidi.prompt, undefined, caidi?.query);
                                                                        gettingQuestion(caidi.prompt)
                                                                    }
                                                                }
                                                                else {
                                                                    // toast.error("Kindly Attach a File");
                                                                    postQuestion?.(5)
                                                                }
                                                            }}
                                                            variant="contained"
                                                            sx={{ mt: 2, fontSize: 12 }}
                                                            className="!bg-[#0090FF] text-[12px] mt-3 z-0"
                                                        >
                                                            Click here to confirm
                                                        </Button>
                                                    )}

                                                    {caidi?.scheme !== "false" ? (
                                                        <div className="flex gap-2 mt-2 justify-center items-center flex-wrap">
                                                            {caidi?.scheme?.length ? caidi?.scheme?.map((e: any) => (
                                                                <Button
                                                                    disabled={buttonDisable || caidiLoading}
                                                                    type="button"
                                                                    key={e?.value} // Ensure you use a unique key
                                                                    className="!bg-[#0090FF] !text-white p-1 rounded-md !text-[10px] mt-3 z-0"
                                                                    onClick={() => postQuestion?.(undefined, undefined, e?.value)}
                                                                >
                                                                    {e?.label}
                                                                </Button>
                                                            )) : null}

                                                        </div>
                                                    ) : null}




                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                                : null}

                            {caidiLoading ?

                                <div ref={caidiLoadingRef as React.Ref<HTMLDivElement>} className="flex items-end p-3 mb-4 text-selectable">
                                    <div className="w-[15%]">
                                        <img
                                            src="/images/agent.svg"
                                            alt="Kolabrya"
                                            className="rounded-full border-2 w-[50px] h-[50px]"
                                        />
                                    </div>
                                    <div className="bg-[#0068B4] w-[80%] p-4 text-white rounded-r-2xl rounded-tl-2xl">
                                        <p className="dots">

                                            <span><FaCircle size={"3px"} /></span>
                                            <span><FaCircle size={"3px"} /></span>
                                            <span><FaCircle size={"3px"} /></span>
                                            <span><FaCircle size={"3px"} /></span>
                                        </p>
                                    </div>

                                </div> :
                                null
                            }
                        </Box>
                    </Box>
                    <Box sx={{ mt: 5, mb: 2 }}>
                        <StepComponent postQuestion={postQuestion} isWorkPlace={true} currentComponent={currentComponent} changeComponent={changeComponent} />
                    </Box>

                </Box>
                <Box sx={{ padding: 1, display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "center", mb: 0 }}>
                    {
                        caidiButton?.length ? caidiButton?.map((e, index) => {
                            return (
                                <Button
                                    key={e?.value}
                                    disabled={buttonDisable || caidiLoading}
                                    onClick={() => postQuestion?.(e?.value)}
                                    sx={{
                                        bgcolor: "#eef4ff",
                                        fontSize: "10px",


                                        color: "#0068b4", // Text color
                                        borderRadius: "10px", // More rounded corners
                                        paddingY: 1, // Vertical padding increased for better size
                                        paddingX: 3, // Horizontal padding increased
                                        fontWeight: "bold", // Bold text for emphasis
                                        boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)", // Subtle shadow for depth
                                        transition: "transform 0.2s ease, box-shadow 0.3s ease", // Smooth transition
                                        "&:hover": {
                                            bgcolor: "#d4e4f7", // Lighter background color on hover
                                            boxShadow: "0 6px 12px rgba(0, 0, 0, 0.2)", // Increased shadow on hover
                                            transform: "scale(1.05)", // Slight zoom effect on hover
                                        },
                                        "&:active": {
                                            transform: "scale(0.98)", // Slight shrink effect when clicked
                                            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.15)", // Reduced shadow on active click
                                        }
                                    }}
                                >
                                    {e?.label}
                                </Button>
                            );
                        }) : null
                    }
                </Box>

                <Input
                    disabled={buttonDisable || caidiLoading}
                    value={question}
                    onKeyPress={handleKeyPressing}
                    onChange={(e) => settingRecordQuestion(e.target.value)}
                    placeholder="Type your question here..."
                    className="border w-full rounded-lg mt-2 p-2 !outline-none"
                    multiline
                    maxRows={5}  // Optional: limit the maximum number of lines
                    endAdornment={
                        <div className="flex gap-2 items-center">
                            <button type="button" disabled={buttonDisable || caidiLoading}>
                                <Tooltip title="Select File">
                                    <FileUploadOutlinedIcon
                                        sx={{ color: buttonDisable || caidiLoading ? '#939393' : '#005895' }}
                                        onClick={() => uploadCase(true)}
                                        fontSize="medium"
                                    />
                                </Tooltip>
                            </button>

                            <button type="button" disabled={buttonDisable || caidiLoading} >
                                <AudioRecorder buttonDisable={buttonDisable || caidiLoading} settingRecordQuestion={settingRecordQuestion} />
                            </button>

                            <button type="submit" disabled={buttonDisable || caidiLoading}>
                                <FaArrowUp
                                    fontSize="medium"

                                    className={` 
                                        ${buttonDisable || caidiLoading ? 'text-gray-400 cursor-not-allowed pointer-events-none' : 'text-blue-500 cursor-pointer'}
                                    `}
                                />
                            </button>
                        </div>
                    }
                    sx={{
                        width: '100%',
                        '& .MuiInputBase-input': {
                            lineHeight: '1.5',
                            padding: '8px 0', // Adjust padding for better appearance
                        },
                    }}
                />
            </form>


        </Box>
    )
}

export default CaidiAssistant
