import { Box, Button, CircularProgress, Divider, FormControl, FormControlLabel, Radio, RadioGroup, Tooltip, Typography } from "@mui/material"
import { DashboardLayout } from "layout"
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import React, { useEffect, useRef, useState } from "react"
import Research from "./component/research";
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { HttpService } from "services/httpservice";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import ReactMarkdown from 'react-markdown';
import ProgressBar from "components/common/progressBar";
import { toast } from "react-toastify";
import Analysis from "./component/analysis";
import UploadFileCase from "pages/document-assistant/selectFile";
import { removeTranscriptFile, setAudioCase, setLibraryCase, setTranscript } from "store/slices/file-slice";
import { concate_status, continous_status } from "store/slices/user-slice";
import { RoomService } from "services/roomservice";
import { handleImprovePrompt } from "utils/promptutlls";
import { FaArrowRight } from "react-icons/fa";
import Loader from "components/common/Loader/loader";
import AnalysisComponent from "components/common/AnalysisComponent/analysisComponentInsurance";
import SaveResponse from "components/saveResponse";
import { WorkplaceInvestigationProps } from "types/form.types";
import { CaseDetail, LibraryItem, SampleItem } from "utils/interfaces";
import AudioRecorder from "components/voice-recorder";
import StepComponent from "components/common/StepComponent";
import colors from "styles/color";

interface promptItem {
    prompt: string,
    detail: string,
}
interface promptItemAnalysis {
    prompt: string;
    details: string
}
interface stateItem {
    state: string
}

