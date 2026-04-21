import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Box, Button, CircularProgress, Dialog, Tooltip, Typography, IconButton, Chip, Paper } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import { ChangeEventHandler, useEffect, useRef, useState } from 'react';


import { toast } from "react-toastify";
import { HttpService } from 'services/httpservice';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
import { fetchHomeCases } from 'store/slices/case-slice';
import CloseIcon from '@mui/icons-material/Close';
import axios from 'axios';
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
import { IoMdAdd, IoIosArrowDown } from 'react-icons/io';
import { FileDataDetail } from 'utils/interfaces';
import { MdOutlineDescription, MdOutlineAssignmentInd, MdOutlineFileUpload, MdInfoOutline, MdVisibility } from 'react-icons/md';
import { LuFileText, LuCircleCheck } from 'react-icons/lu';
import { HiMiniSparkles } from 'react-icons/hi2';
import { formatDateForAPI, formatDateForUI } from 'utils/common';
import { useNavigate } from '@reach/router';
import Input from 'components/form/Input';
import { RoomService } from 'services/roomservice';


const ManualAddCase = () => {
    const navigate = useNavigate();
    const [showEditor, setEditor] = useState(false);
    const fileLimit = Number(import.meta.env.VITE_FILE_LIMIT);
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
    const showOldUi = import.meta.env.VITE_FILE_UPLOAD_UI === 'true';
    const quillRef = useRef<ReactQuill>(null);
    const [occurrenceCount, setOccurrenceCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const headerRef = useRef<HTMLDivElement>(null);

    const [investigationPrompts, setInvestigationPrompts] = useState<any[]>([]);
    const [basicCaseInfo, setBasicCaseInfo] = useState<Record<string, any>>({});

    const scroll = (direction: 'left' | 'right') => {
        if (headerRef.current) {
            const scrollAmount = 200;
            headerRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };
    const dispatch = useAppDispatch();
    const [accordianLoader, setAccordianLoader] = useState(false);
    const [accordionData, setAccordianData] = useState([]);
    // State to hold the data from child
    const [queryData, setQueryData] = useState<any[]>([]);
    const totalQuestions = accordionData.reduce((count: number, section: any) => count + section.questions.length, 0);
    const queryDataCount = queryData?.length;
    const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const [files, setFiles] = useState<(File[] | undefined)[]>([]);
    const [fileData, setFileData] = useState<FileDataDetail[]>([]);
    const [casefilesData, setCasefilesData] = useState<any[]>([]);
    const [openSections, setOpenSections] = useState<string[]>([]); // Track open sections
    // New state to track active section for sidebar highlighting
    const [activeSection, setActiveSection] = useState<string>("case-name");
    const getFileData = async () => {
        try {
            const response = await HttpService.CoreApiGet('case-file-type/get');

            setFileData(response?.data?.body)
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Something went wrong")
        }
    }


    // Function to toggle accordion state
    const toggleAccordion = (sectionId: string) => {
        setOpenSections((prevState) =>
            prevState.includes(sectionId)
                ? prevState.filter((id) => id !== sectionId)
                : [...prevState, sectionId]
        );
    };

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

            if (!enhancedPrompt.find((p: any) => p.key === 'closeDate')) {
                enhancedPrompt.push({
                    key: 'closeDate',
                    label: 'Close Date',
                    type: 'date',
                    placeholder: 'mm-dd-yyyy',
                    required: false
                });
            }

            setInvestigationPrompts(enhancedPrompt);
        } catch (error) {
            console.error("Error fetching investigation prompts:", error);
        }
    };

    const getQueryData = async () => {
        try {
            setAccordianLoader(true)
            const response = await HttpService.CoreApiGet("case-queries/get")

            setAccordianData(response?.data?.body)
            setAccordianLoader(false)

        } catch (error) {
            console.error("Error fetching query data:", error);
            setAccordianLoader(false);
        }
    }

    useEffect(() => {
        getInvestigationPrompts();
        getQueryData();
        getFileData();
    }, []);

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
    const handleAssigneeChange = (index: number, event: React.ChangeEvent<HTMLInputElement>) => {
        const newAssignees = [...assignees];
        newAssignees[index] = event.target.value; // 'event.target.value' ab aasaani se access ho jaega
        setAssignees(newAssignees);
    };

    const addAssignee = () => {
        // Add a new empty string to the array to create a new input field
        setAssignees([...assignees, '']);
    };

    const removeAssignee = (index: number) => {
        // Filter out the assignee at the specified index
        const newAssignees = assignees.filter((_, i) => i !== index);
        setAssignees(newAssignees);
    };
    const handleUploadFileChange = (event: React.ChangeEvent<HTMLInputElement>, index: number, requestUuid: string) => {
        const selectedFiles = event.target.files;
        if (selectedFiles) {
            const updatedFiles = [...files];
            const newFileIndexes: number[] = [];

            // Check if the current number of files plus the selected files exceeds the limit
            if (updatedFiles.length + selectedFiles.length > fileLimit) {
                toast.error(`You can only upload up to ${fileLimit} files.`);
                return;
            }

            // Loop through each selected file and handle them individually
            for (let i = 0; i < selectedFiles.length; i++) {
                const file = selectedFiles[i];

                // Validate file extension (must be lowercase)
                const fileNameParts = file.name.split(".");
                if (fileNameParts.length > 1) {
                    const extension = fileNameParts[fileNameParts.length - 1];
                    if (extension !== extension.toLowerCase()) {
                        toast.error(
                            `File ${file.name} has an uppercase extension. Please rename to lowercase. Example: ${fileNameParts[0]}.${extension.toLowerCase()}`
                        );
                        continue; // Skip this file
                    }
                }

                // Check if the file type is allowed
                if (!isFileTypeAllowed(file)) {
                    toast.error(`${file.name} is not an allowed file type.`);
                    continue;
                }

                const fileIndex = updatedFiles.length; // New index for the current file

                // Add the new file to the array
                updatedFiles.push([file]);
                newFileIndexes.push(fileIndex);
            }

            setFiles(updatedFiles); // Update the state with all files

            // Check if the requestUuid already exists in casefilesData
            const existingData = casefilesData.find((data) => data.requestUuid === requestUuid);

            if (existingData) {
                // If it exists, update its fileIndexes
                existingData.fileIndexes = [...existingData.fileIndexes, ...newFileIndexes];
            } else {
                // Otherwise, create a new entry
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
            fileInputRefs.current[index]?.click(); // Trigger the file input click
        }
    };






    useEffect(() => {
        getFileData()
    }, [])
    const handleRemoveFile = (fileIndex: number, requestUuid: string) => {


        // Step 1: Remove the file index from the specific requestUuid
        const updatedCasefilesData = casefilesData.map((data) => {
            if (data.requestUuid === requestUuid) {
                // Remove the file index from the fileIndexes of the current requestUuid
                const newFileIndexes = data.fileIndexes.filter((index: number) => index !== fileIndex);

                return {
                    ...data,
                    fileIndexes: newFileIndexes,
                };
            }
            return data;
        });

        // Step 2: Update the fileIndexes for other requestUuids if they have a higher index
        const shiftedCasefilesData = updatedCasefilesData.map((data) => {
            // For every requestUuid, adjust all indexes greater than the removed index
            const updatedFileIndexes = data.fileIndexes.map((index: number) => {
                if (index > fileIndex) {
                    return index - 1; // Shift indexes down by 1
                }
                return index;
            });

            return {
                ...data,
                fileIndexes: updatedFileIndexes,
            };
        });

        // Step 3: Filter out the case data where no files are left
        const filteredCasefilesData = shiftedCasefilesData.filter(
            (data) => data.fileIndexes.length > 0
        );

        // Step 4: Ensure that the indexes across all fileIndexes are unique (no duplication)
        const allIndexes = filteredCasefilesData.flatMap((data) => data.fileIndexes);
        const uniqueIndexes = [...new Set(allIndexes)]; // Remove duplicates

        // Step 5: Update the casefilesData with unique indexes
        const finalCasefilesData = filteredCasefilesData.map((data) => {
            const updatedFileIndexes = data.fileIndexes.filter((index: number) => uniqueIndexes.includes(index));
            return {
                ...data,
                fileIndexes: updatedFileIndexes,
            };
        });

        // Step 6: Update the state with the updated casefilesData
        setCasefilesData(finalCasefilesData);


        // Step 7: Remove the file from the files array
        setFiles((prevFiles) => {
            const newFilesArray = prevFiles.filter((_, index) => index !== fileIndex);


            return newFilesArray;
        });
    };


    const allRequiredFieldsFilled = () => {
        // 1. Check basic investigation prompts (Case Name, Case Number, etc.)
        const missingBasicField = investigationPrompts.find(prompt => {
            if (prompt.required) {
                const value = basicCaseInfo[prompt.key] || (prompt.key === 'caseName' ? caseName : "");
                return !value || (typeof value === 'string' && value.trim() === "");
            }
            return false;
        });

        if (missingBasicField) {
            toast.error(`${missingBasicField.label} is required`);
            setActiveSection('case-name');
            const element = (window as any).document.getElementById(`section-case-name`);
            if (element) element.scrollIntoView({ behavior: "smooth", block: "center" });
            return false;
        }

        // 2. Check questionnaire accordion fields
        const missingQueryField = accordionData?.reduce((found: any, section: any) => {
            if (found) return found;

            const isSectionRequired = section.required === true || section.required === "true" || section.required === 1 || section.required === "1";

            if (isSectionRequired) {
                const incompleteQuestion = (section.questions || []).find((question: any) => {
                    const qUuid = question.requestUuid || question.id;
                    if (!qUuid) return false;

                    const existingAnswer = queryData.find((item: any) => item.requestUuid === qUuid);
                    let answerText = existingAnswer?.request || existingAnswer?.answer || "";

                    const strippedText = String(answerText)
                        .replace(/(Allegation|Issue|Incident|Incident\/issue|Occurrence)\s*\d*:?\s*/gi, '')
                        .replace(/(Complainant|Respondent|Witness)(?:\(s\))?:?\s*/gi, '')
                        .replace(/[\n\r\s,:]+/g, '')
                        .trim();

                    return !strippedText || strippedText.length === 0;
                });

                if (incompleteQuestion) return { section };
            } else {
                const incompleteRequiredQuestion = (section.questions || []).find((question: any) => {
                    const isQuestionRequired = question.required === true || question.required === "true" || question.required === 1 || question.required === "1";
                    if (!isQuestionRequired) return false;

                    const qUuid = question.requestUuid || question.id;
                    const existingAnswer = queryData.find((item: any) => item.requestUuid === qUuid);
                    let answerText = existingAnswer?.request || existingAnswer?.answer || "";

                    const strippedText = String(answerText).replace(/[\n\r\s,:]+/g, '').trim();
                    return !strippedText || strippedText.length === 0;
                });

                if (incompleteRequiredQuestion) return { section };
            }
            return null;
        }, null);

        if (missingQueryField) {
            const { section } = missingQueryField;
            const sectionId = section.requestUuid;

            toast.error(`Please complete the required fields in: ${section.title}`);

            if (!openSections.includes(sectionId)) {
                toggleAccordion(sectionId);
            }

            setTimeout(() => {
                const element = (window as any).document.getElementById(`accordion-${sectionId}`);
                if (element) {
                    element.scrollIntoView({ behavior: "smooth", block: "center" });
                    element.classList.add('bg-red-50', 'border-red-200');
                    setTimeout(() => element.classList.remove('bg-red-50', 'border-red-200'), 3000);
                }
            }, 300);

            return false;
        }

        return true;
    };





    // const allRequiredFieldsFilled = accordionData?.reduce((result: boolean, section: any) => {
    //   if (section.required) {
    //     // Check if all questions in this section are "required" in queryData
    //     const isAllRequired = section.questions.every((question: any) => {
    //       return queryData.some((item) => item.requestUuid === question.requestUuid);
    //     });

    //     // If any section has a question missing, return false immediately
    //     if (!isAllRequired) {
    //       return false;
    //     }
    //   }
    //   return result;
    // }, true); // Initial value is true, will return false if any issue is found

    // Function to handle data coming from child
    const handleQueryDataChange = (newData: any) => {
        setQueryData(prevData => {
            // Check if the requestUuid exists in the queryData array
            const existingIndex = prevData.findIndex(item => item.requestUuid === newData.requestUuid);
            if (existingIndex !== -1) {
                // Update existing data if found
                const updatedData = [...prevData];
                updatedData[existingIndex] = newData;
                return updatedData;
            } else {
                // Add new data if not found
                return [...prevData, newData];
            }
        });
    };

    const handleFindAndReplace = () => {
        const quill = quillRef.current?.getEditor();

        // Check if quill is defined
        if (!quill) {
            console.error("Quill editor is not initialized");
            return; // Exit early if quill is undefined
        }

        const text = quill.getText(); // Get the editor text
        const regex = new RegExp(findTerm, 'gi'); // Create a case-insensitive regex
        const matches = text.match(regex); // Find matches
        const count = matches ? matches.length : 0; // Count occurrences or set to 0 if no matches
        // setOccurrenceCount(count); // Update the state with the count


        const newText = text.replace(regex, replaceTerm); // Replace the found terms

        // Set the new content to the editor
        quill.setText(newText);

        // Set the selection at the end of the new text
        const length = newText.length; // Get the new length
        quill.setSelection(length, 0);
        setFindTerm("")
        setReplaceTerm("")
        setOccurrenceCount(0)// Set the cursor position at the end
    };




    const handleFindChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const term = event.target.value;
        setFindTerm(term);
        updateOccurrenceCount(term); // Update the count whenever the find term changes
    };

    // Define the type for the term parameter
    const updateOccurrenceCount = (term: string) => {
        const quill = quillRef.current?.getEditor();
        if (!quill) return;

        const text = quill.getText();
        const regex = new RegExp(term, 'gi'); // Create a case-insensitive regex
        const matches = text.match(regex);
        const count = matches ? matches.length : 0; // Count occurrences or set to 0 if no matches
        setOccurrenceCount(count); // Update the state with the count
    };


    const handleButtonClick = () => {

        fileInputRef?.current?.click();  // Trigger the file input click
    };
    const handleUploadButtonClick = () => {

        fileUploadRef?.current?.click();  // Trigger the file input click
    };

    const handleEditChange = () => {
        setEditPopup(!editPopup)
    }
    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        setEditPopup(false);
        setEditor(true)
        if (file) {
            const extension = file.name.split('.').pop()?.toLowerCase(); // Get the file extension

            // Store the uploaded file name
            setUploadedFileName(file.name);

            if (extension === 'docx') {
                const arrayBuffer = await file.arrayBuffer(); // Get ArrayBuffer from file

                // Convert DOCX to HTML using mammoth
                try {
                    const result = await mammoth.convertToHtml({ arrayBuffer });
                    const htmlContent = result.value;

                    setEditorContent(htmlContent || ''); // Ensure content is a string

                } catch (error) {
                    console.error("Error converting DOCX to HTML:", error);
                }
            } else if (extension === 'txt') {
                const reader = new FileReader();
                reader.onload = () => {
                    const textContent = reader.result as string; // Ensure it's treated as string
                    const editFile = window.confirm('Do you want to edit the uploaded text file?');
                    if (editFile) {
                        setEditorContent(textContent || ''); // Ensure content is a string
                    }
                };
                reader.readAsText(file);
            } else {
                alert('Unsupported file type. Please upload a DOCX or TXT file.');
            }
        }
    };
    const userInputComponent = <UserInput userInput={editorContent} />

    const handleSave = async () => {
        const fileName = uploadedFileName ? uploadedFileName.replace(/\.[^/.]+$/, '') + '_updated.docx' : 'file_updated.docx';

        if (!editorContent) {
            toast.error("Editor content is empty. Please add content to save.");
            return;
        }


        // Create a new Document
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

        // Generate the buffer and create a Blob
        const blob = await Packer.toBlob(doc);
        const docxFile = new File([blob], fileName, { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });

        // Add the newly created file to your file list
        const updatedFileList = [...fileList, docxFile].filter((file, index, self) =>
            index === self.findIndex(f => f.name === file.name)
        );

        // Update state
        setFileList(updatedFileList);
        setFileName(updatedFileList.map(file => file.name));

        // Reset editor content
        setEditorContent('');
        setEditor(false);


    };


    console.log({ fileLimit });


    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;

        if (files) {
            let error = false;
            const newAudioFiles: File[] = [];
            const newFiles: File[] = [];

            // Check the total number of files
            if (files.length + fileList.length > fileLimit) {
                error = true;
                toast.error(`You can upload a maximum of ${fileLimit} files.`);
            } else {
                Array.from(files).forEach((selectedFile) => {
                    if (!isFileTypeAllowed(selectedFile)) {
                        error = true;
                        toast.error(
                            `Invalid file type: ${selectedFile.name}. Allowed file types are: pdf, docx, txt, pptx, mp3, mp4, webm, wav.`
                        );
                        return;
                    }

                    // Check if the file is an audio file and separate it
                    if (
                        selectedFile.type === "audio/mpeg" ||   // MP3
                        selectedFile.type === "audio/mp4" ||    // M4A
                        selectedFile.type === "audio/x-m4a" ||  // Alternate M4A
                        selectedFile.type === "video/mp4"       // MP4
                    ) {
                        // Check audio file limit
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
            setEditPopup(false) // Reset the input value to allow re-uploading the same file(s)
        }
    };
    const isFileTypeAllowed = (file: File): boolean => {
        const allowedFileTypes = [
            'application/pdf',
            'application/msword', // .doc
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
            'text/plain',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'message/rfc822',
            // 'video/mp4',
            // 'video/webm',
            // 'audio/wav',
            // 'audio/mpeg',
            // 'audio/mp4',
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
    console.log({ userType });



    const handleFormSubmission = async () => {
        const validAssignees = assignees.filter(email => email.trim() !== '');

        if (!allRequiredFieldsFilled()) {
            return;
        }

        if (userType === "assistant" && validAssignees.length === 0) {
            toast.error('At Least One Assignee is required');
            setActiveSection('assignee-name');
            const element = (window as any).document.getElementById(`section-assignee-name`);
            if (element) element.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }

        if (files?.length === 0) {
            toast.error('At least one file is required');
            setActiveSection('upload-files');
            const element = (window as any).document.getElementById(`section-upload-files`);
            if (element) element.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }

        setLoading(true);
        try {
            // STEP 1: Create Case (JSON payload with Basic Info and Queries)
            const createPayload = {
                caseName,
                ...basicCaseInfo,
                caseQueries: queryData,
                ...(userType === 'assistant' && { assignees: validAssignees })
            };

            const createResponse = await HttpService.CoreApiPost('case/create', createPayload);
            const caseUuid = createResponse?.data?.body?.caseUuid;

            if (!caseUuid) {
                throw new Error("Case creation failed: Case UUID not received.");
            }

            // STEP 2, 3, 4: Upload all files across all categories
            const allFilesToPresign: any[] = [];
            const fileMapping: { file: File, categoryUuid: string }[] = [];

            for (const categoryEntry of casefilesData) {
                const categoryUuid = categoryEntry.requestUuid;
                const fileIndexes = categoryEntry.fileIndexes;

                if (!fileIndexes || fileIndexes.length === 0) continue;

                const categoryFiles = fileIndexes
                    .map((idx: number) => files[idx]?.[0])
                    .filter((file: File | undefined): file is File => !!file);

                categoryFiles.forEach((file: File) => {
                    allFilesToPresign.push({
                        fileName: file.name,
                        mimeType: file.type || 'application/octet-stream',
                        size: file.size,
                        fieldName: "caseFiles"
                    });
                    fileMapping.push({ file, categoryUuid });
                });
            }

            if (allFilesToPresign.length > 0) {
                // STEP 2: Get Presigned URLs for ALL files
                const presignedPayload = {
                    caseUuid,
                    files: allFilesToPresign
                };

                const presignedUrlsResponse = await HttpService.CoreApiPost('case/presigned-urls', presignedPayload);
                const urlsData = presignedUrlsResponse?.data?.body;

                if (urlsData && Array.isArray(urlsData)) {
                    const uploadedFilesNotification: any[] = [];

                    // STEP 3: Upload each binary to its presigned URL
                    for (let i = 0; i < urlsData.length; i++) {
                        const urlInfo = urlsData[i];
                        const { file, categoryUuid } = fileMapping[i];

                        try {
                            // PUT binary to blob storage
                            await HttpService.Put(urlInfo.uploadUrl, file, {
                                'x-ms-blob-type': 'BlockBlob',
                                'Content-Type': 'application/octet-stream'
                            });

                            uploadedFilesNotification.push({
                                fileName: urlInfo.fileName,
                                blobPath: urlInfo.blobPath,
                                uploadUrl: urlInfo.uploadUrl,
                                requestUuid: categoryUuid // Keep track of category
                            });
                        } catch (putError) {
                            console.error(`Error uploading ${urlInfo.fileName}:`, putError);
                            toast.error(`Failed to upload ${urlInfo.fileName}`);
                        }
                    }

                    // STEP 4: Notify backend about all uploaded files in one hit
                    if (uploadedFilesNotification.length > 0) {
                        await HttpService.CoreApiPost('case/add-file', {
                            requestUuid: caseUuid,
                            caseFiles: uploadedFilesNotification
                        });
                    }
                }
            }

            toast.success("Case created and documents processed successfully!");
            dispatch(fetchHomeCases());

            navigate('/');

        } catch (error: any) {
            console.error("Submission failed:", error);
            toast.error(error?.response?.data?.message || 'An error occurred during case creation.');
        } finally {
            setLoading(false);
        }
    };

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();

        const files = event.dataTransfer.files;
        handleFileChange({ target: { files } } as React.ChangeEvent<HTMLInputElement>);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value.includes("/")) {
            toast.error("Slash (/) character is not allowed.");
        } else {
            setCaseName(value);
        }

    };

    // A function to handle sidebar item click
    const handleSidebarItemClick = (sectionId: string) => {
        setActiveSection(sectionId);

        // For non-accordion sections
        const element = (window as any).document.getElementById(`section-${sectionId}`);
        if (element) {
            // Add temporary highlight effect class
            element.classList.add('bg-blue-50');
            element.classList.add('border-l-4');
            element.classList.add('border-blue-500');

            element.scrollIntoView({ behavior: 'smooth', block: 'center' });

            // Remove highlight after a delay
            setTimeout(() => {
                element.classList.remove('bg-blue-50');
                element.classList.remove('border-l-4');
                element.classList.remove('border-blue-500');
            }, 2000);
            return;
        }

        // For accordion sections (Case Queries)
        const accordionSection = accordionData.find((section: any) => section.requestUuid === sectionId);
        if (accordionSection) {
            // Open the accordion if it's not already open
            if (!openSections.includes(sectionId)) {
                toggleAccordion(sectionId);
            }

            // Scroll to the accordion header first
            const headerElement = (window as any).document.getElementById(`accordion-${sectionId}`);
            if (headerElement) {
                headerElement.scrollIntoView({ behavior: "smooth", block: "start" });
            }

            // Then scroll to the section content when it's ready
            const scrollToSectionWhenReady = () => {
                const sectionElement = (window as any).document.getElementById(`section-${sectionId}`);
                if (sectionElement) {
                    sectionElement.scrollIntoView({ behavior: "smooth", block: "center" });

                    sectionElement.classList.add('bg-blue-50');
                    setTimeout(() => sectionElement.classList.remove('bg-blue-50'), 2000);
                } else {
                    setTimeout(scrollToSectionWhenReady, 100);
                }
            };
            setTimeout(scrollToSectionWhenReady, 300);
        }
    };


    // Generate sidebar items based on accordion data
    const sidebarItems = [
        { id: "case-name", title: "Basic Case Information", required: true },

        ...(userType === "assistant"
            ? [{ id: "assignee-name", title: "Assignee Name", required: true }]
            : []),

        ...accordionData.map((section: any) => ({
            id: section.requestUuid,
            title: section.title,
            required: section.required,
        })),

        { id: "upload-files", title: "Upload Files", required: true },
    ];


    // Calculate progress
    const totalSections = sidebarItems.length;
    const isBasicInfoComplete = investigationPrompts.every(p => !p.required || (basicCaseInfo[p.key] && String(basicCaseInfo[p.key]).trim() !== ""));
    const completedSections = (isBasicInfoComplete ? 1 : 0) + (files.length > 0 ? 1 : 0) + (userType === 'assistant' && assignees.some(a => a.trim() !== "") ? 1 : 0);
    const progressPercentage = Math.min((completedSections / totalSections) * 100, 100);

    return (
        <div className="bg-[#F9FAFB] min-h-full">
            <div className='flex flex-col' style={{ height: '100%' }}>
                {/* Combined Sticky Header */}
                <div className='sticky top-0 z-30 bg-white border-b shadow-sm'>
                    <div className="w-full mx-auto px-8 py-4 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <IconButton
                                onClick={() => navigate('/')}
                                sx={{
                                    bgcolor: '#F3F4F6',
                                    '&:hover': { bgcolor: '#E5E7EB' },
                                    borderRadius: '12px'
                                }}
                            >
                                <ArrowBackIcon sx={{ color: '#374151', fontSize: 20 }} />
                            </IconButton>
                            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Create New Investigation</h1>
                        </div>
                        <Button
                            onClick={handleFormSubmission}
                            disabled={loading}
                            sx={{
                                backgroundColor: "#0090FF",
                                color: "#fff",
                                '&:hover': { backgroundColor: "#007acc" },
                                px: 4,
                                py: 1.2,
                                borderRadius: "10px",
                                textTransform: "none",
                                fontWeight: 700,
                                boxShadow: '0 4px 6px -1px rgba(0, 144, 255, 0.2)'
                            }}
                        >
                            {loading ? <CircularProgress size={18} color="inherit" /> : 'Create New Case'}
                        </Button>
                    </div>

                    {/* Navigation Tabs with Arrows */}
                    <div className='flex items-center px-4 h-14 bg-gray-50/30 border-t border-gray-50'>
                        <IconButton onClick={() => scroll('left')} size="small" className="hover:bg-gray-200/50">
                            <ChevronLeftIcon sx={{ fontSize: 20 }} />
                        </IconButton>
                        <div
                            ref={headerRef}
                            className='flex items-center gap-4 overflow-x-auto px-4 no-scrollbar flex-1 h-full'
                            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                        >
                            <style>{`
                                .no-scrollbar::-webkit-scrollbar {
                                    display: none;
                                }
                            `}</style>
                            {sidebarItems.map((item) => (
                                <div
                                    key={item.id}
                                    className={`px-4 py-1.5 rounded-full cursor-pointer whitespace-nowrap transition-all duration-200 border ${activeSection === item.id
                                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                                        : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:text-blue-600'
                                        }`}
                                    onClick={() => handleSidebarItemClick(item.id)}
                                >
                                    <div className='flex items-center gap-1.5'>
                                        <span className='font-bold text-[13px]'>{item.title}</span>
                                        {item.required && <span className={activeSection === item.id ? 'text-blue-200' : 'text-red-500'}>*</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <IconButton onClick={() => scroll('right')} size="small" className="hover:bg-gray-200/50">
                            <ChevronRightIcon sx={{ fontSize: 20 }} />
                        </IconButton>
                    </div>
                </div>

                {/* Main Scrollable Content */}
                <div className='flex-1 overflow-y-auto bg-gray-50/30' id="parent-container">
                    <div className="max-w-5xl mx-auto p-8 pt-10 space-y-8">



                        {/* 1. Basic Case Information Section */}
                        <Box className='p-8 mx-4 bg-white rounded-lg border border-gray-100 shadow-sm transition-all' id="section-case-name">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2.5 bg-blue-50 rounded-xl">
                                    <MdOutlineDescription className="text-blue-500 text-xl" />
                                </div>
                                <h3 className='font-bold text-xl text-gray-800 tracking-tight'>Basic Case Information</h3>
                                <Chip label="Required" size="small" sx={{ bgcolor: '#800000', color: 'white', fontWeight: 700, borderRadius: '6px', height: '22px' }} />
                            </div>

                            <div className={`grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mx-auto w-full py-4`}>
                                {investigationPrompts.length > 0 ? (
                                    investigationPrompts.map((prompt: any) => (
                                        <div key={prompt.key} className={`flex flex-col ${prompt.key === 'caseType' ? 'col-span-full' : ''}`}>
                                            <label className="block text-[14px] font-bold text-[#1F2937] mb-1.5 ">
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
                                    <>
                                        <div className="col-span-full">
                                            <label className="block text-[14px] font-bold text-[#1F2937] mb-1.5 ">
                                                Case Name <span className="text-[#3b82f6]">*</span>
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
                                        <div className="flex flex-col">
                                            <label className="block text-[14px] font-bold text-[#1F2937] mb-1.5 ">
                                                Close Date
                                            </label>
                                            <Input
                                                name="closeDate"
                                                fullWidth
                                                disableUnderline
                                                disabled={!basicCaseInfo['dateReported']}
                                                type="date"
                                                mask="99-99-9999"
                                                placeholder="mm-dd-yyyy"
                                                value={basicCaseInfo.closeDate || ""}
                                                onChange={(e) => handleBasicInfoChange("closeDate", (e as any).target.value)}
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
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="mt-4 flex items-start gap-2 text-gray-500 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                                <MdInfoOutline className="text-gray-400 mt-0.5 flex-shrink-0" />
                                <p className="text-[13px] leading-relaxed text-left">
                                    Only sections marked with <span className="text-red-500 font-bold">*</span> are mandatory.
                                </p>
                            </div>
                        </Box>

                        {/* 2. Assign To Section (Conditional) */}
                        {userType === "assistant" && (
                            <Paper elevation={0} id='section-assignee-name' className='p-8 rounded-3xl border border-gray-100 shadow-sm' >
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-2.5 bg-purple-50 rounded-xl">
                                        <MdOutlineAssignmentInd className="text-purple-500 text-xl" />
                                    </div>
                                    <h3 className='font-bold text-xl text-gray-800 tracking-tight'>Assign To</h3>
                                    <Chip label="Required" size="small" sx={{ bgcolor: '#800000', color: 'white', fontWeight: 700, borderRadius: '6px', height: '22px' }} />
                                </div>
                                <div className='space-y-4'>
                                    {assignees?.map((email, index) => (
                                        <div key={index} className='flex items-center gap-3 group'>
                                            <input
                                                type="email"
                                                placeholder='Enter Assignee Email'
                                                value={email}
                                                onChange={(e) => handleAssigneeChange(index, e)}
                                                className='w-full rounded-xl border-gray-200 p-4 border focus:border-purple-500 focus:ring-4 focus:ring-purple-50/50 outline-none transition-all text-[15px] font-medium'
                                            />
                                            <IconButton
                                                onClick={index === assignees.length - 1 ? addAssignee : () => removeAssignee(index)}
                                                className="transition-transform duration-200 hover:scale-110"
                                            >
                                                {index === assignees.length - 1 ? (
                                                    <AddCircleOutlineIcon className="text-blue-500" fontSize="large" />
                                                ) : (
                                                    <RemoveCircleOutlineIcon className="text-red-500" fontSize="large" />
                                                )}
                                            </IconButton>
                                        </div>
                                    ))}
                                </div>
                            </Paper>
                        )}

                        {/* 3. Investigation Details (Accordions) */}
                        <div className='space-y-4'>
                            <DetailAccordian
                                parentElement={parentElement}
                                openSections={openSections}
                                toggleAccordion={toggleAccordion}
                                accordianLoader={accordianLoader}
                                accordionData={accordionData}
                                onQueryDataChange={handleQueryDataChange}
                                queryData={queryData}
                                isEdit={false}
                            />
                        </div>

                        {/* 4. File Upload Section */}
                        <Paper elevation={0} id="section-upload-files" className='p-8 rounded-3xl border border-gray-100 shadow-sm'>
                            <div className="flex justify-between items-center mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-orange-50 rounded-xl">
                                        <MdOutlineFileUpload className="text-orange-500 text-xl" />
                                    </div>
                                    <h3 className='font-bold text-xl text-gray-800 tracking-tight'>Case Documents ({files.length})</h3>
                                </div>
                                {/* <Button
                                    onClick={() => setEditPopup(true)}
                                    startIcon={<IoMdAdd />}
                                    sx={{
                                        color: '#374151',
                                        bgcolor: 'white',
                                        border: '1px solid #E5E7EB',
                                        borderRadius: '10px',
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        px: 2,
                                        '&:hover': { bgcolor: '#F9FAFB', borderColor: '#D1D5DB' }
                                    }}
                                >
                                    Add More Files
                                </Button> */}
                            </div>

                            {/* Editor Mode (if active) */}
                            {showEditor && (
                                <div className="w-full mb-8 bg-gray-50 p-6 rounded-2xl border border-gray-200 shadow-inner">
                                    <p className='text-[#FF0000] text-[14px] mb-4 flex items-center gap-2'>
                                        <MdInfoOutline />
                                        <span><span className='font-bold'>Note:</span> Ensure file names are unrelated to content to preserve anonymity.</span>
                                    </p>
                                    <div className='grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6'>
                                        <input
                                            type="text"
                                            value={findTerm}
                                            onChange={handleFindChange}
                                            placeholder="Find"
                                            className='rounded-xl border-gray-200 p-3 border outline-none focus:border-blue-500'
                                        />
                                        <input
                                            type="text"
                                            value={replaceTerm}
                                            onChange={(e) => setReplaceTerm(e.target.value)}
                                            placeholder="Replace"
                                            className='rounded-xl border-gray-200 p-3 border outline-none focus:border-blue-500'
                                        />
                                        <Button variant="contained" onClick={handleFindAndReplace} sx={{ borderRadius: '10px', textTransform: 'none', bgcolor: '#0090FF' }}>Replace All</Button>
                                    </div>
                                    <div className="mb-4 text-sm font-medium text-gray-600 px-1">Occurrences: <span className="text-blue-600">{occurrenceCount}</span></div>
                                    <ReactQuill
                                        value={editorContent}
                                        onChange={setEditorContent}
                                        className="bg-white rounded-xl overflow-hidden border-gray-300"
                                        ref={quillRef}
                                    />
                                    <div className='flex justify-center mt-6'>
                                        <Button variant="contained" onClick={handleSave} sx={{ borderRadius: '10px', px: 4, bgcolor: '#10B981', '&:hover': { bgcolor: '#059669' } }}>Save Updated File</Button>
                                    </div>
                                </div>
                            )}

                            {/* Old UI vs New Document Cards */}
                            {showOldUi ? (
                                <div className="bg-blue-50/50 p-10 rounded-2xl border-2 border-dashed border-blue-200 text-center transition-colors hover:bg-blue-50" onClick={handleEditChange} style={{ cursor: 'pointer' }}>
                                    <MdOutlineFileUpload className="text-4xl text-blue-400 mx-auto mb-3" />
                                    <p className='text-lg font-semibold text-gray-700'>
                                        <span className='text-[#0090FF]'>Upload</span> files or drag and drop here
                                    </p>
                                    <p className='text-sm text-gray-400 mt-2'>docx, pdf, pptx, mp3, txt supported</p>
                                </div>
                            ) : (
                                <div className="space-y-8">
                                    {fileData?.length ? fileData?.map((category: any, catIndex: number) => (
                                        <div key={catIndex} className="space-y-5 animate-fade-in">
                                            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                                                <h4 className="font-bold text-gray-500 text-xs uppercase tracking-[0.1em]">{category?.title}</h4>
                                                <Button
                                                    onClick={() => handleUploadFileButtonClick(catIndex)}
                                                    startIcon={<IoMdAdd />}
                                                    size="small"
                                                    sx={{
                                                        color: '#0090FF',
                                                        textTransform: 'none',
                                                        fontWeight: 700,
                                                        fontSize: '12px',
                                                        '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' }
                                                    }}
                                                >
                                                    Upload
                                                </Button>
                                            </div>

                                            <div className="space-y-4">
                                                {casefilesData?.map((caseFileEntry, entryIndex) => {
                                                    if (caseFileEntry?.requestUuid !== category?.requestUuid) return null;

                                                    return (
                                                        <div key={entryIndex} className="space-y-3">
                                                            {caseFileEntry?.fileIndexes?.length > 0 ? (
                                                                caseFileEntry?.fileIndexes?.map((fileIdx: number, idxInCat: number) => {
                                                                    const actualFile = files?.[fileIdx]?.[0];
                                                                    if (!actualFile) return null;

                                                                    return (
                                                                        <div key={idxInCat} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                                                                            <div className="flex items-center gap-4">
                                                                                <div className="p-3 bg-gray-50 rounded-xl group-hover:bg-blue-50 transition-colors">
                                                                                    <LuFileText className="text-2xl text-gray-400 group-hover:text-blue-500" />
                                                                                </div>
                                                                                <div>
                                                                                    <p className="font-bold text-gray-800 text-[14px]">{actualFile.name}</p>
                                                                                    <p className="text-[11px] text-gray-400 font-medium">{(actualFile.size / 1024).toFixed(1)} KB</p>
                                                                                </div>
                                                                            </div>
                                                                            <div className="flex items-center gap-4">
                                                                                <div className="flex items-center gap-1.5 bg-green-50 text-green-600 px-3 py-1 rounded-full border border-green-100">
                                                                                    <LuCircleCheck size={14} className="stroke-[3]" />
                                                                                    <span className="text-[10px] font-bold uppercase tracking-wider">Processed</span>
                                                                                </div>
                                                                                <IconButton size="small" onClick={() => handleRemoveFile(fileIdx, category?.requestUuid)} className="text-gray-300 hover:text-red-500">
                                                                                    <CloseIcon sx={{ fontSize: 18 }} />
                                                                                </IconButton>
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })
                                                            ) : null}
                                                        </div>
                                                    );
                                                })}

                                                {/* Hidden Native Input */}
                                                <input
                                                    type="file"
                                                    multiple
                                                    className="hidden"
                                                    ref={(el: HTMLInputElement | null) => {
                                                        if (fileInputRefs.current) { fileInputRefs.current[catIndex] = el; }
                                                    }}
                                                    onChange={(event) => handleUploadFileChange(event, catIndex, category?.requestUuid)}
                                                />
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="text-center py-10 text-gray-400 font-medium">No file categories found.</div>
                                    )}
                                </div>
                            )}
                        </Paper>

                        {/* Sticky Bottom Actions */}
                        <div className="sticky bottom-8 z-10 mx-auto max-w-5xl">
                            <Box className="p-4 bg-white/90 rounded-md border border-white flex justify-between items-center shadow-md">
                                <Button
                                    sx={{ color: '#6B7280', fontWeight: 600, textTransform: 'none', px: 4 }}
                                    onClick={() => window.history.back()}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleFormSubmission}
                                    disabled={loading}
                                    variant="contained"
                                    sx={{
                                        backgroundColor: "#0090FF",
                                        '&:hover': { backgroundColor: "#007acc" },
                                        px: 6,
                                        py: 1.5,
                                        borderRadius: "12px",
                                        textTransform: "none",
                                        fontWeight: 700,
                                        boxShadow: '0 8px 20px -6px rgba(0, 144, 255, 0.4)'
                                    }}
                                >
                                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Review & Create Case'}
                                </Button>
                            </Box>
                        </div>
                    </div>
                </div>
            </div>

            {/* File Edit Dialog (PII Anonymization) */}
            <Dialog open={editPopup} PaperProps={{ sx: { borderRadius: '24px', p: 1 } }}>
                <Box sx={{ padding: "32px", width: "450px" }}>
                    <Box sx={{ display: "flex", justifyContent: "end", mb: 2 }}>
                        <IconButton onClick={() => setEditPopup(false)} size="small">
                            <CloseIcon className='text-gray-400' />
                        </IconButton>
                    </Box>
                    <div className="mb-6">
                        <div className="bg-blue-50 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-[#0B5FFF]">
                            <MdInfoOutline size={24} />
                        </div>
                        <h3 className='font-bold text-xl text-gray-900 mb-2'>Anonymize your data?</h3>
                        <p className='text-gray-500 text-[14px] leading-relaxed'>
                            Replace personally identifiable information (PII) directly in your browser before uploading to Kolabrya.
                            <span className="block mt-2 text-xs font-medium text-blue-600 bg-blue-50 p-2 rounded-lg">Available for .docx files only, processed one at a time.</span>
                        </p>
                    </div>
                    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
                        <Button
                            onClick={handleButtonClick}
                            sx={{
                                border: "1px solid #E5E7EB",
                                color: "#374151",
                                px: 4, py: 1, borderRadius: '10px', textTransform: 'none', fontWeight: 600
                            }}
                        >
                            No, keep original
                        </Button>
                        <Button
                            onClick={handleUploadButtonClick}
                            variant="contained"
                            sx={{
                                bgcolor: "#0B5FFF",
                                color: "#fff",
                                px: 4, py: 1, borderRadius: '10px', textTransform: 'none', fontWeight: 600,
                                '&:hover': { bgcolor: '#004ecb' }
                            }}
                        >
                            Yes, anonymize
                        </Button>
                    </Box>
                    {/* Hidden Native Inputs */}
                    <input type="file" ref={fileUploadRef} multiple style={{ display: "none" }} onChange={handleFileUpload} />
                    <input type="file" ref={fileInputRef} multiple style={{ display: "none" }} onChange={handleFileChange} />
                </Box>
            </Dialog>
        </div>
    );
};

export default ManualAddCase;
