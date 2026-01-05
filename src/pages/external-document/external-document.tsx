import { Box, Button, Divider, FormControl, FormControlLabel, Radio, RadioGroup, Tooltip, Typography } from '@mui/material'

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
import AddIcon from '@mui/icons-material/Add';
let retryKolabrya = false;
let errorHandling = false

let isCancel = false;
// let isCancel = false;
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
                if (selectedValue) {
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


    // ... other imports

    const formatBytes = (bytes: number, decimals = 2) => {
        if (!+bytes) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
    };

    const formatDate = (date: any) => {
        if (!date) return '';
        return new Date(date).toLocaleDateString();
    }

    // ... existing code ...

    const newButton = (
        <Button
            onClick={handleButtonClick}
            startIcon={<AddIcon />}
            variant="contained"
            className='!bg-[#0090FF] !text-[12px] !capitalize'
            sx={{ height: '32px' }}
        >
            New
        </Button>
    );

    return (

        <Box
            sx={{
                display: "grid",
                gridTemplateColumns: {
                    xs: "90%",
                    sm: "45% 53%",
                    md: "40% 58%",
                    lg: closeSideBar ? "38% 60%" : "34% 65%",
                },
                // gap: 2,
                width: "100%",
                height: "80vh", // Ensure it's always 85vh
                minHeight: "80vh", // Prevent it from shrinking below 85vh
            }}
        >
            {/* LEFT COLUMN */}
            <Box className="bg-white h-[85vh]   flex flex-col  border border-gray-100">
                <Box className="flex justify-between items-center mb-2 p-4">
                    <Typography sx={{ fontSize: '18px', fontWeight: 600, color: '#1C1B1F' }}>
                        Docx Assistant
                    </Typography>
                    {newButton}
                </Box>

                <Box className="flex flex-col flex-grow overflow-y-scroll p-4">
                    {/* Hidden Input for File Upload */}
                    <input
                        type="file"
                        ref={fileInputRef}
                        multiple
                        style={{ display: 'none' }}
                        onChange={handleFileChange}
                    />

                    {/* 1. Prompt Cards (Top) */}
                    <FormControl sx={{ mb: 2, width: '100%' }} disabled={buttonDisable || Boolean(citationText) || Boolean(continousText)}>
                        <div className="grid grid-cols-2 gap-4">
                            {defaulyChatPrompts?.map((option, index) => (
                                <div
                                    key={index}
                                    onClick={() => {
                                        if (!buttonDisable && !Boolean(citationText) && !Boolean(continousText)) {
                                            if (selectedValue === option.value) {
                                                setSelectedValue(null);
                                            } else {
                                                setSelectedValue(option.value);
                                            }
                                        }
                                    }}
                                    className={`cursor-pointer border rounded-xl p-3 flex flex-col items-center justify-center text-center transition-all hover:bg-gray-50 ${selectedValue === option.value ? 'border-[#0090FF] bg-blue-50' : 'border-gray-200'
                                        }`}
                                >
                                    <Typography sx={{ fontSize: '10px', fontWeight: 500, color: '#1C1B1F' }}>
                                        {option.key}
                                    </Typography>
                                </div>
                            ))}
                        </div>
                    </FormControl>
                    <Divider className='my-2' />

                    {/* 2. Input Box (Middle) */}
                    <div className='relative mb-4 mt-5' ref={boxRef}>

                        <Box sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            bgcolor: "#F8F9FA",
                            border: "1px solid #E9ECEF",
                            borderRadius: "16px",
                            padding: "12px",
                            transition: "all 0.2s ease",
                            '&:hover': {
                                bgcolor: "#fff",
                                borderColor: "#0090FF",
                                // boxShadow: "0 4px 12px rgba(0, 144, 255, 0.1)"
                            }
                        }}>
                            <textarea
                                disabled={buttonDisable || Boolean(continousText) || Boolean(citationText)}
                                value={question}
                                onChange={gettingQuestion}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.shiftKey) {
                                        e.preventDefault();
                                        sendingResponse();
                                    }
                                }}
                                name="question"
                                rows={3}
                                className="w-full outline-none resize-none text-[14px] bg-transparent placeholder-gray-500 text-gray-800"
                                placeholder="Type your instructions here..."
                            />
                            <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-100">
                                <AiAudioRecorder gettingQuestion={gettingQuestion} />
                                {!buttonDisable && (
                                    <button
                                        type="submit"
                                        disabled={buttonDisable}
                                        onClick={sendingResponse}
                                        className="bg-[#0090FF] hover:bg-[#0078D4] text-white p-2 rounded-full transition-colors flex items-center justify-center w-8 h-8"
                                    >
                                        <FaArrowRight className="h-[14px] w-[14px]" />
                                    </button>
                                )}
                            </div>
                        </Box>
                        {showFilter && filterList?.length > 0 && (
                            <div className="border shadow-md absolute top-full left-0 z-50 w-full bg-white max-h-[100px] overflow-y-auto p-1 rounded-md mt-1">
                                {filterList?.map((e: any) => (
                                    <div
                                        key={e.userQuery}
                                        className="mt-1 hover:bg-[#EEF4FF] cursor-pointer p-1 text-sm"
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
                    </div>

                    {/* 3. File List (Bottom) */}
                    <div className="flex-grow mt-2">
                        {transcript && transcript.length > 0 && (
                            <div className="space-y-3">
                                {transcript.map((file: File, index: number) => (
                                    <div key={index} className="flex flex-col bg-white p-3 rounded-lg border border-gray-100 shadow-sm relative group">
                                        <div className="flex justify-between items-start mb-1">
                                            <Typography sx={{ fontSize: '14px', fontWeight: 600, color: '#1C1B1F', lineHeight: 1.2 }}>
                                                {file.name}
                                            </Typography>
                                            <CloseIcon
                                                sx={{ fontSize: "16px" }}
                                                className="cursor-pointer text-gray-400 hover:text-red-500 ml-2"
                                                onClick={() => removeFile(index)}
                                            />
                                        </div>
                                        <Typography sx={{ fontSize: '12px', color: '#666', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                            {/* Placeholder for potential file summary or content snippet if available in future */}
                                            {/* Currently just showing standard placeholder text or could be file type description */}
                                            Analysis Pending...
                                        </Typography>

                                        <div className="flex gap-2 mt-2">
                                            <span className="bg-gray-100 text-gray-600 text-[10px] px-2 py-0.5 rounded-full border border-gray-200">
                                                {formatBytes(file.size)}
                                            </span>
                                            <span className="text-gray-400 text-[10px] flex items-center">
                                                {formatDate(file.lastModified || new Date())}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </Box>
            </Box>

            {/* Analysis Component */}
            <AnalysisComponent
                isRedesigned={true}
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
                name="Incident Report Analysis"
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
