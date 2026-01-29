import { Box, Button, FormControl, FormControlLabel, Input, ListItemText, Menu, MenuItem, Radio, RadioGroup, Stack, Tooltip, Typography } from "@mui/material"
import { useNavigate } from "@reach/router"
import { DashboardLayout } from "layout"
import CloseIcon from '@mui/icons-material/Close';
import { useEffect, useRef, useState } from "react"
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import routes from "router/routes"
import UploadFileCase from "pages/document-assistant/selectFile";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { removeTranscriptFile, setAudioCase, setLibraryCase, setSaveResponse, setTranscript } from "store/slices/file-slice";
import { toast } from "react-toastify";
import { concate_status, continous_summary_status, delete_loader_status } from "store/slices/user-slice";
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { RoomService } from "services/roomservice";
import { FaArrowRight, FaCircle } from "react-icons/fa";
import { RefObject } from "@fullcalendar/core/preact";
import { HttpService } from "services/httpservice";
import { FieldValues, set, useForm } from "react-hook-form";
import { EmploymentLawProps, ResponseForm, WorkplaceInvestigationProps } from "types/form.types";
import ReactMarkdown from 'react-markdown';
import '../../components/common/AgentAi/style.css'
import ProgressBar from "components/common/progressBar";
import { LibraryItem } from "utils/interfaces";
import AudioRecorder from "components/voice-recorder";
import StepComponent from "components/common/StepComponent";
import SaveResponse from "components/saveResponse";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, IBorderOptions, BorderStyle } from 'docx';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Loader from "components/common/Loader/loader";
import CopyToClipboard from "react-copy-to-clipboard";
import TextTyper from "components/common/TextTyper/text-typer";
import ToggleComponent from "components/common/ToggleComponent/toggle-component";
import colors from "styles/color";
import rehypeRaw from "rehype-raw";
import { marked } from "marked";
import { projectName } from "utils/functions";
import { useSelector } from "react-redux";
import { RootState } from "store/store";
import { fetchCaseDetails } from "store/slices/caseFileSlice";
let isCancel = false
let errorHandling = false

