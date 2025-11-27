import { Box, Button, Divider, FormControl, FormControlLabel, Radio, RadioGroup, Tooltip, Typography } from '@mui/material'
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards'
import { GetMenuItems } from 'components/Menu-Items/menu-items'
import { DashboardLayout } from 'layout'
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined'
import React, { RefObject, useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { removeTranscriptFile, setTranscript } from 'store/slices/file-slice'
import { concate_status, delete_loader_status } from 'store/slices/user-slice'
import { useAppDispatch, useAppSelector } from 'store/store-hooks'
import CloseIcon from '@mui/icons-material/Close';
import { RoomService } from 'services/roomservice'
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io'
import AiAudioRecorder from 'components/voice-recorder/audio-ai-recorder'
import { FaArrowRight } from 'react-icons/fa'
import { HttpService } from 'services/httpservice'
import { FieldValues, useForm } from 'react-hook-form'
import CommonModal from 'components/common/Modal/common-modal'
import { postAgent } from 'utils/promptutlls'
import AnalysisComponent from 'components/common/AnalysisComponent/analysisComponent'
import { useSelector } from 'react-redux'
let retryKolabrya = false;
let errorHandling = false
let isCancel = false;
const ExternalDocument = () => {
    const { closeSideBar, concate_step, subscription } = useAppSelector(
        (state) => state?.userReducer?.value
    );
  
    
    const [errorMessage, setErrorMessage] = useState('');
    const waitForDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
    const { handleSubmit, control, reset } = useForm({
    });
    const [textFormatting, setTextFormmatting] = useState(false)
    const [citationText, setCitationText] = useState("");
    const [retryCount, setRetryCount] = useState(0);
    const [resetTrigger, setResetTrigger] = useState<boolean>(false);
    const retryCountRef = useRef(retryCount);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const loadingRef = useRef<HTMLDivElement>(null);
    const [streamingText, setStreamingText] = useState(false)
    const [selectedValue, setSelectedValue] = useState<string | null>(null);
    const boxRef = useRef<HTMLDivElement | null>(null);
    const [buttonDisable, setButtonDisable] = useState(false)
    const [showFilter, setShowFilter] = useState(false);
    const [suggestedPrompt, setSuggestionPrompt] = useState([])
    const [filterList, setFilterList] = useState([]);
    const [suggestPrompt, setSuggestPrompt] = useState("");
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [chatData, setChatData] = useState([]);
    const [question, setQuestion] = useState("");
    const [showDropDown, setShowDropDown] = useState(true);
    const [concateQuestion, setConcateQuestion] = useState<string | null>(null);
    const transcript = useAppSelector(state => state.files.transcript);
    const [continousText, setContinousText] = useState("");
    const [citationEnabling, setCitationEnabling] = useState<Boolean>()
    const [defaulyChatPrompts, setdefaulyChatPrompts] = useState<any[]>([])
    const [subscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
    console.log({ defaulyChatPrompts });

    const onSubmit = (data: FieldValues) => {


        sendingResponse();
    };
    const handleButtonClick = () => {

        fileInputRef?.current?.click();

    };
    const fileLimit = subscription ? Number(process.env.REACT_APP_DOCUMENT_LIMIT) : Number(process.env.REACT_APP_DOCUMENT_LIMIT_FREE);

    console.log({ fileLimit });

    const dispatch = useAppDispatch();
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {

        dispatch(concate_status(false));
        const fileList = (event.target as HTMLInputElement).files;

        if (fileList) {
            let error = false;
            if (fileList.length + (transcript ? transcript.length : 0) > fileLimit) {
                error = true;
                if (fileLimit == 1) {
                    setSubscriptionModalOpen(true)
                }
                else {
                    toast.error(`You can upload a maximum of ${fileLimit} files.`)
                }

            } else {
                let fileArr = [...transcript]
                Array.from(fileList).forEach(selectedFile => {
                    if (selectedFile) {
                        const allowedFileTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'];

                        if (allowedFileTypes.includes(selectedFile?.type)) {

                            fileArr.push(selectedFile)

                        } else {
                            error = true;
                            toast.error('Please select a valid file. Allowed file types are: pdf, docx, txt, pptx,');

                        }

                    }
                });
                dispatch(setTranscript(fileArr))

            }


            if (!error) {
                event.target.value = '';
            }
        }
    };
    const removeFile = (index: number) => {
        console.log("Removing file at index:", index);
        dispatch(removeTranscriptFile(index));
    };
    const getPromptData = () => {
        RoomService.GetPrompts().then((response) => {

            console.log(JSON.parse(response.data.body[0].prompt));

            setdefaulyChatPrompts(JSON.parse(response.data.body[0].prompt))
        }).catch((err) => {

        });
    }
    const handleDoubleClick = () => {

        setSelectedValue(null);
    };
    useEffect(() => {
        getPromptData();
    }, [])
    const getData = () => {
        dispatch(delete_loader_status(true))
        let apiCall;

        apiCall = RoomService.documentExternalResponse();


        if (apiCall) {
            apiCall
                .then((response) => {
                    setChatData(response?.data?.body);
                    setContinousText('');
                    setConcateQuestion('');
                    setSelectedValue(null);
                    setQuestion('')


                    scrollToBottom();
                })
                .catch((err) => {
                    console.error(err); // Optional: handle error
                })
                .finally(() => {
                    dispatch(delete_loader_status(false))
                });
        }
    };
    useEffect(() => {
        if (selectedValue && continousText) {
            setConcateQuestion(continousText);
        } else if (selectedValue && question && continousText) {
            setConcateQuestion(`${selectedValue} And ${question} And ${continousText}`);
        } else if (selectedValue && continousText) {
            setConcateQuestion(`${selectedValue} And ${continousText}`);
        } else if (selectedValue && question) {
            setConcateQuestion(`${selectedValue} And ${question}`);
        } else if (selectedValue && (!question || !continousText)) {
            setConcateQuestion(selectedValue);
        }
    }, [selectedValue, question, continousText]);  // ✅ Dependencies added

    const gettingQuestion = (e: React.ChangeEvent<HTMLTextAreaElement> | string) => {
        // Check if e is a string or an event
        const value = typeof e === 'string' ? e : e.target.value;
        setQuestion(value);
    };
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (boxRef.current?.contains && !boxRef.current.contains(event.target as Node)) {
                setShowFilter(false);  // Close the filter list when clicking outside
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);
    const scrollToBottom = () => {
        if (chatContainerRef.current) {
            const lastMessage = chatContainerRef.current.lastElementChild;
            if (lastMessage) {
                lastMessage.scrollIntoView({ behavior: "smooth" });
            }
        }

    };
    const scrollToLoadingSection = () => {
        setTimeout(() => {
            if (loadingRef.current) {
                loadingRef.current.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);

    }

    const setSuggestedPrompt = (userQuery: string) => {
        setSuggestPrompt(userQuery)
        gettingQuestion(userQuery);
        setShowFilter(false)
        setFilterList([])
    }
    console.log(question, "question");
    console.log(concateQuestion, "concate question");
    console.log(continousText, "continousText");
    console.log(selectedValue, "selectedValue");


    const sendingResponse = async (promptQuestion?: any, rewriteUuid?: string, query?: string) => {
        try {

            // If rewriteUuid is provided, skip the isValid check
            if (rewriteUuid || citationText) {
                await handleFormData(promptQuestion, rewriteUuid);
            } else {
                // Perform the isValid check only if rewriteUuid is not present
                const isValid = handleInvalidInput(promptQuestion);
                console.log({ isValid });

                if (isValid) {
                    await handleFormData(promptQuestion, undefined, query);
                }

            }
        } catch (error) {
            // Handle errors here, e.g., display an error message to the user
            // setErrorMessage("An error occurred. Please try again later.");
            console.error(error);
        }
    };
    const handleInvalidInput = (promptQuestion?: string): boolean => {
        const isFileAttached = !!(transcript?.length);

        // Error messages
        const EMPTY_INSTRUCTION_MESSAGE = 'Please provide instructions to Kolabrya';
        const NO_FILE_ATTACHED_MESSAGE = 'Kindly attach a file';

        // Validation Checks
        const isPromptQuestionEmpty =
            !promptQuestion || (typeof promptQuestion === 'string' && promptQuestion.trim() === '');
        const isQuestionEmpty = !question?.trim();
        const isContinousTextEmpty = !continousText?.trim();
        const isConcateQuestionEmpty = !concateQuestion?.trim();
        const isSelectedValueEmpty = selectedValue === null || selectedValue?.trim() === '';
        console.log({
            isPromptQuestionEmpty,
            isQuestionEmpty,
            isContinousTextEmpty,
            isConcateQuestionEmpty,
            isSelectedValueEmpty
        });

        // If no file is attached, return false
        if (!isFileAttached) {
            toast.error(NO_FILE_ATTACHED_MESSAGE);
            return false;
        }


        // If all fields are empty, return false
        if (

            isQuestionEmpty &&
            isContinousTextEmpty &&
            isConcateQuestionEmpty &&
            isSelectedValueEmpty
        ) {
            toast.error(EMPTY_INSTRUCTION_MESSAGE);
            return false;
        }

        // Everything is okay, return true
        return true;
    };


    useEffect(() => {
        retryCountRef.current = retryCount;

    }, [retryCount]);

    const settingContinousQuestion = (value: string) => {
        setContinousText(value)
    }

    const handleFormData = async (promptQuestion?: string, reWriteUuid?: string, query?: string) => {
        const selectedQuestion = concateQuestion || question || continousText || promptQuestion;
        setButtonDisable(true);
        setQuestion('');
        setContinousText('');
        scrollToLoadingSection();

        try {
            if (reWriteUuid) {
                const obj = {
                    "requestUuid": reWriteUuid,
                    "visuals": true
                };
                await handleFormSubmission(obj);
            } else {
                const formData = new FormData();
                const transcriptArray = Array.from(transcript || []);
                const transcriptNames = transcriptArray.map(item => item?.name).join(', ');
                const questionText = buildQuestionText(formData, promptQuestion, query) || '';
                if(selectedValue){
                    formData.append('prompt', selectedValue);
                }
                formData.append('question', transcriptNames);

                // if (!citationText) {
                //     formData.append('botId', 'fb9c9ffb-d208-47e3-8115-df4de55cb54c');
                // }




                // if (activeTab === "case-visualizer" && !continousText) {
                //     formData.append('visuals', "true");
                // }

                if (transcript?.length) {
                    Array.from(transcript).forEach(transcriptItem => {
                        if (transcriptItem) formData.append('transcript', transcriptItem);
                    });

                    if (!citationText) {
                        formData.append('documentAssistant', 'true');
                    }


                }

                await handleFormSubmission(formData);
            }
        } catch (err: any) {
            handleSubmissionError?.(err);
            // sendingResponse?.();
        }
    };
    const gettingText = (e: React.ChangeEvent<HTMLInputElement>) => {
        setContinousText(e.target.value)

    }
    const deleteChat = () => {
        const endPoint = "access/delete-thread/fb9c9ffb-d208-47e3-8115-df4de55cb54c"
        dispatch(delete_loader_status(true))


        HttpService.CoreApiGet(endPoint).then((success) => {

            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            getData();
            dispatch(setTranscript([]));

            setButtonDisable(false);
            // setPromptText('');
            // setIsFileDisabled(false);
            // setFilename("");
            dispatch(concate_status(false));

        }).catch((err) => {
            console.error(err); // Handle error appropriately
        }).finally(() => {
            dispatch(delete_loader_status(false))
        });
    };
    const buildQuestionText = (formData: FormData, promptQuestion?: string, query?: string) => {
        const transcriptArray = Array.from(transcript || []);
        const transcriptNames = transcriptArray.map(item => item?.name).join(', ');

        if (citationText) {
            formData.append('text', citationText);
            formData.append('textHighLighter', "true");
        }

        let promptQues = promptQuestion && typeof promptQuestion === "string" ? promptQuestion : undefined;
        let selectedQuestion = continousText || concateQuestion || question || "";

        const matchingPrompts = defaulyChatPrompts?.filter((e: any) => selectedQuestion.includes(e?.detail));

        // if (transcript?.length && continousText) {
        //     formData.append(
        //         'question',
        //         continousText
        //             ? `Given the uploaded document of ${transcriptNames || ''}, ${continousText}`
        //             : `Given the uploaded document of ${transcriptNames || ""}` || ""
        //     );
        // }

        // ✅ Ensure Proper User Query Construction
        const userQueryParts = [];
        if (matchingPrompts.length) userQueryParts.push(matchingPrompts[0]?.prompt);
        if (query || question) userQueryParts.push(query || question);
        if (continousText) userQueryParts.push(continousText);

        if (userQueryParts.length) {
            formData.append("userQuery", userQueryParts.join(" And "));
        }

        // ✅ Return Correct Question Text
        if (transcript?.length && !continousText) {
            return `${!citationText ? `Given the uploaded document of` : ""} ${transcriptNames || ''}, ${selectedQuestion || promptQues || ""}`;
        }

        if (!selectedQuestion && !promptQues) {
            return "No valid question provided";
        }

        return selectedQuestion || promptQues;
    };


    const handleFormSubmission = async (
        formData: FormData | { requestUuid: string; visuals: boolean }
    ) => {
        try {
            // Determine the endpoint based on the activeTab
            let endPoint = formData instanceof FormData ? 'access/b5c7d2e1' : 'access/1b5c7d2e1';


            // Make sure the endPoint is not empty before making the request
            if (!endPoint) {
                throw new Error("Invalid endpoint configuration");
            }

            // Make the API call
            const response = await HttpService.CoreApiPost(endPoint, formData);
            // postAgent(dispatch)
            dispatch(concate_status(true));
            await handleResponse(response);

        } catch (error: any) {
            handleSubmissionError(error);
        }
    };
    const handleResponse = async (response: any) => {

        setContinousText('');
        setConcateQuestion('');
        setSelectedValue(null);
        setQuestion('')
        const checkStatus = async () => {
            try {

                const endpoint = `access/document/${response?.data?.body?.requestUuid}`


                const getResponse = await HttpService.CoreApiGet(endpoint);
                errorHandling = false;


                return getResponse?.data?.body;

            } catch (err: any) {
                handleSubmissionError(err);
                return null;
            }
        };

        const retry = async () => {
            if (!isCancel) {
                try {
                    const statusData = await checkStatus();

                    if (statusData && statusData.status === 0) {
                        await waitForDelay(10000);


                        if (!isCancel) {
                            await retry();
                        }
                    } else {
                        if (retryCountRef.current >= 2) {
                            setButtonDisable(false);
                            dispatch(delete_loader_status(false));
                            return;
                        }
                        if (!errorHandling) {
                            setStreamingText(true);
                            console.log(statusData, "status data =");


                            // getDocumentPrompt();


                            const wating = await setChatData(statusData);
                            setRetryCount(0)
                            scrollToBottom();
                            setSelectedValue(null);

                            setButtonDisable(false);

                        }
                    }
                } catch (err: any) {
                    console.error('Error checking status:', err?.message);
                    setButtonDisable(false); // Stop loader here if error occurs
                    dispatch(delete_loader_status(false));
                }
            }

        };

        await retry();
    };
    const handleSubmissionError = async (error: any) => {


        errorHandling = true;

        // Use the ref value to check the current retry count
        if (error?.response?.data?.body?.retry && retryCountRef.current < 2) {
            retryKolabrya = true
            // Increment `retryCount` by 1 using the previous state value
            setRetryCount((prevRetryCount) => prevRetryCount + 1);
            await sendingResponse();
            setResetTrigger(true);

            toast.info(error?.response?.data?.message); // Show info toast
        } else {
            if (!error?.response?.data?.body?.retry) {
                setErrorMessage("Please refresh your browser, re-upload the files, and try running the analysis again.");

                setTimeout(() => setErrorMessage(""), 20000);
            }

            // Reset state after max retries or if no retry is suggested
            setRetryCount(0);
            setButtonDisable(false);
            dispatch(delete_loader_status(false));
            // toast.error(error?.response?.data?.message);
            getData();
            errorHandling = false;
            retryKolabrya = false;
        }
    }; useEffect(() => {
        dispatch(concate_status(false));
        getData()
    }, [])
    const postCitation = async (value?: boolean) => {
        try {
            // Use the provided value or toggle the current state
            const newValue = value !== undefined ? value : !citationEnabling;

            // Update the state asynchronously
            setCitationEnabling(newValue);

            // Send the API request with the correct value
            const response = await HttpService.CoreApiPost('users/citation', {
                enable: newValue,
            });


        } catch (error) {
            console.error('Error updating citation:', error);
        }
    };

    useEffect(() => {
        const initializeCitation = async () => {
            await postCitation(false); // Pass explicit value for first call
        };

        initializeCitation();
    }, []);

    return (

        <Box
            sx={{
                display: "grid",
                gridTemplateColumns: {
                    xs: "90%",
                    sm: "45% 53%",
                    md: "40% 58%",
                    lg: closeSideBar ? "38% 60%" : "34% 64%",
                },
                gap: 2,
                width: "100%",
                height: "80vh", // Ensure it's always 85vh
                minHeight: "80vh", // Prevent it from shrinking below 85vh
            }}
        >
            {/* LEFT COLUMN */}
            <DashboardLayoutCard height={75} padding={15} title="Document Assistant">
                <Box>
                    <div className='flex justify-center'>
                        <input
                            type="file"
                            ref={fileInputRef}
                            multiple
                            style={{ display: 'none' }}
                            onChange={handleFileChange}
                        />
                        <Button
                            onClick={handleButtonClick}
                            startIcon={<FileUploadOutlinedIcon />}
                            variant="contained"
                            className='!bg-[#0090FF] text-[12px]'
                        >
                            Upload Document
                        </Button>
                    </div>
                    <div className="flex gap-1 flex-wrap mt-2">
                        {transcript &&
                            transcript.map((file, index) =>
                                file ? (
                                    <Tooltip key={index} title={file.name}>
                                        <div className="bg-[#e6f4ff] items-center text-[10px] mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between p-1">
                                            <Typography
                                                sx={{
                                                    opacity: buttonDisable ? "0.5" : 1,
                                                    pointerEvents: buttonDisable ? "none" : "auto",
                                                    fontSize: "12px",
                                                    display: "flex",
                                                    gap: "10px",
                                                    alignItems: "center",
                                                    borderRadius: "8px",
                                                }}
                                            >
                                                {file.name || ""}
                                            </Typography>
                                            <CloseIcon
                                                sx={{ fontSize: "14px" }}
                                                className="cursor-pointer ml-1"
                                                onClick={() => removeFile(index)}
                                            />
                                        </div>
                                    </Tooltip>
                                ) : null
                            )}
                    </div>
                    <div className='border rounded-md p-2 mt-5' ref={boxRef}>
                        <div className="">
                            <textarea
                                disabled={buttonDisable || Boolean(continousText) || Boolean(citationText)}
                                value={question}
                                onChange={gettingQuestion}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.shiftKey) {
                                        e.preventDefault(); // Prevents adding a new line
                                        sendingResponse(); // Call your submit function
                                    }
                                }}
                                name="question"
                                rows={5}
                                className="w-full outline-none rounded-md px-2 mt-1"
                                placeholder="Upload a file (e.g., interview notes), then enter your instructions or question for Kolabrya to analyze (e.g., summarize the interview in a narrative format). Once done, click enter."
                            />
                            {showFilter && filterList?.length > 0 && (
                                <div className="border shadow-md absolute top-16 h-[100px] overflow-y-scroll z-5 w-[90%] p-1">
                                    {filterList?.map((e: any) => (
                                        <div
                                            key={e.userQuery}
                                            className="mt-1 hover:bg-[#EEF4FF] cursor-pointer p-1"
                                            onClick={() => {
                                                setQuestion(e.userQuery);
                                                setFilterList([]);
                                            }}
                                        >
                                            <p>{e.userQuery}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div className="flex justify-between items-center mt-2">
                                <AiAudioRecorder gettingQuestion={gettingQuestion} />
                            </div>
                        </div>
                    </div>
                    <Divider sx={{ mt: 2 }} />
                    <Box>
                        <Box sx={{ display: "flex", mt: 2 }}>
                            <Typography fontWeight={600}>
                                You can also select different options and ask Kolabrya to:
                            </Typography>
                            <Box>
                                {showDropDown ? (
                                    <IoIosArrowUp onClick={() => setShowDropDown(false)} size={'18px'} className="mt-2 cursor-pointer" />
                                ) : (
                                    <IoIosArrowDown onClick={() => setShowDropDown(true)} size={'18px'} className="mt-2 cursor-pointer" />
                                )}
                            </Box>
                        </Box>
                        {showDropDown && (
                            <FormControl  sx={{ mt: 2, height: "150px", overflowY: "scroll" }} disabled={buttonDisable || Boolean(citationText) || Boolean(continousText)}>
                                <RadioGroup
                                 
                                    aria-labelledby="demo-radio-buttons-group-label"
                                    name="radio-buttons-group"
                                    value={selectedValue}
                                    onChange={(e) => setSelectedValue(e.target.value)}
                                >
                                    {defaulyChatPrompts?.map((option, index) => (
                                        <div className="flex items-center mt-3" key={index}>
                                            <FormControlLabel
                                                onClick={handleDoubleClick}
                                                sx={{ fontWeight: 500, display: "flex" }}
                                                value={option.value}
                                                control={<Radio />}
                                                label={option.key}
                                            />
                                        </div>
                                    ))}
                                </RadioGroup>
                            </FormControl>
                        )}
                        <div className='flex justify-end mt-5'>
                            {!buttonDisable && (
                                <button
                                    type="submit"
                                    disabled={buttonDisable}
                                    className="flex justify-end"
                                    onClick={sendingResponse}
                                >
                                    <FaArrowRight className="h-[36px] w-[36px] me-1 text-[#0090FF]" />
                                </button>
                            )}
                        </div>
                    </Box>
                </Box>
            </DashboardLayoutCard>

            {/* Analysis Component */}
            <AnalysisComponent
                postCitation={postCitation}
                citationEnabling={citationEnabling}
                citationText={citationText}
                settingCitation={(e) => setCitationText(e)}
                streamingText={streamingText}
                textFormatting={textFormatting}
                errorMessage={errorMessage}
                text='Clear the screen before uploading a new file'
                settingRecordQuestion={settingContinousQuestion}
                concate_step={concate_step}
                question={question}
                sendingResponse={sendingResponse}
                onSubmit={handleSubmit(onSubmit)}  // No onSubmit needed
                gettingText={gettingText}
                continousText={continousText}
                triggerChanging={() => setResetTrigger(false)}
                activeTab={'file-analysis'}
                chatData={chatData}
                resetTrigger={resetTrigger}
                buttonDisable={buttonDisable}
                loadingRef={loadingRef}
                deleteChat={() => deleteChat()}
                name="Kolabrya's Output"
                chatContainerRef={chatContainerRef}
                autoScrollToggle={true}
            />
            {subscriptionModalOpen && (
                <CommonModal open={subscriptionModalOpen} onClose={() => setSubscriptionModalOpen(false)} heading="Upgrade Required">
                    <Typography>With Tier 1, you can only upload one document at a time. < br />
                        Upgrade for full access., Contact Kolabrya at <a className="text-blue-600 underline" href="https://mail.google.com/mail/?view=cm&fs=1&tf=1&to=info@kolabrya.com" target="blank">info@kolabrya.com</a> </Typography>
                </CommonModal>
            )}
        </Box>


    )
}

export default ExternalDocument
