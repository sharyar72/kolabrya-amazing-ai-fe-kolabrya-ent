import { Box, Button, CircularProgress, Divider, FormControl, FormControlLabel, Input, ListItemText, Menu, MenuItem, Radio, RadioGroup, Tooltip, Typography } from "@mui/material";
import AudioRecorder from "components/voice-recorder";
import { RefObject, useEffect, useRef, useState } from "react";
import { FaArrowRight } from "react-icons/fa";
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import ReactMarkdown from 'react-markdown';
import { HttpService } from "services/httpservice";
import { handleKeyPress, projectName } from "utils/functions";
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import FileName from "./file-name";

import { isBoolean } from "util";
import { useSelector } from "react-redux";
import { RootState } from "store/store";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { setLibraryCase } from "store/slices/file-slice";
import CloseIcon from '@mui/icons-material/Close';
import { useParams } from "@reach/router";
import { ChatPrompt, LibraryItem } from "utils/interfaces";
import { DashboardLayout } from "layout";
import DocumentNavbar from "layout/CaseLibraryDashboard";
import { GetDashboardMenuItems, GetMenuItems } from "components/Menu-Items/menu-items";
import DashboardLayoutCard from "../DashboardLayoutCard/dashboard-layout-cards";
import { FieldValues } from "react-hook-form";
import { toast } from "react-toastify";
import { RoomService } from "services/roomservice";
import { concate_status, delete_loader_status } from "store/slices/user-slice";
import ProgressBar from "../progressBar";
import UserInput from "components/userInput/userInput";
import rehypeRaw from "rehype-raw";
import TextTyper from "../TextTyper/text-typer";
import { fetchCaseDetails } from "store/slices/caseFileSlice";
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import colors from 'styles/color';

