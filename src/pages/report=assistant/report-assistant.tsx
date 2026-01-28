import { Alert, Box, Button, Checkbox, FormControl, FormControlLabel, FormGroup, Input, Radio, RadioGroup, Snackbar, Stack, Tooltip, Typography } from "@mui/material";
import { DashboardLayout } from "layout";
import { RouteComponentProps, useNavigate } from "@reach/router";
import { RefObject, useEffect, useRef, useState } from "react";
import { RoomService } from "services/roomservice";
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { HttpService } from "services/httpservice";
import ReactMarkdown from 'react-markdown';
import ProgressBar from "components/common/progressBar";
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import FeedbackModal from "components/feature/FeedBackModal";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { toast } from "react-toastify";
import UploadFileCase from "pages/document-assistant/selectFile";
import { concate_status, continous_status, delete_loader_status } from "store/slices/user-slice";
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { removeTranscriptFile, SaveResponsesItem, setAudioCase, setLibraryCase, setSaveResponse, setTranscript } from "store/slices/file-slice";
import CreateReportComponent from "./create-report-component";
import FinalReport from "./final-report";
import { CopyToClipboard } from 'react-copy-to-clipboard';
import SaveResponse from "../../components/saveResponse";
import AnalysisComponent from "components/common/AnalysisComponent/analysisComponentInsurance";
import Loader from "components/common/Loader/loader";
import { WorkplaceInvestigationProps } from "types/form.types";
import { defaultPromptsProps, LibraryItem, promptItem, SampleItem } from "utils/interfaces";
import StepComponent from "components/common/StepComponent";
import RedlineReport from "./redline-report";
import UserInput from "components/userInput/userInput";
import { FaCircle } from "react-icons/fa";
import { handleKeyPress } from "utils/functions";
import ToggleComponent from "components/common/ToggleComponent/toggle-component";
import AnalysisToggle from "pages/document-assistant/AnalysisToggle/analysis-toggle";
import colors from "styles/color";

