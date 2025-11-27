import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Box, Button, CircularProgress, Dialog, Tooltip, Typography } from '@mui/material';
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
    // New state to track active section for sidebar highlighting
    const [activeSection, setActiveSection] = useState<string>("case-name");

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




    // Calculate progress, avoid division by zero
    const totalCount = totalQuestions > 0 ? (queryDataCount / totalQuestions) * 100 : 0;

    // Report progress to parent component whenever it changes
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

        }
    }
    useEffect(() => {
        getQueryData();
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
        // Iterate through accordionData to check for missing child IDs
        const invalidField = accordionData?.reduce((foundInvalid: any, section: any) => {
            if (foundInvalid) return foundInvalid; // Exit early if an invalid field is already found

            if (section.required) {
                // Check if any child requestUuids in the current section are missing from queryData
                const missingChild = section.questions.find((question: any) => {
                    // Check if the question's requestUuid exists in queryData but doesn't have a valid answer
                    const childExistsInQueryData = queryData.some(
                        (item: any) => item.requestUuid === question.requestUuid && !(item.response?.answer)
                    );
                    return !childExistsInQueryData; // If a child does not exist or is missing an answer, return it
                });

                if (missingChild) {
                    return missingChild; // Return the first missing child field
                }
            }

            return null; // Continue searching if no invalid fields are found
        }, null);

        if (invalidField) {
            const { requestUuid, id: fieldElementId } = invalidField; // Get requestUuid and element ID

            // Find the parent section of the invalid field
            const parentSection = accordionData?.find((section: any) =>
                section.questions.some((question: any) => question.requestUuid === requestUuid)
            );

            const parentSectionId = parentSection ? (parentSection as any).requestUuid : null;

            // Open the accordion section if it's not already open
            if (parentSectionId && !openSections.includes(parentSectionId)) {
                toggleAccordion(parentSectionId);
            }

            // Focus on the invalid question inside the section
            if (parentSectionId) {
                setParentElement(parentSectionId); // Set the parent element

                // Find the element by its ID
                const element = (window as any).document.getElementById(`accordion-${parentSectionId}`);


                if (element) {

                    element.scrollIntoView({ behavior: "smooth", block: "center" });

                    // Optional: Set focus to the invalid field to make it more noticeable
                    element.focus();
                }
            }

            return false; // Validation failed due to missing field
        }

        return true; // Validation passed if all required fields are filled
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
        // Check if the requestUuid exists in the queryData array
        const existingIndex = queryData.findIndex(item => item.requestUuid === newData.requestUuid);
        if (existingIndex !== -1) {
            // Update existing data if found
            const updatedData = [...queryData];
            updatedData[existingIndex] = newData;
            setQueryData(updatedData);
        } else {
            // Add new data if not found
            setQueryData(prevData => [...prevData, newData]);
        }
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
    const document = <UserInput userInput={editorContent} />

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





    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;

        if (files) {
            let error = false;
            const newAudioFiles: File[] = [];
            const newFiles: File[] = [];

            // Check the total number of files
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
        // if (!summary) {
        //   toast.error('Summary is required');
        //   return;
        const validAssignees = assignees.filter(email => email.trim() !== '');
        // }
        if (!caseName) {
            toast.error('Case Name is required');
            return;
        }
        if ((userType === "assistant") && !(validAssignees.length > 0)) {
            toast.error('At Least One Assignee is required');
        }

        if (files?.length === 0) {
            //  (fileList.length === 0 && audioFile.length === 0) {
            toast.error('At least one file is required');
            return;
        }
        if (!allRequiredFieldsFilled()) {
            toast.error("Please Complete All Fields Marked as Required");
            return;
        }

        setLoading(true);
        const formData: any = new FormData();
        // formData.append('summary', summary);
        formData.append('caseName', caseName);
        if(userType === 'assistant'){
             formData.append("assignees", JSON.stringify(assignees))
        }
        if (queryData?.length) {
            formData.append("caseQueries", JSON.stringify(queryData))
        }

        files.forEach(file => {
            if (file && file.length > 0) {
                formData.append('caseFiles', file[0]); // Safely append only if file[0] is a valid File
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

        // For case name and upload files, which are not accordions
        if (sectionId === "case-name" || sectionId === "upload-files") {
            const element = (window as any).document.getElementById(`section-${sectionId}`);
            if (element) {
                // Add temporary highlight effect class
                element.classList.add('bg-blue-50');
                element.classList.add('border-l-4');
                element.classList.add('border-blue-500');

                // Scroll the element to the top of the view
                element.scrollIntoView({ behavior: "smooth", block: "start" });

                // Remove highlight effect after 2 seconds
                setTimeout(() => {
                    element.classList.remove('bg-blue-50');
                    element.classList.remove('border-l-4');
                    element.classList.remove('border-blue-500');
                }, 2000);

                // Focus the case name input if it's the case name section
                if (sectionId === "case-name") {
                    const caseNameInput = (window as any).document.querySelector('#section-case-name input');
                    if (caseNameInput) {
                        (caseNameInput as HTMLInputElement).focus();
                    }
                }
            }
            return;
        }

        // For accordion sections
        const accordionSection = accordionData.find((section: any) => section.requestUuid === sectionId);
        if (accordionSection) {
            // First scroll to the accordion header which is always in the DOM
            const headerElement = (window as any).document.getElementById(`accordion-${sectionId}`);
            if (headerElement) {
                headerElement.scrollIntoView({ behavior: "smooth", block: "start" });

                // Open the accordion if it's not already open
                if (!openSections.includes(sectionId)) {
                    toggleAccordion(sectionId);
                }

                // Define a function to check if section element exists and scroll to it
                const scrollToSectionWhenReady = () => {
                    const sectionElement = (window as any).document.getElementById(`section-${sectionId}`);
                    if (sectionElement) {
                        // Add temporary highlight effect class
                        sectionElement.classList.add('bg-blue-50');
                        sectionElement.classList.add('border-l-4');
                        sectionElement.classList.add('border-blue-500');

                        // Scroll the element to the top of the view
                        sectionElement.scrollIntoView({ behavior: "smooth", block: "start" });

                        // Remove highlight effect after 2 seconds
                        setTimeout(() => {
                            sectionElement.classList.remove('bg-blue-50');
                            sectionElement.classList.remove('border-l-4');
                            sectionElement.classList.remove('border-blue-500');
                        }, 2000);

                        // Try to focus the first input
                        setTimeout(() => {
                            const inputElement = sectionElement.querySelector('input');
                            if (inputElement) {
                                inputElement.focus();
                            }
                        }, 100);
                    } else {
                        // If section not found yet, try again after a delay
                        setTimeout(scrollToSectionWhenReady, 100);
                    }
                };

                // Start checking for the section element after a delay to give time for the accordion to open
                setTimeout(scrollToSectionWhenReady, 500);
            }
        }
    };

    // Generate sidebar items based on accordion data
    const sidebarItems = [
        { id: "case-name", title: "Name your case", required: true },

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
    const completedSections = queryData.length > 0 ? (caseName ? 2 : 1) : (caseName ? 1 : 0);
    const progressPercentage = (completedSections / totalSections) * 100;

    return (
        <div className="bg-white rounded-lg h-full">
            <div className='flex' style={{ height: '100%' }}>
                {/* Sidebar */}
                <div className='w-1/4 border-r bg-gray-50 overflow-y-auto'>
                    <div className='px-4 py-3'>
                        <h3 className='font-semibold text-lg mb-4'>Case Setup</h3>
                        <ul className='space-y-2'>
                            {sidebarItems.map((item) => (
                                <li
                                    key={item.id}
                                    className={`p-2 rounded cursor-pointer transition-all duration-200 ${activeSection === item.id
                                        ? 'bg-blue-100 border-l-4 border-blue-500 pl-3'
                                        : 'hover:bg-gray-200 hover:border-l-2 hover:border-blue-300'
                                        }`}
                                    onClick={() => handleSidebarItemClick(item.id)}
                                >
                                    <div className='flex items-center justify-between'>
                                        <span className={`font-medium ${activeSection === item.id ? 'text-blue-700' : ''}`}>{item.title}</span>
                                        {item.required && <span className='text-red-500'>*</span>}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Main content */}
                <div className='w-3/4 overflow-y-auto p-4'>
                    <div className='mb-1 p-3 rounded-md transition-all duration-300' id="section-case-name">
                        <p className='font-semibold text-xl mb-4'>Name your case:</p>
                        <div className='w-full'>
                            <input
                                placeholder='Enter Your Case Name'
                                value={caseName}
                                onChange={e => handleChange(e)}
                                className='w-full rounded-md border-[#0090FF] p-2 border border-3'
                            />
                        </div>
                        <Typography sx={{ color: "#800000", fontSize: 14, mt: 2, textAlign: 'justify' }}>
                            For the best AI results, please ensure your responses follow the format provided in the examples for each question.
                            Please note that only sections marked with * are mandatory. All other fields are optional and can be filled out if relevant to you.
                        </Typography>
                    </div>
                    {userType === "assistant" && <div id='assigne-name' className='mb-8 p-1 rounded-md transition-all duration-300' >
                        <p className='font-semibold text-xl mb-4'>Assign To </p>
                        <div className='space-y-3'>
                            {assignees?.map((email, index) => (
                                <div key={index} className='flex items-center gap-2'>
                                    <input
                                        type="email"
                                        placeholder='Enter Assignee Email'
                                        value={email}
                                        onChange={(e) => handleAssigneeChange(index, e)}
                                        className='w-full rounded-md border-[#0090FF] p-2 border border-3'
                                    />
                                    <button
                                        type="button"
                                        onClick={
                                            index === assignees.length - 1
                                                ? addAssignee
                                                : () => removeAssignee(index)
                                        }
                                        className="transition-transform duration-200 ease-in-out"
                                    >
                                        {index === assignees.length - 1 ? (
                                            <AddCircleOutlineIcon className="text-blue-500 hover:text-blue-700" />
                                        ) : (
                                            <RemoveCircleOutlineIcon className="text-red-500 hover:text-red-700" />
                                        )}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>}
                    {/* Accordion sections */}
                    <div className='space-y-4'>
                        <DetailAccordian
                            parentElement={parentElement}
                            openSections={openSections}
                            toggleAccordion={toggleAccordion}
                            accordianLoader={accordianLoader}
                            accordionData={accordionData}
                            onQueryDataChange={handleQueryDataChange}
                        />
                    </div>

                    {/* File Upload Section */}
                    <div id="section-upload-files" className='mt-8 p-3 rounded-md transition-all duration-300'>
                        {showEditor ? (
                            <div className="w-full max-w-full overflow-x-auto mb-5 px-4 py-1 ">
                                <p className='text-[#FF0000] text-[14px]'>
                                    <span className='text-[#800000]'>Note : </span>
                                    Do not add a space after the last character of a word or sentence. Also, ensure that file names are unrelated to the actual content. For instance, if it's an interview with Zarah, the file name should not include 'Zarah' (e.g., 'zarah.docx').
                                </p>
                                <div className='mt-5 grid grid-cols-3 gap-3 p-2' >
                                    <input
                                        type="text"
                                        value={findTerm}
                                        onChange={handleFindChange}
                                        placeholder="Find"
                                        className='rounded-md border-[#0090FF] p-2 border border-3 outline-none'
                                    />
                                    <input
                                        type="text"
                                        value={replaceTerm}
                                        onChange={(e) => setReplaceTerm(e.target.value)}
                                        placeholder="Replace"
                                        className='rounded-md border-[#0090FF] p-2 border border-3 outline-none'
                                    />
                                    <button className='bg-[#0090FF] rounded-md text-white' onClick={handleFindAndReplace}>Replace</button>
                                </div>
                                <p>Count : {occurrenceCount}</p>
                                <ReactQuill
                                    value={editorContent}
                                    onChange={setEditorContent}
                                    className="w-full"
                                    ref={quillRef}
                                />
                                <div className='flex justify-center'>
                                    <button className='bg-[#0090FF] rounded-md text-white p-1 px-3 mt-3' onClick={handleSave}>Save File</button>
                                </div>
                            </div>
                        ) : null}

                        {showOldUi ? (
                            <div className="bg-gray-50 px-4 py-1 flex justify-center sm:px-6 mt-5">
                                <div className='block mx-auto gap-2'>
                                    <div className='flex gap-2 justify-center'>
                                        <div>
                                            <Box
                                                onClick={handleEditChange}
                                                sx={{
                                                    width: "370px",
                                                    mt: 1,
                                                    bgcolor: "#e6f4ff",
                                                    padding: 2,
                                                    borderRadius: "6px",
                                                    border: "1px dashed #0090FF",
                                                    cursor: 'pointer',
                                                    '&:hover': {
                                                        bgcolor: "#e6f4ff",
                                                    }
                                                }}
                                            >
                                                <p className='text-center text-sm font-medium'>
                                                    <span className='text-[#0090FF]'>Upload</span> files or drag and drop here
                                                </p>
                                                <p className='text-center text-xs font-medium mt-3'>
                                                    You can add docx, pdf, pptx, mp3, and txt <br />
                                                </p>
                                            </Box>
                                        </div>
                                    </div>
                                    <div className='flex flex-wrap gap-1'>
                                        {fileName.map((file, index) => (
                                            <Tooltip title={file} key={index}>
                                                <div className='bg-[#e6f4ff] items-center mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between'>
                                                    {file?.length < 20 ? (
                                                        <span className='p-2 text-[10px] break-words'>{file}</span>
                                                    ) : (
                                                        <span className='p-2 text-[10px] break-words'>{file?.slice(0, 20)}...</span>
                                                    )}
                                                    <CloseIcon fontSize='small' onClick={() => handleFileRemove(index, false)} />
                                                </div>
                                            </Tooltip>
                                        ))}
                                        {audioFileName.map((file, index) => (
                                            <Tooltip title={file} key={index}>
                                                <div className='bg-[#e6f4ff] mt-2 border-[#0090FF] border cursor-pointer items-center flex justify-between rounded-md'>
                                                    {file?.length < 20 ? (
                                                        <span className='p-2 text-[10px] break-words'>{file}</span>
                                                    ) : (
                                                        <span className='p-2 text-[10px] break-words'>{file?.slice(0, 20)}...</span>
                                                    )}
                                                    <CloseIcon fontSize='small' onClick={() => handleFileRemove(index, true)} />
                                                </div>
                                            </Tooltip>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className='text-center mt-5 block mx-auto'>
                                <p className='text-xl font-semibold mb-3'>Upload Files</p>
                                <p className='text-xs mb-3'>Click +  to upload.
                                    <br />
                                    Supported formats: DOCX, PDF, and TXT.
                                    <br />
                                    Currently, there's a limit of {fileLimit} files per case. If you have more than {fileLimit} files, consider combining them into a single document. Ensure each section is clearly labeled to assist the AI in accurately interpreting the content.
                                </p>
                                <Typography sx={{ color: "#800000", fontSize: 12, m: 2, textAlign: 'justify' }}>
                                    Note: Please avoid using special characters (e.g., ., -, /, &, @) or spaces in file names. Use only letters, numbers, and underscores (_) for best compatibility.
                                </Typography>
                                <div>
                                    {fileData?.length ? fileData?.map((e: any, index: number) => (
                                        <div className="flex flex-col gap-3 mt-5" key={index}>
                                            <p>{e?.title}</p>
                                            <div>
                                                <input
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
                                                <button
                                                    onClick={() => handleUploadFileButtonClick(index)}
                                                    className={`text-[${colors.button}] rounded-md p-2 border-2 border-dashed w-full text-center border-[${colors.button}]`}
                                                >
                                                    <IoMdAdd className="block mx-auto text-2xl" />
                                                </button>
                                            </div>
                                            {casefilesData?.map((outerFile, outerIndex) => {
                                                // Skip entries that don't match the current requestUuid
                                                if (outerFile?.requestUuid !== e?.requestUuid) return null;

                                                return (
                                                    <div className="flex gap-3 flex-wrap" key={`outer-${outerFile.requestUuid}`}>
                                                        {outerFile?.fileIndexes?.map((file: number, index: number) => {
                                                            // Safely access file data
                                                            const fileData = files?.[file]; // Access files array at index `file`
                                                            const fileName = Array.isArray(fileData) && fileData[0]?.name // Access first file in array
                                                                ? fileData[0].name
                                                                : "Unnamed File"; // Adjust fallback if no name exists

                                                            return (
                                                                <Tooltip title={fileName} key={`${outerFile.requestUuid}-${index}`}>
                                                                    <div className="bg-[#e6f4ff] items-center text-[10px] mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between p-1">
                                                                        {fileName.length > 20
                                                                            ? `${fileName.slice(0, 15)}...`
                                                                            : fileName}
                                                                        <CloseIcon
                                                                            sx={{ fontSize: "12px" }}
                                                                            className="cursor-pointer ml-1"
                                                                            onClick={() => handleRemoveFile(file, outerFile?.requestUuid)}
                                                                        />
                                                                    </div>
                                                                </Tooltip>
                                                            );
                                                        })}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )) : null}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Submit Button */}
                    <div className="px-4 py-3 sm:flex justify-center sm:px-6 mt-4 mb-6">
                        <Button
                            onClick={handleFormSubmission}
                            disabled={loading}
                            sx={{
                                backgroundColor: "#0090FF",
                                color: "#fff",
                                '&:hover': {
                                    backgroundColor: "#0066cc",
                                },
                                padding: "10px 20px",
                                borderRadius: "6px",
                            }}
                        >
                            {loading ? <>Save <CircularProgress size={24} sx={{ color: "#fff" }} /></> : 'Save'}
                        </Button>
                    </div>
                </div>
            </div>

            {/* File Edit Dialog */}
            <Dialog open={editPopup}>
                <Box sx={{ padding: "24px", width: "431px", borderRadius: "12px" }}>
                    <Box sx={{ fontSize: "14px", fontWeight: 400, color: "#0F1826" }}>
                        <Box sx={{ display: "flex", justifyContent: "end" }}><CloseIcon onClick={() => setEditPopup(false)} className='text-sm cursor-pointer my-1' /></Box>
                        <span className='font-semibold'>Would you like to anonymize the file before uploading? (.docx files only and one file at a time)</span> <br />
                        You have the option to replace any personally identifiable information (PII) directly in your browser, ensuring that your data remains private before it is uploaded to Kolabrya.
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: "20px" }}>
                        <Box>
                            <input
                                type="file"
                                ref={fileUploadRef}
                                multiple
                                style={{ display: "none" }}
                                onChange={handleFileUpload}
                            />
                            <Button
                                onClick={handleUploadButtonClick}
                                sx={{
                                    padding: "5px",
                                    color: "#fff",
                                    fontSize: 12,
                                    bgcolor: "#0B5FFF",
                                    "&:hover": {
                                        backgroundColor: "#fff",
                                        color: "#0b5fff",
                                        border: "1px solid #0b5fff",
                                    },
                                }}
                            >
                                Yes
                            </Button>
                        </Box>
                        <Box>
                            <input
                                type="file"
                                ref={fileInputRef}
                                multiple
                                style={{ display: "none" }}
                                onChange={handleFileChange}
                            />
                            <Button
                                onClick={handleButtonClick}
                                sx={{
                                    border: "1px solid #D2D6DB",
                                    padding: "5px",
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