let isCancel = false;
let errorHandling = false;
let isErrorOccurred = false;
const EmploymentLaw: React.FC<WorkplaceInvestigationProps> = ({ changeComponent, isWorkPlace, currentComponent }) => {
    const [resetTrigger, setResetTrigger] = useState<boolean>(false);
    const [additionalText, setAdditonalText] = useState('');
    const [suggestedPrompt, setSuggestionPrompt] = useState([]);
    const [sampletranscript, setSampleTranscript] = useState<SampleItem[]>([]);
    const [component, setComponent] = useState("Analysis");
    const [statesName, setStatesName] = useState<stateItem[]>([]);
    const [selectedValue, setSelectedValue] = useState<string | null>(null);
    const [continousText, setContinousText] = useState("");
    const dispatch = useAppDispatch();
    const [deleting, setDeleting] = useState(false)
    const [stateName, setStateName] = useState('');
    const [stateLoading, setStateLoading] = useState(false);
    const [showUploadCase, setShowUploadCase] = useState(false);
    const [prompt, setPrompt] = useState<promptItem[]>([]);
    const [promptAnalysis, setPromptAnalysis] = useState<promptItemAnalysis[]>([]);
    const [question, setQuestion] = useState('');
    const [chatData, setChatData] = useState<any[]>([]);
    const [improveDisable, setImproveDisable] = useState(true);
    const [promptImproveLoading, setPromptImproveLoading] = useState(false);
    const [concateQuestion, setConcateQuestion] = useState<string | null>(null);
    const [filename, setFilename] = useState<string>("");
    const [fileName, setFileName] = useState<string>('');
    const [buttonDisable, setButtonDisable] = useState(false)
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const [filterList, setFilterList] = useState<any[]>([]);
    const loadingRef = useRef<HTMLDivElement>(null);
    const transcript = useAppSelector(state => state.files.transcript);
    const libraryName = useAppSelector(state => state.files.libraryCase);
    const [promptText, setPromptText] = useState("");
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [showSaveResponse, setShowSaveResponse] = useState(false);
    const [responseData, setResponseData] = useState({});
    const [matchingPrompt, setMatchingPrompt] = useState<string[]>([])
    const { concate_step } = useAppSelector(
        (state) => state?.userReducer?.value
    );
    const { email: userName } = useAppSelector(
        (state) => state?.userReducer?.value
    );

    const [defaulyChatPrompts, setdefaulyChatPrompts] = useState<promptItem[]>([])

    useEffect(() => {
        dispatch(setAudioCase([]))
        getData()
        RoomService.GetEmploymentChatPrompts().then((response) => {
            

            setdefaulyChatPrompts(JSON.parse(response.data.body[0].prompt))
        }).catch((err) => {
            
        });

    }, []);
    const handleDoubleClick = () => {

        setSelectedValue(null);
    };
    const improvePrompt = async () => {
        const selectedQuestion = concateQuestion || question || continousText;
        handleImprovePrompt(selectedQuestion, setPromptText, setPromptImproveLoading);
    };
    const showResponseClick = (data: any) => {
        setShowSaveResponse(true)
        setResponseData(data)
    }
    const gettingText = (e: React.ChangeEvent<HTMLInputElement>) => {
        setContinousText(e.target.value)

    }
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

        setImproveDisable(!(question || selectedValue || continousText));
    }, [question, selectedValue, continousText]);
    useEffect(() => {
        if (question) {
            const filtered = suggestedPrompt?.length && suggestedPrompt?.filter((e: any) => e?.userQuery?.includes(question));
            setFilterList(filtered || []);
        } else {
            setFilterList([]); // Clear filter list if question is empty
        }
    }, [question, suggestedPrompt]);


    const getDocumentPrompt = async () => {
        try {
            const response = await HttpService.CoreApiGet('access/get-users-prompts')
       
            setSuggestionPrompt(response?.data?.body)


        } catch (error) {

        }
    }
    const setSuggestedPrompt = (userQuery: string) => {
        setQuestion(userQuery);
        setFilterList([])
    }



    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedValue(event.target.value);
    };

    const getState = async (component: string) => {
        setStateLoading(true);
        try {
            const endpoint = component === 'Analysis' ? 'users/getPromptByType/7' : 'users/getPromptByType/4';
            const response = await HttpService.CoreApiGet(endpoint);

            // Safely parse the response if it exists and is in the expected format
            const prompt = response?.data?.body?.[0]?.prompt;
            if (prompt) {
                setStatesName(JSON.parse(prompt));
            } else {
                toast.error("Unexpected response format");
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setStateLoading(false);
        }
    };

    const getPrompts = async () => {
        setStateLoading(true)
        try {
            const response = await HttpService.CoreApiGet(`users/getPromptByType/8`)
           
            setPromptAnalysis(JSON.parse(response?.data?.body[0]?.prompt))
            // setStatesName(JSON.parse(response?.data?.body[0]?.prompt))
            // setStateLoading(false)
        } catch (error: any) {
            // setStateLoading(false)
            toast.error(error?.response?.data?.message || 'Something went wrong')
            // toast.error("Something went wrong")
        }

    }


    const handleButtonClick = () => {

        fileInputRef?.current?.click();
    };
    // useEffect(() => {
    //     getState(component);

    // }, [component])

    const settingRecordQuestion = (value: string) => {
        setQuestion(value)
    }
    const caseFromLibrary = (caseName: string, caseUuid: string, caseSummary: string, fileName: string, fileUuid: string) => {
        dispatch(continous_status(false));
        if (libraryName.length < 1 || caseUuid === libraryName[0]?.caseUuid) {
            const totalCaseDetailsCount = libraryName.reduce((total, item) => total + item.caseDetails.length, 0);
            if (totalCaseDetailsCount >= 10) {
                // Display an error message if total count exceeds 10
                toast.error("You can upload a maximum of 10 files in total.");
                return;
            }

            const existingIndex = libraryName.findIndex(item => (item.caseUuid === caseUuid || item.caseName === caseName));
            if (existingIndex !== -1) {

                let updatedLibrary = [...libraryName];
                let libItem = { ...updatedLibrary[existingIndex] };
                let caseDetailsCount = libItem.caseDetails.length;

                if (caseDetailsCount < 10) {
                    let tempUpdatedCase = [...libItem.caseDetails];
                    tempUpdatedCase.push({ fileName, fileUuid });

                    libItem = { ...libItem, caseDetails: tempUpdatedCase };
                    updatedLibrary[existingIndex] = libItem;

                    // setLibrary(updatedLibrary);
                    dispatch(setLibraryCase(updatedLibrary));
                }
                else {
                    toast.error("You can upload a maximum of 10 files for this case.");
                }
            } else if (libraryName.length < 10) {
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
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        // dispatch(continous_status(false));
        const fileList = (event.target as HTMLInputElement).files;

        if (fileList) {
            let error = false;
            if (fileList.length + (transcript ? transcript.length : 0) > 5) {
                error = true;
                toast.error('You can upload a maximum of 5 files.');

            } else {
                let fileArr = [...transcript]
                Array.from(fileList).forEach(selectedFile => {
                    if (selectedFile) {
                        const allowedFileTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'];

                        if (allowedFileTypes.includes(selectedFile.type)) {
                            setFileName(selectedFile.name);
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

    useEffect(() => {
        if (statesName?.length) {
            setStateName(statesName[0]?.state)
        }
    }, [statesName])

    const settingStateName = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setStateName(e.target.value)
    }
    const settingQuestion = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setQuestion(e.target.value)
    }
    const getPrompt = async () => {
        try {
            const endpoint = component === 'Analysis' ? 'users/getPromptByType/9' : 'users/getPromptByType/6';
            const response = await HttpService.CoreApiGet(endpoint)
            
            setPrompt(JSON.parse(response?.data?.body[0]?.prompt))
        } catch (error) {

        }
    }
    const getData = async () => {
        const response = await HttpService.CoreApiGet('access/get-all-titleXI-law/fb9c9ffb-d208-47e3-8115-df4de55cb54c')
     

        setChatData(response?.data?.body);
        scrollToBottom()
    }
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
    useEffect(() => {
        if (component === 'Analysis') {
            // getPrompts()

        }

        getPrompt()


    }, [component])
    const sendingResponse = async () => {
        if (question && stateName) {
            setButtonDisable(true);
            scrollToLoadingSection();

            // Show the loader
            try {
                const data = {
                    question: `${prompt[0]?.prompt}${stateName}${prompt[1]?.prompt}${question}`,
                    userQuery: matchingPrompt?.length ? matchingPrompt[0] : question
                };

                const response = await HttpService.CoreApiPost('access/research', data);


               
                const checkStatus = async () => {
                    

                    try {
                        const getResponse = await HttpService.CoreApiGet(`access/get-answer-research/${response?.data?.body?.threadId}`);
                        errorHandling = false;
                        return getResponse?.data?.body;
                    } catch (err: any) {
                        
                        return null;
                    }
                };

                const waitForDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

                const retry = async () => {
                    if (!isCancel) {
                        try {
                            const statusData = await checkStatus();

                            if (statusData && statusData.status === 0) {
                                await waitForDelay(10000); // wait for 10 seconds before retrying

                                if (!isCancel) {
                                    await retry();
                                }
                            } else {
                                if (!errorHandling) {
                            
                                    setButtonDisable(false);
                                    setChatData(statusData);
                                    scrollToBottom();
                                    setQuestion('');

                                }

                               
                            }
                        } catch (err: any) {
                            console.error("Error checking status:", err.message);
                        }
                    }
                };

                await retry();
              
            } catch (error) {
                console.error("Error sending response:", error);
            } finally {
                setButtonDisable(false); // Hide the loader
            }
        }
        else if (!question) {
            toast.error("Question is Required")
        }
        else if (!stateName) {
            toast.error("Jurisdiction is Required")
        }
    };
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
    }, []);
    const sendingIXInvestigationResponse = async () => {
        isCancel = false;

        setPromptText("");
        setImproveDisable(true);


        // Group conditions to ensure correct logical evaluation
        if ((question || concateQuestion || continousText) && transcript?.length > 0 || libraryName?.length > 0) {
            if (!isCancel) {
                await handleFormData();
            }
        } else {
            handleInvalidInput();
        }
    };


    const handleFormData = async () => {
     
        const selectedQuestion = concateQuestion || question || continousText;
        setButtonDisable(true);

        setContinousText('');
        scrollToLoadingSection();

        const formData = new FormData();

        const questionText = buildQuestionText(formData) || '';
        formData.append('question', questionText);



        if (sampletranscript?.length) {
            formData.append('sampleData', JSON.stringify(sampletranscript[0]));
        }

        formData.append('botId', 'fb9c9ffb-d208-47e3-8115-df4de55cb54c');


        setContinousText('')

        if (transcript?.length) {
            Array.from(transcript).forEach(transcript => {
                transcript && formData.append('transcript', transcript);

            });
            formData.append('empLawAnalysisAssist', 'false');
        } else {
            formData.append("data", JSON.stringify(libraryName[0]));
            // formData.append("context" , )
            formData.append('empLawAnalysisAssist', 'true');
        }


        try {
            await handleFormSubmission(formData);
        } catch (err: any) {


            handleSubmissionError(err);
            // sendingResponse()

        }
    };

    const buildQuestionText = (formData: FormData) => {
        const transcriptArray = Array.from(transcript || []);
        const libraryNameArray = Array.from(libraryName || []);

        const transcriptNames = transcriptArray?.map(item => item?.name).join(', ');
        const libraryNames = libraryNameArray[0]?.caseDetails?.map(e => e?.fileName).filter(Boolean).join(', ');

        const selectedQuestion = concateQuestion || question || continousText;
        const matchingPrompts = defaulyChatPrompts
            ?.filter((e: promptItem) => (selectedQuestion?.includes(e?.detail)))


        if (matchingPrompts?.length) {
            const prompt = matchingPrompts[0]?.prompt;
            if (question && continousText) {
                formData.append("userQuery", `${prompt} And ${question} And ${continousText}`);
            } else if (question) {
                formData.append("userQuery", `${prompt} And ${question}`);
            } else if (continousText) {
                formData.append("userQuery", `${prompt} And ${continousText}`);
            } else {
                formData.append("userQuery", prompt || selectedQuestion);
            }
        } else {
            formData.append("userQuery", selectedQuestion);
        }

        // setMatchingPrompt(matchingPrompts);
   



        if (((sampletranscript && sampletranscript.length)) && (transcript || (libraryName && libraryName.length))) {
            const additionaltext = additionalText ? `Additional requirements to follow for tone and style : ${additionalText}` : '';
            let sampleName = "";
            try {
                sampleName = sampletranscript[0]?.sampleDetails[0]?.fileName || "";
            } catch (error) {
                console.error("Error accessing fileName:", error);
            }
            if (transcript?.length && sampletranscript?.length) {
                return `Use the writing style of ${sampleName} to generate an answer to the user query for the given document of: ${transcriptNames}, User Query: ${selectedQuestion}. ${additionaltext}`;
            }
            if (libraryName?.length && sampletranscript?.length) {
                const caseSummary = libraryName[0]?.caseSummary ? `Context: ${libraryName[0]?.caseSummary}.` : '';
                return `${caseSummary} Use the writing style of ${sampleName} to generate an answer to the user query for the given document of: ${libraryNames ? ', ' + libraryNames : ''}, User Query: ${selectedQuestion}. ${additionaltext}`;
            }
        } else {
            if (transcript?.length && !continousText) {
                return `Given the uploaded document of ${transcriptNames}, ${selectedQuestion}`;
            }
            if (libraryName?.length && !continousText) {
                const caseSummary = libraryName[0]?.caseSummary ? `Context: "${libraryName[0]?.caseSummary}." ` : '';
                return `${caseSummary} Given the uploaded document of ${libraryNames ? ', ' + libraryNames : ''}, ${selectedQuestion}`;
            }
        }


        return selectedQuestion;
    };





    const handleFormSubmission = async (formData: FormData) => {
        try {
            if (transcript?.length || libraryName?.length) {
                // setIsFileDisabled(true);
            }
            const response = await HttpService.CoreApiPost('access/b5c7d2e1', formData);
            // setTesting(true);
            await handleResponse(response);
        } catch (error: any) {
          
            handleSubmissionError(error)


        }
    };

    const handleResponse = async (response: any) => {
        const checkStatus = async () => {
            try {
                dispatch(concate_status(true));
                const getResponse = await HttpService.CoreApiGet(`access/get-answer-titleXI-law/${response?.data?.body?.threadId}`);
                errorHandling = false

                return getResponse?.data?.body;

            } catch (err: any) {
                

                handleSubmissionError(err)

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
                            getDocumentPrompt()
                            setChatData(statusData);
                            scrollToBottom();
                            setButtonDisable(false);
                            setSelectedValue(null)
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

    const handleInvalidInput = () => {
        if (!question || !concateQuestion || !continousText) {
            toast.error('Please provide instructions to Kolabrya');
        } else if (!transcript?.length || !libraryName?.length) {
            toast.error('Kindly attach a file');
        }
    };


    const handleSubmissionError = (error: any) => {
      
        if (error?.response?.data?.body?.retry) {
            errorHandling = true
            sendingIXInvestigationResponse();
            setResetTrigger(true)
            setButtonDisable(true);
            // setIsFileDisabled(true);
            getData();
            // setIsSampleUploaded(true);
            toast.info(error?.response?.data?.message)

        }
        else {
            errorHandling = false
            setButtonDisable(false);
            // setIsFileDisabled(false);
            getData();
            // setIsSampleUploaded(false);
            toast.error(error?.response?.data?.message)
        }


    };


    const deleteChat = async () => {
        const response = await HttpService.CoreApiGet(`access/delete-thread/fb9c9ffb-d208-47e3-8115-df4de55cb54c`).then((success) => {
            dispatch(setTranscript([]))
            dispatch(setLibraryCase([]))
            getData()


        }).catch(
            (err) => {}
        )
    }
    useEffect(() => {
        getData()
    }, [])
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
    const removeFile = (index: number) => {
        dispatch(removeTranscriptFile(index))


        setFilename("");
    }
    const settingContinousQuestion = (value: string) => {
        setContinousText(value)
    }

    return (
        <>
            <Box sx={{
                display: "grid",
                gridTemplateColumns: "35% 64.5%",
                justifyContent: "space-between",
                gap: "8px",
                height: "85vh",
                alignItems: "",
                // mt: 2,
                width: "100%",
            }}>
                <Box
                    sx={{
                        bgcolor: "#ffffff",
                        width: "100%",
                        height: "85vh",
                        overflowY: "scroll",
                        // padding: "15px",
                        borderRadius: "6px",
                        position: "relative",
                        boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px"
                    }}
                >
                    <Box sx={{ bgcolor: "#fff" }}>
                        <Box className="rounded-tl-md rounded-tr-md " sx={{
                            bgcolor: colors.secondary,
                            position: "sticky",
                            width: "100%",
                            top: 0,
                            left: 0,
                            padding: " 12px 15px",
                            mb: "15px",
                            zIndex: 10
                        }}>
                            <p className="text-white  text-lg">Ask Kolabrya</p>
                        </Box>
                        <StepComponent isWorkPlace={false} currentComponent={currentComponent} changeComponent={changeComponent} />
                        {/* <Box className="flex justify-center pt-[10px]">
                            <Button
                                onClick={() => changeComponent('Title-IX')}
                                className="!rounded-full"
                                sx={{
                                    zIndex: 1,
                                    ml: -3,
                                    // mr: -3,
                                    boxShadow: 'rgba(100, 100, 111, 0.2) 0px 7px 29px 0px',
                                    color: "#fff", bgcolor: "#0090FF", px: 4, '&:hover': {
                                        color: "#fff",
                                        bgcolor: "#0090FF",
                                        // borderRadius: "30px",


                                        // mb: 1,   
                                    }
                                }}
                            >
                                Analysis
                            </Button>
                            <Button
                                onClick={() => changeComponent("Summary-Analysis")}
                                className="!rounded-full"
                                sx={{
                                    ml: -3,
                                    bgcolor: "#E2E2E2", px: 4, color: "#000", '&:hover': {
                                        color: "#000",
                                        bgcolor: "#E2E2E2",


                                        // borderRadius: "30px",

                                        // mb: 1,
                                    }
                                }}
                            >

                                Summary
                            </Button>
                        </Box> */}
                        {component === "Research" ?
                            <Research stateLoading={stateLoading} statesName={statesName} question={question} sendingResponse={sendingResponse} prompt={prompt} buttonDisable={buttonDisable} stateName={stateName} settingQuestion={settingQuestion} settingStateName={settingStateName} /> :
                            component === "Analysis" ?
                                <Box sx={{ padding: "15px" }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                                        </Box>
                                    </Box>
                                    <Box>
                                        <p className="text-center font-semibold mt-5">Select your case files to be analyzed:</p>
                                        <Button
                                            onClick={() => setShowUploadCase(true)}
                                            sx={{
                                                display: "block",
                                                mx: "auto",
                                                color: "#fff",
                                                bgcolor: "#0090FF",
                                                mt: 1,
                                                mb: 1,
                                                '&:hover': {
                                                    color: "#fff",
                                                    bgcolor: "#0090FF",
                                                }
                                            }}
                                        >
                                            <FileUploadOutlinedIcon /> Select File(s)
                                        </Button>
                                    </Box>
                                    <Box
                                        sx={{
                                            px: 1,
                                            borderRadius: "6px",
                                            mt: 1,
                                            gap: 2,
                                            display: "flex",
                                            flexDirection: "column",
                                            border: "1px solid #0090FF",
                                            padding: 2,
                                            position: 'relative',
                                        }}
                                    >
                                        <Box>
                                            <div className="mt-2">
                                                <textarea
                                                    disabled={buttonDisable || !!continousText}
                                                    value={question}
                                                    onChange={(e) => settingQuestion(e)}
                                                    name="question"
                                                    rows={5}
                                                    className="w-full outline-none rounded-md px-2 mt-1"
                                                    placeholder="Type or record your questions and instructions for Kolabrya to analyze your files..."
                                                ></textarea>
                                                {filterList?.length ? (
                                                    <div className="border shadow-md absolute top-16 h-[100px] overflow-y-scroll z-5 w-[90%] p-1">
                                                        {filterList.map((e: any) => (
                                                            <div
                                                                key={e.userQuery}
                                                                className="mt-1 hover:bg-[#EEF4FF] cursor-pointer p-1"
                                                                onClick={() => setSuggestedPrompt(e.userQuery)}
                                                            >
                                                                <p>{e.userQuery}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : null}
                                                <div className="flex justify-between items-center mt-2">
                                                    <div></div>
                                                    <button
                                                        onClick={improvePrompt}
                                                        disabled={improveDisable}
                                                        type="button"
                                                        className={`m-2 text-white p-2 text-[12px] rounded-md ${improveDisable ? "cursor-not-allowed bg-[#0090FF]" : "cursor-pointer bg-[#0090FF]"}`}
                                                    >
                                                        {promptImproveLoading ? "Improving..." : "Tips to improve analysis result"}
                                                    </button>
                                                    <AudioRecorder buttonDisable={buttonDisable} settingRecordQuestion={settingRecordQuestion} />
                                                </div>
                                                <div className="bg-[#EEF4FF] p-2">
                                                    {promptImproveLoading ? (
                                                        <Box
                                                            sx={{
                                                                display: "flex",
                                                                justifyContent: "center",
                                                                width: "100%",
                                                                padding: "16%",
                                                            }}
                                                        >
                                                            <CircularProgress size={50} />
                                                        </Box>
                                                    ) : (
                                                        <div>
                                                            {!promptText ? (
                                                                <p className="text-sm font-light">Tips to improve analysis result will appear here</p>
                                                            ) : (
                                                                <div>
                                                                    <ReactMarkdown>
                                                                        {promptText.replace(/\\n/g, "\n").replace("###", "h3")}
                                                                    </ReactMarkdown>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </Box>
                                        <Divider />
                                        <Box>
                                            <Typography fontWeight={600}>
                                                You can also select different options and ask Kolabrya to:
                                            </Typography>
                                            <FormControl sx={{ mt: 2 }} disabled={buttonDisable}>
                                                <RadioGroup
                                                    aria-labelledby="demo-radio-buttons-group-label"
                                                    name="radio-buttons-group"
                                                    value={selectedValue}
                                                    onChange={handleChange}  // Handle change event
                                                >
                                                    {defaulyChatPrompts?.map((option: promptItem, index: number) => (
                                                        <div className="flex items-center mt-3" key={index}>
                                                            <FormControlLabel
                                                                sx={{ fontWeight: 500, display: "flex" }}
                                                                value={option.detail}
                                                                control={<Radio />}
                                                                label={option.prompt}
                                                                onDoubleClick={handleDoubleClick}  // Handle double-click event
                                                            />
                                                        </div>
                                                    ))}
                                                </RadioGroup>
                                            </FormControl>
                                        </Box>
                                        {!buttonDisable ? (
                                            <button type="submit" className="ms-auto">
                                                <FaArrowRight onClick={sendingIXInvestigationResponse} className="h-[36px] w-[36px] me-1 text-[#0090FF]" />
                                            </button>
                                        ) : null}
                                    </Box>
                                </Box>
                                :
                                null
                        }

                    </Box>
                </Box>
                {component == "Research" ?
                    <Box sx={{
                        bgcolor: "#ffffff",
                        position: "relative",
                        overflowY: "auto",
                        pb: "10px",
                        borderRadius: "6px",
                        boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px"
                    }} >
                        <Box sx={{
                            bgcolor: colors.secondary,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            position: "sticky",
                            width: "100%",
                            top: 0,
                            left: 0,
                            padding: " 10px 15px",
                            mb: "25px"
                        }} >
                            <Typography className="text-white " sx={{ fontSize: "18px" }} >
                                Employment Law
                            </Typography>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                {/* <Typography color={'white'}>
                                    Refresh Kolabrya when switching cases
                                </Typography> */}
                                <Tooltip title="clean"  >
                                    <RestartAltIcon onClick={deleteChat} fontSize="large" sx={{ color: "#ffffff", cursor: "pointer" }} />
                                </Tooltip>
                            </Box>
                        </Box>
                        <Box ref={chatContainerRef} sx={{ height: "65vh", overflowY: "scroll" }}>
                            {chatData?.length ? chatData?.map((data: any) => {
                                return (
                                    <div className="mt-2 px-[25px]" key={data.id}>
                                        <Box sx={{ padding: "12px", background: "#CED1D830", borderRadius: "8px" }} >
                                            <Box component={"span"} sx={{ color: "#0A5FFF", fontWeight: "600" }} className="font-semiisCanceld"> {userName?.split("@")[0] || "You"} </Box> <br />
                                            <Typography fontWeight={"500"} mt="20px" >
                                                {data?.userQuery}
                                            </Typography>
                                        </Box>

                                        <Box sx={{ padding: "12px", background: "#EEF4FF", borderRadius: "8px" }} className="text-sm mt-2 [&_ul]:!list-disc  [&_ul]:!list-inside bg-slate-600 ">
                                            <Box component={"span"} sx={{ color: "#000", fontWeight: "600" }} className="font-semiisCanceld" >Kolabrya</Box> <br />
                                            {/* <Box mt={"20px"}> */}
                                            <ReactMarkdown className={"mt-5"} >
                                                {data?.answer?.replace(/\\n/g, "\n")}
                                            </ReactMarkdown>
                                            {/* </Box> */}

                                        </Box>
                                    </div>
                                );
                            }) : null}

                            {buttonDisable ?
                                <Box ref={loadingRef} sx={{ padding: "15px" }}>
                                    <Typography sx={{ fontSize: 16, color: 'black' }}>Kolabrya AI is analyzing your research question…</Typography>
                                    <ProgressBar />
                                </Box>

                                : ""}
                        </Box>


                    </Box> : component === 'Analysis' ?
                        <AnalysisComponent text="Refresh Kolabrya when switching cases or changing files" settingRecordQuestion={settingContinousQuestion} concate_step={concate_step} question={question} onSubmit={sendingIXInvestigationResponse} gettingText={gettingText} continousText={continousText} triggerChanging={() => setResetTrigger(false)} showResponse={showResponseClick} chatData={chatData} resetTrigger={resetTrigger} buttonDisable={buttonDisable} loadingRef={loadingRef} deleteChat={() => deleteChat()} name="Kolabrya's Analysis" chatContainerRef={chatContainerRef} />
                        //  <Box sx={{
                        //     bgcolor: "#ffffff",
                        //     overflowY: "auto",
                        //     pb: "10px",
                        //     borderRadius: "6px",
                        //     boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
                        //     // padding: "0 20px",

                        // }} >
                        //     <Box sx={{
                        //         bgcolor: "#003864",
                        //         display: "flex",
                        //         justifyContent: "space-between",
                        //         alignItems: "center",
                        //         position: "sticky",
                        //         width: "100%",
                        //         top: 0,
                        //         left: 0,
                        //         padding: " 10px 10px",
                        //         mb: "25px"
                        //     }} >
                        //         <Typography className="text-white " sx={{ fontSize: "18px" }} >
                        //             Kolabrya’s Analysis
                        //         </Typography>
                        //         <Box sx={{display:"flex",alignItems : "center" , gap : 1}}>
                        //       <Typography color={'white'}>
                        //         Refresh Kolabrya when switching cases
                        //         </Typography>
                        //         <Tooltip title="clean">
                        //             <RestartAltIcon onClick={() => deleteChat()} fontSize="large" sx={{ color: "#ffffff", cursor: "pointer" }} />
                        //         </Tooltip>
                        //         </Box>
                        //     </Box>
                        //     <Box ref={chatContainerRef} sx={{ height: "65vh", overflowY: "scroll", padding: 2, pt: 0 }} >
                        //         {deleting ? <Loader /> : <>
                        //             {chatData?.length ? chatData?.map((data: any) => {
                        //                 return (
                        //                     <div className="mt-2 " key={data.id}>
                        //                         {/* <p className="text-base font-medium">
                        //                 <span className="font-semiisCanceld">You</span> <br />
                        //                 {data?.question}
                        //             </p> */}

                        //                         <Box sx={{ padding: "12px", background: "#CED1D830", borderRadius: "8px" }} >
                        //                             <Box component={"span"} sx={{ color: "#0A5FFF", fontWeight: "600" }} className="font-semiisCanceld"> {userName?.split("@")[0] || "You"} </Box> <br />
                        //                             <Typography fontWeight={"500"} mt="20px" >
                        //                                 {data?.userQuery}
                        //                             </Typography>
                        //                         </Box>
                        //                         {/* <p className="text-sm mt-2 [&_ul]:!list-disc  [&_ul]:!list-inside">
                        //                 <span className="font-semiisCanceld">Response</span> <br />

                        //                 <ReactMarkdown >

                        //                     {data?.answer?.replace(/"/g, "")?.replace(/\\n/g, "\n")}

                        //                 </ReactMarkdown>

                        //             </p> */}
                        //                         <Box sx={{ padding: "12px", background: "#EEF4FF", borderRadius: "8px" }} className="text-sm mt-2 [&_ul]:!list-disc  [&_ul]:!list-inside bg-slate-600 ">
                        //                             <Box component={"span"} sx={{ color: "#000", fontWeight: "600" }} className="font-semiisCanceld" >Kolabrya</Box> <br />
                        //                             {/* <Box mt={"20px"}> */}
                        //                             <ReactMarkdown className={"mt-5"} >
                        //                                 {data?.answer?.replace(/"/g, "")?.replace(/\\n/g, "\n")}
                        //                             </ReactMarkdown>
                        //                             {/* </Box> */}


                        //                         </Box>
                        //                     </div>
                        //                 );
                        //             }) : null}

                        //             {buttonDisable ?
                        //                 <Box ref={loadingRef}
                        //                     // sx={{ padding: "15px", pt: "0px", }}
                        //                     sx={{ pt: "10px" }}
                        //                 >
                        //                     <Typography sx={{ fontSize: 16, color: 'black' }}> Kolabrya is proofreading your report…</Typography>
                        //                     <ProgressBar triggerFalse={() => setResetTrigger(false)} resetTrigger={resetTrigger} />
                        //                 </Box>

                        //                 : ""}
                        //         </>}

                        //     </Box>

                        // </Box>
                        : null}

            </Box>
            {showUploadCase ? <UploadFileCase handleFileChange={handleFileChange} handleButtonClick={handleButtonClick} fileInputRef={fileInputRef} onClose={() => setShowUploadCase(false)} removeFile={removeFile} removeLibrary={removeLibraryFile} buttonDisable={buttonDisable} transcript={transcript} libraryName={libraryName} library={caseFromLibrary} /> : null}
            {showSaveResponse ? <SaveResponse onClose={() => {
                setResponseData({})
                setShowSaveResponse(false)
            }} rowDetail={responseData} /> : null}
        </>
    )
}
export default EmploymentLaw;