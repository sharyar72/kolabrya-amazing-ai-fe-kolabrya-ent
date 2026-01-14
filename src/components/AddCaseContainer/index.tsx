import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Box, Button, CircularProgress, Dialog, Tooltip, Typography, Tabs, Tab, Paper, TextField } from '@mui/material';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import { ChangeEventHandler, useEffect, useRef, useState } from 'react';
import { toast } from "react-toastify";
import { HttpService } from 'services/httpservice';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
import { fetchHomeCases } from 'store/slices/case-slice';
import CloseIcon from '@mui/icons-material/Close';
import ReactQuill from 'react-quill';
import mammoth from 'mammoth';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import UserInput from 'components/userInput/userInput';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
// import DetailAccordian from 'components/common/Accordian/AccordianComponent';
import DetailAccordian from 'pages/mainPage/innerAccordian';
import { LinearProgressWithLabel } from 'components/common/LinerProgress/linear-progress';
import Accordion from 'components/common/Accordian/AccordianComponent';
import colors from 'styles/color';
import { IoMdAdd } from 'react-icons/io';
import { FileDataDetail } from 'utils/interfaces';
import { stringify } from 'querystring';
import { TbEyeBitcoin, TbEyeDiscount } from 'react-icons/tb';
import { MdOutlineDescription, MdOutlineAssignmentInd, MdOutlineFileUpload } from 'react-icons/md';
import Input from 'components/form/Input';
import { LuFileText, LuX, LuCircleCheck, LuPlus } from 'react-icons/lu';
import { HiMiniSparkles, HiChevronLeft } from 'react-icons/hi2';

interface FeedbackProps {
    onClose: () => void;
    fileData: FileDataDetail[];
    getFileData: () => Promise<void>;
    updateProgress?: (progress: number) => void;
    aiExtractedData?: any;
    caseUuid?: string;
}

interface CaseFileData {
    requestUuid: string;
    fileIndexes: number[];
}