import { Document, Packer, Paragraph, TextRun, HeadingLevel, IBorderOptions, BorderStyle } from 'docx';
interface CaseVisualProps {

}
const CaseVisual: React.FC<CaseVisualProps> = ({ }) => {
    const { email: userName, deleteChatLoader, concate_step } = useAppSelector(
        (state) => state?.userReducer?.value
    );
    const [streamingText, setStreamingText] = useState(false)
    const [defaulyChatPrompts, setdefaulyChatPrompts] = useState<ChatPrompt[]>([])
    const [resetTrigger, setResetTrigger] = useState<boolean>(false);
    const loadingRef = useRef<HTMLDivElement>(null);
    const [showUploadCase, setShowUploadCase] = useState(false)
    const [showDropDown, setShowDropDown] = useState(true);
    const fileLimit: any = import.meta.env.VITE_FILE_LIMIT;
    const { caseuuid } = useParams();
    const [continousText, setContinousText] = useState('')
    const [chatData, setChatData] = useState([]);
    const [suggestedPrompt, setSuggestionPrompt] = useState([])
    const [filterList, setFilterList] = useState([]);
    const [question, setQuestion] = useState<HTMLInputElement | HTMLTextAreaElement | string>();
    const [retryCount, setRetryCount] = useState(0);

    const retryCountRef = useRef(retryCount);
    const [buttonDisable, setButtonDisable] = useState(false);
    const [selectedValue, setSelectedValue] = useState<string | null>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [selectedFiles, setSelectedFiles] = useState<fileArray[]>([]);
    const [caseFiles, setCaseFiles] = useState<fileArray[]>()
    const { caseFile, caseDocument, caseLoading, error, } = useSelector((state: RootState) => state.fileCase);
    const [caseDoc, setCaseDoc] = useState<any>()
    const [caseName, setCaseName] = useState("");
    const [previousUuid, setPreviousUuid] = useState('');
    // const setSuggestedPrompt = (userQuery: string) => {
    //     gettingQuestion(userQuery);
    //     setFilterList([])
    // }

    const settingRecordQuestion = (value: string) => {
        setContinousText(value)
    }
    const handleDoubleClick = () => {

        setSelectedValue(null);
    };

    useEffect(() => {
        dispatch(fetchCaseDetails({ caseUuid: caseuuid }));
    }, [caseuuid])
    const downloadDocx = (contentString: string) => {

        const source = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset="utf-8"></head><body>${contentString}</body></html>`;

        const blob = new Blob(['\ufeff', source], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "exported.doc";
        link.click();
        URL.revokeObjectURL(url);

    };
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
                    caseSummary, // Conditionally add caseSummary if showOldUi is true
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
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedValue(event.target.value || '');
    };
    const getDocumentPrompt = async () => {
        try {
            const response = await HttpService.CoreApiGet('access/get-users-prompts')

            setSuggestionPrompt(response?.data?.body)


        } catch (error) {

        }
    }

    useEffect(() => {
        if (question) {
            const filtered = suggestedPrompt?.length && suggestedPrompt?.filter((e: any) => e?.userQuery?.includes(question));
            setFilterList(filtered || []);
        } else {
            setFilterList([]);
        }

    }, [question, suggestedPrompt]);
    useEffect(() => {
        getDocumentPrompt()
    }, [chatData])


    interface fileArray {
        fileName: string,
        fileUuid: string,
    }
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const { closeSideBar } = useAppSelector(
        (state) => state?.userReducer?.value
    );
    const [caseUuid, setCaseUuid] = useState("");
    const libraryName = useAppSelector(state => state.files.libraryCase);

    const handleClose = () => {
        setAnchorEl(null);
    };
    const handleSelectAll = () => {
        if (selectedFiles.length === caseFiles?.length) {
            // Agar sab pehle se selected hain to clear kar do
            setSelectedFiles([]);
            dispatch(setLibraryCase([]));
        } else {
            // Sab select kar lo
            setSelectedFiles(caseFiles || []);

            const newObj = {
                caseName,
                caseUuid,
                caseDetails: caseFiles?.map(file => ({
                    fileName: file.fileName,
                    fileUuid: file.fileUuid,
                })),
            };

            const updatedLibrary = libraryName.some(lib => lib.caseUuid === caseUuid)
                ? libraryName.map(lib => lib.caseUuid === caseUuid ? newObj : lib)
                : [...libraryName, newObj];

            dispatch(setLibraryCase(updatedLibrary));
        }
    };

    const handleSelectFile = (file: fileArray) => {
        const isSelected = selectedFiles.some(f => f.fileUuid === file.fileUuid);
        const newSelectedFiles = isSelected
            ? selectedFiles.filter(f => f.fileUuid !== file.fileUuid)
            : [...selectedFiles, file];

        setSelectedFiles(newSelectedFiles);

        if (newSelectedFiles.length === 0) {
            dispatch(setLibraryCase([])); // Ya null, jo bhi tumhara default state ho
            return;
        }

        const newObj = {
            caseName,
            caseUuid,
            caseDetails: newSelectedFiles.map(file => ({
                fileName: file.fileName,
                fileUuid: file.fileUuid,
            })),
        };

        const updatedLibrary = libraryName.some(lib => lib.caseUuid === caseUuid)
            ? libraryName.map(lib => lib.caseUuid === caseUuid ? newObj : lib)
            : [...libraryName, newObj];

        dispatch(setLibraryCase(updatedLibrary));
    };

    // ✅ `caseDoc` se `caseName` aur `caseUuid` extract karna
    useEffect(() => {
        if (caseDoc) {
            setCaseName(caseDoc.caseName);
            setCaseUuid(caseDoc.caseUuid);
        }
    }, [caseDoc]);

    // 🛑 Ensure Redux updates before setting state
    useEffect(() => {
        if (caseFile && caseDocument) {
            setCaseFiles(caseFile);
            setCaseDoc(caseDocument);
        }
    }, [caseFile, caseDocument]);
    const triggerChanging = () => setResetTrigger(false)

    const dispatch = useAppDispatch()

    const onSubmit = () => {


        sendingResponse();
    };

    const deleteChat = () => {
        const endPoint = "visuals/clear";
        dispatch(delete_loader_status(true))


        HttpService.CoreApiGet(endPoint).then((success) => {

            getData();
            dispatch(setLibraryCase([]));
            setSelectedFiles([])
            setButtonDisable(false);

            dispatch(concate_status(false));

        }).catch((err) => {
            console.error(err); // Handle error appropriately
        }).finally(() => {
            dispatch(delete_loader_status(false))
        });
    };
    const handleInvalidInput = (): boolean => {
        const isFileAttached = !!(libraryName?.length) && !!selectedFiles?.length;

        // Error messages
        const EMPTY_INSTRUCTION_MESSAGE = 'Please provide instructions to Kolabrya';
        const NO_FILE_ATTACHED_MESSAGE = 'Kindly attach a file';

        let isValid = true;

        if (!isFileAttached) {  // Fixed: Checking if no file is attached
            toast.error(NO_FILE_ATTACHED_MESSAGE);
            isValid = false;
        }

        if (!continousText && !question && !selectedValue) {  // Fixed: Checking if both are empty
            toast.error(EMPTY_INSTRUCTION_MESSAGE);
            isValid = false;
        }

        return isValid;
    };
    const scrollToLoadingSection = () => {
        setTimeout(() => {
            if (loadingRef.current) {
                loadingRef.current.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);

    }
    const sendingResponse = async () => {
        try {
            setErrorMessage("");
            const isValid = handleInvalidInput()
            if (isValid) {
                await handleFormData();
            }

        } catch (error) {
            // Handle errors here, e.g., display an error message to the user
            setErrorMessage("An error occurred. Please try again later.");
            console.error(error);
        }
    };
    const waitForDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
    const handleFormData = async () => {


        setButtonDisable(true);
        setQuestion('');
        setContinousText('');
        scrollToLoadingSection();

        try {
            let payload: any = null;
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
            let endPoint = 'visuals/generate'
            let payload = formData;
            // Make the API call
            const response = await HttpService.CoreApiPost(endPoint, payload);
            dispatch(concate_status(true));
            await handleResponse(response);

        } catch (error: any) {
            handleSubmissionError(error);
        }
    };
    const handleResponse = async (response: any) => {
        const checkStatus = async (): Promise<any> => {
            try {
                setButtonDisable(true); // Start loader here
                const endpoint = `visuals/${response?.data?.body?.requestUuid}`


                const getResponse = await HttpService.CoreApiGet(endpoint);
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

                    await waitForDelay(15000); // 15-second delay 
                    await retry(); // Recursive call

                } else {


                    await setChatData(statusData);
                    setStreamingText(true);
                    setPreviousUuid(statusData?.[0]?.caseDetails?.[0]?.caseUuid);
                    scrollToBottom();
                    setSelectedValue(null);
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
    const handleSubmissionError = async (error: any) => {


        let errorHandling = false;

        // Use the ref value to check the current retry count
        if (error?.response?.data?.body?.retry && retryCountRef.current < 2) {

            sendingResponse()

            // Ensure this is handled correctly if it's an async function
            setResetTrigger(true);
            setButtonDisable(true);

            toast.info(error?.response?.data?.message);
        } else if (error?.response?.data?.body?.retry) {


            // setErrorMessage("Please refresh your browser, re-upload the files, and try running the analysis again.");
            setTimeout(() => setErrorMessage(""), 20000);

            setButtonDisable(false);

            setRetryCount(0)
            toast.error(error?.response?.data?.message);
            getData();





        }
        else {
            errorHandling = false;
            setButtonDisable(false);

            setRetryCount(0);
            if (!error?.response?.data?.body?.retry) {
                toast.error(error?.response?.data?.message);
            }

            getData();
        }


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
            let response = await RoomService.visualFormattingResponse(caseuuid);
            setChatData(response?.data?.body);
            setPreviousUuid(response?.data?.body[0]?.caseDetails[0]?.caseUuid);
            scrollToBottom();
        } catch (error) {

        }
    }
    useEffect(() => {
        const timer = setTimeout(scrollToBottom, 100);
        return () => clearTimeout(timer);
    }, [chatData]);
    useEffect(() => {
        RoomService.GetChatPrompts('case-visualizer').then((response) => {


            setdefaulyChatPrompts(JSON.parse(response.data.body[0].prompt))
        }).catch((err) => {

        })
        dispatch(concate_status(false));
    }, [])
    useEffect(() => {
        getData();
        setStreamingText(false)
        dispatch(setLibraryCase([]))
    }, [])
    const LayoutComponent = caseuuid ? DocumentNavbar : DashboardLayout;
    const menuItems = caseuuid ? GetDashboardMenuItems(caseuuid) : GetMenuItems();
    return (
        <LayoutComponent menuItems={menuItems}
        >
            {/* <DashboardLayoutCard buttonContent={<Tooltip title="Clear">
                <RestartAltIcon onClick={deleteChat} fontSize="large" sx={{ color: "#ffffff", cursor: "pointer" }} />
            </Tooltip>} padding={10} title="Case Visualizer"> */}
            {/* Main Container */}
            <Box className="rounded-md h-full flex flex-col">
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
                    {/* LEFT COLUMN */}
                    <Box className='w-full h-full  flex flex-col  bg-[#ffffff]  rounded-md shadow-lg'>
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

                            Case Visualizer

                            {/* <Box>
                                {buttonContent ? buttonContent : null}
                            </Box> */}
                        </Box>
                        <Box sx={{ height: "75vh", overflowY: "auto", p: 2 }}>
                            <Typography variant="body1" className="text-center font-semibold text-[#333] mt-2">
                                Select your case files to be visualized
                            </Typography>

                            {caseuuid ? (
                                <>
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
                                        <FileUploadOutlinedIcon sx={{ mr: 1 }} /> Select File(s)
                                    </Button>

                                    <Menu
                                        id="simple-menu"
                                        anchorEl={anchorEl}
                                        keepMounted
                                        open={Boolean(anchorEl)}
                                        onClose={handleClose}
                                    >
                                        <MenuItem sx={{ bgcolor: (selectedFiles?.length === caseFiles?.length) ? "#e6f4ff" : "transparent" }} onClick={handleSelectAll}>
                                            <ListItemText primary="All" />
                                        </MenuItem>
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

                                </>
                            ) : (
                                <Typography variant="body2" className="text-center text-gray-500 mt-3">
                                    No case selected
                                </Typography>
                            )}
                            <Box
                                sx={{
                                    px: 2,
                                    borderRadius: "10px",
                                    gap: 3,
                                    display: "flex",
                                    flexDirection: "column",
                                    border: "1px solid #0090FF",
                                    padding: 3,
                                    position: "relative",
                                    mt: 3,
                                    backgroundColor: "#f9f9f+9",
                                    boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
                                }}
                            >
                                {/* Visuals Selection */}
                                <Box>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Typography fontWeight={600} color="#333">
                                            Select the visuals you want Kolabrya to generate:
                                        </Typography>

                                        <Box>
                                            {showDropDown ? (
                                                <IoIosArrowUp
                                                    onClick={() => setShowDropDown && setShowDropDown(false)}
                                                    size={"20px"}
                                                    className="mt-2 cursor-pointer text-[#0090FF]"
                                                />
                                            ) : (
                                                <IoIosArrowDown
                                                    onClick={() => setShowDropDown && setShowDropDown(true)}
                                                    size={"20px"}
                                                    className="mt-2 cursor-pointer text-[#0090FF]"
                                                />
                                            )}
                                        </Box>
                                    </Box>

                                    {showDropDown && (
                                        <FormControl
                                            sx={{ width: "100%" }}
                                            disabled={Boolean(buttonDisable || continousText)}
                                        >
                                            <RadioGroup
                                                name="radio-buttons-group"
                                                value={selectedValue}
                                                onChange={handleChange}
                                            >
                                                {defaulyChatPrompts.map((option: any, index) => (
                                                    <div className="flex items-center mt-3 w-full" key={index}>
                                                        <FormControlLabel
                                                            sx={{
                                                                fontWeight: 500,
                                                                display: "flex",
                                                            }}
                                                            value={option.value}
                                                            control={<Radio onClick={handleDoubleClick} />}
                                                            label={option.key}
                                                        />
                                                    </div>
                                                ))}
                                            </RadioGroup>
                                        </FormControl>
                                    )}
                                </Box>

                                {/* Submit Button */}
                                {!buttonDisable && (
                                    <button
                                        onClick={onSubmit}
                                        type="submit"
                                        disabled={buttonDisable}
                                        className="flex justify-end text-[#0090FF] transition duration-300"
                                    >
                                        <FaArrowRight className="h-[36px] w-[36px]" />
                                    </button>
                                )}
                            </Box>

                        </Box>
                    </Box>

                    {/* RIGHT COLUMN - Chat Display */}
                    <Box className="w-full h-full  flex flex-col  bg-[#fff]  rounded-md shadow-lg">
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
                            <Typography className="text-white flex gap-2 "  >
                                Kolabrya's Output   {caseName ?
                                    <Tooltip title={caseName}>
                                        <p className='cursor-pointer'>
                                            {`> ${caseName?.length > 20 ? caseName?.slice(0, 15) + '...' : caseName}`}
                                        </p>
                                    </Tooltip> : ""}

                            </Typography>
                            <Box>
                                <Tooltip title="Clear">
                                    <RestartAltIcon onClick={deleteChat} fontSize="medium" sx={{ color: "#ffffff", cursor: "pointer" }} />
                                </Tooltip>
                            </Box>
                        </Box>

                        <Box sx={{ height: "67vh", overflowY: "hidden" }}>
                            {deleteChatLoader ? (
                                <div className="flex justify-center items-center py-48">
                                    <CircularProgress size={100} />
                                </div>
                            ) : (
                                <Box ref={chatContainerRef} sx={{ height: "67vh", overflowY: "auto", mt: 2 }}>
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
                                                                data.visuals ? (
                                                                    <TextTyper text={answerText || ""} interval={1} chatContainerRef={chatContainerRef} />
                                                                ) : (
                                                                    <div >
                                                                        <UserInput userInput={`${answerText}`} />
                                                                    </div>
                                                                )
                                                            ) : data.visuals ? (
                                                                <ReactMarkdown rehypePlugins={[rehypeRaw]} className="mt-5">
                                                                    {answerText
                                                                        ?.replace(/\n{2,}-/g, "\n\n•")
                                                                        .replace(/\n{2,}/g, "\n\n")
                                                                        .replace(/\^([^\^]+)\^/g, "<sup>$1</sup>")
                                                                        .replace(/---/g, '<hr className="h-[2px] bg-black my-2" />')}
                                                                </ReactMarkdown>
                                                            ) : (
                                                                <div >
                                                                    <UserInput userInput={`${answerText}`} />
                                                                </div>
                                                            )}
                                                        </Box>
                                                        <Box className='flex justify-end mt-5' >
                                                            <button onClick={() => {
                                                                if (!data?.visuals) {
                                                                    downloadDocx(answerText)
                                                                } else {
                                                                    handleDownload(answerText)
                                                                }
                                                            }

                                                            } className={`bg-[${colors?.button}] text-white p-2 px-5 rounded-md`}>Download</button>
                                                        </Box>

                                                    </Box>
                                                </div>
                                            );
                                        })
                                        : null}
                                    {errorMessage ? <p className="text-red-600 text-sm m-3">{errorMessage}</p> : null}
                                    {buttonDisable ?
                                        <Box ref={loadingRef} sx={{ padding: "15px" }}>
                                            <Typography sx={{ fontSize: 16, color: 'black' }}>{`${projectName} is analyzing files and requests…`}</Typography>
                                            <ProgressBar triggerFalse={triggerChanging} resetTrigger={resetTrigger} />
                                        </Box>
                                        : ""}
                                </Box>
                            )}
                        </Box>
                        {concate_step && (
                            <div className=" mt-auto p-3">
                                <Input
                                    placeholder="You can improve the result by providing additional instructions .."
                                    disabled={buttonDisable || Boolean(question)}
                                    sx={{ border: "2px solid #0090FF" }}
                                    multiline
                                    maxRows={5}
                                    value={continousText}
                                    onKeyPress={(e) => handleKeyPress(e, onSubmit)} // Passing the event
                                    onChange={(e) => setContinousText(e?.target.value)}
                                    className="w-full bg-[#fff] outline-none"
                                    endAdornment={
                                        <div className="flex gap-3">
                                            {settingRecordQuestion && (
                                                <AudioRecorder
                                                    buttonDisable={buttonDisable}
                                                    settingRecordQuestion={settingRecordQuestion}
                                                />
                                            )}
                                            <ArrowForwardIcon
                                                onClick={() => {
                                                    if (!buttonDisable) onSubmit();
                                                }}
                                                fontSize="medium"
                                                sx={{
                                                    color: buttonDisable ? "#B0BEC5" : "#0090FF", // Gray color if disabled
                                                    cursor: buttonDisable ? "not-allowed" : "pointer", // Not-allowed cursor if disabled
                                                    pointerEvents: buttonDisable ? "none" : "auto", // Disable click events when disabled
                                                }}
                                            />
                                        </div>
                                    }
                                />
                            </div>
                        )}
                    </Box>
                </Box>
            </Box>

        </LayoutComponent >
    );
};

export default CaseVisual;