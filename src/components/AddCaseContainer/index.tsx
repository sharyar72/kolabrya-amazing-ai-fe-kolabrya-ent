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

interface FeedbackProps {
    onClose: () => void;
    fileData: FileDataDetail[];
    getFileData: () => Promise<void>;
    updateProgress?: (progress: number) => void;
}

const AddCaseContainer = ({ onClose, fileData, getFileData, updateProgress }: FeedbackProps) => {
    const [showEditor, setEditor] = useState(false);
    const fileLimit: any = process.env.REACT_APP_FILE_LIMIT;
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
    const [accordionData, setAccordianData] = useState([]);
    // State to hold the data from child
    const [queryData, setQueryData] = useState<any[]>([]);
    const totalQuestions = accordionData.reduce((count: number, section: any) => count + section.questions.length, 0);
    const queryDataCount = queryData?.length;
    const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const [files, setFiles] = useState<(File[] | undefined)[]>([]);
    const [casefilesData, setCasefilesData] = useState<any[]>([]);
    const [openSections, setOpenSections] = useState<string[]>([]); // Track open sections
    
    // --- NEW: Active Tab State ---
    const [activeTab, setActiveTab] = useState(0);

    // --- Sidebar Items Logic Reused for Tabs ---
    const sidebarItems = [
        { id: "case-name", title: "Name your case", required: true },

        ...(userType === "assistant"
            ? [{ id: "assignee-name", title: "Assignee Name", required: true }]
            : []),

        ...accordionData.map((section: any) => ({
            id: section.requestUuid,
            title: section.title,
            required: section.required,
            originalData: section // Keeping reference to original data for rendering
        })),

        { id: "upload-files", title: "Upload Files", required: true },
    ];

    // Function to toggle accordion state
    const toggleAccordion = (sectionId: string) => {
        setOpenSections((prevState) =>
            prevState.includes(sectionId)
                ? prevState.filter((id) => id !== sectionId)
                : [...prevState, sectionId]
        );
    };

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
    
    useEffect(() => {
        getQueryData();
        getFileData()
    }, [])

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
                    // Add a small timeout to allow render before focusing
                    setTimeout(() => {
                         const element = (window as any).document.getElementById(`accordion-${parentSectionId}`);
                         if(element) element.scrollIntoView({ behavior: "smooth", block: "center" });
                    }, 100);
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

        if (files?.length === 0) {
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
        if(userType === 'assistant'){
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
            const response = await HttpService.CoreApiPost('case/create', formData);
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
    const renderActiveContent = () => {
        const activeItem: any = sidebarItems[activeTab];

        if (!activeItem) return null;

        // 1. Case Name Section
        if (activeItem.id === 'case-name') {
            return (
                <div id="section-case-name" className='animate-fade-in w-full'>
                    <Paper elevation={0} className="p-6 rounded-xl border border-gray-200">
                        <p className='font-semibold text-xl mb-4 text-gray-800'>Name your case <span className='text-red-500'>*</span></p>
                        <div className='w-full'>
                            <input
                                placeholder='Enter Your Case Name'
                                value={caseName}
                                onChange={e => handleChange(e)}
                                className='w-full rounded-md border-[#0090FF] p-3 border outline-none focus:ring-2 focus:ring-blue-100 transition-all'
                            />
                        </div>
                        <Typography sx={{ color: "#800000", fontSize: 14, mt: 3, textAlign: 'justify' }} className="bg-red-50 p-3 rounded-md">
                            For the best AI results, please ensure your responses follow the format provided in the examples for each question.
                            Please note that only sections marked with * are mandatory.
                            All other fields are optional and can be filled out if relevant to you.
                        </Typography>
                    </Paper>
                </div>
            );
        }

        // 2. Assignee Section (Assistant Only)
        if (activeItem.id === 'assignee-name') {
            return (
                <div id='assigne-name' className='animate-fade-in'>
                    <Paper elevation={0} className="p-6 rounded-xl border border-gray-200">
                        <p className='font-semibold text-xl mb-4 text-gray-800'>Assign To <span className='text-red-500'>*</span></p>
                        <div className='space-y-4 max-w-2xl'>
                            {assignees?.map((email, index) => (
                                <div key={index} className='flex items-center gap-3'>
                                    <input
                                        type="email"
                                        placeholder='Enter Assignee Email'
                                        value={email}
                                        onChange={(e) => handleAssigneeChange(index, e)}
                                        className='w-full rounded-md border-[#0090FF] p-2 border outline-none'
                                    />
                                    <button
                                        type="button"
                                        onClick={index === assignees.length - 1 ? addAssignee : () => removeAssignee(index)}
                                        className="transition-transform duration-200 ease-in-out hover:scale-110"
                                    >
                                        {index === assignees.length - 1 ? (
                                            <AddCircleOutlineIcon className="text-blue-500" fontSize="large" />
                                        ) : (
                                            <RemoveCircleOutlineIcon className="text-red-500" fontSize="large" />
                                        )}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </Paper>
                </div>
            );
        }

        // 3. Upload Files Section
        if (activeItem.id === 'upload-files') {
            return (
                <div id="section-upload-files" className='animate-fade-in'>
                    <Paper elevation={0} className="p-6 rounded-xl border border-gray-200">
                        <h3 className="font-semibold text-xl mb-4 text-gray-800">Upload Files <span className='text-red-500'>*</span></h3>
                        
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
                    </Paper>
                </div>
            );
        }

        // 4. Dynamic Sections (Accordion Data)
        // Check if the current ID exists in accordionData
        const isDynamicSection = accordionData.some((sec: any) => sec.requestUuid === activeItem.id);
        
        if (isDynamicSection) {
            // We find the specific section data from accordionData
            const currentSectionData = accordionData.filter((sec: any) => sec.requestUuid === activeItem.id);
            
            return (
                <div className='animate-fade-in'>
                     <Paper elevation={0} className="p-6 rounded-xl border border-gray-200">
                        <div className="mb-4 pb-2 border-b">
                            <h3 className="font-semibold text-xl text-gray-800">{activeItem.title}</h3>
                            {activeItem.required && <span className="text-xs text-red-500 font-medium">Required *</span>}
                        </div>
                        
                        {/* Reuse DetailAccordian but pass ONLY the current section.
                           This creates the "Tabbed Form" effect where you only see questions for this tab.
                        */}
                        <DetailAccordian
                            parentElement={parentElement}
                            openSections={openSections} // You might want to auto-open this section ID here
                            toggleAccordion={toggleAccordion}
                            accordianLoader={accordianLoader}
                            accordionData={currentSectionData} // Passing filtered array of 1 item
                            onQueryDataChange={handleQueryDataChange}
                        />
                    </Paper>
                </div>
            );
        }

        return null;
    };


    return (
        <div className="bg-gray-100 h-full flex flex-col font-sans">
            {/* --- HEADER --- */}
            <div className="bg-white px-6 py-4 border-b flex justify-between items-center sticky top-0 z-20 shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Create Investigation Case</h1>
                    <p className="text-sm text-gray-500 mt-1">Complete case information for professional workplace investigation</p>
                </div>
                <div className="flex gap-3 items-center">
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-semibold border border-blue-100">
                         {/* Case ID placeholder */}
                         INV-2025-DRAFT
                    </span>
                    <Button 
                        onClick={onClose}
                        variant="outlined"
                        sx={{ textTransform: 'none', color: '#666', borderColor: '#e5e7eb' }}
                    >
                        Cancel
                    </Button>
                    <Button 
                        onClick={handleFormSubmission}
                        disabled={loading}
                        variant="contained"
                        sx={{ 
                            bgcolor: '#0090FF', 
                            textTransform: 'none', 
                            boxShadow: 'none',
                            '&:hover': { bgcolor: '#0070c9', boxShadow: 'none' }
                        }}
                    >
                        {loading ? <CircularProgress size={20} sx={{ color: "#fff" }} /> : 'Create Case'}
                    </Button>
                </div>
            </div>

            {/* --- HORIZONTAL TABS (Replaces Sidebar) --- */}
            <div className="bg-white border-b sticky top-[80px] z-10 px-6">
                <Tabs 
                    value={activeTab} 
                    onChange={(_, newValue) => setActiveTab(newValue)}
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
            </div>

            {/* --- CONTENT AREA (Card Style) --- */}
            <div className="flex-1 overflow-y-auto p-6 bg-white  mx-auto w-full">
                {renderActiveContent()}
            </div>

            {/* --- HIDDEN INPUTS & MODALS (Preserved) --- */}
            <input type="file" ref={fileInputRef} multiple style={{ display: "none" }} onChange={handleFileChange} />
            <input type="file" ref={fileUploadRef} multiple style={{ display: "none" }} onChange={handleFileUpload} />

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