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
import { IoIosArrowDown, IoMdAdd } from 'react-icons/io';
import { FileDataDetail } from 'utils/interfaces';
import { stringify } from 'querystring';
import { TbEyeBitcoin, TbEyeDiscount } from 'react-icons/tb';
import { MdOutlineDescription, MdOutlineAssignmentInd, MdOutlineFileUpload } from 'react-icons/md';
import Input from 'components/form/Input';
import { LuFileText, LuX, LuCircleCheck, LuPlus } from 'react-icons/lu';
import { HiMiniSparkles, HiChevronLeft } from 'react-icons/hi2';
import { RoomService } from 'services/roomservice';
import { formatDateForAPI, formatDateForUI } from 'utils/common';

interface FeedbackProps {
    onClose: () => void;
    fileData: FileDataDetail[];
    getFileData: () => Promise<void>;
    updateProgress?: (progress: number) => void;
    aiExtractedData?: any;
    caseUuid?: string;
    initialCaseData?: any;
    onDeleteFile?: (fileUuid: string, category: string) => Promise<void>;
    getCaseDetails?: () => Promise<void>;
    isEdit?: boolean;
}

interface CaseFileData {
    requestUuid: string;
    fileIndexes: number[];
}

const AddCaseContainer = ({ onClose, fileData, getFileData, updateProgress, aiExtractedData, caseUuid, initialCaseData, onDeleteFile, getCaseDetails, isEdit }: FeedbackProps) => {
    const [showEditor, setEditor] = useState(false);
    const fileLimit = Number(import.meta.env.VITE_FILE_LIMIT);
    const [assignees, setAssignees] = useState(['']);
    console.log({ fileLimit });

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
    const [originalAiAnswers, setOriginalAiAnswers] = useState<Record<string, string>>({});
    const [originalAiCaseName, setOriginalAiCaseName] = useState("");

    // --- NEW: Active Tab State and Refs ---
    const [activeTab, setActiveTab] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const sectionRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
    const isScrollingRef = useRef(false);

    const [basicCaseInfo, setBasicCaseInfo] = useState<Record<string, any>>({});

    const handleBasicInfoChange = (key: string, value: any) => {
        const isValidDateString = (str: string | undefined | null) => str && str.length === 10 && !str.includes('_');

        if (key === 'closeDate' && isValidDateString(value) && isValidDateString(basicCaseInfo['dateReported'])) {
            const reportParts = basicCaseInfo['dateReported'].split('-');
            const closeParts = value.split('-');
            // format: mm-dd-yyyy
            const reportDate = new Date(`${reportParts[2]}-${reportParts[0]}-${reportParts[1]}`);
            const closeDate = new Date(`${closeParts[2]}-${closeParts[0]}-${closeParts[1]}`);

            if (closeDate <= reportDate) {
                toast.error("Close Date must be after Date Reported");
                return;
            }
        }

        if (key === 'dateReported' && isValidDateString(value) && isValidDateString(basicCaseInfo['closeDate'])) {
            const reportParts = value.split('-');
            const closeParts = basicCaseInfo['closeDate'].split('-');
            const reportDate = new Date(`${reportParts[2]}-${reportParts[0]}-${reportParts[1]}`);
            const closeDate = new Date(`${closeParts[2]}-${closeParts[0]}-${closeParts[1]}`);

            if (closeDate <= reportDate) {
                toast.warning("Close Date was reset because it must be after Date Reported.");
                setBasicCaseInfo((prev) => ({
                    ...prev,
                    [key]: value,
                    closeDate: ""
                }));
                return;
            }
        }

        setBasicCaseInfo((prev) => ({
            ...prev,
            [key]: value
        }));
        if (key === 'caseName') {
            setCaseName(value);
        }
    };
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
    console.log({ initialCaseData });

    const [investigationPrompts, setInvestigationPrompts] = useState<any[]>([]);





    const getInvestigationPrompts = async () => {
        try {
            const response = await RoomService.GetInvestigationPrompts();
            let prompt = JSON.parse(response?.data?.body[0]?.prompt);

            // Enhancing prompts with placeholders from the UI design
            const enhancedPrompt = prompt.map((p: any) => {
                if (p.key === 'caseName') return { ...p, placeholder: 'e.g., Carrie Cousins Workplace Investigation' };
                if (p.key === 'caseNumber') return { ...p, placeholder: 'e.g., INV-2024-001' };
                if (p.key === 'location') return { ...p, placeholder: 'e.g., New York Office' };
                if (p.key === 'department') return { ...p, placeholder: 'e.g., Sales' };
                if (p.key === 'intakeMethod') return { ...p, placeholder: 'How was this matter brought to your attention?' };
                return p;
            });

            setInvestigationPrompts(enhancedPrompt);
        } catch (error) {
            console.error("Error fetching investigation prompts:", error);
        }
    };
    useEffect(() => {
        getInvestigationPrompts();
    }, []);
    console.log({ investigationPrompts });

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

    useEffect(() => {
        if (initialCaseData) {
            if (initialCaseData.caseName) setCaseName(initialCaseData.caseName);

            // Populate assignees if they exist
            if (initialCaseData.assignees && Array.isArray(initialCaseData.assignees)) {
                if (initialCaseData.assignees.length > 0) {
                    if (typeof initialCaseData.assignees[0] === 'string') {
                        setAssignees(initialCaseData.assignees);
                    } else if (initialCaseData.assignees[0]?.email) {
                        setAssignees(initialCaseData.assignees.map((a: any) => a.email));
                    }
                }
            }

            // Try to find caseQuery in caseQuery or caseData[0].caseQuery
            const query = initialCaseData.caseQuery || initialCaseData.caseData?.[0]?.caseQuery;
            if (query) setAccordianData(query);

            // Populate basic info from initial data
            const basicInfo: Record<string, any> = {};
            if (initialCaseData.caseName) basicInfo.caseName = initialCaseData.caseName;

            // Map any other root level fields that match investigation prompt keys
            investigationPrompts.forEach(prompt => {
                if (initialCaseData[prompt.key]) {
                    basicInfo[prompt.key] = initialCaseData[prompt.key];
                }
            });
            setBasicCaseInfo(basicInfo);

            // Map existing answers to queryData
            const answers: any[] = [];
            const targetQuery = query || accordionData;
            targetQuery?.forEach((section: any) => {
                section.questions?.forEach((q: any) => {
                    if (q.response?.answer) {
                        answers.push({
                            requestUuid: q.requestUuid,
                            request: q.response.answer,
                            form: q.response.form
                        });
                    }
                });
            });
            if (answers.length > 0) setQueryData(answers)
        }
    }, [initialCaseData, accordionData.length, investigationPrompts.length]);

    const handleUploadFileChange = async (event: React.ChangeEvent<HTMLInputElement>, index: number, requestUuid: string) => {
        const selectedFiles = event.target.files;
        if (!selectedFiles || selectedFiles.length === 0) return;

        if (files.length + selectedFiles.length > fileLimit) {
            toast.error(`You can only upload up to ${fileLimit} files.`);
            return;
        }

        const validFiles: File[] = [];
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
            validFiles.push(file);
        }

        if (validFiles.length === 0) return;

        setLoading(true);
        try {
            // STEP 2: Get Pre-signed URLs (Step 1 is skipped as Case already exists)
            const filesToPresign = validFiles.map(file => ({
                fileName: file.name,
                mimeType: file.type,
                size: file.size,
                fieldName: 'caseFiles'
            }));

            const presignedResponse = await HttpService.CoreApiPost('case/presigned-urls', {
                caseUuid: caseUuid,
                files: filesToPresign
            });

            const presignedData = presignedResponse?.data?.body;
            if (!presignedData || !Array.isArray(presignedData)) {
                throw new Error("Failed to get presigned URLs");
            }

            // STEP 3: Upload each file to Blob Storage
            const caseFilesUploadResults = [];
            for (let i = 0; i < presignedData.length; i++) {
                const presignedFile = presignedData[i];
                const originalFile = validFiles[i];

                await HttpService.Put(presignedFile.uploadUrl, originalFile, {
                    'x-ms-blob-type': 'BlockBlob',
                    'Content-Type': 'application/octet-stream'
                });

                caseFilesUploadResults.push({
                    fileName: presignedFile.fileName,
                    blobPath: presignedFile.blobPath,
                    uploadUrl: presignedFile.uploadUrl
                });
            }

            // STEP 4: Finalize Case with Files
            const finalizeResponse = await HttpService.CoreApiPost('case/add-file', {
                requestUuid: caseUuid,
                caseFiles: caseFilesUploadResults
            });

            if (finalizeResponse?.data?.body?.message) {
                toast.success(finalizeResponse?.data?.body?.message);
            }

            // Refresh file list and re-trigger AI analysis from parent
            await getFileData();

            await getCaseDetails?.();
        } catch (error: any) {
            console.error("File Upload Error:", error);
            toast.error(error?.response?.data?.message || error?.message || 'An error occurred while uploading files.');
        } finally {
            setLoading(false);
            // Clear the input value so the same file can be selected again if needed
            event.target.value = '';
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
                setOriginalAiCaseName(aiExtractedData.caseName);
                setBasicCaseInfo(prev => ({ ...prev, caseName: aiExtractedData.caseName }));
            }

            // Map other AI extracted fields to basicCaseInfo
            const aiBasicInfo: Record<string, any> = {};
            investigationPrompts.forEach(prompt => {
                if (aiExtractedData[prompt.key] && !aiBasicInfo[prompt.key]) {
                    aiBasicInfo[prompt.key] = aiExtractedData[prompt.key];
                }
            });

            if (Object.keys(aiBasicInfo).length > 0) {
                setBasicCaseInfo(prev => ({ ...prev, ...aiBasicInfo }));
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
                    setOriginalAiAnswers(aiAnswersMap);
                }
            }
        }
    }, [aiExtractedData, accordionData.length, investigationPrompts.length]);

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
        // Check dynamic investigation prompts for required fields in basic info
        const missingBasicField = investigationPrompts.find(prompt => {
            if (prompt.required) {
                const value = basicCaseInfo[prompt.key];
                return !value || (typeof value === 'string' && value.trim() === "");
            }
            return false;
        });

        if (missingBasicField) {
            toast.error(`${missingBasicField.label} is required`);
            const tabIndex = sidebarItems.findIndex(item => item.id === 'case-name');
            if (tabIndex !== -1) {
                setActiveTab(tabIndex);
                const element = sectionRefs.current['case-name'];
                if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
            }
            return false;
        }

        const invalidField = accordionData?.reduce((foundInvalid: any, section: any) => {
            if (foundInvalid) return foundInvalid;

            if (section.required) {
                const missingChild = section.questions.find((question: any) => {
                    const answerObj = queryData.find((item: any) => item.requestUuid === question.requestUuid);
                    const hasAnswer = answerObj && answerObj.request && answerObj.request.trim() !== "";
                    return !hasAnswer;
                });

                if (missingChild) return missingChild;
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
            return;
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

        try {
            // STEP 1: Filter data to only send changes
            const payload: any = {};

            // Only send caseName if it changed from the AI version
            if (caseName !== originalAiCaseName) {
                payload.caseName = caseName;
            }

            // Sync other basic info fields into payload
            Object.entries(basicCaseInfo).forEach(([key, value]) => {
                if (key !== 'caseName' && value) {
                    // Check if this key corresponds to a date prompt
                    const prompt = investigationPrompts.find(p => p.key === key);
                    if (prompt && prompt.type === 'date') {
                        payload[key] = formatDateForAPI(value);
                    } else {
                        payload[key] = value;
                    }
                }
            });

            if (userType === 'assistant') {
                payload.assignees = assignees;
            }

            // Filter queryData to only include what was changed or added beyond AI extraction
            const filteredQueries = queryData.filter(item => {
                const originalAnswer = originalAiAnswers[item.requestUuid];
                // Include if it wasn't in original AI data OR if the answer changed
                return originalAnswer === undefined || item.request !== originalAnswer;
            });

            if (filteredQueries.length > 0) {
                payload.caseQueries = filteredQueries;
            }

            const endPoint = userType === "assistant" ? `assistant/case/edit/${caseUuid}` : `case/update/${caseUuid}`;

            // Send as JSON since files are already uploaded via immediate upload
            const response = await HttpService.CoreApiPost(endPoint, payload);

            if (response?.data?.body?.message) {
                toast.success(response?.data?.body?.message);
            }
            dispatch(fetchHomeCases());
            onClose();
        } catch (error: any) {
            console.error("Case Update Error:", error);
            toast.error(error?.response?.data?.message || error?.message || 'An error occurred while submitting the form.');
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

    const CustomSelect = ({ value, onChange, options, placeholder, label }: any) => {
        const [isOpen, setIsOpen] = useState(false);
        const dropdownRef = useRef<HTMLDivElement>(null);

        useEffect(() => {
            const handleClickOutside = (event: MouseEvent) => {
                if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                    setIsOpen(false);
                }
            };
            document.addEventListener("mousedown", handleClickOutside);
            return () => document.removeEventListener("mousedown", handleClickOutside);
        }, []);

        return (
            <div className="relative w-full" ref={dropdownRef}>
                <style>{`
                    .custom-select-scrollbar::-webkit-scrollbar {
                        width: 6px;
                    }
                    .custom-select-scrollbar::-webkit-scrollbar-track {
                        background: transparent;
                    }
                    .custom-select-scrollbar::-webkit-scrollbar-thumb {
                        background: #e2e8f0;
                        border-radius: 10px;
                    }
                    .custom-select-scrollbar::-webkit-scrollbar-thumb:hover {
                        background: #cbd5e1;
                    }
                `}</style>
                <div
                    onClick={() => setIsOpen(!isOpen)}
                    className={`w-full bg-[#f8fafc] border ${isOpen ? 'border-[#3b82f6] bg-white ring-4 ring-blue-50/50' : 'border-[#e2e8f0]'} rounded-[10px] p-[12px_16px] text-[14px] flex items-center justify-between cursor-pointer transition-all duration-300 hover:border-[#cbd5e1]`}
                >
                    <span className={value ? "text-[#334155]" : "text-[#94a3b8]"}>
                        {value || placeholder || `Select ${label}`}
                    </span>
                    <IoIosArrowDown className={`text-lg text-[#94a3b8] transition-transform duration-300 ${isOpen ? 'rotate-180 text-[#3b82f6]' : ''}`} />
                </div>

                {isOpen && (
                    <div className="absolute z-50 w-full mt-2 bg-white border border-[#e2e8f0] rounded-[12px] shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="max-h-[220px] overflow-y-auto custom-select-scrollbar p-1.5">
                            {options?.map((opt: string) => (
                                <div
                                    key={opt}
                                    onClick={() => {
                                        onChange(opt);
                                        setIsOpen(false);
                                    }}
                                    className={`px-4 py-2.5 text-[14px] rounded-[8px] cursor-pointer transition-colors ${value === opt ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-[#334155] hover:bg-[#f8fafc]'}`}
                                >
                                    {opt}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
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
                    <div className="rounded-xl m-4 overflow-hidden shadow-sm border border-gray-100 bg-white transition-all duration-300 hover:shadow-md">
                        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 bg-white">
                            <div className="flex items-center gap-3">
                                <div className="text-xl bg-blue-50 text-blue-500 rounded-md p-2">
                                    <LuFileText />
                                </div>
                                <h3 className="text-base font-semibold text-[#003864]">
                                    Case Documents ({files.length + (aiExtractedData?.caseFiles?.length || 0) + (initialCaseData?.caseFiles?.length || 0)})
                                </h3>
                            </div>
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

                        <div className="p-6 space-y-4">
                            {/* Render Existing Files (for Edit Mode) */}
                            {initialCaseData?.caseFiles?.map((file: any) => (
                                <div key={`existing-file-${file.fileUuid}`} className="p-4 bg-white rounded-xl border border-gray-100 group">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100 text-blue-500">
                                                <LuFileText size={20} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-[14px] text-[#1a1a1a] mb-0.5">{file.fileName}</p>
                                                <p className="text-[12px] text-gray-400">Existing Document</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1.5 bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full border border-blue-100">
                                                <LuCircleCheck size={14} />
                                                <span className="text-[11px] font-bold uppercase tracking-wider">Saved</span>
                                            </div>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (onDeleteFile) onDeleteFile(file.fileUuid, "caseFiles");
                                                }}
                                                className="p-1 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-md transition-colors"
                                            >
                                                <LuX size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}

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
                        <div className={`grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mx-auto w-[95%] py-6`}>
                            {investigationPrompts.length > 0 ? (
                                investigationPrompts.map((prompt: any) => (
                                    <div key={prompt.key} className={`flex flex-col ${prompt.key === 'caseType' ? 'col-span-full' : ''}`}>
                                        <label className="block text-[14px] font-bold text-[#1F2937] mb-1.5 transition-colors group-hover:text-blue-600">
                                            {prompt.label} {prompt.required && <span className="text-[#3b82f6] ml-0.5">*</span>}
                                        </label>
                                        {prompt.type === 'dropdown' ? (
                                            <CustomSelect
                                                value={basicCaseInfo[prompt.key] || ""}
                                                onChange={(val: string) => handleBasicInfoChange(prompt.key, val)}
                                                options={prompt.options}
                                                placeholder={prompt.placeholder}
                                                label={prompt.label}
                                            />
                                        ) : (
                                            <Input
                                                name={prompt.key}
                                                fullWidth
                                                disableUnderline
                                                disabled={prompt.key === 'closeDate' ? !basicCaseInfo['dateReported'] : false}
                                                type={prompt.type || "text"}
                                                mask={prompt.type === 'date' ? '99-99-9999' : undefined}
                                                placeholder={prompt.type === 'date' ? 'mm-dd-yyyy' : (prompt.placeholder || `Enter ${prompt.label}`)}
                                                value={basicCaseInfo[prompt.key] || (prompt.key === 'caseName' ? caseName : "")}
                                                onChange={(e) => handleBasicInfoChange(prompt.key, (e as any).target.value)}
                                                sx={{
                                                    backgroundColor: '#f8fafc',
                                                    border: '1px solid #e2e8f0',
                                                    borderRadius: '10px',
                                                    padding: '8px 16px',
                                                    fontSize: '14px',
                                                    color: '#334155',
                                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                                    '&:hover': {
                                                        borderColor: '#cbd5e1',
                                                        backgroundColor: '#f1f5f9'
                                                    },
                                                    '&.Mui-disabled': {
                                                        backgroundColor: '#f1f5f9',
                                                        color: '#94a3b8',
                                                        cursor: 'not-allowed',
                                                    },
                                                    '&.Mui-focused': {
                                                        borderColor: '#3b82f6',
                                                        backgroundColor: '#fff',
                                                        boxShadow: '0 0 0 4px rgba(59, 130, 246, 0.08)'
                                                    },
                                                    '& input::placeholder': {
                                                        color: '#94a3b8',
                                                        opacity: 1
                                                    }
                                                }}
                                            />
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="col-span-full">
                                    <label className="block text-[14px] font-bold text-[#1F2937] mb-1.5 ">
                                        {item.title} {item.required && <span className="text-[#3b82f6]">*</span>}
                                    </label>
                                    <Input
                                        name='caseName'
                                        fullWidth
                                        disableUnderline
                                        placeholder='Enter Your Case Name'
                                        value={caseName}
                                        onChange={e => handleChange(e as any)}
                                        sx={{
                                            backgroundColor: '#f8fafc',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '10px',
                                            padding: '8px 16px',
                                            fontSize: '14px',
                                            transition: 'all 0.2s',
                                            '&.Mui-focused': {
                                                borderColor: '#3b82f6',
                                                backgroundColor: '#fff',
                                                boxShadow: '0 0 0 4px rgba(59, 130, 246, 0.08)'
                                            }
                                        }}
                                    />
                                </div>
                            )}
                            <div className="col-span-full">
                                <Typography sx={{ color: "#334155", fontSize: 13, mt: 2, textAlign: 'justify', lineHeight: 1.6 }} className="bg-blue-50/30 p-5 rounded-2xl border border-blue-100/50">
                                    <div className="flex gap-2">
                                        <HiMiniSparkles className="text-blue-500 mt-1 shrink-0" />
                                        <span>
                                            <strong className="text-blue-700">Note:</strong> For the best AI results, please ensure your responses follow the format provided in the examples for each question.
                                            Only sections marked with <span className="text-blue-600 font-bold">*</span> are mandatory. All other fields are optional.
                                        </span>
                                    </div>
                                </Typography>
                            </div>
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
                        isEdit={isEdit}
                    />
                    {/* </Paper> */}
                </div>
            );
        }

        return null;
    };

    const renderReviewScreen = () => {
        return (
            <div className="space-y-6 max-w-4xl mx-auto animate-fade-in pb-10">
                {/* Case Info Summary */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                        <div className="flex items-center gap-2">
                            <MdOutlineDescription className="text-blue-500 text-xl" />
                            <h3 className="font-bold text-[#1a1a1a]">Basic Information</h3>
                        </div>
                        <button onClick={() => setShowReview(false)} className="text-blue-500 text-sm font-semibold hover:underline">Edit</button>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        {investigationPrompts.length > 0 ? (
                            investigationPrompts.map((prompt: any) => (
                                <div key={prompt.key}>
                                    <p className="text-[12px] font-bold text-gray-400 uppercase tracking-wider mb-1">{prompt.label}</p>
                                    <p className="text-[15px] font-medium text-[#1a1a1a]">
                                        {basicCaseInfo[prompt.key] || (prompt.key === 'caseName' ? caseName : "—")}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <div>
                                <p className="text-[12px] font-bold text-gray-400 uppercase tracking-wider mb-1">Case Name</p>
                                <p className="text-[15px] font-medium text-[#1a1a1a]">{caseName}</p>
                            </div>
                        )}
                        {userType === 'assistant' && (
                            <div>
                                <p className="text-[12px] font-bold text-gray-400 uppercase tracking-wider mb-1">Assignees</p>
                                <div className="flex flex-wrap gap-2">
                                    {assignees.filter(e => e.trim()).map((email, idx) => (
                                        <span key={idx} className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-lg text-xs font-medium border border-blue-100">
                                            {email}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Documents Summary */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                        <div className="flex items-center gap-2">
                            <LuFileText className="text-blue-500 text-xl" />
                            <h3 className="font-bold text-[#1a1a1a]">Case Documents ({files.length + (aiExtractedData?.caseFiles?.length || 0) + (initialCaseData?.caseFiles?.length || 0)})</h3>
                        </div>
                        <button onClick={() => setShowReview(false)} className="text-blue-500 text-sm font-semibold hover:underline">Edit</button>
                    </div>
                    <div className="p-4 space-y-3">
                        {/* Render Existing Files in Review */}
                        {initialCaseData?.caseFiles?.map((file: any) => (
                            <div key={`rev-ex-${file.fileUuid}`} className="flex items-center justify-between p-3 rounded-xl bg-gray-50/50 border border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-white rounded-lg border border-gray-200">
                                        <LuFileText className="text-blue-500" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-[#1a1a1a] mb-0.5">{file.fileName}</p>
                                        <p className="text-xs text-gray-400">Existing Document</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5 bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full border border-blue-100">
                                    <LuCircleCheck size={14} />
                                    <span className="text-[10px] font-bold uppercase tracking-wider">Stored</span>
                                </div>
                            </div>
                        ))}

                        {files.map((fileArray, idx) => {
                            const file = fileArray?.[0];
                            if (!file) return null;
                            return (
                                <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-gray-50/50 border border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-white rounded-lg border border-gray-200">
                                            <LuFileText className="text-gray-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-[#1a1a1a] mb-0.5">{file.name}</p>
                                            <p className="text-xs text-gray-400">{formatFileSize(file.size)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1.5 bg-green-50 text-green-600 px-2.5 py-1 rounded-full border border-green-100">
                                        <LuCircleCheck size={14} />
                                        <span className="text-[10px] font-bold uppercase tracking-wider">Ready</span>
                                    </div>
                                </div>
                            );
                        })}
                        {aiExtractedData?.caseFiles?.map((file: any, index: number) => (
                            <div key={`ai-${index}`} className="flex items-center justify-between p-3 rounded-xl bg-gray-50/50 border border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-white rounded-lg border border-gray-200">
                                        <LuFileText className="text-gray-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-[#1a1a1a] mb-0.5">{file.fileName}</p>
                                        <p className="text-xs text-gray-400">AI Analyzed</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5 bg-green-50 text-green-600 px-2.5 py-1 rounded-full border border-green-100">
                                    <LuCircleCheck size={14} />
                                    <span className="text-[10px] font-bold uppercase tracking-wider">Processed</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Allegations Summary (NEW) */}
                {aiExtractedData?.allegations && Array.isArray(aiExtractedData.allegations) && aiExtractedData.allegations.length > 0 && (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                            <div className="flex items-center gap-2">
                                <MdOutlineAssignmentInd className="text-blue-500 text-xl" />
                                <h3 className="font-bold text-[#1a1a1a]">Allegations</h3>
                            </div>
                            <button onClick={() => setShowReview(false)} className="text-blue-500 text-sm font-semibold hover:underline">Edit</button>
                        </div>
                        <div className="p-6 space-y-6">
                            {aiExtractedData.allegations.map((a: any, idx: number) => (
                                <div key={idx} className="p-4 rounded-xl border border-blue-50 bg-blue-50/10">
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[12px] font-bold">
                                            {idx + 1}
                                        </div>
                                        <h4 className="font-bold text-[#1a1a1a] text-[15px]">{a.description || a.title || "Untitled Allegation"}</h4>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                        <div>
                                            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">Issues</p>
                                            <div className="space-y-1">
                                                {(Array.isArray(a.issues || a.incidents || a.incident) ? (a.issues || a.incidents || a.incident) : [a.issues || a.incidents || a.incident]).map((issue: any, iIdx: number) => (
                                                    <p key={iIdx} className="text-sm text-gray-700 font-medium">• {issue}</p>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 gap-3">
                                            <div>
                                                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">Complainants</p>
                                                <p className="text-sm text-gray-700 font-medium">{Array.isArray(a.complainants) ? a.complainants.join(", ") : (a.complainant || "Not specified")}</p>
                                            </div>
                                            <div>
                                                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">Respondents</p>
                                                <p className="text-sm text-gray-700 font-medium">{Array.isArray(a.respondents) ? a.respondents.join(", ") : (a.respondent || "Not specified")}</p>
                                            </div>
                                            <div>
                                                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">Witnesses</p>
                                                <p className="text-sm text-gray-700 font-medium">{Array.isArray(a.witnesses) ? a.witnesses.join(", ") : (a.witness || "Not specified")}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Investigation Details Summary */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                        <div className="flex items-center gap-2">
                            <HiMiniSparkles className="text-blue-500 text-xl" />
                            <h3 className="font-bold text-[#1a1a1a]">Investigation Details</h3>
                        </div>
                        <button onClick={() => setShowReview(false)} className="text-blue-500 text-sm font-semibold hover:underline">Edit</button>
                    </div>
                    <div className="p-6 space-y-8">
                        {accordionData.map((section: any) => {
                            const sectionQueries = queryData.filter(q =>
                                section.questions.some((sq: any) => sq.requestUuid === q.requestUuid)
                            );

                            if (sectionQueries.length === 0) return null;

                            return (
                                <div key={section.requestUuid}>
                                    <h4 className="text-[13px] font-bold text-blue-600 flex items-center gap-2 mb-4 uppercase tracking-wider">
                                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                                        {section.title}
                                    </h4>
                                    <div className="space-y-6">
                                        {section.questions.map((q: any) => {
                                            const response = queryData.find(qd => qd.requestUuid === q.requestUuid);
                                            if (!response?.request) return null;

                                            return (
                                                <div key={q.requestUuid} className="pl-4 border-l-2 border-gray-100">
                                                    <p className="text-[14px] font-semibold text-gray-700 mb-2">{q.question}</p>
                                                    <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                                                        <p className="text-[14px] text-gray-600 leading-relaxed whitespace-pre-wrap">
                                                            {response.request}
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    };


    return (
        <div className='h-full bg-gray-100 flex justify-center items-center'>
            <div className="  w-[70%] bg-gray-100 flex flex-col font-sans">
                {/* --- HEADER --- */}
                <div className=" px-6 py-4 border-b flex justify-between items-center  shadow-sm">
                    <div className="flex items-center gap-4">
                        {(showReview || initialCaseData) && (
                            <button
                                onClick={() => showReview ? setShowReview(false) : onClose()}
                                className="p-2 hover:bg-gray-200 rounded-full transition-colors mr-2 text-gray-600"
                            >
                                <HiChevronLeft size={24} />
                            </button>
                        )}
                        <div>
                            <h1 className="text-2xl ">{showReview ? 'Review Your Investigation' : (initialCaseData ? 'Edit Case' : 'Create New Investigation')}</h1>
                            <p className="text-sm text-gray-500 mt-1">
                                {showReview
                                    ? 'Please check the details below before final submission.'
                                    : (initialCaseData ? 'Review and update your investigation details.' : 'AI has extracted information from 1 document. Review and edit as needed.')
                                }
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-3 items-center">
                        <Button
                            onClick={() => {
                                if (!caseName || caseName.trim() === "") {
                                    toast.error('Case Name is required');
                                    return;
                                }
                                if (userType === 'assistant' && assignees.some(e => !e || e.trim() === "")) {
                                    toast.error('All Assignees must have a valid email');
                                    return;
                                }
                                if (!showReview) {
                                    if (!allRequiredFieldsFilled()) {
                                        toast.error("Please Complete All Fields Marked as Required");
                                        return;
                                    }
                                    if (initialCaseData) {
                                        handleFormSubmission();
                                    } else {
                                        setShowReview(true);
                                    }
                                } else {
                                    handleFormSubmission();
                                }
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
                            {loading ? (
                                <CircularProgress size={20} sx={{ color: "#fff" }} />
                            ) : (
                                showReview
                                    ? (initialCaseData ? 'Update Case' : 'Create Case')
                                    : (initialCaseData ? 'Update Case' : 'Review & Submit')
                            )}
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
                    {showReview ? renderReviewScreen() : renderAllContent()}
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