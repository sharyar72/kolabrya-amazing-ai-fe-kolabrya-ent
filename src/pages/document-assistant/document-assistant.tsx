import { Box, FormControl } from "@mui/material";
import React, { RefObject, useEffect, useRef, useState } from "react";
import { RoomService } from "services/roomservice";
import { WorkplaceInvestigationProps } from "types/form.types";
import { FieldValues, useForm } from "react-hook-form";
import { HttpService } from "services/httpservice";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { concate_status, delete_loader_status } from "store/slices/user-slice";
import { toast } from "react-toastify";
import UploadFileCase from "./selectFile";
import { ChatPrompt, LibraryItem, SampleItem } from "utils/interfaces";
import { AudioCaseItem, removeTranscriptFile, SaveResponsesItem, setAudioCase, setLibraryCase, setSaveResponse, setTranscript } from "store/slices/file-slice";
import SaveResponse from "../../components/saveResponse";
import { handleImprovePrompt, postAgent } from "utils/promptutlls";
import CaidiAssistant from "./caidi-assistant";
import ToggleComponent from "components/common/ToggleComponent/toggle-component";
import AnalysisToggle from "./AnalysisToggle/analysis-toggle";
import FileAnalysis from "components/common/AnalysisComponent/file-analysis";
import TextEnhancement from "components/common/AnalysisComponent/text-enhancement";
import CaseVisual from "components/common/AnalysisComponent/case-visualizer";
import { useSelector } from "react-redux";
import { Payload, selectPayload, setPayload } from "store/slices/payloadSlice";
import { fetchCaseDetails } from "store/slices/caseFileSlice";
import AnalysisComponent from "components/common/AnalysisComponent/analysisComponent";
import colors from "styles/color";





let isCancel = false;
let errorHandling = false