let isCancel = false;
let errorHandling = false;
let isErrorOccurred = false;
const ReportAssistant: React.FC<WorkplaceInvestigationProps> = ({ changeComponent, currentComponent, showOldUi }) => {
    const { continousChat, deleteChatLoader } = useAppSelector((state) => state?.userReducer?.value)
    const { email: userName } = useAppSelector(
        (state) => state?.userReducer?.value
    );
    const [firstLoader, setFirstLoader] = useState(false);
    const [previousUuid, setPreviousUuid] = useState('');
    const dispatch = useAppDispatch();
    const [deleting, setDeleting] = useState(false)
    const [FeedbackModalState, setFeedbackModalState] = useState(false);
    const [selectedValues, setSelectedValues] = useState<string[]>([]);
    const saveResponseName = useAppSelector(state => state?.files?.saveResponse)
    const [concateReportPrompt, setConcateReportPrompt] = useState<string[]>([]);
    const [resetTrigger, setResetTrigger] = useState<boolean>(false);
    const [inputValueLength, setInputValueLength] = useState<string[]>([])
    const libraryName = useAppSelector(state => state.files.libraryCase);
    const [fileName, setFileName] = useState<string>('');
    const [chatData, setChatData] = useState<any[]>([]);
    const [buttonDisable, setButtonDisable] = useState<boolean>(false);
    const transcript = useAppSelector(state => state.files.transcript);
    const [prompt, setPrompt] = useState<promptItem[]>([])
    const [sampletranscript, setSampleTranscript] = useState<SampleItem[]>([]);
    const [isUserCanceled, setIsUserCanceled] = useState<boolean>(false);
    const [textErr, setTextErr] = useState<string>("");
    const [caseUuid, setCaseUuid] = useState('');
    const [filename, setFilename] = useState<string>("");
    const [question, setQuestion] = useState<string>("");
    const [inputValues, setInputValues] = useState<string[]>([""]);
    const [continousTextValues, setContinousTextValues] = useState<string[]>([]);
    const [isSampleUploaded, setIsSampleUploaded] = useState<boolean>(false);
    const [isFileDisabled, setIsFileDisabled] = useState<boolean>(false);
    const [testing, setTesting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const sampleInputRef = useRef<HTMLInputElement | null>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const loadingRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();
    const [additionalText, setAdditonalText] = useState('')
    const [showSaveResponse, setShowSaveResponse] = useState(false);
    const [responseData, setResponseData] = useState({});
    const [currentIndex, setCurrentIndex] = useState(0);
    const [defaulyChatPrompts, setdefaulyChatPrompts] = useState([])
    const [showUploadCase, setShowUploadCase] = useState(false);
    const [string, setString] = useState('');
    const [reportComponent, setReportComponent] = useState("create-report")
    const maxFiles = reportComponent === "redline-report" ? 1 : 5;
    const handleButtonClick = () => {
        fileInputRef?.current?.click();
    };

    const sendingRedlineResponse = async () => {
        deleteRedlineChat(false)
        setFirstLoader(true)
        isCancel = false;

        // Group conditions to ensure correct logical evaluation
        if (transcript?.length > 0) {
            if (!isCancel) {
                await handleFormData();
            }
        } else {
            handleInvalidInput();
        }
    };
    const handleInvalidInput = () => {
        if (!transcript?.length) {
            toast.error('Kindly attach a file');
        }
    };
    const handleFormSubmission = async (formData: FormData) => {
        try {
            if (transcript?.length || libraryName?.length) {
                // setIsFileDisabled(true);
            }
            const response = await HttpService.CoreApiPost('service/8p4q2z6w', formData);
            // setTesting(true);
            await handleResponse(response);
        } catch (error: any) {

            // handleSubmissionError(error)


        }
    };
    const handleResponse = async (response: any) => {
        const checkStatus = async () => {
            try {
                dispatch(concate_status(true));
                const getResponse = await HttpService.CoreApiGet(`service/all-redlines/${response?.data?.body?.reportUuid}`);
                return getResponse?.data?.body;
            } catch (err: any) {

                // handleSubmissionError(err);
                return null;
            }
        };

        const waitForDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

        const retry = async () => {
            if (!isCancel) {
                try {
                    const statusData = await checkStatus();
                    if (!statusData) {
                        throw new Error("No status data returned");
                    }



                    let foundStatus = false; // Flag to check if status 0 or 2 is found

                    for (const item of statusData) {
                        if (item.status === 0) {
                            // Check if the first element is status 0
                            if (statusData[0].status !== 0 && statusData[0].status !== 2) {
                                setFirstLoader(false);
                            }
                            scrollToLoadingSection();
                            const responsesWithStatusOne = statusData
                                .filter((item: any) => item.status === 1)
                                .map((item: any) => item);


                            setChatData(responsesWithStatusOne);
                            await waitForDelay(10000);
                            if (!isCancel) {
                                await retry();
                            }
                            foundStatus = true;
                            break; // Exit loop after handling status 0
                        } else if (item.status === 2) {
                            // Check if the first element is status 2
                            if (statusData[0].status !== 0 && statusData[0].status !== 2) {
                                setFirstLoader(false);
                            }
                            toast.info(item?.message);
                            scrollToLoadingSection();
                            const responsesWithStatusOne = statusData
                                .filter((item: any) => item.status === 1)
                                .map((item: any) => item);


                            setChatData(responsesWithStatusOne);
                            await waitForDelay(10000);
                            if (!isCancel) {
                                await retry();
                            }
                            foundStatus = true;
                            break;
                        }
                    }

                    if (!foundStatus) {
                        if (!errorHandling) {
                            getData();
                            scrollToBottom();
                            setButtonDisable(false);
                            // setSelectedValue(null);
                        }
                    }
                } catch (err: any) {
                    console.error('Error checking status:', err?.message);
                    // Avoid retrying when an error occurs in checkStatus
                }
            }
        };


        await retry();
    };
    const handleFormData = async () => {
        setButtonDisable(true);
        scrollToLoadingSection();

        const formData = new FormData();

        if (transcript?.length) {
            formData.append('caseData', "false");
            Array.from(transcript).forEach(transcript => {
                transcript && formData.append('addReport', transcript);

            });
        }



        try {
            await handleFormSubmission(formData);
        } catch (err: any) {


            // handleSubmissionError(err);
            // sendingResponse()

        }
    };
    useEffect(() => {
        dispatch(setAudioCase([]))
        const fetchSample = async () => {
            try {
                const response = await HttpService.CoreApiGet('sample/get');
                const sampleData = response?.data?.body[0] || {};
                const sampleUuid = sampleData?.sampleUuid || "";
                const sampleDetails = sampleData?.sampleDetails || "";
                const transcriptObject = {
                    sampleUuid: sampleUuid,
                    sampleDetails: sampleDetails
                };
                if (Object.keys(sampleData).length !== 0) {
                    setSampleTranscript([transcriptObject]);
                } else {
                    setSampleTranscript([]);
                }
                setAdditonalText(sampleData?.prompt || "");
            } catch (error) {
                console.error("Error fetching sample:", error);
            }
        };
        fetchSample();
        gettingPrompt()
    }, []);
    const handleAddInput = () => {
        setInputValues([...inputValues, ""]);
    };
    const handleRemoveInput = (index: number) => {
        const updatedInputValues = [...inputValues];
        updatedInputValues.splice(index, 1);
        setInputValues(updatedInputValues);
    };

    const handleInputChange = (index: number, value: string) => {
        const updatedValues = [...inputValues];
        updatedValues[index] = value;
        setInputValues(updatedValues);
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setSelectedValues(prev =>
            prev.includes(value)
                ? prev.filter(item => item !== value)
                : [...prev, value]
        );
    };
    useEffect(() => {
        dispatch(continous_status(false));
    }, [])

    useEffect(() => {
        const filteredSelectedValues = selectedValues?.filter(value => value.trim() !== "") || [];
        const filteredInputValues = inputValues?.filter(value => value.trim() !== "") || [];
        const filteredContinousValues = continousTextValues?.filter(value => value.trim() !== "") || [];
        setInputValueLength(filteredInputValues)
        if (filteredSelectedValues.length && (filteredInputValues.length || filteredContinousValues.length)) {
            setConcateReportPrompt([...filteredSelectedValues, ...filteredInputValues, ...filteredContinousValues]);
        } else if (filteredSelectedValues.length) {
            setConcateReportPrompt(filteredSelectedValues);
        } else if (filteredInputValues.length || filteredContinousValues.length) {
            setConcateReportPrompt([...filteredInputValues, ...filteredContinousValues]);
        } else {
            setConcateReportPrompt([]);
        }
    }, [inputValues, selectedValues, continousTextValues]);
    // const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    //     if (event.key === 'Enter' && !event.shiftKey) {
    //         submitData()
    //     }
    // };
    const renderInputs = () => {
        return inputValues?.map((value, index) => (
            <div className="flex gap-2 items-center " key={index}>
                <Input
                    disabled={buttonDisable || continousTextValues?.length ? true : false}
                    onChange={(e) => handleInputChange(index, e.target.value)}
                    onKeyPress={(e) => handleKeyPress(e, submitData)}
                    sx={{ backgroundColor: "#fff", mt: "10px !important", border: "1px solid #B9D3FB", ".MuiInputBase-input::placeholder": { color: "#1C1B1F !important" }, width: "100%" }}
                    name="objective"
                    placeholder="Report Section : (i.e., Executive Summary)"
                    value={value}
                />
                <Box
                    onClick={() => handleRemoveInput(index)}
                    sx={{ display: "flex", justifyContent: "center", mt: "10px", cursor: "pointer" }}>
                    <RemoveCircleIcon sx={{ fontSize: "24px", color: colors?.secondary }} />
                </Box>
            </div>
        ));
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        let allowedFileTypes;
        dispatch(continous_status(false));
        const fileList = (event.target as HTMLInputElement).files;

        if (fileList) {
            let error = false;
            if (fileList.length + (transcript ? transcript.length : 0) > maxFiles) {
                error = true;
                toast.error(`You can upload a maximum of ${maxFiles} files.`);
            } else {
                let fileArr = [...transcript]
                Array.from(fileList).forEach(selectedFile => {
                    if (selectedFile) {
                        if (reportComponent === 'redline-report') {
                            allowedFileTypes = ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'];


                        }
                        else {
                            allowedFileTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'];

                        }

                        if (allowedFileTypes.includes(selectedFile.type)) {
                            setFileName(selectedFile.name);
                            fileArr.push(selectedFile)
                        } else {
                            error = true;
                            if (reportComponent === 'redline-report') {
                                toast.error('Please select a valid file. Allowed file type are: docx');
                            }
                            else {
                                toast.error('Please select a valid file. Allowed file types are: pdf, docx, txt, pptx,');
                            }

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
    useEffect(() => {
        scrollToBottom();
    }, []);
    const deleteSaveChat = async () => {
        // Ensure previousUuid is not null or undefined
        if (previousUuid && previousUuid !== caseUuid) {
            dispatch(delete_loader_status(true))

            try {
                const response = await HttpService.CoreApiGet(`access/delete-thread/fb9c9ffb-d208-47e3-8115-df4de55cb54c`);

                if (sampleInputRef.current) {
                    sampleInputRef.current.value = '';
                }
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }

                getData();
                // setPromptText('');
                // setIsFileDisabled(false);
                setFilename('');
            } catch (err) {
                // Handle error if necessary
            } finally {
                dispatch(delete_loader_status(false))
            }
        }
    };
    const getData = () => {
        if (reportComponent === "create-report") {
            dispatch(setTranscript([]))
            RoomService.ReportResponse().then((response) => {
                setChatData(response?.data?.body);
                setPreviousUuid(response?.data?.body[0]?.caseDetails[0]?.caseUuid)
                scrollToBottom()
            }).catch((err) => {
            });
        }
        if (reportComponent === "finalize-report") {
            dispatch(setSaveResponse([]))
            RoomService.FinalReportResponse().then((response) => {

                setChatData(
                    response?.data?.body);
                scrollToBottom()
            }).catch((err) => {

            });
        }
        if (reportComponent === "redline-report") {
            dispatch(setSaveResponse([]))
            RoomService.RedlineReportResponse().then((response) => {

                setChatData(
                    response?.data?.body);
                scrollToBottom()
            }).catch((err) => {
            });
        }

    }
    useEffect(() => {
        getData()
    }, [reportComponent]);

    const removeFile = (index: number) => {
        dispatch(removeTranscriptFile(index))
        setFilename("");
    }

    const deleteChat = async () => {
        try {
            setDeleting(true);
            dispatch(delete_loader_status(true)) // Show loader
            const response = await HttpService.CoreApiGet(`access/delete-thread/fb9c9ffb-d208-47e3-8115-df4de55cb54c`);
            setChatData([]);
            dispatch(concate_status(false))
            getData();
            dispatch(setTranscript([]));
            dispatch(setLibraryCase([]));
            dispatch(setSaveResponse([]))
            setInputValues([""]);
            setContinousTextValues([]);
            setConcateReportPrompt([]);
            setSelectedValues([]);
            setSampleTranscript([]);
            if (sampleInputRef.current) {
                sampleInputRef.current.value = '';
            }

            setIsFileDisabled(false);
            setFilename("");
        } catch (err) {

        } finally {
            dispatch(delete_loader_status(false))
        }
    };
    const deleteRedlineChat = async (value: boolean) => {
        try {

            setDeleting(true); // Show loader
            const response = await HttpService.CoreApiGet(`service/clear`);

            setChatData([])
            getData();

            if (value) {
                dispatch(setTranscript([]));
                setButtonDisable(false)
                setFirstLoader(false)
            }
            dispatch(setLibraryCase([]));
            dispatch(setSaveResponse([]))
            setInputValues([""]);
            setContinousTextValues([]);
            setConcateReportPrompt([]);
            setSelectedValues([]);
            setSampleTranscript([]);
            if (sampleInputRef.current) {
                sampleInputRef.current.value = '';
            }

            setIsFileDisabled(false);
            setFilename("");
        } catch (err) {

        } finally {
            setDeleting(false);
        }
    };


    const fetchDefaultReport = async () => {
        const response = await HttpService.CoreApiGet('users/getPromptByType/3').then((success) => {

            setdefaulyChatPrompts(JSON.parse(success?.data?.body[0]?.prompt))
        }).catch((err) => {

        })
    }

    useEffect(() => {
        fetchDefaultReport()
    }, [])


    const handleReportChange = (event: string) => {
        setReportComponent(event);
        dispatch(setLibraryCase([]))
        dispatch(setTranscript([]))
        dispatch(setSaveResponse([]))

    };
    const sendingResponse = async (string: string) => {
        const matchingPrompts = defaulyChatPrompts?.length && defaulyChatPrompts
            ?.filter((e: any) => e?.details === string)
            .map((e: defaultPromptsProps) => e?.prompt);

        const transcriptArray = Array.from(transcript || []);
        const libraryNameArray = Array.from(libraryName || []);
        const saveResponseArray = Array.from(saveResponseName || []);
        const transcriptNames = transcriptArray.map(item => item?.name).filter(Boolean).join(', ');
        const libraryNames = libraryNameArray[0]?.caseDetails?.map(e => e?.fileName).filter(Boolean).join(', ');
        const saveResponseNames = saveResponseArray[0]?.caseDetails?.map(e => e?.caseResponseTitle).filter(Boolean).join(', ');

        if (!isErrorOccurred) {
            isCancel = false;
            setString(string);
            setIsUserCanceled(false);

            if (string && (transcriptArray.length || libraryNameArray.length || saveResponseArray?.length)) {
                setButtonDisable(true);
                setQuestion('');
                scrollToLoadingSection();

                const formData = new FormData();
                if (Array.isArray(matchingPrompts) && matchingPrompts.length > 0) {
                    formData.append("userQuery", matchingPrompts[0]);
                }
                else {
                    formData.append("userQuery", string)
                }
                if (!(sampletranscript?.length)) {
                    if (transcriptArray.length) {
                        formData.append("question", `Given the uploaded document of ${transcriptNames} ${string}`);
                    } else if (libraryNameArray.length) {
                        const caseSummary = libraryName[0]?.caseSummary ? `Context: "${libraryName[0]?.caseSummary}." ` : '';
                        formData.append("question", `${caseSummary} Given the uploaded document of ${libraryNames} ${string}`);
                    }
                    else if (saveResponseArray.length) {
                        // const caseSummary = libraryName[0]?.caseSummary ? `Context: "${libraryName[0]?.caseSummary}." ` : '';
                        formData.append("question", `Given the uploaded document of ${saveResponseNames} ${string}`);
                    }
                } else {
                    const additionaltext = additionalText ? `Additional requirements to follow for tone and style : ${additionalText}` : ''
                    let sampleName = "";
                    try {
                        sampleName = sampletranscript[0]?.sampleDetails[0]?.fileName || "";
                    } catch (error) {
                        console.error("Error accessing fileName:", error);
                    }
                    if (transcriptArray.length) {
                        formData.append("question", `As a neutral investigator, ${string} from ${transcriptNames} that is EXACTLY aligned to the writing style, tone, and structure from ${sampleName} . Use a neutral tone and do not editorialize. ${additionaltext}`);
                    } else if (libraryNameArray.length) {
                        const caseSummary = libraryName[0]?.caseSummary ? `Context: "${libraryName[0]?.caseSummary}." ` : '';
                        formData.append("question", `${caseSummary} As a neutral investigator, ${string} from ${libraryNames} that is EXACTLY aligned to the writing style, tone, and structure from ${sampleName}. Use a neutral tone and do not editorialize. ${additionaltext}`);
                    }
                    else if (saveResponseArray.length) {
                        // const caseSummary = libraryName[0]?.caseSummary ? `Context: "${libraryName[0]?.caseSummary}." ` : '';
                        formData.append("question", ` As a neutral investigator, ${string} from ${saveResponseNames} that is EXACTLY aligned to the writing style, tone, and structure from ${sampleName}. Use a neutral tone and do not editorialize. ${additionaltext}`);
                    }
                    if (sampletranscript?.length) {
                        formData.append("sampleData", JSON.stringify(sampletranscript[0]));
                    }
                }

                formData.append("botId", "fb9c9ffb-d208-47e3-8115-df4de55cb54c");
                formData.append("documentAssistant", "false");
                setQuestion("");


                if (transcript) {
                    Array.from(transcript).forEach(transcript => {
                        transcript && formData.append("transcript", transcript);
                    });
                }


                if (libraryName?.length) {
                    formData.append("data", JSON.stringify(libraryName[0]));
                    formData.append("caseAssistant", "false")
                }
                if (saveResponseName?.length) {
                    formData.append("data", JSON.stringify(saveResponseName[0]));
                    formData.append("combineResponse", "true")
                }


                try {
                    if (transcript?.length || libraryName?.length || saveResponseName?.length) {
                        setIsFileDisabled(true);
                    }
                    const response = await HttpService.CoreApiPost("access/b5c7d2e1", formData);
                    setTesting(true);
                    errorHandling = false;

                    const checkStatus = async () => {
                        try {
                            dispatch(continous_status(true));
                            const getResponse = await HttpService.CoreApiGet(`access/get-answer-report/${response?.data?.body?.threadId}`);
                            errorHandling = false;
                            return getResponse?.data?.body;
                        } catch (err: any) {

                            handleSubmissionError(err);
                            return null;
                        }
                    };

                    const waitForDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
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
                                    if (!errorHandling) {
                                        setChatData(statusData);
                                        setPreviousUuid(statusData[0]?.caseDetails[0]?.caseUuid);
                                        scrollToBottom();
                                        setButtonDisable(false);
                                    }


                                }
                            } catch (err: any) {
                                console.error("Error checking status:", err.message);
                            }
                        }
                    };

                    await retry();

                } catch (err: any) {
                    handleSubmissionError(err);
                }
            } else {



            }
        }
    };

    const cancelResponse = () => {
        isCancel = true
        setIsUserCanceled(true);
        setButtonDisable(false);
        setIsFileDisabled(false);
        getData();
    };


    const submitData = async () => {
        if (!concateReportPrompt?.length) {
            toast.error(' Please provide instructions to Kolabrya');
        } else if (!transcript?.length && !libraryName?.length && !saveResponseName?.length) {
            toast.error('Kindly attach a file');
        }
        isErrorOccurred = false
        for (const string of concateReportPrompt) {
            await sendingResponse(string);
            setResetTrigger(true)

        }

        setInputValues([""])
        setContinousTextValues([])
        setConcateReportPrompt([])
        setSelectedValues([])
    };

    const handleFinalSubmissionError = (error: any) => {

        if (error?.response?.data?.body?.retry) {
            errorHandling = true
            sendingfinalizeResponse();
            setResetTrigger(true)
            setButtonDisable(true);
            setIsFileDisabled(true);
            getData();
            setIsSampleUploaded(true);
            toast.info(error?.response?.data?.message)

        }
        else {
            errorHandling = false
            setButtonDisable(false);
            setIsFileDisabled(false);
            getData();
            setIsSampleUploaded(false);
            toast.error(error?.response?.data?.message)
        }


    };
    const handleSubmissionError = async (error: any) => {

        if (error?.response?.data?.body?.retry) {
            errorHandling = true
            for (const string of concateReportPrompt) {
                await sendingResponse(string);
                setResetTrigger(true)

            }
            setInputValues([""])
            setContinousTextValues([])
            setConcateReportPrompt([])
            setResetTrigger(true)
            setButtonDisable(true);
            setIsFileDisabled(true);
            getData();
            setIsSampleUploaded(true);
            toast.info(error?.response?.data?.message)

        }
        else {
            errorHandling = false
            setButtonDisable(false);
            setIsFileDisabled(false);
            getData();
            setIsSampleUploaded(false);
            toast.error(error?.response?.data?.message)
        }


    };
    const caseFromSaveLibrary = (caseName: string, caseUuid: string, caseResponseTitle: string, caseResponseUuid: string) => {
        dispatch(concate_status(false));
        if (saveResponseName.length < 1 || caseUuid === saveResponseName[0]?.caseUuid) {
            setCaseUuid(caseUuid)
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
    const caseFromLibrary = (caseName: string, caseUuid: string, caseSummary: string, fileName: string, fileUuid: string) => {
        dispatch(continous_status(false));
        if (libraryName.length < 1 || caseUuid === libraryName[0]?.caseUuid) {
            setCaseUuid(caseUuid)
            const totalCaseDetailsCount = libraryName.reduce((total, item) => total + item.caseDetails.length, 0);
            if (totalCaseDetailsCount >= 10) {
                // Display an error message if total count exceeds 10
                toast.error("You can upload a maximum of 10 files in total.");
                return;
            }

            const existingIndex = libraryName.findIndex(item => (item.caseUuid === caseUuid || item.caseName === caseName));
            if (existingIndex !== -1) {
                let updatedLibrary = [...libraryName];
                let libItem = { ...updatedLibrary[existingIndex] }; // Create a new object for libItem
                let caseDetailsCount = libItem.caseDetails.length;

                if (caseDetailsCount < 10) {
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
            } else if (libraryName.length < 10) {
                // If item with the same caseUuid and caseName does not exist and library is not full, add new item
                const newObj: LibraryItem = {
                    caseName,
                    caseUuid,
                    caseSummary,
                    caseDetails: [{
                        fileName,
                        fileUuid,
                    }],
                };
                dispatch(setLibraryCase([...libraryName, newObj]))
                // setLibrary(prevLibrary => [...prevLibrary, newObj]);
            } else {
                // Display an error message if the library is full
                toast.error("You can upload a maximum of 10 files.");
            }
        } else {
            toast.error("Only 1 Case At A Time")
        }
    };
    const nextCurrentIndex = (id: number) => {
        if (currentIndex === id && currentIndex !== chatData[id]?.length) {
            setCurrentIndex(currentIndex + 1)
        }
    }

    const removeLibraryFile = (index: number) => {
        // setLibrary(prevLibrary => {
        // Create a shallow copy of the previous state
        const tempLibraryName = [...libraryName];

        // Ensure there's at least one item in the library
        if (tempLibraryName.length > 0) {
            // Create a shallow copy of the caseDetails array
            const tempCaseDetails = [...tempLibraryName[0].caseDetails];

            // Remove the item at the specified index
            tempCaseDetails.splice(index, 1);


            if (tempCaseDetails.length === 0) {
                // If the caseDetails array is now empty, clear the entire library array
                dispatch(setLibraryCase([]))
            } else {
                // Update the first item's caseDetails with the modified array
                tempLibraryName[0] = {
                    ...tempLibraryName[0],
                    caseDetails: tempCaseDetails
                };
                dispatch(setLibraryCase(tempLibraryName))
            }
        }


        // return tempLibraryName;
        // });
    };
    const gettingPrompt = async () => {
        try {
            const response = await HttpService.CoreApiGet('users/getPromptByType/5')

            setPrompt(JSON.parse(response?.data?.body[0]?.prompt))


        }
        catch (err) {

        }

    }

    const sendingfinalizeResponse = async () => {
        setQuestion('')
        isCancel = false;
        const formData = new FormData();
        scrollToLoadingSection();
        formData.append("botId", "fb9c9ffb-d208-47e3-8115-df4de55cb54c");


        formData.append('userQuery', question ? question : 'Proofread my report');

        if (transcript?.length) {
            formData.append('reWriteAssistant', 'false');
            transcript.forEach(item => {
                if (item) {
                    if (prompt?.length && !question) {
                        formData.append('question', `${prompt[0]?.prompt}<${item?.name}>,${prompt[1]?.prompt}`);
                    }
                    if (question) {
                        formData.append('question', question);
                    }
                    formData.append("transcript", item);
                }
            });
        }
        if (libraryName?.length) {
            formData.append('reWriteAssistant', 'true');
            const libraryNames = libraryName[0]?.caseDetails?.map(e => e?.fileName).filter(Boolean).join(', ');
            if (prompt?.length && !question) {
                formData.append('question', `${prompt[0]?.prompt}<${libraryNames}>,${prompt[1]?.prompt}`);
            }
            if (question) {
                formData.append('question', question);
            }
            formData.append("data", JSON.stringify(libraryName[0]));

        }

        try {
            setButtonDisable(true); // Show loader
            if (transcript?.length) {
                setIsFileDisabled(true);
            }

            const response = await HttpService.CoreApiPost("access/b5c7d2e1", formData);
            setTesting(true);
            let errorHandling = false;

            const checkStatus = async () => {


                try {

                    dispatch(continous_status(true));
                    const getResponse = await HttpService.CoreApiGet(`access/get-answer-rewrite-report/${response?.data?.body?.threadId}`);
                    errorHandling = false;
                    return getResponse?.data?.body;
                } catch (err: any) {

                    handleFinalSubmissionError(err);

                    return null;
                }
            };

            const waitForDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

            const retry = async () => {
                if (!isCancel) {
                    try {
                        const statusData = await checkStatus();

                        if (statusData && statusData.status === 0) {
                            await waitForDelay(10000);  // wait for 10 seconds before retrying

                            if (!isCancel) {
                                await retry();
                            }
                        } else {
                            if (!errorHandling) {


                                setChatData(statusData);
                                scrollToBottom();
                                setButtonDisable(false);
                            }


                        }
                    } catch (err: any) {
                        console.error("Error checking status:", err.message);
                    }
                }
            };

            await retry();

        } catch (err) {
            handleSubmissionError(err);
        } finally {
            setButtonDisable(false); // Hide loader
        }
    };

    // The else block is unnecessary and can be removed because the function always executes the main block.


    const [outerIndex, setOuterIndex] = useState(0);
    const [innerIndex, setInnerIndex] = useState(0);

    // const handleNext = (indexNum: any) => {
    //     if (innerIndex < chatData[indexNum].length - 1) {
    //         setInnerIndex(innerIndex + 1);
    //     }
    //     // else if (outerIndex < chatData.length - 1) {
    //     //     setOuterIndex(outerIndex + 1);
    //     //     setInnerIndex(0); // Reset inner index to 0 for new outer index
    //     // }
    // };
    const handleNext = (outerindexNum: any, innerindexNum: any) => {

        if (innerindexNum < chatData[outerindexNum].length - 1) {
            chatData[outerindexNum][innerindexNum].showPage = false
            chatData[outerindexNum][++innerindexNum].showPage = true
            setChatData([...chatData])
        }
        // if (innerIndex < chatData[indexNum].length - 1) {
        //     setInnerIndex(innerIndex + 1);
        // }
        // else if (outerIndex < chatData.length - 1) {
        //     setOuterIndex(outerIndex + 1);
        //     setInnerIndex(0); // Reset inner index to 0 for new outer index
        // }
    };

    const handleBack = (outerindexNum: any, innerindexNum: any) => {
        // if (innerIndex > 0) {
        //     setInnerIndex(innerIndex - 1);
        // } else if (outerIndex > 0) {
        //     setOuterIndex(outerIndex - 1);
        //     setInnerIndex(chatData[outerIndex - 1].length - 1); // Set inner index to last page of previous outer index
        // }

        if (innerindexNum > 0) {
            chatData[outerindexNum][innerindexNum].showPage = false
            chatData[outerindexNum][--innerindexNum].showPage = true
            setChatData([...chatData])
        }
    };
    const showResponseClick = (data: any) => {
        setShowSaveResponse(true)
        setResponseData(data)
    }
    const removeSaveLibraryFile = (index: number) => {

        const tempLibraryName = [...saveResponseName];
        if (tempLibraryName.length > 0) {
            const tempCaseDetails = [...tempLibraryName[0].caseDetails];
            tempCaseDetails.splice(index, 1);


            if (tempCaseDetails.length === 0) {
                dispatch(setSaveResponse([]))
            } else {
                tempLibraryName[0] = {
                    ...tempLibraryName[0],
                    caseDetails: tempCaseDetails
                };
                dispatch(setSaveResponse(tempLibraryName))
            }
        }

    };
    const tabs = [
        { value: 'create-report', label: 'Create' },
        { value: 'finalize-report', label: 'Proofread' },
        { value: 'redline-report', label: 'Redline' },
    ];
    return (
        <>
            <Box sx={{
                display: "grid", gridTemplateColumns: "35% 64.5%", justifyContent: "space-between", gap: "8px", height: "85vh",
                width: "100%",
            }}>
                <form className="">
                    <FormControl sx={{ bgcolor: "#ffffff", width: "100%", height: "85vh", overflowY: "scroll", borderRadius: "6px", position: "relative", boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px" }}>
                        <ToggleComponent changeComponent={changeComponent} currentComponent={currentComponent} />

                        <Box sx={{ padding: "10px" }}>

                            <AnalysisToggle tabs={tabs} handleTabChange={handleReportChange} activeTab={reportComponent} />

                        </Box>

                        {(reportComponent === "create-report") ? <Box>
                            <CreateReportComponent saveResponseName={saveResponseName} libraryName={libraryName} cancelResponse={cancelResponse} submitData={submitData} handleAddInput={handleAddInput} buttonDisable={buttonDisable} renderInputs={renderInputs} selectedValues={selectedValues} handleChange={handleChange} defaultyChatPrompts={defaulyChatPrompts} openUpload={() => setShowUploadCase(true)} />
                        </Box> : (reportComponent === "finalize-report") ? <Box>
                            <FinalReport transcript={transcript} libraryName={libraryName} cancelResponse={cancelResponse} reportComponent="finalize-report" saveResponse={sendingfinalizeResponse} buttonDisable={buttonDisable} openUpload={() => setShowUploadCase(true)} />
                        </Box> : (reportComponent === "redline-report") ? <Box>
                            <RedlineReport transcript={transcript} cancelResponse={cancelResponse} reportComponent="finalize-report" saveResponse={sendingRedlineResponse} buttonDisable={buttonDisable} openUpload={() => setShowUploadCase(true)} />
                        </Box> : null}
                    </FormControl>
                </form>
                {
                    (reportComponent === "create-report" ?
                        <>

                            <AnalysisComponent reportComponent={reportComponent} text="Refresh Kolabrya when switching cases or changing files" concate_step={continousChat} question={question} onSubmit={submitData} gettingText={(e) => setContinousTextValues([e.target.value])} continousText={continousTextValues[0] || ""} triggerChanging={() => setResetTrigger(false)} showResponse={showResponseClick} chatData={chatData} resetTrigger={resetTrigger} buttonDisable={buttonDisable} loadingRef={loadingRef} deleteChat={() => deleteChat()} name="Kolabrya's Output" chatContainerRef={chatContainerRef} />

                        </>

                        :
                        (reportComponent === "finalize-report") ?
                            <Box sx={{
                                bgcolor: "#ffffff",
                                overflowY: "auto",
                                pb: "10px",
                                borderRadius: "6px",
                                boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
                                // padding: "0 20px",

                            }} >
                                <Box sx={{
                                    bgcolor: colors?.secondary,
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    position: "sticky",
                                    width: "100%",
                                    top: 0,
                                    left: 0,
                                    padding: " 10px 10px",

                                }} >
                                    <Typography className="text-white " sx={{ fontSize: "18px" }} >
                                        Kolabrya's Analysis
                                    </Typography>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <Typography color={'white'}>
                                            Refresh Kolabrya when switching cases or changing files

                                        </Typography>
                                        <Tooltip title="Clear">
                                            <RestartAltIcon onClick={() => deleteChat()} fontSize="large" sx={{ color: "#ffffff", cursor: "pointer" }} />
                                        </Tooltip>
                                    </Box>
                                </Box>
                                <Box ref={chatContainerRef} sx={{ height: "65vh", overflowY: "scroll", padding: 2, pt: 0 }} >
                                    {deleteChatLoader ? <Loader /> : <>
                                        {chatData?.length ? chatData?.map((data: any) => {
                                            return (
                                                <div className="mt-2 " key={data.id}>
                                                    {/* <p className="text-base font-medium">
                                    <span className="font-semiisCanceld">You</span> <br />
                                    {data?.question}
                                </p> */}

                                                    <Box sx={{ padding: "12px", background: "#CED1D830", borderRadius: "8px" }} >
                                                        <Box component={"span"} sx={{ color: "#0A5FFF", fontWeight: "600" }} className="font-semiisCanceld"> {userName?.split("@")[0] || "You"} </Box> <br />
                                                        <Typography fontWeight={"500"} mt="20px" >
                                                            {data?.userQuery}
                                                        </Typography>
                                                    </Box>
                                                    {/* <p className="text-sm mt-2 [&_ul]:!list-disc  [&_ul]:!list-inside">
                                    <span className="font-semiisCanceld">Response</span> <br />

                                    <ReactMarkdown >

                                        {data?.answer?.replace(/"/g, "")?.replace(/\\n/g, "\n")}

                                    </ReactMarkdown>

                                </p> */}
                                                    <Box sx={{ padding: "12px", background: "#EEF4FF", borderRadius: "8px" }} className="text-sm mt-2 [&_ul]:!list-disc  [&_ul]:!list-inside bg-slate-600 ">
                                                        <Box component={"span"} sx={{ color: "#000", fontWeight: "600" }} className="font-semiisCanceld" >Kolabrya</Box> <br />
                                                        {/* <Box mt={"20px"}> */}
                                                        <ReactMarkdown className={"mt-5"} >
                                                            {data?.answer?.replace(/"/g, "")?.replace(/\\n/g, "\n")}
                                                        </ReactMarkdown>
                                                        {/* </Box> */}
                                                        <Stack mt={2} direction={"row"} justifyContent={"end"} gap="5px">
                                                            {data?.caseDetails?.length ? <CopyToClipboard text={data?.answer?.replace(/\\n/g, "\n")}
                                                                onCopy={() => toast.success("Analysis copied successfully")}>
                                                                <button className="bg-[#0090FF] text-center text-white p-1 px-2 rounded-md">Copy</button>
                                                            </CopyToClipboard> : null}
                                                            {data?.caseDetails?.length ?
                                                                <button onClick={() => {
                                                                    setShowSaveResponse(true)
                                                                    setResponseData(data)
                                                                }
                                                                } className="bg-[#0090FF] text-center text-white p-1 px-2 rounded-md">Save</button>
                                                                : null}
                                                            {/* <Tooltip onClick={() => {
                                                        setShowSaveResponse(true)
                                                        setResponseData(data)
                                                    }
                                                    } title="Save Response" >
                                                        <SaveOutlinedIcon sx={{ cursor: "pointer", mt: -0.2 }} htmlColor={data?.like == 1 ? "green" : "#0A5FFF"} />
                                                    </Tooltip>
                                                    <CopyToClipboard text={data?.answer?.replace(/\\n/g, "\n")}
                                                        onCopy={() => toast.success("Analysis copied successfully")}>
                                                        <Tooltip title="Copy" >
                                                            <ContentCopyIcon sx={{ cursor: "pointer" }} fontSize="small" htmlColor={data?.like == 1 ? "green" : "#0A5FFF"} />
                                                        </Tooltip>
                                                    </CopyToClipboard> */}
                                                            {/* <Tooltip title="Like" >
                                                        <ThumbUpOutlinedIcon sx={{ cursor: "pointer" }} fontSize="small" htmlColor="#0A5FFF" />
                                                    </Tooltip>
                                                    <Tooltip title="Dislike" >
                                                        <ThumbDownOutlinedIcon sx={{ cursor: "pointer" }} fontSize="small" htmlColor="#0A5FFF" />
                                                    </Tooltip>
                                                    <Tooltip title="Feedback" >
                                                        <FeedbackOutlinedIcon onClick={() => setFeedbackModalState(true)} sx={{ cursor: "pointer" }} fontSize="small" htmlColor="#0A5FFF" />
                                                    </Tooltip> */}
                                                        </Stack>
                                                    </Box>
                                                </div>
                                            );
                                        }) : null}

                                        {buttonDisable ?
                                            <Box ref={loadingRef}
                                                // sx={{ padding: "15px", pt: "0px", }}
                                                sx={{ pt: "10px" }}
                                            >
                                                <Typography sx={{ fontSize: 16, color: 'black' }}> Kolabrya is proofreading your report…</Typography>
                                                <ProgressBar triggerFalse={() => setResetTrigger(false)} resetTrigger={resetTrigger} />
                                            </Box>

                                            : ""}
                                    </>}

                                </Box>
                                {continousChat ?
                                    <div className="p-3 mt-auto">
                                        <Input
                                            placeholder="You can improve the result by providing additional instruction .."
                                            disabled={buttonDisable}
                                            multiline
                                            maxRows={5}
                                            sx={{ border: "2px solid #0090FF" }}
                                            value={question}  // Display the current input value
                                            onChange={(e) => setQuestion(e.target.value)}
                                            onKeyPress={(e) => handleKeyPress(e, sendingfinalizeResponse)}
                                            className="w-full bg-[#fff] outline-none"
                                            endAdornment={
                                                <ArrowForwardIcon
                                                    onClick={sendingfinalizeResponse}
                                                    fontSize="medium"
                                                    sx={{ color: "#0090FF", cursor: "pointer" }}
                                                />
                                            }
                                        />
                                        {/* <input className="border w-full p-3"/>  */}
                                    </div>

                                    : ""}
                            </Box>
                            :
                            reportComponent === "redline-report" ?
                                <Box sx={{
                                    bgcolor: "#ffffff",
                                    overflowY: "auto",
                                    pb: "10px",
                                    borderRadius: "6px",
                                    boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
                                    // padding: "0 20px",

                                }} >
                                    <Box sx={{
                                        bgcolor: colors?.secondary,
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        position: "sticky",
                                        width: "100%",
                                        top: 0,
                                        left: 0,
                                        padding: " 10px 10px",
                                        // mb: "25px"
                                    }} >
                                        <Typography className="text-white " sx={{ fontSize: "18px" }} >
                                            Kolabrya's Redline
                                        </Typography>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>

                                            <Tooltip title="Clear">
                                                <RestartAltIcon onClick={() => deleteRedlineChat(true)} fontSize="large" sx={{ color: "#ffffff", cursor: "pointer" }} />
                                            </Tooltip>
                                        </Box>
                                    </Box>
                                    {deleteChatLoader ? <Loader /> :
                                        <Box sx={{ padding: 2 }}>
                                            {chatData?.length ? (
                                                chatData.map((data: any) => {
                                                    return (
                                                        <Box className="flex justify-between ">
                                                            <p className="text-xs bg-[#DCF2FF] w-[72%] p-5 m-0">
                                                                <UserInput userInput={data?.response ? JSON.parse(data.response)?.RedlinedText : ""} />
                                                            </p>
                                                            {data?.response ? JSON.parse(data?.response)?.Comments ? <div className="w-[25%] shadow-sm  rounded-md">
                                                                <p className={`text-xs w-full rounded-t-md text-white p-1 m-0`} style={{ backgroundColor: colors.secondary }}>
                                                                    Kolabrya Comments
                                                                </p>
                                                                <div className="text-xs flex-1 p-2 m-0  rounded-b-md">
                                                                    <p className="text-xs">  <UserInput userInput={data?.response ? JSON.parse(data?.response)?.Comments : ""} /></p>
                                                                    <p className="text-xs  mt-0">{data?.progress}</p> {/* Set mt-0 to remove gap */}
                                                                </div>
                                                            </div> : null : null}


                                                        </Box>
                                                    );
                                                })
                                            ) : null}
                                        </Box>






                                    }
                                    <Box className='px-3'>
                                        {buttonDisable && firstLoader ?
                                            <Box ref={loadingRef} >
                                                <Typography sx={{ fontSize: 16, color: 'black' }}>Kolabrya is redlining the report…</Typography>
                                                <ProgressBar />
                                            </Box>

                                            : buttonDisable ?
                                                <Box ref={loadingRef} className=" text-black bg-[#ebebeb] p-4 rounded-lg ">
                                                    <p className="dots">
                                                        <span><FaCircle size={"3px"} /></span>
                                                        <span><FaCircle size={"3px"} /></span>
                                                        <span><FaCircle size={"3px"} /></span>
                                                        <span><FaCircle size={"3px"} /></span>
                                                    </p>
                                                </Box>

                                                : null}
                                    </Box>
                                </Box> : null
                    )

                }


                <FeedbackModal open={FeedbackModalState} setOpen={() => { setFeedbackModalState(!FeedbackModalState) }} />

                <Snackbar
                    autoHideDuration={5000}
                    className="flex justify-end w-[80%]"
                    open={Boolean(textErr)}>
                    <Alert sx={{ fontSize: "24px", alignItems: "center" }} severity={textErr ? "error" : "info"}>
                        {textErr}
                    </Alert>
                </Snackbar>

            </Box >
            {showUploadCase ? <UploadFileCase deleteSaveChat={deleteSaveChat} showOldUi={true} removeSaveLibraryFile={removeSaveLibraryFile} saveResponseName={saveResponseName} saveLibrary={caseFromSaveLibrary} reportComponent={reportComponent} removeLibrary={removeLibraryFile} buttonDisable={buttonDisable} removeFile={removeFile} transcript={transcript} handleFileChange={handleFileChange} handleButtonClick={handleButtonClick} fileInputRef={fileInputRef} onClose={() => setShowUploadCase(false)} libraryName={libraryName} library={caseFromLibrary} /> : null
            }
            {/* {showUploadCase ? <UploadFileCase reportComponent={reportComponent === "finalize-report" ? "finalize-report" : ""} removeLibrary={removeLibraryFile} buttonDisable={buttonDisable} removeFile={removeFile} transcript={transcript} handleFileChange={handleFileChange} handleButtonClick={handleButtonClick} fileInputRef={fileInputRef} onClose={() => setShowUploadCase(false)} libraryName={libraryName} library={caseFromLibrary} /> : null} */}
            {
                showSaveResponse ? <SaveResponse onClose={() => {
                    setResponseData({})
                    setShowSaveResponse(false)
                }} rowDetail={responseData} /> : null
            }
            {/* <AgentAi/> */}
        </>
    );
};

export default ReportAssistant;