const AddCaseContainer = ({ onClose, fileData, getFileData, updateProgress, aiExtractedData, caseUuid }: FeedbackProps) => {
    const [showEditor, setEditor] = useState(false);
    const fileLimit: any = import.meta.env.VITE_FILE_LIMIT;
    const [assignees, setAssignees] = useState(['']);

    const { userType } = useAppSelector((state) => state.userReducer.value);
    const [parentElement, setParentElement] = useState();
    const [uploadedFileName, setUploadedFileName] = useState('');
    const [editorContent, setEditorContent] = useState('');
    const [fileExtension, setFileExtension] = useState('');
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const fileUploadRef = useRef<HTMLInputElement | null>(null);
    const [caseName, setCaseName] = useState("");
    const [summary, setSummary] = useState("");
    const [fileList, setFileList] = useState<File[]>([]);
    const [fileName, setFileName] = useState<string[]>([]);
    const [audioFile, setAudioFile] = useState<File[]>([]);
    const [audioFileName, setAudioFileName] = useState<string[]>([]);
    const [editPopup, setEditPopup] = useState(false);
    const [findTerm, setFindTerm] = useState('');
    const [replaceTerm, setReplaceTerm] = useState('');
    const showOldUi = process.env.REACT_FILE_UPLOAD_UI;
    const quillRef = useRef<ReactQuill>(null);
    const maxFiles = 20;
    const [occurrenceCount, setOccurrenceCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const dispatch = useAppDispatch();
    const [accordianLoader, setAccordianLoader] = useState(false);
    const [accordionData, setAccordianData] = useState<any[]>([]);
    // State to hold the data from child
    const [queryData, setQueryData] = useState<any[]>([]);
    const totalQuestions = accordionData.reduce((count: number, section: any) => count + section.questions.length, 0);
    const queryDataCount = queryData?.length;
    const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const [files, setFiles] = useState<(File[] | undefined)[]>([]);
    const [casefilesData, setCasefilesData] = useState<CaseFileData[]>([]);
    const [openSections, setOpenSections] = useState<string[]>([]); // Track open sections
    const [showReview, setShowReview] = useState(false);

    // --- NEW: Active Tab State and Refs ---
    const [activeTab, setActiveTab] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const sectionRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
    const isScrollingRef = useRef(false);
    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    // --- Sidebar Items Logic Reused for Tabs ---
    const sidebarItems = [
        { id: "case-documents", title: "Case Documents", required: false },
        { id: "case-name", title: "Basic Case Information", required: true },

        ...(userType === "assistant"
            ? [{ id: "assignee-name", title: "Assignee Name", required: true }]
            : []),

        ...accordionData.map((section: any) => ({
            id: section.requestUuid,
            title: section.title,
            required: section.required,
            originalData: section // Keeping reference to original data for rendering
        })),

        // { id: "upload-files", title: "Upload Files", required: true },
    ];

    // Function to toggle accordion state
    const toggleAccordion = (sectionId: string) => {
        setOpenSections((prevState) =>
            prevState.includes(sectionId)
                ? prevState.filter((id) => id !== sectionId)
                : [...prevState, sectionId]
        );
    };
    console.log({ aiExtractedData });


    const handleAssigneeChange = (index: number, event: React.ChangeEvent<HTMLInputElement>) => {
        const newAssignees = [...assignees];
        newAssignees[index] = event.target.value;
        setAssignees(newAssignees);
    };

    const addAssignee = () => {
        setAssignees([...assignees, '']);
    };

    const removeAssignee = (index: number) => {
        const newAssignees = assignees.filter((_, i) => i !== index);
        setAssignees(newAssignees);
    };

    const handleUploadFileChange = (event: React.ChangeEvent<HTMLInputElement>, index: number, requestUuid: string) => {
        const selectedFiles = event.target.files;
        if (selectedFiles) {
            const updatedFiles = [...files];
            const newFileIndexes: number[] = [];

            if (updatedFiles.length + selectedFiles.length > fileLimit) {
                toast.error(`You can only upload up to ${fileLimit} files.`);
                return;
            }

            for (let i = 0; i < selectedFiles.length; i++) {
                const file = selectedFiles[i];
                const fileNameParts = file.name.split(".");
                if (fileNameParts.length > 1) {
                    const extension = fileNameParts[fileNameParts.length - 1];
                    if (extension !== extension.toLowerCase()) {
                        toast.error(
                            `File ${file.name} has an uppercase extension. Please rename to lowercase. Example: ${fileNameParts[0]}.${extension.toLowerCase()}`
                        );
                        continue;
                    }
                }

                if (!isFileTypeAllowed(file)) {
                    toast.error(`${file.name} is not an allowed file type.`);
                    continue;
                }

                const fileIndex = updatedFiles.length;
                updatedFiles.push([file]);
                newFileIndexes.push(fileIndex);
            }

            setFiles(updatedFiles);

            const existingData = casefilesData.find((data) => data.requestUuid === requestUuid);
            if (existingData) {
                existingData.fileIndexes = [...existingData.fileIndexes, ...newFileIndexes];
            } else {
                const newEntry = {
                    requestUuid,
                    fileIndexes: newFileIndexes,
                };
                setCasefilesData([...casefilesData, newEntry]);
            }
        }
    };

    const handleUploadFileButtonClick = (index: number) => {
        if (fileInputRefs.current[index]) {
            fileInputRefs.current[index]?.click();
        }
    };

    const totalCount = totalQuestions > 0 ? (queryDataCount / totalQuestions) * 100 : 0;

    useEffect(() => {
        if (updateProgress) {
            updateProgress(totalCount);
        }
    }, [totalCount, updateProgress]);

    const getQueryData = async () => {
        try {
            setAccordianLoader(true)
            const response = await HttpService.CoreApiGet("case-queries/get")
            setAccordianData(response?.data?.body)
            setAccordianLoader(false)
        } catch (error) {
            console.error(error)
        }
    }

    const formatAllegationsForAI = (allegations: any[]) => {
        if (!Array.isArray(allegations)) return "";
        return allegations.map((a, index) => {
            const description = a.description || a.title || "";
            let issuesData = a.issues || a.incidents || a.incident || [];
            if (!Array.isArray(issuesData)) issuesData = [issuesData];

            // Ensure at least one issue line if there is an allegation
            if (issuesData.length === 0) issuesData = [""];

            const issues = issuesData.map((i: any, idx: number) => `Issue ${idx + 1}: ${i}`).join("\n");
            const complainants = Array.isArray(a.complainants) ? a.complainants.join(", ") : (a.complainant || "");
            const respondents = Array.isArray(a.respondents) ? a.respondents.join(", ") : (a.respondent || "");
            const witnesses = Array.isArray(a.witnesses) ? a.witnesses.join(", ") : (a.witness || "");

            return `Allegation ${index + 1}: ${description}\n${issues}\nComplainant: ${complainants}\nRespondent: ${respondents}\nWitness: ${witnesses}`;
        }).join("\n\n");
    };

    useEffect(() => {
        getQueryData();
        getFileData()
    }, [])

    useEffect(() => {
        if (aiExtractedData && accordionData.length > 0) {
            // Case Name
            if (aiExtractedData.caseName) {
                setCaseName(aiExtractedData.caseName);
            }

            // Case Queries - Flatten and map the nested array provided by AI
            const extractedArray = Array.isArray(aiExtractedData) ? aiExtractedData : aiExtractedData.caseQuery;

            if (Array.isArray(extractedArray)) {
                const aiAnswersMap: Record<string, string> = {};
                const sectionsToOpen: string[] = [];

                extractedArray.forEach((section: any) => {
                    let sectionHasData = false;
                    section.questions?.forEach((q: any) => {
                        if (q.response?.answer) {
                            aiAnswersMap[q.requestUuid] = q.response.answer;
                            sectionHasData = true;
                        }
                    });
                    if (sectionHasData && section.requestUuid) {
                        sectionsToOpen.push(section.requestUuid);
                    }
                });

                // Handle allegations if they are in a separate field in aiExtractedData
                if (aiExtractedData.allegations && Array.isArray(aiExtractedData.allegations)) {
                    const formattedAllegations = formatAllegationsForAI(aiExtractedData.allegations);
                    // Find the question that is a textArea (Allegation Entry Form)
                    accordionData.forEach((section: any) => {
                        section.questions?.forEach((q: any) => {
                            if (q.textArea) {
                                aiAnswersMap[q.requestUuid] = formattedAllegations;
                                if (section.requestUuid && !sectionsToOpen.includes(section.requestUuid)) {
                                    sectionsToOpen.push(section.requestUuid);
                                }
                            }
                        });
                    });
                }

                if (sectionsToOpen.length > 0) {
                    setOpenSections((prev) => Array.from(new Set([...prev, ...sectionsToOpen])));
                }

                // Update accordionData directly to ensure components render with pre-filled AI data
                const updatedAccordion = accordionData.map((section: any) => ({
                    ...section,
                    questions: section.questions.map((q: any) => {
                        if (aiAnswersMap[q.requestUuid]) {
                            return {
                                ...q,
                                response: {
                                    ...(q.response || {}),
                                    answer: aiAnswersMap[q.requestUuid]
                                }
                            };
                        }
                        return q;
                    })
                }));

                setAccordianData(updatedAccordion);

                // Populate queryData for final submission
                const flattened: any[] = Object.entries(aiAnswersMap).map(([uuid, answer]) => ({
                    requestUuid: uuid,
                    request: answer
                }));

                if (flattened.length > 0) {
                    setQueryData(flattened);
                }
            }
        }
    }, [aiExtractedData, accordionData.length]);

    useEffect(() => {
        const observerOptions = {
            root: containerRef.current,
            rootMargin: '-20% 0px -75% 0px', // Detect when top of section is near the top of container
            threshold: 0
        };

        const observerCallback = (entries: IntersectionObserverEntry[]) => {
            if (isScrollingRef.current) return; // Don't update active tab while manual scrolling

            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const sectionId = entry.target.id.replace('section-', '');
                    const index = sidebarItems.findIndex(item => item.id === sectionId);
                    if (index !== -1) {
                        setActiveTab(index);
                    }
                }
            });
        };

        const observer = new IntersectionObserver(observerCallback, observerOptions);

        // Clear refs object and re-add current sections
        const currentRefs = sectionRefs.current;
        Object.values(currentRefs).forEach(ref => {
            if (ref) observer.observe(ref);
        });

        return () => {
            Object.values(currentRefs).forEach(ref => {
                if (ref) observer.unobserve(ref);
            });
        };
    }, [accordionData, sidebarItems.length]); // Re-run when sections change

    const handleTabChange = (newValue: number) => {
        setActiveTab(newValue);
        const sectionId = sidebarItems[newValue].id;
        const element = sectionRefs.current[sectionId];

        if (element) {
            isScrollingRef.current = true;
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });

            // Re-enable observer after scroll animation finihes
            setTimeout(() => {
                isScrollingRef.current = false;
            }, 800);
        }
    };

    const handleRemoveFile = (fileIndex: number, requestUuid: string) => {
        const updatedCasefilesData = casefilesData.map((data) => {
            if (data.requestUuid === requestUuid) {
                const newFileIndexes = data.fileIndexes.filter((index: number) => index !== fileIndex);
                return {
                    ...data,
                    fileIndexes: newFileIndexes,
                };
            }
            return data;
        });

        const shiftedCasefilesData = updatedCasefilesData.map((data) => {
            const updatedFileIndexes = data.fileIndexes.map((index: number) => {
                if (index > fileIndex) {
                    return index - 1;
                }
                return index;
            });

            return {
                ...data,
                fileIndexes: updatedFileIndexes,
            };
        });

        const filteredCasefilesData = shiftedCasefilesData.filter(
            (data) => data.fileIndexes.length > 0
        );

        const allIndexes = filteredCasefilesData.flatMap((data) => data.fileIndexes);
        const uniqueIndexes = [...new Set(allIndexes)];

        const finalCasefilesData = filteredCasefilesData.map((data) => {
            const updatedFileIndexes = data.fileIndexes.filter((index: number) => uniqueIndexes.includes(index));
            return {
                ...data,
                fileIndexes: updatedFileIndexes,
            };
        });

        setCasefilesData(finalCasefilesData);
        setFiles((prevFiles) => {
            const newFilesArray = prevFiles.filter((_, index) => index !== fileIndex);
            return newFilesArray;
        });
    };

    const allRequiredFieldsFilled = () => {
        const invalidField = accordionData?.reduce((foundInvalid: any, section: any) => {
            if (foundInvalid) return foundInvalid;

            if (section.required) {
                const missingChild = section.questions.find((question: any) => {
                    const childExistsInQueryData = queryData.some(
                        (item: any) => item.requestUuid === question.requestUuid && !(item.response?.answer)
                    );
                    return !childExistsInQueryData;
                });

                if (missingChild) {
                    return missingChild;
                }
            }
            return null;
        }, null);

        if (invalidField) {
            const { requestUuid } = invalidField;
            const parentSection = accordionData?.find((section: any) =>
                section.questions.some((question: any) => question.requestUuid === requestUuid)
            );
            const parentSectionId = parentSection ? (parentSection as any).requestUuid : null;

            // Logic to switch to the correct Tab if validation fails
            if (parentSectionId) {
                const tabIndex = sidebarItems.findIndex(item => item.id === parentSectionId);
                if (tabIndex !== -1) {
                    setActiveTab(tabIndex);
                    const element = sectionRefs.current[parentSectionId];
                    if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            }
            return false;
        }
        return true;
    };

    const handleQueryDataChange = (newData: any) => {
        const existingIndex = queryData.findIndex(item => item.requestUuid === newData.requestUuid);
        if (existingIndex !== -1) {
            const updatedData = [...queryData];
            updatedData[existingIndex] = newData;
            setQueryData(updatedData);
        } else {
            setQueryData(prevData => [...prevData, newData]);
        }
    };

    const handleFindAndReplace = () => {
        const quill = quillRef.current?.getEditor();
        if (!quill) {
            console.error("Quill editor is not initialized");
            return;
        }

        const text = quill.getText();
        const regex = new RegExp(findTerm, 'gi');
        const matches = text.match(regex);
        // const count = matches ? matches.length : 0;
        // setOccurrenceCount(count);

        const newText = text.replace(regex, replaceTerm);
        quill.setText(newText);
        const length = newText.length;
        quill.setSelection(length, 0);
        setFindTerm("")
        setReplaceTerm("")
        setOccurrenceCount(0)
    };

    const handleFindChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const term = event.target.value;
        setFindTerm(term);
        updateOccurrenceCount(term);
    };

    const updateOccurrenceCount = (term: string) => {
        const quill = quillRef.current?.getEditor();
        if (!quill) return;
        const text = quill.getText();
        const regex = new RegExp(term, 'gi');
        const matches = text.match(regex);
        const count = matches ? matches.length : 0;
        setOccurrenceCount(count);
    };

    const handleButtonClick = () => {
        fileInputRef?.current?.click();
    };

    const handleUploadButtonClick = () => {
        fileUploadRef?.current?.click();
    };

    const handleEditChange = () => {
        setEditPopup(!editPopup)
    }

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        setEditPopup(false);
        setEditor(true)
        if (file) {
            const extension = file.name.split('.').pop()?.toLowerCase();
            setUploadedFileName(file.name);
            if (extension === 'docx') {
                const arrayBuffer = await file.arrayBuffer();
                try {
                    const result = await mammoth.convertToHtml({ arrayBuffer });
                    const htmlContent = result.value;
                    setEditorContent(htmlContent || '');
                } catch (error) {
                    console.error("Error converting DOCX to HTML:", error);
                }
            } else if (extension === 'txt') {
                const reader = new FileReader();
                reader.onload = () => {
                    const textContent = reader.result as string;
                    const editFile = window.confirm('Do you want to edit the uploaded text file?');
                    if (editFile) {
                        setEditorContent(textContent || '');
                    }
                };
                reader.readAsText(file);
            } else {
                alert('Unsupported file type. Please upload a DOCX or TXT file.');
            }
        }
    };

    const handleSave = async () => {
        const fileName = uploadedFileName ?
            uploadedFileName.replace(/\.[^/.]+$/, '') + '_updated.docx' : 'file_updated.docx';

        if (!editorContent) {
            toast.error("Editor content is empty. Please add content to save.");
            return;
        }

        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    new Paragraph({
                        children: [
                            new TextRun(editorContent),
                        ],
                    }),
                ],
            }],
        });
        const blob = await Packer.toBlob(doc);
        const docxFile = new File([blob], fileName, { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
        const updatedFileList = [...fileList, docxFile].filter((file, index, self) =>
            index === self.findIndex(f => f.name === file.name)
        );
        setFileList(updatedFileList);
        setFileName(updatedFileList.map(file => file.name));
        setEditorContent('');
        setEditor(false);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files) {
            let error = false;
            const newAudioFiles: File[] = [];
            const newFiles: File[] = [];
            if (files.length + fileList.length > 20) {
                error = true;
                toast.error("You can upload a maximum of 20 files.");
            } else {
                Array.from(files).forEach((selectedFile) => {
                    if (!isFileTypeAllowed(selectedFile)) {
                        error = true;
                        toast.error(
                            `Invalid file type: ${selectedFile.name}. Allowed file types are: pdf, docx, txt, pptx, mp3, mp4, webm, wav.`
                        );
                        return;
                    }
                    if (
                        selectedFile.type === "audio/mpeg" ||   // MP3
                        selectedFile.type === "audio/mp4" ||    // M4A
                        selectedFile.type === "audio/x-m4a" ||  // Alternate M4A
                        selectedFile.type === "video/mp4"       // MP4
                    ) {
                        if (newAudioFiles.length + audioFile.length >= 2) {
                            error = true;
                            toast.error("You can upload a maximum of 2 audio files.");
                        } else {
                            newAudioFiles.push(selectedFile);
                        }
                    } else {
                        newFiles.push(selectedFile);
                    }
                });
                if (!error) {
                    setFileList([...fileList, ...newFiles]);
                    setAudioFile([...audioFile, ...newAudioFiles]);
                    const fileNames = newFiles.map((file) => file.name);
                    const audioFileNames = newAudioFiles.map((file) => file.name);
                    setFileName([...fileName, ...fileNames]);
                    setAudioFileName([...audioFileName, ...audioFileNames]);
                }
            }
            event.target.value = '';
            setEditPopup(false)
        }
    };

    const isFileTypeAllowed = (file: File): boolean => {
        const allowedFileTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'message/rfc822',
        ];
        return allowedFileTypes.includes(file.type);
    };

    const handleFileRemove = (index: number, isAudioFile = false) => {
        if (isAudioFile) {
            setAudioFile(prevAudioFiles => prevAudioFiles.filter((_, i) => i !== index));
            setAudioFileName(prevAudioFileNames => prevAudioFileNames.filter((_, i) => i !== index));
        } else {
            setFileList(prevFileList => prevFileList.filter((_, i) => i !== index));
            setFileName(prevFileNames => prevFileNames.filter((_, i) => i !== index));
        }
    };

    const handleFormSubmission = async () => {
        const validAssignees = assignees.filter(email => email.trim() !== '');

        if (!caseName) {
            toast.error('Case Name is required');
            return;
        }
        if ((userType === "assistant") && !(validAssignees.length > 0)) {
            toast.error('At Least One Assignee is required');
        }

        if (files?.length === 0 && aiExtractedData?.caseFiles?.length === 0) {
            toast.error('At least one file is required');
            return;
        }
        if (!allRequiredFieldsFilled()) {
            toast.error("Please Complete All Fields Marked as Required");
            return;
        }

        setLoading(true);
        const formData: any = new FormData();
        formData.append('caseName', caseName);

        if (userType === 'assistant') {
            formData.append("assignees", JSON.stringify(assignees))
        }
        if (queryData?.length) {
            formData.append("caseQueries", JSON.stringify(queryData))
        }

        files.forEach(file => {
            if (file && file.length > 0) {
                formData.append('caseFiles', file[0]);
            }
        });
        formData.append("casefilesData", JSON.stringify(casefilesData))

        audioFile.forEach(file => formData.append('caseAudio', file));

        try {
            const endPoint = userType === "assistant" ? `assistant/case/edit/${caseUuid}` : `case/update/${caseUuid}`;
            const response = await HttpService.CoreApiPost(endPoint, formData);
            if (response?.data?.body?.message) {
                toast.success(response?.data?.body?.message);
            }
            dispatch(fetchHomeCases());
            onClose();
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'An error occurred while submitting the form.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value.includes("/")) {
            toast.error("Slash (/) character is not allowed.");
        } else {
            setCaseName(value);
        }
    };

    // Helper to render the active content based on sidebarItems logic
    // Helper to render all sections sequentially
    const renderAllContent = () => {
        return (
            <div className="space-y-8">
                {sidebarItems.map((item, index) => {
                    const sectionId = item.id;

                    return (
                        <div
                            key={sectionId}
                            id={`section-${sectionId}`}
                            ref={el => { sectionRefs.current[sectionId] = el; }}
                            className="scroll-mt-4"
                        >
                            {renderSection(item)}
                        </div>
                    );
                })}
            </div>
        );
    };

    const renderSection = (item: any) => {
        // 0. Case Documents Section
        if (item.id === 'case-documents') {
            return (
                <div className="animate-fade-in w-full">
                    <div className="bg-white border border-[#f1f5f9] rounded-[20px] p-6 mb-8 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-[16px] font-semibold text-[#1a1a1a]">
                                Case Documents ({files.length + aiExtractedData?.caseFiles?.length})
                            </h3>
                            <button
                                onClick={() => {
                                    if (fileData.length > 0) {
                                        handleUploadFileButtonClick(fileData.length - 1);
                                    }
                                }}
                                className="flex items-center gap-2 bg-white border border-gray-200 hover:border-blue-400 hover:bg-blue-50 text-gray-700 font-semibold py-1.5 px-3 rounded-lg text-sm transition-all"
                            >
                                <LuPlus size={16} className="text-blue-500" />
                                Add More Files
                            </button>
                        </div>

                        <div className="space-y-4">
                            {casefilesData.map((category: CaseFileData) => (
                                <div key={category.requestUuid} className="contents">
                                    {category.fileIndexes.map((fileIdx: number) => {
                                        const file = files[fileIdx]?.[0];
                                        if (!file) return null;
                                        // Find category title
                                        const categoryTitle = fileData.find(d => d.requestUuid === category.requestUuid)?.title || "Unknown";

                                        return (
                                            <div key={`${category.requestUuid}-${fileIdx}`} className="p-4 bg-white rounded-xl border border-gray-100 group">
                                                <div className="flex items-center justify-between mb-3">
                                                    <div className="flex items-center gap-4">
                                                        <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100 text-gray-400">
                                                            <LuFileText size={20} />
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-[14px] text-[#1a1a1a] mb-0.5">{file.name}</p>
                                                            <p className="text-[12px] text-gray-400">{formatFileSize(file.size)}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-4">
                                                        <div className="flex items-center gap-1.5 bg-green-50 text-green-600 px-2 py-0.5 rounded-full border border-green-100">
                                                            <LuCircleCheck size={14} />
                                                            <span className="text-[11px] font-bold uppercase tracking-wider">Processed</span>
                                                        </div>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleRemoveFile(fileIdx, category.requestUuid);
                                                            }}
                                                            className="p-1 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-md transition-colors"
                                                        >
                                                            <LuX size={18} />
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-4 pl-[52px]">
                                                    <div className="flex items-center gap-1 text-[12px] text-gray-400 font-medium">
                                                        <HiMiniSparkles className="text-gray-300" />
                                                        AI Tagged:
                                                    </div>
                                                    <div className="flex flex-wrap gap-2">
                                                        <div className="flex items-center gap-1.5 bg-blue-50 text-blue-600 px-2.5 py-1 rounded-lg border border-blue-100 group/tag">
                                                            {/* <span className="text-[12px] font-medium">{categoryTitle}</span>
                                                            <LuX size={12} className="cursor-pointer opacity-50 group-hover/tag:opacity-100" /> */}
                                                        </div>
                                                        <button className="flex items-center gap-1 text-[12px] text-gray-400 hover:text-blue-500 font-medium transition-colors ml-1">
                                                            <LuPlus size={14} />
                                                            Add
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}

                            {aiExtractedData?.caseFiles?.map((file: any, index: number) => (
                                <div key={`ai-file-${index}`} className="p-4 bg-white rounded-xl border border-gray-100 group">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100 text-gray-400">
                                                <LuFileText size={20} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-[14px] text-[#1a1a1a] mb-0.5">{file.fileName}</p>
                                                <p className="text-[12px] text-gray-400">AI Extracted Document</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1.5 bg-green-50 text-green-600 px-2 py-0.5 rounded-full border border-green-100">
                                                <LuCircleCheck size={14} />
                                                <span className="text-[11px] font-bold uppercase tracking-wider">Processed</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4 pl-[52px]">
                                        <div className="flex items-center gap-1 text-[12px] text-gray-400 font-medium">
                                            <HiMiniSparkles className="text-gray-300" />
                                            Source: AI Analysis
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            );
        }

        // 1. Case Name Section
        if (item.id === 'case-name') {
            return (
                <div className='animate-fade-in w-full'>
                    <Accordion
                        sectionId={item.id}
                        title={item.title}
                        isRequired={item.required}
                        icon={<MdOutlineDescription />}
                        open={true}
                    >
                        <div className="mx-auto w-[95%] py-4">
                            <label className="block text-[13px] font-semibold text-[#1F2937] mb-1.5">
                                {item.title} {item.required && <span className="text-red-500">*</span>}
                            </label>
                            <Input
                                name='caseName'
                                fullWidth
                                disableUnderline
                                placeholder='Enter Your Case Name'
                                value={caseName}
                                onChange={e => handleChange(e as any)}
                                sx={{
                                    backgroundColor: '#F9FAFB',
                                    border: '1px solid #E5E7EB',
                                    borderRadius: '12px',
                                    padding: '10px 14px',
                                    fontSize: '14px',
                                    transition: 'all 0.2s',
                                    '&.Mui-focused': {
                                        borderColor: '#0090FF',
                                        backgroundColor: '#fff',
                                        boxShadow: '0 0 0 4px rgba(0, 144, 255, 0.1)'
                                    }
                                }}
                            />
                            <Typography sx={{ color: "#800000", fontSize: 13, mt: 3, textAlign: 'justify', lineHeight: 1.6 }} className="bg-red-50/50 p-4 rounded-xl border border-red-100">
                                <strong>Note:</strong> For the best AI results, please ensure your responses follow the format provided in the examples for each question.
                                Only sections marked with * are mandatory. All other fields are optional.
                            </Typography>
                        </div>
                    </Accordion>
                </div>
            );
        }

        // 2. Assignee Section (Assistant Only)
        if (item.id === 'assignee-name') {
            return (
                <div className='animate-fade-in'>
                    <Accordion
                        sectionId={item.id}
                        title={item.title}
                        isRequired={item.required}
                        icon={<MdOutlineAssignmentInd />}
                    >
                        <div className="mx-auto w-[95%] py-4 space-y-4">
                            {assignees?.map((email, index) => (
                                <div key={index} className="flex flex-col gap-1.5">
                                    <label className="block text-[13px] font-semibold text-[#1F2937]">
                                        Assignee Email {index + 1}
                                    </label>
                                    <div className='flex items-center gap-3'>
                                        <Input
                                            name=''
                                            fullWidth
                                            disableUnderline
                                            type="email"
                                            placeholder='Enter Assignee Email'
                                            value={email}
                                            onChange={(e) => handleAssigneeChange(index, e as any)}
                                            sx={{
                                                backgroundColor: '#F9FAFB',
                                                border: '1px solid #E5E7EB',
                                                borderRadius: '12px',
                                                padding: '10px 14px',
                                                fontSize: '14px',
                                                transition: 'all 0.2s',
                                                '&.Mui-focused': {
                                                    borderColor: '#0090FF',
                                                    backgroundColor: '#fff',
                                                    boxShadow: '0 0 0 4px rgba(0, 144, 255, 0.1)'
                                                }
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={index === assignees.length - 1 ? addAssignee : () => removeAssignee(index)}
                                            className="transition-transform duration-200 ease-in-out hover:scale-110 flex-shrink-0"
                                        >
                                            {index === assignees.length - 1 ? (
                                                <AddCircleOutlineIcon className="text-blue-500" fontSize="large" />
                                            ) : (
                                                <RemoveCircleOutlineIcon className="text-red-500" fontSize="large" />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Accordion>
                </div>
            );
        }

        // 3. Upload Files Section
        if (item.id === 'upload-files') {
            return (
                <div className='animate-fade-in'>
                    <Accordion
                        sectionId={item.id}
                        title={item.title}
                        isRequired={item.required}
                        icon={<MdOutlineFileUpload />}
                    >
                        {/* Editor View */}
                        {showEditor && (
                            <div className="w-full mb-5 bg-gray-50 p-4 rounded-lg border">
                                <p className='text-[#FF0000] text-[14px] mb-3'>
                                    <span className='text-[#800000] font-bold'>Note : </span>
                                    Do not add a space after the last character of a word or sentence.
                                </p>
                                <div className='grid grid-cols-3 gap-3 mb-4' >
                                    <input type="text" value={findTerm} onChange={handleFindChange} placeholder="Find" className='rounded-md border p-2' />
                                    <input type="text" value={replaceTerm} onChange={(e) => setReplaceTerm(e.target.value)} placeholder="Replace" className='rounded-md border p-2' />
                                    <button className='bg-[#0090FF] rounded-md text-white' onClick={handleFindAndReplace}>Replace</button>
                                </div>
                                <p className="mb-2 text-sm text-gray-600">Count : {occurrenceCount}</p>
                                <ReactQuill value={editorContent} onChange={setEditorContent} className="w-full bg-white" ref={quillRef} />
                                <div className='flex justify-center mt-4'>
                                    <button className='bg-[#0090FF] rounded-md text-white px-4 py-2 hover:bg-blue-600' onClick={handleSave}>Save File</button>
                                </div>
                            </div>
                        )}

                        {/* Old UI Logic */}
                        {showOldUi ? (
                            <div className="bg-gray-50 p-8 rounded-lg border-2 border-dashed border-blue-200 text-center">
                                <Box onClick={handleEditChange} sx={{ cursor: 'pointer', maxWidth: '400px', mx: 'auto' }}>
                                    <p className='text-lg font-medium text-gray-700'>
                                        <span className='text-[#0090FF]'>Upload</span> files or drag and drop here
                                    </p>
                                    <p className='text-sm text-gray-400 mt-2'>Supported: docx, pdf, pptx, mp3, txt</p>
                                </Box>

                                <div className='flex flex-wrap gap-2 justify-center mt-6'>
                                    {fileName.map((file, index) => (
                                        <Tooltip title={file} key={index}>
                                            <div className='bg-blue-50 border border-blue-200 text-blue-800 rounded px-3 py-1 flex items-center gap-2'>
                                                <span className='text-xs truncate max-w-[150px]'>{file}</span>
                                                <CloseIcon fontSize='small' className="cursor-pointer hover:text-red-500" onClick={() => handleFileRemove(index, false)} />
                                            </div>
                                        </Tooltip>
                                    ))}
                                    {audioFileName.map((file, index) => (
                                        <Tooltip title={file} key={index}>
                                            <div className='bg-purple-50 border border-purple-200 text-purple-800 rounded px-3 py-1 flex items-center gap-2'>
                                                <span className='text-xs truncate max-w-[150px]'>{file}</span>
                                                <CloseIcon fontSize='small' className="cursor-pointer hover:text-red-500" onClick={() => handleFileRemove(index, true)} />
                                            </div>
                                        </Tooltip>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            // New Dynamic File Upload UI
                            <div className='text-center mt-2'>
                                <p className='text-sm text-gray-500 mb-4'>Click + to upload. Supported formats: DOCX, PDF, and TXT.</p>
                                <div className="space-y-6 text-left">
                                    {fileData?.length ? fileData?.map((e: any, index: number) => (
                                        <div className="border rounded-lg p-4 bg-gray-50" key={index}>
                                            <div className="flex justify-between items-center mb-2">
                                                <p className="font-medium text-gray-700">{e?.title}</p>
                                                <div className="flex items-center">
                                                    <input
                                                        type="file"
                                                        multiple
                                                        className="hidden"
                                                        ref={(el: HTMLInputElement | null) => {
                                                            if (fileInputRefs.current) { fileInputRefs.current[index] = el; }
                                                        }}
                                                        onChange={(event) => handleUploadFileChange(event, index, e?.requestUuid)}
                                                    />
                                                    <button
                                                        onClick={() => handleUploadFileButtonClick(index)}
                                                        className="text-[#0090FF] hover:bg-blue-100 p-2 rounded-full transition-colors"
                                                    >
                                                        <IoMdAdd className="text-xl" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Render Files for this section */}
                                            <div className="flex gap-2 flex-wrap">
                                                {casefilesData?.map((outerFile, outerIndex) => {
                                                    if (outerFile?.requestUuid !== e?.requestUuid) return null;
                                                    return (
                                                        <div key={`outer-${outerFile.requestUuid}`} className="contents">
                                                            {outerFile?.fileIndexes?.map((file: number, index: number) => {
                                                                const fileData = files?.[file];
                                                                const fileName = Array.isArray(fileData) && fileData[0]?.name ? fileData[0].name : "Unnamed File";
                                                                return (
                                                                    <Tooltip title={fileName} key={`${outerFile.requestUuid}-${index}`}>
                                                                        <div className="bg-white border border-gray-200 rounded px-2 py-1 flex items-center gap-2 shadow-sm">
                                                                            <span className="text-xs text-gray-600 truncate max-w-[150px]">{fileName}</span>
                                                                            <CloseIcon sx={{ fontSize: "14px" }} className="cursor-pointer text-gray-400 hover:text-red-500" onClick={() => handleRemoveFile(file, outerFile?.requestUuid)} />
                                                                        </div>
                                                                    </Tooltip>
                                                                );
                                                            })}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )) : <p className="text-gray-400 text-sm">No specific file categories found.</p>}
                                </div>
                            </div>
                        )}
                    </Accordion>
                </div>
            );
        }


        // 4. Dynamic Sections (Accordion Data)
        const isDynamicSection = accordionData.some((sec: any) => sec.requestUuid === item.id);

        if (isDynamicSection) {
            const currentSectionData = accordionData.filter((sec: any) => sec.requestUuid === item.id);

            return (
                <div className='animate-fade-in'>
                    {/* <Paper elevation={0} className="p-6 rounded-xl border border-gray-200">
                        <div className="mb-4 pb-2 border-b">
                            <h3 className="font-semibold text-xl text-gray-800">{item.title}</h3>
                            {item.required && <span className="text-xs text-red-500 font-medium">Required *</span>}
                        </div> */}

                    <DetailAccordian
                        parentElement={parentElement}
                        openSections={openSections}
                        toggleAccordion={toggleAccordion}
                        accordianLoader={accordianLoader}
                        accordionData={currentSectionData}
                        onQueryDataChange={handleQueryDataChange}
                        queryData={queryData}
                    />
                    {/* </Paper> */}
                </div>
            );
        }

        return null;
    };


    return (
        <div className='h-full bg-gray-100 flex justify-center items-center'>
            <div className="  w-[70%] bg-gray-100 flex flex-col font-sans">
                {/* --- HEADER --- */}
                <div className=" px-6 py-4 border-b flex justify-between items-center  shadow-sm">
                    <div>
                        <h1 className="text-2xl ">Create New Investigation</h1>
                        <p className="text-sm text-gray-500 mt-1">AI has extracted information from 1 document. Review and edit as needed.

                        </p>
                    </div>
                    <div className="flex gap-3 items-center">

                        <Button
                            onClick={() => {
                                if (!caseName) {
                                    toast.error('Case Name is required');
                                    return;
                                }
                                handleFormSubmission();
                            }}
                            disabled={loading}
                            variant="contained"
                            sx={{
                                bgcolor: colors.button,
                                textTransform: 'none',
                                boxShadow: 'none',
                                zIndex: 0,
                                '&:hover': { bgcolor: '#0070c9', boxShadow: 'none' }
                            }}
                        >
                            {loading ? <CircularProgress size={20} sx={{ color: "#fff" }} /> : 'Create Case'}
                        </Button>
                    </div>
                </div>

                {/* --- HORIZONTAL TABS (Replaces Sidebar) --- */}
                {/* <div className=" border-b sticky top-[80px] z-10 px-6">
                    <Tabs
                        value={activeTab}
                        onChange={(_, newValue) => handleTabChange(newValue)}
                        variant="scrollable"
                        scrollButtons="auto"
                        sx={{
                            '& .MuiTabs-indicator': { backgroundColor: '#0090FF', height: '3px' },
                            '& .MuiTab-root': {
                                textTransform: 'none',
                                fontSize: '14px',
                                fontWeight: 600,
                                minHeight: '60px',
                                color: '#6b7280',
                                '&.Mui-selected': { color: '#0090FF' }
                            }
                        }}
                    >
                        {sidebarItems.map((item, index) => (
                            <Tab
                                key={item.id}
                                label={
                                    <div className="flex items-center gap-1">
                                        {item.title}
                                        {item.required && <span className="text-red-500 text-lg leading-3">*</span>}
                                    </div>
                                }
                            />
                        ))}
                    </Tabs>
                </div> */}

                {/* --- CONTENT AREA (Card Style) --- */}
                <div
                    ref={containerRef}
                    className="flex-1 overflow-y-auto mx-auto w-full scroll-smooth p-6"
                >
                    {renderAllContent()}
                </div>
            </div>

            {/* --- HIDDEN INPUTS & MODALS (Preserved) --- */}
            <input type="file" ref={fileInputRef} multiple style={{ display: "none" }} onChange={handleFileChange} />
            <input type="file" ref={fileUploadRef} multiple style={{ display: "none" }} onChange={handleFileUpload} />

            {/* Hidden Input Refs for Dynamic Categories (matches WorkPlaceInvestigationContainer) */}
            <div className="hidden">
                {fileData?.map((e: any, index: number) => (
                    <input
                        key={`hidden-input-${index}`}
                        type="file"
                        multiple
                        className="hidden"
                        ref={(el: HTMLInputElement | null) => {
                            if (fileInputRefs.current) {
                                fileInputRefs.current[index] = el;
                            }
                        }}
                        onChange={(event) => handleUploadFileChange(event, index, e?.requestUuid)}
                    />
                ))}
            </div>

            <Dialog open={editPopup}>
                <Box sx={{ padding: "24px", width: "431px", borderRadius: "12px" }}>
                    <Box sx={{ fontSize: "14px", fontWeight: 400, color: "#0F1826" }}>
                        <Box sx={{ display: "flex", justifyContent: "end" }}><CloseIcon onClick={() => setEditPopup(false)} className='text-sm cursor-pointer my-1' /></Box>
                        <span className='font-semibold'>Would you like to anonymize the file before uploading?
                            (.docx files only and one file at a time)</span> <br />
                        You have the option to replace any personally identifiable information (PII) directly in your browser, ensuring that your data remains private before it is uploaded to Kolabrya.
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: "20px" }}>
                        <Box>
                            <Button
                                onClick={handleUploadButtonClick}
                                sx={{
                                    padding: "5px 15px",
                                    color: "#fff",
                                    fontSize: 12,
                                    bgcolor: "#0B5FFF",
                                    "&:hover": { backgroundColor: "#004ecb" },
                                }}
                            >
                                Yes
                            </Button>
                        </Box>
                        <Box>
                            <Button
                                onClick={handleButtonClick}
                                sx={{
                                    border: "1px solid #D2D6DB",
                                    padding: "5px 15px",
                                    color: "#333333",
                                    fontSize: 12,
                                }}
                            >
                                No
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Dialog>
        </div>
    );
};

export default AddCaseContainer;