interface ChatPrompt {
    key: string;
    value: string;
    display: string;
}
interface ChatData {
    [key: string]: {
        data?: {
            message: string;
            response: string;
            progress: string;
            status: number;
            caseDetails: any[];
        }[],
        state: string;
    };
}
interface fileArray {
    fileName: string,
    fileUuid: string,
}
const SummaryAnalysis: React.FC<WorkplaceInvestigationProps> = ({ changeComponent, isWorkPlace, currentComponent, showOldUi }) => {
    const [showUploadCase, setShowUploadCase] = useState(false);
    const { caseFile, caseDocument, caseLoading, error } = useSelector((state: RootState) => state.fileCase);
    const [caseFiles, setCaseFiles] = useState<fileArray[]>()
    const [textSteaming, setTextStreaming] = useState(false);
    const { continousSummaryChat, email: userName, deleteChatLoader, caseUuid, caseName } = useAppSelector((state) => state?.userReducer?.value)
    const [firstLoader, setFirstLoader] = useState(false)
    const [buttonDisable, setButtonDisable] = useState(false);
    const loadingRef: RefObject<HTMLDivElement> = useRef(null);
    const [previousFileUuid, setPreviousUuid] = useState('')
    const [chatData, setChatData] = useState<any>([]);
    const [streamingText, setStreamingText] = useState(false)
    const dispatch = useAppDispatch();
    const [summaryPrompt, setSummaryPrompt] = useState<any>([])
    const [question, setQuestion] = useState("");
    const [continousText, setContinousText] = useState("");
    const [concateQuestion, setConcateQuestion] = useState<string | null>(null);
    const [selectedValue, setSelectedValue] = useState<string | null>(null);
    const libraryName = useAppSelector(state => state.files.libraryCase);
    const [showSaveResponse, setShowSaveResponse] = useState(false);
    const [responseData, setResponseData] = useState([]);
    const chatContainerRef = useRef<HTMLDivElement | null>(null);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedFiles, setSelectedFiles] = useState<fileArray[]>([]);
    const getFile = async (caseuuid: string) => {
        await dispatch(fetchCaseDetails({ caseUuid: caseuuid, cases: true })); // ✅ proper key
    };


    // 🛑 Ensure Redux updates before setting state
    useEffect(() => {
        if (caseFile) {
            setCaseFiles(caseFile);
            // setCaseDoc(caseDocument);
        }
    }, [caseFile]);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };
    const allowedFileTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    const getMimeTypeFromFileName = (fileName: string): string => {
        const extension = fileName.split('.').pop()?.toLowerCase();
        switch (extension) {
            case 'pdf':
                return 'application/pdf';
            case 'docx':
                return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
            default:
                return 'unknown';
        }
    };


    const handleSelectFile = async (file: fileArray) => {
        const mimeType = getMimeTypeFromFileName(file.fileName);

        if (!allowedFileTypes.includes(mimeType)) {
            toast.error('Only PDF or DOCX files are allowed.');
            return;
        }

        const isAlreadySelected = selectedFiles.some(f => f.fileUuid === file.fileUuid);

        // Limit number of files
        if (selectedFiles.length > 0 && !isAlreadySelected) {
            toast.error(`You can upload a maximum of ${maxFiles} file.`);
            return;
        }

        // If switching file, delete chat
        if (previousFileUuid && previousFileUuid !== file.fileUuid) {
            await deleteChat();
        }

        // Toggle selection
        const newSelectedFiles = isAlreadySelected ? [] : [file];
        setSelectedFiles(newSelectedFiles);
        console.log({ previousFileUuid });

        // setPreviousUuid(isAlreadySelected ? '' : file.fileUuid);
        setPreviousUuid(file.fileUuid);

        // Update Redux
        if (newSelectedFiles.length === 0) {
            const updatedLibrary = libraryName.filter((lib: any) => lib.caseUuid !== caseUuid);
            dispatch(setLibraryCase(updatedLibrary));
        } else {
            const newObj = {
                caseName,
                caseUuid,
                caseDetails: newSelectedFiles.map(f => ({
                    fileName: f.fileName,
                    fileUuid: f.fileUuid,
                })),
            };

            const updatedLibrary = libraryName.some((lib: any) => lib.caseUuid === caseUuid)
                ? libraryName.map((lib: any) => (lib.caseUuid === caseUuid ? newObj : lib))
                : [...libraryName, newObj];

            dispatch(setLibraryCase(updatedLibrary));
        }

        handleClose();
    };





    const transcript = useAppSelector(state => state.files.transcript);
    const navigate = useNavigate();
    const [selection, setSelection] = useState<[number, number][]>([]);

    const messages = [
        'Reading the transcript',
        'Processing the transcript',
        'Finishing the processing'

    ];

    const [index, setIndex] = useState(0);
    const [dots, setDots] = useState("");
    const { handleSubmit, control, reset } = useForm({
        mode: "onTouched",
    });
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    // const [interviewee, setInterviewee] = useState("")
    // const [interviewer, setInterviewer] = useState("")

    const [filename, setFilename] = useState("");
    const [defaulyChatPrompts, setdefaulyChatPrompts] = useState<ChatPrompt[]>()
    const maxFiles = 1;
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatData]);
    useEffect(() => {
        const messageInterval = setInterval(() => {
            setIndex((prevIndex) => {
                return (prevIndex + 1) % messages.length; // Loop back to 0
            });
        }, 60000); // 60 seconds

        return () => clearInterval(messageInterval);
    }, [messages.length]);

    useEffect(() => {
        if (buttonDisable) {
            setIndex(0);
        }
    }, [buttonDisable]);

    // Animate the dots (typing effect)
    useEffect(() => {
        const dotInterval = setInterval(() => {
            setDots((prev) => (prev.length < 3 ? prev + "." : ""));
        }, 500);

        return () => clearInterval(dotInterval);
    }, []);
    useEffect(() => {
        dispatch(setTranscript([]))
        dispatch(setLibraryCase([]))
        dispatch(setSaveResponse([]))
        dispatch(setAudioCase([]))
        setStreamingText(false)
        dispatch(continous_summary_status(false))
        RoomService.GetSummaryPrompts().then((response) => {



            setdefaulyChatPrompts(JSON.parse(response?.data?.body[0].prompt))
        }).catch((err) => {

        });

    }, []);

    const handleCopy = async (rawMarkdownText: string) => {
        if (!navigator.clipboard || !navigator.clipboard.write) {
            toast.error("Clipboard access not available or denied.");
            console.error("Clipboard API not supported or write method unavailable.");
            return;
        }

        try {
            const markdownText = rawMarkdownText ? rawMarkdownText.replace(/\\n/g, "\n") : '';

            const htmlText = await marked.parse(markdownText, { breaks: true, gfm: true });

            let plainTextStripped = '';
            if (typeof document !== 'undefined') { // Check if document is available (for SSR safety, though unlikely needed here)
                const tempElement = document.createElement('div');
                tempElement.innerHTML = htmlText;
                plainTextStripped = tempElement.textContent || tempElement.innerText || '';
                plainTextStripped = plainTextStripped.trim().replace(/\n{3,}/g, '\n\n'); // Replace 3+ newlines with 2
            } else {
                plainTextStripped = markdownText; // Use original markdown as fallback plain text
                console.warn("Document not available for HTML stripping, using original Markdown for plain text.")
            }
            const textBlob = new Blob([plainTextStripped], { type: 'text/plain' }); // Use stripped text
            const htmlBlob = new Blob([htmlText], { type: 'text/html' });      // Use generated HTML

            const clipboardItem = new ClipboardItem({
                'text/plain': textBlob,
                'text/html': htmlBlob,
            });

            await navigator.clipboard.write([clipboardItem]);

            toast.success("Formatted response copied!");

        } catch (err) {
            console.error('Failed to copy formatted text: ', err);
            const fallbackText = rawMarkdownText ? rawMarkdownText.replace(/\\n/g, "\n") : '';
            try {
                await navigator.clipboard.writeText(fallbackText);
                toast.warn("Copied as plain text (formatting failed).");
            } catch (fallbackErr) {
                console.error('Fallback plain text copy failed: ', fallbackErr);
                toast.error("Failed to copy response.");
            }
        }
    };
    const handleButtonClick = () => {

        fileInputRef?.current?.click();

    };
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
    const removeFile = (index: number) => {
        dispatch(removeTranscriptFile(index))
        setFilename("");
    }
    const handleKeyPress = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            sendingResponse()
        }
    };
    const sendingResponse = async (reWriteUuid?: string): Promise<void> => {

        setButtonDisable(true);
        let isCancel = false; // Ensure this variable is defined within the function scope

        try {
            // If reWriteUuid is present, directly handle form data without checking validity
            if (reWriteUuid) {
                await handleFormData(reWriteUuid);
            } else {
                // If reWriteUuid is not provided, check for validity and handle form data
                const isValid = handleInvalidInput();
                if (isValid) {
                    await handleFormData();
                }
            }
        } catch (error) {
            console.error("Error sending response:", error);
        } finally {
            setButtonDisable(false); // Reset loader state after completion
        }
    };


    const scrollToLoadingSection = () => {
        setTimeout(() => {
            if (loadingRef.current) {
                loadingRef.current.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    }
    let myArray: string[] = ['ali', 'ahmed', 'saim'];
    while (myArray.includes('ahmed')) {
        myArray.pop()
    }



    const handleFormData = async (reWriteUuid?: string) => {
        let formData = new FormData();
        let formObject = {};
        setButtonDisable(true);
        setQuestion('');
        setContinousText('');
        scrollToLoadingSection();
        if (reWriteUuid) {
            formData.append("reWriteUuid", reWriteUuid);
            formData.append("improve", 'true');
            formData.append("prompt", "improve")


        }
        else {
            const selectedQuestion = concateQuestion || question || continousText;



            // if (selection?.length && !continousSummaryChat) {
            // if (selection?.length) {
            //     formData.append("prompt", JSON.stringify(selection))

            // }
            if (libraryName?.length) {
                formObject = {
                    "userQuery": question,
                    "prompt": JSON.stringify(selection),
                    "caseData": libraryName[0],

                }
            }
            // const questionText = buildQuestionText(formData) || '';
            // formData.append('question', questionText);
            // formData.append("intervieweeName", interviewee)
            // formData.append("interviewerName", interviewer)

            // formData.append('botId', 'fb9c9ffb-d208-47e3-8115-df4de55cb54c');
            // formData.append('documentAssistant', 'true');
            // setQuestion('');
            // setContinousText('')
            // if (continousSummaryChat) {
            //     formData.append('combineResponse', "true")
            // }

            // if (transcript?.length && !continousSummaryChat) {
            //     Array.from(transcript).forEach(transcript => {
            //         transcript && formData.append('addReport', transcript);
            //     });
            //     // } else if (!continousSummaryChat && libraryName?.length) {
            // } else if (libraryName?.length) {
            //     formData.append("caseData", JSON.stringify(libraryName[0]));
            //     // formData.append("context" , )
            //     formData.append("caseFile", "true");
            // }
        }


        try {
            if (reWriteUuid) {
                await handleFormSubmission(formData, reWriteUuid);
            }
            else {
                await handleFormSubmission(formObject, reWriteUuid);
            }
        } catch (err: any) {


            // handleSubmissionError(err);
            // sendingResponse()

        }
    };
    useEffect(() => {
        if (selectedValue === null) {
            setConcateQuestion(null);
        } else if (selectedValue && question && continousText) {
            setConcateQuestion(`${selectedValue} And ${question} And ${continousText}`);
        } else if (selectedValue && continousText) {
            setConcateQuestion(`${selectedValue} And ${continousText}`);
        } else if (selectedValue && question) {
            setConcateQuestion(`${selectedValue} And ${question}`);
        } else if (selectedValue && (!question || !continousText)) {
            setConcateQuestion(selectedValue);
        }


    }, [question, selectedValue, continousText]);
    const buildQuestionText = (formData: FormData) => {
        const transcriptArray = Array.from(transcript || []);
        const libraryNameArray = Array.from(libraryName || []);

        const transcriptNames = transcriptArray?.map(item => item?.name).join(', ');
        const libraryNames = libraryNameArray[0]?.caseDetails?.map(e => e?.fileName).filter(Boolean).join(', ');

        const selectedQuestion = concateQuestion || question || continousText;
        // const matchingPrompts = defaulyChatPrompts
        //     ?.filter((e: ChatPrompt) => (selectedQuestion?.includes(e?.detail)))


        if (question || continousText) {
            formData.append("userQuery", question || continousText)
        }

        // if (matchingPrompts?.length) {
        //     const prompt = matchingPrompts[0]?.prompt;
        //     if (question && continousText) {
        //         formData.append("userQuery", `${prompt} And ${question} And ${continousText}`);
        //     } else if (question) {
        //         formData.append("userQuery", `${prompt} And ${question}`);
        //     } else if (continousText) {
        //         formData.append("userQuery", `${prompt} And ${continousText}`);
        //     } else {
        //         formData.append("userQuery", prompt || selectedQuestion);
        //     }
        // } else {
        //     formData.append("userQuery", selectedQuestion);
        // }


        // if (transcriptNames?.length) {
        //     formData.append("kolabryaPrompt", `Given the uploaded document of ${transcriptNames}`)
        // }
        // if (libraryName?.length && !continousText) {
        //     const caseSummary = libraryName[0]?.caseSummary ? `Context: "${libraryName[0]?.caseSummary}." ` : '';
        //     return `${caseSummary} Given the uploaded document of ${libraryNames ? ', ' + libraryNames : ''}, ${selectedQuestion}`;
        // }



        return selectedQuestion;
    };





    const handleFormSubmission = async (formData: FormData | {}, reWriteUuid?: string) => {
        try {
            if (transcript?.length || libraryName?.length) {
                // setIsFileDisabled(true);
            }
            const response = await HttpService.CoreApiPost(`report/generate`, formData);

            // Check if response.data.response.body is NOT an empty object
            const body = response?.data?.body;
            const isBodyEmpty = body && Object.keys(body).length === 0 && body.constructor === Object;

            if (!isBodyEmpty) {
                await handleResponse(response, reWriteUuid);
            }
            else {
                toast.error("The selected file format is not supported. Try uploading a valid file.")
            }

        } catch (error: any) {

            handleSubmissionError(error)


        }
    };
    const gettingSideBarPrompt = async () => {
        try {
            const response = await HttpService.CoreApiGet('users/getPromptByType/42');
            console.log(JSON.parse(response?.data?.body[0]?.prompt));
            const data = JSON.parse(response?.data?.body[0]?.prompt);
            const defaultSelection = data.map((item: any, index: number) => [(index), (item.options[0]?.value)]);
            setSelection(defaultSelection)
            console.log({ defaultSelection });

            setSummaryPrompt(data)

        } catch (error) {

        }
    }
    const scrollToBottom = () => {
        if (chatContainerRef.current) {
            const lastMessage = chatContainerRef.current.lastElementChild;
            if (lastMessage) {
                lastMessage.scrollIntoView({ behavior: "smooth" });
            }
        }
    };
    const onSubmit = (data: FieldValues) => {
        // Yahan sirf data process karein
        // Sending response without reWriteUuid
        sendingResponse();
    };
    const handleResponse = async (response: any, reWriteUuid?: string) => {
        const checkStatus = async () => {
            try {
                dispatch(concate_status(true));
                const getResponse = await HttpService.CoreApiGet(`case/${caseUuid}/report/${response?.data?.body?.requestUuid}`);
                return getResponse?.data?.body; // Ensure this matches the expected structure
            } catch (err: any) {
                handleSubmissionError(err);
                return null; // Return null on error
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

                    // If status === 0, show loader and keep retrying every 15 seconds
                    if (statusData?.status === 0) {
                        // setFirstLoader(true);        // Keep loader active
                        setStreamingText(true);      // Optional: show streaming UI
                        scrollToLoadingSection();    // Scroll to loading area if needed

                        await waitForDelay(15000);   // Wait 15 seconds
                        if (!isCancel) {
                            await retry();           // Retry again
                        }
                        return;
                    }

                    // ✅ If status is no longer 0, treat as complete and update data
                    // setFirstLoader(false);
                    setStreamingText(false);
                    setChatData(statusData);
                    setTextStreaming(true)      // Set full response directly or extract what you need
                    scrollToBottom();
                    setButtonDisable(false);
                    getData();
                    setSelectedValue(null);
                    dispatch(continous_summary_status(true));
                } catch (err: any) {
                    console.error('Error checking status:', err?.message);
                }
            }
        };


        await retry(); // Start the retry logic
    };




    useEffect(() => {
        if (caseUuid) {
            getFile(caseUuid);
            getData()
        }
    }, [caseUuid])

    const handleInvalidInput = () => {
        console.log("Library Case at submit:", libraryName);

        if (!(selection?.length) && !continousSummaryChat) {
            toast.error('Please select an option');
            return false;
            // } else if (!transcript?.length && !libraryName?.length) {

        } else if (!question) {
            toast.error('Please enter your question');
            return false;
        }

        else if (!libraryName?.length) {
            toast.error('Kindly attach a file');
            return false;
        }
        // } else if (continousSummaryChat && !continousText) {
        //     toast.error('Please enter a question');
        //     return false;
        // }
        return true;
    };



    const getData = async () => {
        try {
            const response = await HttpService.CoreApiGet(`report/${caseUuid}`)



            setChatData(response?.data?.body);
            if (response?.data?.body?.length) {
                setPreviousUuid(response?.data?.body[0]?.fileUuid)
            }
            scrollToBottom()
        } catch (error) {

        }
    }

    const handleSubmissionError = (error: any) => {

        if (error?.response?.data?.body?.retry) {
            errorHandling = true
            sendingResponse();
            // setResetTrigger(true)
            setButtonDisable(true);

            getData();

            // toast.info(error?.response?.data?.message)

        }
        else {
            errorHandling = false
            setButtonDisable(false);

            getData();

            toast.error(error?.response?.data?.message)
        }


    };


    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {

        dispatch(concate_status(false));
        const fileList = (event.target as HTMLInputElement).files;

        if (fileList) {
            let error = false;
            if (fileList.length + (transcript ? transcript.length : 0) > maxFiles) {
                error = true;
                toast.error(`You can upload a maximum of ${maxFiles} file.`)

            } else {
                let fileArr = [...transcript]
                Array.from(fileList).forEach(selectedFile => {
                    if (selectedFile) {
                        const allowedFileTypes = [
                            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                            'application/pdf'
                        ];

                        if (allowedFileTypes.includes(selectedFile.type)) {
                            fileArr.push(selectedFile);
                            // Optionally set the file name or perform additional actions
                            // setFileName(selectedFile.name);
                        } else {
                            error = true;
                            toast.error('Only .docx and .pdf files are accepted. Please upload a valid .docx or .pdf file.');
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
    const caseFromLibrary = async (
        caseName: string,
        caseUuid: string,
        caseSummary: string,
        fileName: string,
        fileUuid: string
    ) => {

        // Checking the file extension
        const allowedExtensions = ["pdf", "doc", "docx"];

        const fileExtension = fileName.split(".").pop()?.toLowerCase();

        if (!allowedExtensions.includes(fileExtension!)) {
            toast.error("Only PDF and Word files (DOC, DOCX) are allowed.");

            return;
        }

        dispatch(concate_status(false));

        if (libraryName.length < 1 || caseUuid === libraryName[0]?.caseUuid) {
            const totalCaseDetailsCount = libraryName.reduce(
                (total, item) => total + item.caseDetails.length,
                0
            );
            if (totalCaseDetailsCount >= maxFiles) {
                toast.error(`You can upload a maximum of ${maxFiles} file in total.`);
                return;
            }

            let existingIndex = libraryName.findIndex(
                (item) => item.caseUuid === caseUuid || item.caseName === caseName
            );
            if (existingIndex !== -1) {
                let updatedLibrary = [...libraryName];
                let libItem = { ...updatedLibrary[existingIndex] };
                let caseDetailsCount = libItem.caseDetails.length;

                if (caseDetailsCount < 10) {
                    let tempUpdatedCase = [...libItem.caseDetails];
                    tempUpdatedCase.push({ fileName, fileUuid });

                    libItem = { ...libItem, caseDetails: tempUpdatedCase };
                    updatedLibrary[existingIndex] = libItem;

                    dispatch(setLibraryCase(updatedLibrary));
                } else {
                    toast.error(`You can upload a maximum of ${maxFiles} file in total.`);
                }
            } else if (libraryName.length < 10) {
                const newObj: LibraryItem = {
                    caseName,
                    caseUuid,
                    caseSummary,
                    caseDetails: [
                        {
                            fileName,
                            fileUuid,
                        },
                    ],
                };
                dispatch(setLibraryCase([...libraryName, newObj]));
            } else {
                toast.error(`You can upload a maximum of ${maxFiles} file in total.`);
            }
        } else {
            toast.error("Only 1 Case At A Time");
        }
    };

    const handleDoubleClick = () => {

        setSelectedValue(null);
    };
    const settingRecordQuestion = (value: string) => {
        setQuestion(value)
    }
    const getSelectedValue = (index: number) => {
        const found = selection.find(([i]) => (i) === (index));
        return found?.[1] ?? (summaryPrompt[index]?.options[0]?.value);
    };
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedValue(event.target.value || '');
    };
    const deleteChat = async () => {
        try {
            dispatch(delete_loader_status(true))
            const response = await HttpService.CoreApiGet(`report/clear`);

            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            getData();
            dispatch(delete_loader_status(false))
            setButtonDisable(false);
            setFirstLoader(false);
            dispatch(setTranscript([]));
            setSelectedFiles([])
            dispatch(setLibraryCase([]));
            dispatch(continous_summary_status(false));
            setFilename("");


            // Optionally, you can handle the response here if needed
        } catch (err) {
            console.error("Error deleting chat:", err);
            // Handle the error appropriately, e.g., show a notification or message
        }
    };


    const showResponseClick = (data: any) => {
        setShowSaveResponse(true)
        setResponseData(data)
    }
    const dataKeys = Object.keys(chatData);
    useEffect(() => {
        gettingSideBarPrompt()
    }, [])
    const handlePromptChange = (index: number, selectedValue: number) => {
        setSelection((prev) =>
            prev.map(([i, val]) => (i === (index) ? [(i), (selectedValue)] : [(i), (val)]))
        );
    };
    function parseInlineFormatting(text: string) {
        const elements = [];
        let currentText = "";
        let isBold = false;
        let isItalic = false;

        for (let i = 0; i < text.length; i++) {
            const char = text[i];

            if (char === '*' && text[i + 1] === '*') {
                // Bold
                if (currentText) {
                    elements.push(new TextRun({ text: currentText, bold: isBold, italics: isItalic }));
                    currentText = "";
                }
                isBold = !isBold;
                i++; // Skip the second *
            } else if (char === '_' && text[i + 1] === '_') {
                // Italic
                if (currentText) {
                    elements.push(new TextRun({ text: currentText, bold: isBold, italics: isItalic }));
                    currentText = "";
                }
                isItalic = !isItalic;
                i++; // Skip the second _
            } else if (char === '^') {
                // Superscript
                if (currentText) {
                    elements.push(new TextRun({ text: currentText, bold: isBold, italics: isItalic }));
                    currentText = "";
                }
                let j = i + 1;
                while (j < text.length && text[j] !== '^') {
                    currentText += text[j];
                    j++;
                }
                elements.push(new TextRun({ text: currentText, superScript: true, bold: isBold, italics: isItalic }));
                currentText = "";
                i = j; // Skip the superscripted text and the closing ^

            }
            else if (char === '`') {
                if (currentText) {
                    elements.push(new TextRun({ text: currentText, bold: isBold, italics: isItalic }));
                    currentText = "";
                }
                let j = i + 1;
                while (j < text.length && text[j] !== '`') {
                    currentText += text[j];
                    j++;
                }
                elements.push(new TextRun({
                    text: currentText, bold: isBold, italics: isItalic, font: {
                        name: "Courier New",
                    },
                }));
                currentText = "";
                i = j;

            }
            else {
                currentText += char;
            }
        }

        if (currentText) {
            elements.push(new TextRun({ text: currentText, bold: isBold, italics: isItalic }));
        }

        return elements;
    }
    const handleDownload = async (markdownText: string) => {
        try {
            const lines = markdownText.split('\n');
            const docxContent = [];

            for (const line of lines) {
                if (line.startsWith('# ')) {
                    docxContent.push(new Paragraph({
                        children: [new TextRun({ text: line.substring(2), bold: true })],
                        heading: HeadingLevel.HEADING_1,
                    }));
                } else if (line.startsWith('## ')) {
                    docxContent.push(new Paragraph({
                        children: [new TextRun({ text: line.substring(3), bold: true })],
                        heading: HeadingLevel.HEADING_2,
                    }));
                } else if (line.startsWith('### ')) {
                    docxContent.push(new Paragraph({
                        children: [new TextRun({ text: line.substring(4), bold: true })],
                        heading: HeadingLevel.HEADING_3,
                    }));
                } else if (line.startsWith('- ')) {
                    docxContent.push(new Paragraph({
                        children: [new TextRun(line.substring(2))],
                        bullet: { level: 0 },
                    }));
                } else if (/^\d+\.\s/.test(line)) {
                    docxContent.push(new Paragraph({
                        children: [new TextRun(line.replace(/^\d+\.\s/, ''))],
                        numbering: { reference: 'my-numbered-list', level: 0 },
                    }));
                } else if (line.startsWith('---')) {
                    const border: IBorderOptions = {
                        color: '000000',
                        space: 1,
                        size: 6,
                        style: BorderStyle.SINGLE,
                    };
                    docxContent.push(new Paragraph({
                        children: [new TextRun({ text: ' ', break: 1 })],
                        border: {
                            bottom: border,
                        },
                    }));
                } else {
                    // Handle inline formatting (bold, italic, superscript)
                    const paragraph = new Paragraph({
                        children: parseInlineFormatting(line),
                    });
                    docxContent.push(paragraph);
                }
            }

            const doc = new Document({
                sections: [{
                    children: docxContent,
                }],
                numbering: {
                    config: [{
                        reference: 'my-numbered-list',
                        levels: [{
                            level: 0,
                            format: 'decimal',
                            text: '%1.',
                            alignment: 'left'
                        }]
                    }]
                }
            });

            const blob = await Packer.toBlob(doc);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'download.docx';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

        } catch (error) {
            console.error("Error generating or downloading DOCX:", error);
            toast.error("Failed to download the document.");
        }
    };

    return (
        <>
            <Box sx={{
                display: "grid",
                gridTemplateColumns: "35% 64.5%",
                justifyContent: "space-between",
                gap: "8px",
                height: "85vh",
                alignItems: "",

                width: "100%",

            }}>

                <form onSubmit={handleSubmit(onSubmit)} className="" >
                    <FormControl sx={{
                        bgcolor: "#ffffff",
                        width: "100%",
                        height: "85vh",
                        overflowY: "scroll",
                        // padding: "15px",
                        borderRadius: "6px",
                        position: "relative",
                        boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px"
                    }}>
                        {
                            isWorkPlace ?
                                <ToggleComponent changeComponent={changeComponent} currentComponent={currentComponent} />
                                :
                                <Box className="rounded-tl-md rounded-tr-md flex justify-between" sx={{
                                    bgcolor: colors.secondary,
                                    position: "sticky",
                                    width: "100%",
                                    top: 0,
                                    left: 0,
                                    padding: currentComponent === "Document-Assistant" ? "10px" : "15px 10px ",
                                    mb: "15px",
                                    zIndex: 5,
                                    color: "white"
                                }}>
                                    Transcript Summary


                                </Box>

                        }


                        <Box >
                            {
                                isWorkPlace ?
                                    null

                                    :
                                    <StepComponent changeComponent={changeComponent} isWorkPlace={false} currentComponent={currentComponent} />

                            }
                            <Box paddingX={2}>
                                {caseUuid ? <>
                                    {/* <Autocomplete
                                                            multiple
                                                            options={caseFiles || []} // Backend se aane wala file list
                                                            getOptionLabel={(option) => option.fileName} // Dropdown me file name dikhana
                                                            value={selectedFiles}
                                                            onChange={(event, newValue) => {
                                                                setSelectedFiles(newValue);
                                
                                                                // ✅ Redux Payload Update
                                                                const newObj = {
                                                                    caseName,
                                                                    caseUuid,
                                                                    caseDetails: newValue.map(file => ({
                                                                        fileName: file.fileName,
                                                                        fileUuid: file.fileUuid,
                                                                    })),
                                                                };
                                                                dispatch(setLibraryCase([...libraryName, newObj]));
                                                            }}
                                                            renderInput={(params) => <TextField {...params} label="Select Files" variant="outlined" />}
                                                        /> */}

                                    <Button
                                        aria-controls="simple-menu"
                                        aria-haspopup="true"
                                        onClick={handleClick}
                                        sx={{
                                            display: "block",
                                            mx: "auto",
                                            color: "#fff",
                                            bgcolor: "#0090FF",
                                            mt: 1,
                                            '&:hover': {
                                                color: "#fff",
                                                bgcolor: "#0090FF",
                                                mt: 1,
                                            }
                                        }}
                                    >
                                        <FileUploadOutlinedIcon /> Select File(s)
                                    </Button>
                                    <Menu
                                        id="simple-menu"
                                        anchorEl={anchorEl}
                                        keepMounted
                                        open={Boolean(anchorEl)}
                                        onClose={handleClose}
                                    >
                                        {caseFiles?.map((file) => (
                                            <MenuItem
                                                key={file.fileUuid}
                                                onClick={() => handleSelectFile(file)}
                                                sx={{ bgcolor: selectedFiles.some(f => f.fileUuid === file.fileUuid) ? "#e6f4ff" : "transparent" }}
                                            >
                                                {/* <Checkbox
                                                                        checked={selectedFiles.some(f => f.fileUuid === file.fileUuid)}
                                                                    /> */}
                                                <ListItemText primary={file.fileName} />
                                            </MenuItem>
                                        ))}
                                    </Menu>



                                    <Box sx={{ mt: 2 }}>
                                        {selectedFiles.map((file, index) => (
                                            <Tooltip title={file.fileName} key={file.fileUuid}>
                                                <div
                                                    className='bg-[#e6f4ff] p-1 items-center mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between'
                                                    style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        border: '1px solid #0090FF',
                                                        // borderRadius: '16px',
                                                        padding: '4px 8px',
                                                        backgroundColor: '#e6f4ff',
                                                        color: '#000',
                                                        marginRight: '8px',
                                                        marginBottom: '8px',
                                                    }}
                                                >
                                                    <span className='text-[12px]'>
                                                        {file.fileName.length > 20 ? file.fileName.slice(0, 15) + '...' : file.fileName}
                                                    </span>
                                                    <CloseIcon
                                                        sx={{ fontSize: "12px", color: '#0090FF', marginLeft: '4px' }}
                                                        className="cursor-pointer"
                                                        onClick={() => handleSelectFile(file)}
                                                    />
                                                </div>
                                            </Tooltip>
                                        ))}
                                    </Box>

                                </> :
                                    <>
                                        <Box className="flex flex-col justify-center items-center">
                                            <p className="text-center mt-1 font-semibold">Select your transcript to summarize</p>
                                            <Button
                                                disabled={buttonDisable}
                                                className="!text-xs"
                                                onClick={() => setShowUploadCase(true)}
                                                sx={{
                                                    color: "#fff",
                                                    bgcolor: "#0090FF",
                                                    mt: 1,
                                                    '&:hover': {
                                                        bgcolor: "#0077cc"
                                                    }
                                                }}
                                            >
                                                <FileUploadOutlinedIcon />&nbsp;Select File
                                            </Button>
                                        </Box>

                                        {/* File Preview */}
                                        {libraryName?.length > 0 && (
                                            <Box className="flex gap-2 flex-wrap">
                                                {libraryName.map((item, index) => (
                                                    <Box key={index} className="flex flex-wrap gap-2 items-center">
                                                        {item?.caseDetails?.map((detail, detailIndex) => (
                                                            <p
                                                                key={detailIndex}
                                                                className='bg-[#e6f4ff] text-[10px] mt-2 border-[#0090FF] cursor-pointer rounded-md border px-2 py-1'
                                                            >
                                                                {detail?.fileName?.length > 20 ? detail.fileName.slice(0, 15) + '...' : detail.fileName}
                                                            </p>
                                                        ))}
                                                    </Box>
                                                ))}
                                            </Box>
                                        )}</>



                                }

                                <Box sx={{
                                    px: 1,
                                    // py: ,
                                    borderRadius: "6px",
                                    mt: 0.5,
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 2,
                                    position: 'relative'
                                }}>
                                    {/* Upload Section */}


                                    {/* Interviewee Input */}
                                    {/* <Box>
                                        <label><strong>1. Interviewee Name</strong></label>
                                        <input
                                            value={interviewee}
                                            onChange={(e) => setInterviewee(e.target.value)}
                                            className="w-full border-2 p-2 rounded-md mt-1"
                                            placeholder="Enter same name as transcript"
                                        />
                                    </Box> */}

                                    {/* Interviewer Input */}
                                    {/* <Box>
                                        <label><strong>2. Interviewer Name</strong></label>
                                        <input
                                            value={interviewer}
                                            onChange={(e) => setInterviewer(e.target.value)}
                                            className="w-full border-2 p-2 rounded-md mt-1"
                                            placeholder="Enter same name as transcript"
                                        />
                                    </Box> */}

                                    {/* Dynamic Summary Prompt Fields */}
                                    {summaryPrompt?.map((field: any, index: number) => (
                                        <Box key={index}>
                                            <label><strong>{field.name}</strong></label>
                                            <Box sx={{ mt: 1, ml: 1, display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>
                                                {field.type === 'radio' && field.options.map((opt: any, i: number) => (
                                                    <Box key={i} sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                                                        <input
                                                            type="radio"
                                                            name={`field-${index}`}
                                                            value={(opt.value)}
                                                            checked={getSelectedValue(index) === (opt.value)}
                                                            onChange={() => handlePromptChange(index, (opt.value))}
                                                            style={{ marginRight: 8 }}
                                                        />
                                                        <span>{opt.label}</span>
                                                    </Box>
                                                ))}

                                                {field.type === 'drop-down' && (
                                                    <select
                                                        value={getSelectedValue(index)}
                                                        onChange={(e) => handlePromptChange(index, Number(e.target.value))}
                                                        className="border-2 rounded-md w-1/2 p-2 mt-1"
                                                    >
                                                        {field.options.map((opt: any, i: number) => (
                                                            <option key={i} value={Number(opt.value)}>{opt.label}</option>
                                                        ))}
                                                    </select>
                                                )}
                                            </Box>
                                        </Box>
                                    ))}

                                    {/* Additional Instruction Area */}
                                    <Box>
                                        <label><strong>Additional Instruction</strong></label>
                                        <Box className="border border-[#0090ff] rounded-md px-2 py-2 mt-1">
                                            <textarea
                                                value={question}
                                                onChange={(e) => setQuestion(e.target.value)}
                                                onKeyPress={(e) => handleKeyPress(e)}
                                                name="question"
                                                placeholder="Enter your summary instructions (e.g., 'Summarize Sarah's statements')."
                                                rows={5}
                                                className="w-full outline-none mt-1"
                                            />

                                            <Box className='flex justify-end mt-2'>
                                                <AudioRecorder buttonDisable={buttonDisable} settingRecordQuestion={settingRecordQuestion} />
                                            </Box>
                                        </Box>
                                    </Box>

                                    {/* Submit Button */}
                                    {!buttonDisable && (
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                                            <button type="submit" className="ms-auto">
                                                <FaArrowRight className="h-[36px] w-[36px] me-1 text-[#0090FF]" />
                                            </button>
                                        </Box>
                                    )}
                                </Box>

                            </Box>


                        </Box>


                    </FormControl>
                </form>
                <Box sx={{
                    bgcolor: "#ffffff",
                    position: "relative",

                    overflowY: "auto",
                    pb: "10px",
                    borderRadius: "6px",
                    boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
                    // padding: "0 20px",

                }} >
                    <Box className="rounded-tl-md rounded-tr-md flex justify-between" sx={{
                        bgcolor: colors.secondary,
                        position: "sticky",
                        width: "100%",
                        top: 0,
                        left: 0,
                        padding: currentComponent === "Document-Assistant" ? "10px" : "15px 10px ",
                        mb: "15px",
                        zIndex: 5,
                        color: "white"
                    }} >
                        <Typography className="text-white "  >

                            Kolabrya's Summary

                        </Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            {/* <Typography color={'white'}>
                                Refresh Kolabrya when switching cases or changing files
                            </Typography> */}
                            <Tooltip title="Clear"  >
                                <RestartAltIcon
                                    onClick={deleteChat}
                                    fontSize="medium" sx={{ color: "#ffffff", cursor: "pointer" }} />
                            </Tooltip>
                        </Box>
                    </Box>
                    {/* <div>
                        <div>
                            <h1>Responses</h1>
                            {Object.keys(chatData).map((key: string) => (
                                <div key={key}>
                                    <h2>{key}</h2>
                                    {chatData['Response 1']?.map((item: any) => (
                                        <div key={item.reWriteUuid} style={{ marginBottom: '1rem' }}>
                                            <h3>Response ID: {item.reWriteUuid}</h3>
                                            <p>{item.response}</p>
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div> */}
                    <Box
                        ref={chatContainerRef}
                        sx={{
                            height: "70vh",
                            overflowY: "scroll",
                            paddingX: "10px",
                        }}
                    >
                        {deleteChatLoader ? (
                            <Loader />
                        ) : (
                            <Box

                                className={`${chatData?.length ? "bg-[#EEF4FF]" : "bg-white"} rounded-md`}
                                sx={{ px: 2, py: 2 }}
                            >

                                {chatData?.length
                                    ? chatData.map((e: any, i: number) => (
                                        <Box
                                            key={i}
                                            sx={{
                                                background: "#fff",
                                                mb: 3,
                                                p: 2,
                                                borderRadius: "10px",
                                                boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                                            }}
                                        >
                                            <Box component={"span"} sx={{ color: "#000", fontWeight: "600" }} className="font-semiisCanceld">
                                                {projectName}
                                            </Box>
                                            {(i === chatData?.length - 1) && textSteaming ? (
                                                <TextTyper
                                                    text={e?.response}
                                                    interval={1}
                                                    chatContainerRef={chatContainerRef}
                                                />
                                            ) : (
                                                <ReactMarkdown rehypePlugins={[rehypeRaw]}>
                                                    {
                                                        e?.response
                                                            ?.replace(/#{1,6}\s*(.*?)(?=\n\n|\n\n-)/g, "<b>$1</b>")
                                                            .replace(/\n{2,}-/g, '<br /><br /><span style="margin-right: 8px; color: #333;">&#8226;</span>')
                                                            .replace(/\n\*(?!\*)/g, '<br /><br /><span style="margin-right: 8px; color: #333;">&#8226;</span>')
                                                            .replace(/\n{2,}/g, "<br /><br />")
                                                            .replace(/\^([^\^]+)\^/g, "<sup>$1</sup>")
                                                            .replace(/---/g, '<hr style="height:2px; background-color:black; margin:12px 0;" />')
                                                    }

                                                </ReactMarkdown>
                                            )}


                                            <Stack direction="row" justifyContent="end" gap={1} mt={2}>

                                                <button
                                                    onClick={() => handleCopy(e?.response)}
                                                    disabled={buttonDisable || firstLoader}
                                                    className={`text-sm px-3 py-1 rounded-md text-white transition ${buttonDisable || firstLoader
                                                        ? "bg-gray-500 cursor-not-allowed"
                                                        : "bg-[#0090FF] hover:bg-[#007BDB] cursor-pointer"
                                                        }`}
                                                >
                                                    Copy
                                                </button>
                                                <button
                                                    onClick={() => handleDownload(e?.response)}
                                                    disabled={buttonDisable || firstLoader}
                                                    className={`text-sm px-3 py-1 rounded-md text-white transition ${buttonDisable || firstLoader
                                                        ? "bg-gray-500 cursor-not-allowed"
                                                        : "bg-[#0090FF] hover:bg-[#007BDB] cursor-pointer"
                                                        }`}
                                                >
                                                    Download
                                                </button>
                                            </Stack>
                                        </Box>
                                    ))
                                    : null}

                                {buttonDisable ? (
                                    <div ref={loadingRef} className="flex items-center  gap-3 mt-4 text-sm px-4 flex-1">
                                        <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                                            <div className="absolute w-full h-full animate-spin rounded-full border-2 border-t-transparent border-[#003864]" />
                                            <img src="/images/agent.png" alt="Loading..." className="w-10 h-10 slow-spin rounded-full" />
                                        </div>

                                        <p className="text-[#003864] font-mono text-left min-w-[200px] h-5">
                                            {messages[index]}
                                            <span className="inline-block w-[1.5ch] text-[#003864]">{dots}</span>
                                            {/* Reserve up to 3 dot width */}
                                        </p>
                                    </div>
                                    // <Box
                                    //     sx={{ px: 2, mt: continousSummaryChat ? "10px" : "" }}
                                    //     ref={loadingRef}
                                    // >
                                    //     <Typography sx={{ fontSize: 14, color: "black" }}>
                                    //         Kolabrya is analyzing your request…
                                    //     </Typography>
                                    //     <ProgressBar />
                                    // </Box>
                                ) : buttonDisable ? (
                                    <Box
                                        ref={loadingRef}
                                        sx={{
                                            background: "#EEF4FF",
                                            borderRadius: "12px",
                                        }}
                                        className="text-black p-4 rounded-lg mt-5"
                                    >
                                        <div className="flex space-x-2 items-center">
                                            {[...Array(4)].map((_, idx) => (
                                                <FaCircle key={idx} size="6px" className="animate-pulse" />
                                            ))}
                                        </div>
                                    </Box>
                                ) : null}
                            </Box>
                        )}
                    </Box>

                    {/* {continousSummaryChat ?
                        <div className="p-3 mt-auto">
                            <Input onKeyPress={handleKeyPress} multiline
                                maxRows={5} placeholder="You can improve the result by providing additional instruction .." disabled={buttonDisable || question ? true : false} sx={{ border: "2px solid #0090FF" }} value={continousText} onChange={(e) => setContinousText(e.target.value)} className="w-full bg-[#fff] outline-none " endAdornment={<div className="flex gap-3">

                                    {settingRecordQuestion ? <AudioRecorder buttonDisable={buttonDisable} settingRecordQuestion={settingRecordQuestion} /> : null}
                                    <ArrowForwardIcon className={`${!buttonDisable ? 'cursor-pointer text-[#0090ff]' : 'cursor-not-allowed text-[#939393]'}`} onClick={() => sendingResponse()} fontSize="medium" />
                                </div>} />
                            <input className="border w-full p-3"/> 
                        </div>

                        : ""} */}


                </Box>

            </Box >
            {showUploadCase ? <UploadFileCase showOldUi={!showOldUi} group={true} deleteChat={deleteChat} showLibrary={true} removeLibrary={removeLibraryFile} buttonDisable={buttonDisable} removeFile={removeFile} transcript={transcript} handleFileChange={handleFileChange} handleButtonClick={handleButtonClick} fileInputRef={fileInputRef} onClose={() => setShowUploadCase(false)} libraryName={libraryName} library={caseFromLibrary} /> : null}
            {
                showSaveResponse ? <SaveResponse onClose={() => {
                    setResponseData([])
                    setShowSaveResponse(false)
                }} rowDetail={responseData} /> : null
            }

        </>
    )
}
export default SummaryAnalysis;