let retryKolabrya = false;
interface fileArray {
    fileName: string,
    fileUuid: string,
}
const DocumentAssitant: React.FC<WorkplaceInvestigationProps> = ({ changeComponent, currentComponent, showOldUi, setOldUi, caseuuid }) => {
    // const screenSize = useScreenWidth;
    const [citationText, setCitationText] = useState("");
    const [caseName, setCaseName] = useState("")
    const fileLimit: any = import.meta.env.VITE_FILE_LIMIT;
    const [previousPayload, setPreviousPayload] = useState<Payload>()
    const [stating, setStating] = useState()
    const [errorMessage, setErrorMessage] = useState('');
    const [streamingText, setStreamingText] = useState(false)
    const [textFormatting, setTextFormmatting] = useState(false)
    const [activeTab, setActiveTab] = useState('file-analysis');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<fileArray[]>([]);
    const [retryCount, setRetryCount] = useState(0);
    const retryCountRef = useRef(retryCount);
    const [caidiRetryCount, setCaidiRetryCount] = useState(0);
    const caidiRetryCountRef = useRef(caidiRetryCount)
    const [caseUuid, setCaseUuid] = useState('');
    const lastMessageRef = useRef<HTMLDivElement>(null);
    const [selectedValue, setSelectedValue] = useState<string | null>(null);
    const [promptText, setPromptText] = useState("");
    const [caidiData, setCaidiData] = useState([]);
    const [caidiLoading, setCaidiLoading] = useState(false)
    const [status, setStatus] = useState(0)
    const [chatData, setChatData] = useState([]);
    const [resetTrigger, setResetTrigger] = useState<boolean>(false);
    const [disableForm, setDisableForm] = useState<boolean>(false);
    const [buttonDisable, setButtonDisable] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const caidiPayload = useSelector(selectPayload);

    const sampleInputRef = useRef<HTMLInputElement | null>(null);
    const tabs = [
        { value: 'file-analysis', label: 'File Analysis' },
        // { value: 'text-enhancement', label: 'Text Enhancement' },

    ];
    const [transcriptName, setTranscriptName] = useState<string[]>()
    const transcript = useAppSelector(state => state.files.transcript);
    const [sampletranscript, setSampleTranscript] = useState<SampleItem[]>([]);
    const [isUserCanceled, setIsUserCanceled] = useState(false);
    const [testing, setTesting] = useState(false);
    const [textErr, setTextErr] = useState("")
    const [filename, setFilename] = useState("");
    const [question, setQuestion] = useState("");
    const [continousText, setContinousText] = useState("");
    const [FeedbackModalState, setFeedbackModalState] = useState(false);
    const [improveDisable, setImproveDisable] = useState(true);
    const [promptImproveLoading, setPromptImproveLoading] = useState(false);
    const [concateQuestion, setConcateQuestion] = useState<string | null>(null);
    const libraryName = useAppSelector(state => state.files.libraryCase);
    const audioName = useAppSelector(state => state.files.audioCase);
    const saveResponseName = useAppSelector(state => state.files.saveResponse)
    const [showUploadCase, setShowUploadCase] = useState(false);
    const [additionalText, setAdditonalText] = useState('');
    const [caidiPrompt, setCaidiPrompt] = useState("")
    const caidiPromptRef = useRef(caidiPrompt);
    const [previousUuid, setPreviousUuid] = useState('');
    const [citationEnabling, setCitationEnabling] = useState<Boolean>()
    const { concate_step } = useAppSelector(
        (state) => state?.userReducer?.value
    );



    const { email: userName, closeSideBar } = useAppSelector(
        (state) => state?.userReducer?.value
    );
    const dispatch = useAppDispatch()
    const [isSampleUploaded, setIsSampleUploaded] = useState(false);

    const [showSaveResponse, setShowSaveResponse] = useState(false);
    const [responseData, setResponseData] = useState({});

    const handleButtonClick = () => {

        fileInputRef?.current?.click();

    };
    const handleButtonSampleClick = () => {

        sampleInputRef?.current?.click();
    };

    const settingCaseName = (name: string) => {
        setCaseName(name)
    }

    const fileSelection = (selectedFile: any) => {
        setSelectedFiles(selectedFile)
    }


    const settingCaidiPrompt = (value: string) => {
        setCaidiPrompt(value)
    }


    console.log({ selectedFiles });

    const waitForDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    useEffect(() => {
        dispatch(concate_status(false));

        if (activeTab === "file-analysis") {
            getCitation()
        }
    }, [activeTab])




    const uploadCase = (value: boolean) => {
        setShowUploadCase(value)
    }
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



    const getCitation = async () => {
        try {
            const response = await HttpService.CoreApiGet("users/citation")


            setCitationEnabling(response?.data?.body[0]?.isCitation)
        } catch (error: any) {
            toast.error(error?.response?.data?.message)
        }
    }
    const handleTabChange = (newValue: string) => {
        setActiveTab(newValue);
        setQuestion("");
        setCitationText("");
        setSelectedValue("");
        setConcateQuestion("");
        setContinousText("")
    };
    useEffect(() => {
        caidiPromptRef.current = caidiPrompt;
    }, [caidiPrompt]);
    useEffect(() => {
        if (!(activeTab === 'file-analysis')) {
            if (selectedValue === null) {
                setConcateQuestion(null);
            } else if (activeTab === "case-visualizer" && selectedValue && continousText) {
                // If activeTab is "case-visualizer" and both selectedValue and continousText are true,
                // set only continousText to concateQuestion
                setConcateQuestion(continousText);
            } else if (selectedValue && question && continousText) {
                setConcateQuestion(`${selectedValue} And ${question} And ${continousText}`);
            } else if (selectedValue && continousText && !(activeTab === "case-visualizer")) {
                setConcateQuestion(`${selectedValue} And ${continousText}`);
            } else if (selectedValue && question) {
                setConcateQuestion(`${selectedValue} And ${question}`);
            } else if (selectedValue && (!question || !continousText)) {
                setConcateQuestion(selectedValue);
            }
        }

        setImproveDisable(!(question || selectedValue || continousText));
    }, [question, selectedValue, continousText, activeTab]);





    useEffect(() => {
        if (libraryName?.length > 0) {
            const files = libraryName[0].caseDetails.map((f: any) => ({
                fileName: f.fileName,
                fileUuid: f.fileUuid
            }));
            // Only update if the files have actually changed to avoid infinite loops
            const currentUuids = selectedFiles.map(f => f.fileUuid).sort().join(',');
            const newUuids = files.map(f => f.fileUuid).sort().join(',');

            if (currentUuids !== newUuids) {
                setSelectedFiles(files);
            }
        } else if (selectedFiles.length > 0) {
            setSelectedFiles([]);
        }
    }, [libraryName]);

    useEffect(() => {
        const fetchSample = async () => {
            try {
                const response = await HttpService.CoreApiGet('sample/get');
                const sampleData = response?.data?.body[0] || {}; // Get the first item or an empty object
                const sampleUuid = sampleData?.sampleUuid || "";
                const sampleDetails = sampleData?.sampleDetails || "";

                const transcriptObject = {
                    sampleUuid: sampleUuid,
                    sampleDetails: sampleDetails
                };

                // Set sample transcript only if sampleData is not empty
                if (Object.keys(sampleData).length !== 0) {
                    setSampleTranscript([transcriptObject]);
                } else {
                    setSampleTranscript([]);
                }

                setAdditonalText(sampleData?.prompt || "");
            } catch (error) {
                console.error("Error fetching sample:", error);
                // Handle error if needed
            }
        };
        fetchSample();
        dispatch(setSaveResponse([]))
    }, []);



    var abortController = new AbortController();
    const postFeedback = async (name: string, value: string | boolean, runId: string) => {
        const response = await HttpService.CoreApiPost('access/add-feedback', {
            [name]: value,
            runId
        }).then((success) => {
            toast.success("Feedback Updated SuccessFully");

            getData()
            if (name === "feedBack") {
                setFeedbackModalState(false)
            }

        }).catch((err) => {


        })

    }
    useEffect(() => {
        retryCountRef.current = retryCount;

    }, [retryCount]);
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {

        dispatch(concate_status(false));
        const fileList = (event.target as HTMLInputElement).files;

        if (fileList) {
            let error = false;
            if (fileList.length + (transcript ? transcript.length : 0) > fileLimit) {
                error = true;
                toast.error(`You can upload a maximum of ${fileLimit} files.`)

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
    const { handleSubmit, control, reset } = useForm({
    });
    const [isFileDisabled, setIsFileDisabled] = useState<boolean>(false)

    const chatContainerRef = useRef<HTMLDivElement>(null);
    const loadingRef = useRef<HTMLDivElement>(null);
    const caidiChatContainerRef = useRef<HTMLDivElement | null>(null);
    const caidiLoadingRef = useRef<HTMLDivElement | null>(null);

    const scrollToBottom = () => {
        if (chatContainerRef.current) {
            const lastMessage = chatContainerRef.current.lastElementChild;
            if (lastMessage) {
                lastMessage.scrollIntoView({ behavior: "smooth" });
            }
        }

    };
    const scrollCaidiToBottom = () => {
        if (caidiChatContainerRef.current) {
            const lastMessage = caidiChatContainerRef.current.lastElementChild;
            if (lastMessage) {
                lastMessage.scrollIntoView({ behavior: "smooth" });
            }
        }
    }
    const scrollToLoadingSection = () => {
        setTimeout(() => {
            if (loadingRef.current) {
                loadingRef.current.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);

    }
    const scrollToCaidiLoading = () => {
        setTimeout(() => {
            if (caidiLoadingRef.current) {
                caidiLoadingRef.current.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    }
    useEffect(() => {
        scrollToBottom();
    }, [chatData]);
    useEffect(() => {
        scrollCaidiToBottom();
    }, [caidiData])
    const getData = () => {
        dispatch(delete_loader_status(true))
        let apiCall;
        if (activeTab === "file-analysis") {
            if (caseuuid) {
                apiCall = RoomService.documentResponse(caseuuid);
            }
            else {
                apiCall = RoomService.documentResponse();
            }
        } else if (activeTab === "text-enhancement") {
            apiCall = RoomService.textFormattingResponse();
        } else if (activeTab === "case-visualizer") {
            apiCall = RoomService.visualFormattingResponse(caseUuid);
        }

        if (apiCall) {
            apiCall
                .then((response) => {
                    setChatData(response?.data?.body);
                    setPreviousUuid(response?.data?.body[0]?.caseDetails[0]?.caseUuid);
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
    const getCaidiData = () => {
        RoomService.caidiAllResponse().then((response) => {
            setCaidiData(response?.data?.body);
            scrollCaidiToBottom()
        }).catch((err) => {

        });
    }



    useEffect(() => {
        dispatch(setTranscript([]))
    }, [])
    const [defaulyChatPrompts, setdefaulyChatPrompts] = useState<ChatPrompt[]>([])
    useEffect(() => {
        // if (activeTab === "text-enhancement") {
        //     dispatch(setLibraryCase([]));
        // }
        if (showOldUi) {
            getData()
            setStreamingText(false)
            // getDocumentPrompt()
            if (activeTab == "file-analysis" || activeTab === "case-visualizer") {
                RoomService.GetChatPrompts(activeTab).then((response) => {


                    setdefaulyChatPrompts(JSON.parse(response.data.body[0].prompt))
                }).catch((err) => {

                });
            }
        }

    }, [showOldUi, activeTab]);
    const onSubmit = (data: FieldValues) => {


        sendingResponse();
    };


    useEffect(() => {
        if (!showOldUi) {
            getCaidiData()
            postQuestion(0)
            setTextFormmatting(false)
            getData()
            setStreamingText(false)
        }
    }, [showOldUi, activeTab])

    useEffect(() => {
        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            if (buttonDisable || caidiLoading) {
                const message = "A file operation or analysis is in progress. Refreshing may result in data loss.";
                event.preventDefault();
                event.returnValue = message;
                return message;
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [buttonDisable, caidiLoading]);


    const removeFile = (index: number) => {
        dispatch(removeTranscriptFile(index))
        setFilename("");
    }


    const deleteChat = () => {
        if (buttonDisable || caidiLoading) {
            toast.warning("Cannot clear chat while analysis is in progress.");
            return;
        }
        const endPoint = activeTab === "text-enhancement" ? "action/clear" : activeTab === "file-analysis" ? caseuuid ? `analysis/clear/${caseuuid}` : "analysis/clear" : activeTab === "case-visualizer" ? "visuals/clear" : "";
        dispatch(delete_loader_status(true))


        HttpService.CoreApiGet(endPoint).then((success) => {
            if (sampleInputRef.current) {
                sampleInputRef.current.value = '';
            }
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            getData();
            dispatch(setTranscript([]));
            dispatch(setLibraryCase([]));
            setSelectedFiles([]);
            setButtonDisable(false);
            setPromptText('');
            setIsFileDisabled(false);
            setFilename("");
            dispatch(concate_status(false));

        }).catch((err) => {
            console.error(err); // Handle error appropriately
        }).finally(() => {
            dispatch(delete_loader_status(false))
        });
    };



    const deleteSaveChat = async () => {
        // Ensure previousUuid is not null or undefined
        if (previousUuid && previousUuid !== caseUuid) {
            dispatch(delete_loader_status(true))

            try {
                const endPoint = activeTab === "text-enhancement" ? "action/clear" : activeTab === "file-analysis" ? "analysis/clear" : activeTab === "case-visualizer" ? "visuals/clear" : "";

                await HttpService.CoreApiGet(endPoint)


                if (sampleInputRef.current) {
                    sampleInputRef.current.value = '';
                }
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }

                getData();
                setPromptText('');
                setIsFileDisabled(false);
                setFilename('');
            } catch (err) {
                // Handle error if necessary
            } finally {
                dispatch(delete_loader_status(false))
            }
        }
    };





    const sendingResponse = async (promptQuestion?: any, rewriteUuid?: string, query?: string) => {
        try {
            setErrorMessage("");
            isCancel = false;
            abortController = new AbortController();
            setPromptText("");
            setImproveDisable(true);
            // If rewriteUuid is provided, skip the isValid check
            if (rewriteUuid || citationText) {
                await handleFormData(promptQuestion, rewriteUuid);
            } else {
                // Perform the isValid check only if rewriteUuid is not present
                const isValid = handleInvalidInput(promptQuestion);
                if (isValid && !isCancel) {
                    await handleFormData(promptQuestion, undefined, query);
                }
            }
        } catch (error) {
            // Handle errors here, e.g., display an error message to the user
            setErrorMessage("An error occurred. Please try again later.");
            console.error(error);
        }
    };

    const handleKeyPressing = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault(); // Prevents new line from being created
            if (question) {
                postQuestion();
            }
            else {
                toast.error("Please Enter your question")
            }
        }
    };

    const handleFormData = async (promptQuestion?: string, reWriteUuid?: string, query?: string) => {
        const selectedQuestion = concateQuestion || question || continousText || promptQuestion;

        setButtonDisable(true);
        setQuestion('');
        setContinousText('');
        scrollToLoadingSection();

        try {
            let payload: any = null; // Single variable to store the final payload

            if (reWriteUuid) {
                // ** Handling Rewriting Case **
                payload = {
                    kolabryaType: 2,
                    caseData: libraryName?.[0] || null,
                    requestUuid: reWriteUuid
                };
            } else if (activeTab === "file-analysis") {
                // ** Handling File Analysis Cases **
                if (citationText) {
                    payload = {
                        caseData: libraryName?.[0] || null,
                        kolabryaType: 3,
                        text: citationText
                    };
                } else {
                    const finalQuestion = question || continousText;
                    payload = {
                        kolabryaType: 1,
                        caseData: libraryName?.[0] || null,
                    };

                    // `userQuery` tabhi add hoga jab `question` ya `continousText` ho
                    if (finalQuestion) {
                        payload.userQuery = finalQuestion;
                    }

                    // `promptType` tabhi add hoga jab `userQuery` na ho aur `selectedValue` ho
                    if (!finalQuestion && selectedValue) {
                        payload.promptType = Number(selectedValue);
                    }
                }
            } else if (activeTab === "case-visualizer") {
                const finalQuestion = question || continousText;
                payload = {
                    kolabryaType: 4,
                    caseData: libraryName?.[0] || null,
                };

                // `userQuery` tabhi add hoga jab `question` ya `continousText` ho
                if (finalQuestion) {
                    payload.userQuery = finalQuestion;
                }

                // `promptType` tabhi add hoga jab `userQuery` na ho aur `selectedValue` ho
                if (!finalQuestion && selectedValue) {
                    payload.promptType = Number(selectedValue);
                }


            } else {
                // ** Handling Other FormData Cases **
                const formData = new FormData();

                if (sampletranscript?.length) {
                    formData.append('sampleData', JSON.stringify(sampletranscript[0]));
                }

                if (transcript?.length) {
                    transcript.forEach(item => {
                        if (item) formData.append('transcript', item);
                    });
                } else if (libraryName?.length) {
                    formData.append("data", JSON.stringify(libraryName[0]));
                } else if (audioName?.length) {
                    formData.append("data", JSON.stringify(audioName[0]));
                    formData.append("caseAudio", "true");
                } else if (saveResponseName?.length) {
                    formData.append("data", JSON.stringify(saveResponseName[0]));
                    formData.append("combineResponse", "true");
                }

                payload = formData; // Assign formData to payload
            }

            if (payload) {
                await handleFormSubmission(payload);
            }
        } catch (err) {
            handleSubmissionError?.(err);
        }
    };
    const handleFormSubmission = async (
        formData: FormData | any
    ) => {
        try {
            // Determine the endpoint based on the activeTab
            let endPoint = '';
            if (activeTab === 'text-enhancement') {
                endPoint = 'action/8r2p7w4x';
            } else if (activeTab === 'case-visualizer') {
                endPoint = 'visuals/generate'
            }
            else if (activeTab === "file-analysis") {
                endPoint = 'analysis/generate'
            }

            // Set the payload
            let payload;
            if (activeTab === 'text-enhancement') {
                payload = { request: question };
            } else if (activeTab === 'file-analysis' || activeTab === "case-visualizer") {
                payload = formData;
            }

            // Make sure the endPoint is not empty before making the request
            if (!endPoint) {
                throw new Error("Invalid endpoint configuration");
            }

            // Make the API call
            const response = await HttpService.CoreApiPost(endPoint, payload);

            // Handle the response
            if (!retryKolabrya) {
                // postAgent(dispatch)
            }
            setTesting(true);
            dispatch(concate_status(true));
            await handleResponse(response);

        } catch (error: any) {
            handleSubmissionError(error);
        }
    };

    useEffect(() => {
        const timer = setTimeout(scrollToBottom, 100);
        return () => clearTimeout(timer);
    }, [chatData]);








    const handleResponse = async (response: any) => {
        const checkStatus = async (): Promise<any> => {
            try {
                setButtonDisable(true); // Start loader here
                const endpoint =
                    activeTab === "file-analysis"
                        ? caseuuid ? `analysis/${response?.data?.body?.requestUuid}/${caseuuid}` : `analysis/${response?.data?.body?.requestUuid}`
                        : activeTab === "case-visualizer"
                            ? `visuals/${response?.data?.body?.requestUuid}`
                            : activeTab === "text-enhancement"
                                ? `action/${response?.data?.body?.textFormatterUuid}`
                                : "";

                const getResponse = await HttpService.CoreApiGet(endpoint);
                errorHandling = false;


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

        abortController.signal.addEventListener("abort", () => {

        });

        const retry = async () => {
            if (!isCancel) {
                try {
                    const statusData = await checkStatus();


                    if (statusData && statusData.status === 0) {

                        await waitForDelay(15000); // 15-second delay before retrying
                        if (!isCancel) {

                            await retry(); // Recursive call
                        }
                    } else {

                        if (!errorHandling) {
                            setStreamingText(true);


                            await setChatData(statusData);
                            setPreviousUuid(statusData?.[0]?.caseDetails?.[0]?.caseUuid);
                            scrollToBottom();
                            setSelectedValue(null);
                            setButtonDisable(false);

                            if (!showOldUi && statusData !== null) {
                                // postQuestion(3);
                            }
                        }
                    }
                } catch (err: any) {
                    console.error("Error checking status:", err);
                    setButtonDisable(false); // Stop loader on error

                    await waitForDelay(15000);
                    if (!isCancel) {

                        await retry();
                    }
                }
            }
        };


        await retry(); // Start retry process
    };







    const handleInvalidInput = (promptQuestion?: string): boolean => {
        const isFileAttached = !!(libraryName?.length || audioName?.length);

        // Error messages
        const EMPTY_INSTRUCTION_MESSAGE = 'Please provide instructions to Kolabrya';
        const NO_FILE_ATTACHED_MESSAGE = 'Kindly attach a file';

        // Validation for file analysis
        if (activeTab === "file-analysis" || activeTab === "case-visualizer") {
            const isPromptQuestionEmpty = !promptQuestion || (typeof promptQuestion === 'object' && Object.keys(promptQuestion).length === 0);
            const isQuestionEmpty = !question || (typeof question === 'object' && Object.keys(question).length === 0);
            const isConcateQuestionEmpty = !concateQuestion || (typeof concateQuestion === 'object' && Object.keys(concateQuestion).length === 0);
            const isContinousTextEmpty = !continousText || (typeof continousText === 'object' && Object.keys(continousText).length === 0);

            // Check if all inputs are empty
            if (isPromptQuestionEmpty && isQuestionEmpty && isConcateQuestionEmpty && isContinousTextEmpty && !selectedValue) {
                toast.error(EMPTY_INSTRUCTION_MESSAGE);
                return false;
            }

            // Check if a file is attached
            if (!isFileAttached) {
                toast.error(NO_FILE_ATTACHED_MESSAGE);
                return false;
            }
        }

        // Validation for text enhancement
        if (activeTab === "text-enhancement" && !question) {
            toast.error(EMPTY_INSTRUCTION_MESSAGE);
            return false;
        }

        // All checks passed
        return true;
    };




    useEffect(() => {
        caidiRetryCountRef.current = caidiRetryCount
    }, [caidiRetryCount])

    const handleSubmissionRetryError = (error: any, payload?: any, retryAskAgentAPI?: any) => {
        setCaidiLoading(true);
        const retry = error?.response?.data?.body?.retry;
        const errorMessage = error?.response?.data?.message;



        const resetCaidiState = () => {
            setCaidiRetryCount(0);
            setCaidiLoading(false); // Loader false tabhi hoga jab process complete ho.
            setButtonDisable(false);
            setIsFileDisabled(false);
            setIsSampleUploaded(false);
        };

        if (retry && caidiRetryCountRef.current < 2) {
            // Increment retry count and trigger API retry
            setCaidiRetryCount((prevCount) => prevCount + 1);


            functionWithApi(payload, true);


            setResetTrigger(true);
            setIsFileDisabled(true);
            setIsSampleUploaded(true);

            // if (errorMessage) {
            //     toast.info(errorMessage);
            // }
        } else if (retry) {
            // Retry attempts exceeded
            toast.info("Please refresh your browser");
            resetCaidiState();
            getCaidiData();
        } else {
            // Final error handling
            toast.error(errorMessage || "An error occurred. Please try again.");
            resetCaidiState(); // Ensure loader false is set here.
            getCaidiData();
        }
    };






    const handleSubmissionError = async (error: any) => {


        let errorHandling = false;

        // Use the ref value to check the current retry count
        if (error?.response?.data?.body?.retry && retryCountRef.current < 2) {
            retryKolabrya = true
            // Increment `retryCount` by 1 using the previous state value
            setRetryCount((prevRetryCount) => prevRetryCount + 1);
            const currentPrompt = caidiPromptRef.current;


            errorHandling = true;
            if (!showOldUi) {



                sendingResponse(currentPrompt);
            }
            else {
                sendingResponse()
            }
            // Ensure this is handled correctly if it's an async function
            setResetTrigger(true);
            setButtonDisable(true);
            setIsFileDisabled(true);
            setIsSampleUploaded(true);
            toast.info(error?.response?.data?.message);
        } else if (error?.response?.data?.body?.retry) {


            // setErrorMessage("Please refresh your browser, re-upload the files, and try running the analysis again.");
            setTimeout(() => setErrorMessage(""), 20000);
            setCaidiPrompt("")

            setButtonDisable(false);
            setIsFileDisabled(false);

            setIsSampleUploaded(false);
            setRetryCount(0)
            toast.error(error?.response?.data?.message);
            getData();
            await postQuestion(4);
            retryKolabrya = false;



        }
        else {
            errorHandling = false;
            setButtonDisable(false);
            setIsFileDisabled(false);
            setIsSampleUploaded(false);
            setRetryCount(0);
            if (!error?.response?.data?.body?.retry) {
                toast.error(error?.response?.data?.message);
            }

            getData();
        }


    };



    const cancelResponse = () => {
        isCancel = true
        setIsUserCanceled(true);
        setButtonDisable(false);
        setIsFileDisabled(false);
        getData();
    };




    const improvePrompt = async () => {
        const selectedQuestion = concateQuestion || question || continousText;
        handleImprovePrompt(selectedQuestion, setPromptText, setPromptImproveLoading);
    };


    const caseFromLibrary = (caseName: string, caseUuid: string, caseSummary: string, fileName: string, fileUuid: string) => {

        dispatch(concate_status(false));
        if (libraryName.length < 1 || caseUuid === libraryName[0]?.caseUuid) {
            setCaseUuid(caseUuid)
            const totalCaseDetailsCount = libraryName.reduce((total, item) => total + item.caseDetails.length, 0);
            if (totalCaseDetailsCount >= fileLimit) {
                // Display an error message if total count exceeds 10
                toast.error(`You can upload a maximum of ${fileLimit} files in total.`);
                return;
            }

            let existingIndex = libraryName.findIndex(item => (item.caseUuid === caseUuid || item.caseName === caseName));
            if (existingIndex !== -1) {
                // If item with the same caseUuid or caseName exists, update it
                let updatedLibrary = [...libraryName];
                let libItem = { ...updatedLibrary[existingIndex] }; // Create a new object for libItem
                let caseDetailsCount = libItem.caseDetails.length;

                if (caseDetailsCount < fileLimit) {
                    let tempUpdatedCase = [...libItem.caseDetails];
                    tempUpdatedCase.push({ fileName, fileUuid });

                    libItem = { ...libItem, caseDetails: tempUpdatedCase }; // Create a new object with updated caseDetails
                    updatedLibrary[existingIndex] = libItem;

                    // setLibrary(updatedLibrary);
                    dispatch(setLibraryCase(updatedLibrary));
                }
                else {
                    toast.error("You can upload a maximum of 10 files for this case.");
                }
            } else if (libraryName.length < fileLimit) {
                // If item with the same caseUuid and caseName does not exist and library is not full, add new item
                const newObj: LibraryItem = {
                    caseName,
                    caseUuid,
                    ...(showOldUi && { caseSummary }), // Conditionally add caseSummary if showOldUi is true
                    caseDetails: [{
                        fileName,
                        fileUuid,
                    }],
                };

                dispatch(setLibraryCase([...libraryName, newObj]))
                // setLibrary(prevLibrary => [...prevLibrary, newObj]);
            } else {
                // Display an error message if the library is full
                toast.error(`You can upload a maximum of ${fileLimit} files.`);
            }
        } else {
            toast.error("Only 1 Case At A Time")
        }
    };
    const audioFromLibrary = (caseName: string, caseUuid: string, fileName: string, fileUuid: string) => {
        setCaseUuid(caseUuid)
        dispatch(concate_status(false));
        if (audioName.length < 1 || caseUuid === audioName[0]?.caseUuid) {
            const totalCaseDetailsCount = audioName.reduce((total, item) => total + (item.caseAud?.length || 0), 0);

            if (totalCaseDetailsCount >= 10) {
                // Display an error message if total count exceeds 10
                toast.error("You can upload a maximum of 10 files in total.");
                return;
            }

            let existingIndex = audioName.findIndex(item => (item.caseUuid === caseUuid || item.caseName === caseName));
            if (existingIndex !== -1) {
                // If item with the same caseUuid or caseName exists, update it
                let updatedLibrary = [...audioName];
                let libItem = { ...updatedLibrary[existingIndex] }; // Create a new object for libItem
                let caseDetailsCount = (libItem.caseAud?.length || 0);


                if (caseDetailsCount < 10) {
                    let tempUpdatedCase = [...(libItem.caseAud || [])];;
                    tempUpdatedCase.push({ fileName, fileUuid });

                    libItem = { ...libItem, caseAud: tempUpdatedCase } as AudioCaseItem;
                    // Create a new object with updated caseDetails
                    updatedLibrary[existingIndex] = libItem;

                    // setLibrary(updatedLibrary);
                    dispatch(setAudioCase(updatedLibrary));
                }
                else {
                    toast.error("You can upload a maximum of 10 files for this case.");
                }
            } else if (audioName.length < 10) {
                // If item with the same caseUuid and caseName does not exist and library is not full, add new item
                const newObj: AudioCaseItem = {
                    caseName,
                    caseUuid,

                    caseAud: [{
                        fileName,
                        fileUuid,
                    }],
                };
                dispatch(setAudioCase([...audioName, newObj]))
                // setLibrary(prevLibrary => [...prevLibrary, newObj]);
            } else {
                // Display an error message if the library is full
                toast.error("You can upload a maximum of 10 files.");
            }
        } else {
            toast.error("Only 1 Case At A Time")
        }
    };
    const sendingTextFormatResponse = () => {
        if (question) {
            const response = HttpService.CoreApiPost("action/8r2p7w4x", JSON.stringify({
                request: question
            }))


        }
    }
    const caseFromSaveLibrary = (caseName: string, caseUuid: string, caseResponseTitle: string, caseResponseUuid: string) => {
        dispatch(concate_status(false));
        if (saveResponseName.length < 1 || caseUuid === saveResponseName[0]?.caseUuid) {
            const totalCaseDetailsCount = saveResponseName.reduce((total, item) => total + item.caseDetails.length, 0);
            if (totalCaseDetailsCount >= 10) {
                // Display an error message if total count exceeds 10
                toast.error("You can upload a maximum of 10 files in total.");
                return;
            }

            let existingIndex = saveResponseName.findIndex(item => (item.caseUuid === caseUuid || item.caseName === caseName));
            if (existingIndex !== -1) {
                // If item with the same caseUuid or caseName exists, update it
                let updatedLibrary = [...saveResponseName];
                let libItem = { ...updatedLibrary[existingIndex] }; // Create a new object for libItem
                let caseDetailsCount = libItem.caseDetails.length;

                if (caseDetailsCount < 10) {
                    let tempUpdatedCase = [...libItem.caseDetails];
                    tempUpdatedCase.push({ caseResponseTitle, caseResponseUuid });

                    libItem = { ...libItem, caseDetails: tempUpdatedCase }; // Create a new object with updated caseDetails
                    updatedLibrary[existingIndex] = libItem;

                    // setLibrary(updatedLibrary);
                    dispatch(setSaveResponse(updatedLibrary));
                }
                else {
                    toast.error("You can upload a maximum of 10 files for this case.");
                }
            } else if (saveResponseName.length < 10) {
                // If item with the same caseUuid and caseName does not exist and library is not full, add new item
                const newObj: SaveResponsesItem = {
                    caseName,
                    caseUuid,

                    caseDetails: [{
                        caseResponseTitle,
                        caseResponseUuid,
                    }],
                };
                dispatch(setSaveResponse([...libraryName, newObj]))
                // setLibrary(prevLibrary => [...prevLibrary, newObj]);
            } else {
                // Display an error message if the library is full
                toast.error("You can upload a maximum of 10 files.");
            }
        } else {
            toast.error("Only 1 Case At A Time")
        }
    };

    const settingRecordQuestion = (value: string) => {
        setQuestion(value)
    }
    const settingContinousQuestion = (value: string) => {
        setContinousText(value)
    }

    const removeLibraryFile = (index: number) => {
        const tempLibraryName = [...libraryName];
        if (tempLibraryName.length > 0) {

            const tempCaseDetails = [...tempLibraryName[0].caseDetails];
            tempCaseDetails.splice(index, 1);


            if (tempCaseDetails.length === 0) {
                dispatch(setLibraryCase([]))
            } else {
                tempLibraryName[0] = {
                    ...tempLibraryName[0],
                    caseDetails: tempCaseDetails
                };
                dispatch(setLibraryCase(tempLibraryName))
            }
        }

    };
    const removeAudioFile = (index: number) => {
        const tempLibraryName = [...audioName];

        // Ensure there's at least one item in the library
        if (tempLibraryName.length > 0) {
            // Create a shallow copy of the caseDetails array
            const tempCaseDetails = [...(tempLibraryName[0].caseAud || [])];


            // Remove the item at the specified index
            tempCaseDetails.splice(index, 1);


            if (tempCaseDetails.length === 0) {
                // If the caseDetails array is now empty, clear the entire library array
                dispatch(setAudioCase([]))
            } else {
                // Update the first item's caseDetails with the modified array
                tempLibraryName[0] = {
                    ...tempLibraryName[0],
                    caseAud: tempCaseDetails
                } as AudioCaseItem;
                dispatch(setAudioCase(tempLibraryName))
            }
        }


        // return tempLibraryName;
        // });
    };
    const handleDoubleClick = () => {

        setSelectedValue(null);
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedValue(event.target.value || '');
    };
    const showResponseClick = (data: any) => {
        setShowSaveResponse(true)


        setResponseData(data)
    }
    const gettingText = (e: React.ChangeEvent<HTMLInputElement>) => {
        setContinousText(e.target.value)

    }
    const gettingQuestion = (e: React.ChangeEvent<HTMLTextAreaElement> | string) => {
        // Check if e is a string or an event
        const value = typeof e === 'string' ? e : e.target.value;
        setQuestion(value);
    };
    useEffect(() => {
        if (citationText) {
            setQuestion("")
            handleDoubleClick()
        }
    }, [citationText])


    let functionWithApi = async (payload: any, retryBit?: any) => {
        setCaidiLoading(true);
        try {
            let response = await HttpService.CoreApiPost(
                'access/ask-agent',
                payload
            );


            setStating(response?.data?.body?.status);

            if (retryBit) {
                setCaidiLoading(true);
                await checkStatus(response, payload);
                await retry(response, payload);
            }

            return response;
        } catch (error: any) {

            // Handle error here if needed
        } finally {
            // Ensure loading state is reset whether successful or an error occurred

        }
    };

    const postQuestion = async (state?: number, caseUuid?: string, schemeQuestion?: string) => {
        const libraryNameArray = Array.from(libraryName || []);
        const libraryNames = libraryNameArray[0]?.caseDetails?.map(e => e?.fileName).filter(Boolean).join(', ');

        try {
            let response: any;
            setQuestion("");
            setCaidiLoading(true);
            scrollToCaidiLoading();

            const payload = question || schemeQuestion
                ? {
                    guide: true,
                    userQuery: question || schemeQuestion,
                    question: question || schemeQuestion,
                    state: false
                }
                : {
                    guide: true,
                    state: state,
                    ...(state === 1 && {
                        question: `Given the uploaded document of ${libraryNames || ''}`,
                        ...(libraryName?.length && { caseDetails: libraryName[0] })
                    })
                };
            const endPointPayload = {
                endpoint: 'access/ask-agent',
                payload
            }
            if (state !== undefined) {
                setPreviousPayload(payload);
                dispatch(setPayload(endPointPayload))
            }



            const dynamicPayload = state !== undefined ? payload : previousPayload;

            response = await functionWithApi(payload, false)




            if (!question) {
                setStatus(status + 1);
            }

            await retry(response, payload);
        } catch (error) {

            setCaidiLoading(true)

            handleSubmissionRetryError(error, state === 0 ? 0 : state);
        }
    };

    const retry = async (response: any, payload: any) => {
        try {
            setCaidiLoading(true); // Start loading before retrying
            const statusData = await checkStatus(response, payload);

            if ((statusData && statusData.status === 0) || statusData?.retry) {
                await waitForDelay(10000);
                await retry(response, payload);
            } else {

                if (!statusData?.retry) {
                    setCaidiData(statusData);
                    setCaidiLoading(false);
                    getCaidiData(); // Ensure this is necessary
                }

            }
        } catch (error) {
            console.error(error);
            setCaidiLoading(true); // Stop loading on error
            handleSubmissionRetryError(error); // Ensure this sets a 'submissionError' state or variable
        }
    };


    const checkStatus = async (response?: any, payload?: any) => {
        setCaidiLoading(true);
        try {
            const getResponse = await HttpService.CoreApiGet(`access/get-guide/${response?.data?.body?.threadId}`);
            return getResponse?.data?.body;
        } catch (err: any) {
            setCaidiLoading(true);

            return handleSubmissionRetryError(err, payload, true);
        }
    };


    const deleteCaidiChat = async (state: number) => {
        if (buttonDisable || caidiLoading) {
            toast.warning("Cannot clear chat while analysis is in progress.");
            return;
        }
        setCitationText("")
        const response = await HttpService.CoreApiGet(`access/delete-caidi-thread`).then((success) => {
            if (sampleInputRef.current) {
                sampleInputRef.current.value = '';
            }
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            setStatus(0)
            postQuestion(state)
            getCaidiData()
            dispatch(setTranscript([]))
            dispatch(setLibraryCase([]))

            // setSampleTranscript([])
            setPromptText('')
            setIsFileDisabled(false)
            setFilename("")

        }).catch((err) => {

        }
        )

    }
    const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (question) {
            postQuestion();
        }
        else {
            toast.error("Please Enter your question")
        }
    };

    const setUi = (value: boolean) => {
        if (setOldUi) {
            setOldUi(!showOldUi);
        }
    }


    return (
        <>
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "45% 55%", // For extra-small screens (mobile), the first column is 45% and second 55%
                        sm: "39.5% 59.5%", // For small screens (tablet)
                        md: "39.5% 59.5%", // For medium screens
                        lg: closeSideBar ? "39% 60%" : "35% 64.5%", // For large screens (desktops)
                    },
                    justifyContent: "space-between",
                    gap: "8px",
                    height: "85vh",
                    width: "100%",
                }}
            >
                {
                    showOldUi ? (
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <FormControl
                                disabled={buttonDisable}
                                sx={{
                                    bgcolor: "#ffffff",
                                    width: "100%",
                                    height: "85vh",
                                    overflowY: "scroll",
                                    borderRadius: "6px",
                                    position: "relative",
                                    boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
                                }}
                            >
                                <Box className="rounded-tl-md rounded-tr-md flex justify-between" sx={{
                                    bgcolor: colors.secondary,
                                    position: "sticky",
                                    width: "100%",
                                    top: 0,
                                    left: 0,
                                    padding: "15px 10px ",
                                    mb: "15px",
                                    zIndex: 5,
                                    color: "white"
                                }}>
                                    Case Analysis


                                </Box>
                                {/* <ToggleComponent
                                    handleTabChange={handleTabChange}
                                    showOldUi={showOldUi}
                                    setOldUi={setOldUi}
                                    changeComponent={changeComponent}
                                    currentComponent={currentComponent}
                                /> */}
                                {/* {libraryName[0]?.caseName ? <Tooltip title={libraryName[0]?.caseName}>
                                    <p className='bg-[#e6f4ff] w-fit ml-6 m-2 items-center text-sm mt-2  border-[#0090FF] cursor-pointer rounded-md border flex justify-between  p-1' >
                                        {libraryName[0]?.caseName?.length > 20 ? libraryName[0]?.caseName?.slice(0, 15) + '...' : libraryName[0]?.caseName}
                                    </p>
                                </Tooltip> : null} */}



                                {/* <AnalysisToggle
                                    handleTabChange={handleTabChange}
                                    activeTab={activeTab}
                                    tabs={tabs}
                                /> */}
                                <Box sx={{ padding: 2 }}>
                                    {activeTab === "file-analysis" ? (
                                        <FileAnalysis
                                            selectedFiles={selectedFiles}
                                            fileSelection={fileSelection}
                                            caseuuid={caseuuid}
                                            casesName={caseName}
                                            settingCaseName={settingCaseName}
                                            citationText={citationText}
                                            uploadingCase={() => setShowUploadCase(true)}
                                            chatData={chatData}
                                            sendingResponse={sendingResponse}
                                            settingRecordQuestion={settingRecordQuestion}
                                            continousText={continousText}
                                            buttonDisable={buttonDisable}
                                            improvePrompt={improvePrompt}
                                            improveDisable={improveDisable}
                                            question={question}
                                            promptImproveLoading={promptImproveLoading}
                                            gettingQuestion={gettingQuestion}
                                            defaulyChatPrompts={defaulyChatPrompts}
                                            selectedValue={selectedValue}
                                            handleChange={handleChange}
                                            handleDoubleClick={handleDoubleClick}
                                            promptText={promptText}
                                        />
                                    ) : activeTab === "text-enhancement" ? (
                                        <TextEnhancement




                                        />
                                    ) :
                                        null}
                                </Box>
                            </FormControl>
                        </form>
                    ) : (
                        <CaidiAssistant
                            setUi={setUi}
                            uploadCase={uploadCase}
                            gettingQuestion={settingCaidiPrompt}
                            settingRecordQuestion={settingRecordQuestion}
                            handleKeyPressing={handleKeyPressing}
                            caidiLoadingRef={caidiLoadingRef}
                            buttonDisable={buttonDisable}
                            caidiLoading={caidiLoading}
                            sendingResponse={sendingResponse}
                            caidiChatContainerRef={caidiChatContainerRef}
                            caidiData={caidiData}
                            deleteCaidiChat={deleteCaidiChat}
                            question={question}
                            postQuestion={postQuestion}
                            showOldUi={showOldUi}
                            currentComponent={currentComponent}
                            changeComponent={changeComponent}
                            handleFormSubmit={handleFormSubmit}
                        />
                    )}

                <AnalysisComponent
                    caseName={caseuuid ? caseName : ''}
                    postCitation={postCitation}
                    citationEnabling={citationEnabling}
                    citationText={citationText}
                    settingCitation={(e) => setCitationText(e)}
                    activeTab={activeTab}
                    streamingText={streamingText}
                    textFormatting={textFormatting}
                    errorMessage={errorMessage}
                    isLoading={isLoading}
                    caidiLoading={caidiLoading}
                    settingRecordQuestion={settingContinousQuestion}
                    concate_step={concate_step}
                    question={question}
                    sendingResponse={sendingResponse}
                    onSubmit={handleSubmit(onSubmit)}
                    gettingText={gettingText}
                    continousText={continousText}
                    triggerChanging={() => setResetTrigger(false)}
                    showResponse={showResponseClick}
                    chatData={chatData}
                    resetTrigger={resetTrigger}
                    buttonDisable={buttonDisable}
                    loadingRef={loadingRef}
                    deleteChat={() => deleteChat()}
                    name="Kolabrya's Output"
                    chatContainerRef={chatContainerRef}
                />
            </Box>

            {showUploadCase ? <UploadFileCase
                activeTab={activeTab}
                group={showOldUi && !textFormatting ? true : false}
                deleteSaveChat={deleteSaveChat}
                caseUuid={caseUuid}
                showOldUi={showOldUi}
                postQuestion={postQuestion}
                removeAudioFile={removeAudioFile}
                audioName={audioName}
                audioFromLibrary={showOldUi ? audioFromLibrary : undefined}
                removeLibrary={removeLibraryFile}
                buttonDisable={buttonDisable}
                removeFile={removeFile}
                transcript={transcript}
                handleFileChange={handleFileChange}
                handleButtonClick={handleButtonClick}
                fileInputRef={fileInputRef}
                onClose={() => setShowUploadCase(false)}
                libraryName={libraryName}
                library={caseFromLibrary} /> : null}

            {showSaveResponse ? (
                <SaveResponse
                    onClose={() => {
                        setResponseData({});
                        setShowSaveResponse(false);
                    }}
                    rowDetail={responseData}
                />
            ) : null}
        </>
    );

};

export default DocumentAssitant;