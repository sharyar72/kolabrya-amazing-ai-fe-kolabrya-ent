import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Box, Button, CircularProgress, Tooltip, Dialog, Typography } from '@mui/material';
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import { useEffect, useRef, useState } from 'react';
import { toast } from "react-toastify";
import { HttpService } from 'services/httpservice';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
import AddIcon from '@mui/icons-material/Add';
import DoneIcon from '@mui/icons-material/Done';
import { fetchHomeCases } from 'store/slices/case-slice';
import ReactQuill from 'react-quill';
import mammoth from 'mammoth';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import CloseIcon from '@mui/icons-material/Close';
import DetailAccordion from './innerAccordian';
import { FileDataDetail } from 'utils/interfaces';
import Accordion from 'components/common/Accordian/AccordianComponent';
import { IoMdAdd } from 'react-icons/io';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import colors from 'styles/color';
import { useNavigate } from '@reach/router';
interface EditAssistantCaseProps {
    rowDetail: any,
    onClose: () => void,
    fileData: FileDataDetail[];
    getFileData: () => Promise<void>;
}

const EditAssistantCase = ({ rowDetail, onClose, fileData, getFileData }: EditAssistantCaseProps) => {
    const fileLimit: any = process.env.REACT_APP_FILE_LIMIT;
    const [assignees, setAssignees] = useState(['']);
    const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const [currentRowDetail, setCurrentRowDetail] = useState(rowDetail);
    const [caseName, setCaseName] = useState(rowDetail?.caseName || '');
    const [caseAssignee, setCaseAssignee] = useState(rowDetail?.assignees || []);
    const [caseSummary, setCaseSummary] = useState(rowDetail?.caseSummary || '');
    const [audioFile, setAudioFile] = useState<File[]>([]);
    const [audioFileName, setAudioFileName] = useState<string[]>([]);
    const [fileList, setFileList] = useState<File[]>([]);
    const [fileName, setFileName] = useState<string[]>([]);
    const [caseDoc, setCaseDoc] = useState(rowDetail?.caseDoc)
    const [loading, setLoading] = useState(false);
    const [showEditor, setEditor] = useState(false);
    const [uploadedFileName, setUploadedFileName] = useState('');
    const [editorContent, setEditorContent] = useState('');
    const fileUploadRef = useRef<HTMLInputElement | null>(null);
    const [editPopup, setEditPopup] = useState(false);
    const [findTerm, setFindTerm] = useState('');
    const [replaceTerm, setReplaceTerm] = useState('');
    const [occurrenceCount, setOccurrenceCount] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const quillRef = useRef<ReactQuill>(null);
    const dispatch = useAppDispatch();
    const { userType } = useAppSelector((state) => state.userReducer.value);
    const [accordionData, setAccordianData] = useState([]);
    const [queryData, setQueryData] = useState<any[]>([]);
    const [files, setFiles] = useState<(File[] | undefined)[]>([]);
    const showOldUi = process.env.REACT_FILE_UPLOAD_UI;
    const [casefilesData, setCasefilesData] = useState<any[]>([]);
    const [openSections, setOpenSections] = useState<string[]>([]);
    const [parentElement, setParentElement] = useState();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value.includes("/")) {
            toast.error("Slash (/) character is not allowed.");
        } else {
            setCaseName(value);
        }

    };
    const toggleAccordion = (sectionId: string) => {
        setOpenSections((prevState) =>
            prevState.includes(sectionId)
                ? prevState.filter((id) => id !== sectionId)
                : [...prevState, sectionId]
        );
    };
    useEffect(() => {
        setAccordianData(rowDetail?.caseData[0]?.caseQuery)
    }, [rowDetail])

    useEffect(() => {
        getFileData()
    }, [])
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
                } else {

                }
            }

            return false; // Validation failed due to missing field
        }

        return true; // Validation passed if all required fields are filled
    };




    const handleUploadFileChange = (event: React.ChangeEvent<HTMLInputElement>, index: number, requestUuid: string) => {
        const selectedFiles = event.target.files;

        if (selectedFiles) {
            const updatedFiles = [...files];
            const newFileIndexes: number[] = [];

            const totalFileIndexes = casefilesData.reduce(
                (total: number, item) => total + (item.fileIndexes?.length || 0),
                0
            );
            const totalFiles = currentRowDetail?.caseData[0]?.caseDoc?.reduce(
                (total: number, item: any) => total + (item.caseFile?.length || 0),
                0
            ) || 0;
            const sumOfFiles = totalFiles + totalFileIndexes + selectedFiles.length;


            // Check if the current number of files plus the selected files exceeds the limit
            if (sumOfFiles > fileLimit) {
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
                    continue; // Skip this file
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

    const navigate = useNavigate()
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;

        if (files) {
            let error = false;
            const newAudioFiles: File[] = [];
            const newFiles: File[] = [];

            if (files.length + fileList.length + rowDetail?.caseData[0]?.caseDoc?.length > 20) {
                error = true;
                toast.error("You can upload a maximum of 20 files.");
            } else {
                Array.from(files).some((selectedFile) => {
                    if (!isFileTypeAllowed(selectedFile)) {
                        toast.error(`Invalid file type: ${selectedFile.name}.`);
                        error = true;
                        return true; // Stop processing
                    }

                    if (['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'video/mp4'].includes(selectedFile.type)) {
                        if (newAudioFiles.length + rowDetail?.caseAud?.length + audioFile.length >= 2) {
                            toast.error("You can upload a maximum of 2 audio files.");
                            error = true;
                            return true; // Stop processing
                        } else {
                            newAudioFiles.push(selectedFile);
                        }
                    } else {
                        newFiles.push(selectedFile);
                    }
                    return false;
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
            setEditPopup(false)
            event.target.value = ''; // Reset the input value to allow re-uploading the same file(s)
        }
    };

    const handleAddFileClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleFormSubmission = async () => {
        if (!caseName) {
            toast.error('Case name  are required.');
            return;
        }
        if (!(caseAssignee?.length) && !(assignees?.length)) {
            toast.error("At Least One Assigne are Required")

        }
        if (currentRowDetail?.caseData[0]?.caseDoc?.length === 0 && files?.length === 0) {
            toast.error('Please upload at least one document or file.');
            return;
        }

        setLoading(true);
        const formData = new FormData();

        if (caseSummary) {
            formData.append('caseSummary', caseSummary);
        }
        formData.append('caseName', caseName);
        if (assignees?.length) {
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
        if (casefilesData?.length) {
            formData.append("casefilesData", JSON.stringify(casefilesData))
        }
        audioFile.forEach(file => formData.append('caseAudio', file));

        try {
            const response = await HttpService.CoreApiPost(`assistant/case/edit/${currentRowDetail?.caseData[0]?.caseUuid}`, formData);
            if (response?.data?.message) {
                toast.success(response?.data?.body?.message);
            }
            dispatch(fetchHomeCases());
            onClose();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'An error occurred while submitting the form.');
        } finally {
            setLoading(false);
        }
    };

    const handleFileRemove = (index: number) => {
        setFileList(prevFileList => prevFileList.filter((_, i) => i !== index));
        setFileName(prevFileNames => prevFileNames.filter((_, i) => i !== index));
    };

    console.log({ currentRowDetail });


    const deleteFile = (id: string, value: string) => {
        console.log({ value });

        setLoading(true);
        const endpoint = userType === "assistant" ? 'assistant/case/delete-file' : 'case/delete-file'
        HttpService.CoreApiPost(endpoint, {
            caseUuid: currentRowDetail?.caseData[0]?.caseUuid,
            fileUuid: id
        })
            .then((success) => {
                setCurrentRowDetail((prevDetail: any) => {
                    if (!prevDetail?.caseData?.[0]) return prevDetail;

                    return {
                        ...prevDetail,
                        caseData: [
                            {
                                ...prevDetail?.caseData[0],
                                caseDoc: prevDetail?.caseData[0]?.caseDoc.map((doc: any) => ({
                                    ...doc,
                                    caseFile: doc?.caseFile?.filter((file: any) => file?.fileUuid !== id),
                                })),
                            },
                            ...prevDetail.caseData.slice(1),
                        ],
                    };
                });


                toast.success('File deleted successfully');
                dispatch(fetchHomeCases());
            })
            .catch((err) => {
                // console.error('Error deleting file:', err);
                toast.error(err?.response?.data?.message || 'Failed to Delete File');
            })
            .finally(() => {
                setLoading(false);
            });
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
    const removeAssigneFromCase = async (email: string, requestUuid: string) => {
        try {
            const response = await HttpService.CoreApiPost(`assistant/case/unassign`, {
                caseUuid: currentRowDetail?.caseUuid,
                email,
            })
            const newAssignees = caseAssignee?.filter((e: any) => e?.requestUuid !== requestUuid);
            setCaseAssignee(newAssignees);
            dispatch(fetchHomeCases())

        } catch (error) {

        }
    }
    return (
        <>
            <div className="relative z-10" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                        <div className="relative w-full lg:w-[60%] xl:w-[60%] md:w-[70%] transform rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 ">
                            <div className='h-[60vh] overflow-y-scroll'>
                                <div className="border-b p-3 items-center flex justify-between gap-2">
                                    <div className='flex gap-1 items-center'>
                                        <ArrowBackIcon onClick={onClose} className='text-[#000] cursor-pointer' />
                                        <p className="text-[32px] font-bold">Edit Case</p>
                                    </div>
                                    <CloseOutlinedIcon className='text-[#000] cursor-pointer' onClick={onClose} />
                                </div>
                                <div className="w-[85%] block mx-auto">
                                    <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                                        <p className='font-semibold'>Name your case and upload any file(s):</p>
                                        <div className='mt-3 w-full flex justify-center'>
                                            <div className='w-full mt-2'>
                                                <input
                                                    placeholder='Enter Your Case Name'
                                                    value={caseName}
                                                    onChange={e => handleChange(e)}
                                                    className='w-full rounded-md border-[#0090FF] p-2 border border-3'
                                                />
                                                {caseSummary ?
                                                    <textarea
                                                        placeholder='Provide a summary of the case'
                                                        value={caseSummary}
                                                        onChange={e => setCaseSummary(e.target.value)}
                                                        rows={4}
                                                        className='border-[#0090FF] mt-3 w-full rounded-md p-2 border border-3'
                                                    /> : null
                                                }

                                            </div>
                                        </div>
                                    </div>
                                    <Typography sx={{ color: "#800000", fontSize: 14, m: 2, textAlign: 'justify' }}>For the best AI results, please ensure your responses follow the format provided in the examples for each question.

                                    </Typography>

                                    {userType === "assistant" && <div id='assigne-name' className='bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4' >
                                        <p className='font-semibold text-xl mb-4'>Assign To </p>
                                        <div className="space-y-3">
                                            {assignees?.length
                                                ? assignees?.map((email: any, index: any) => (
                                                    <div key={index} className="flex items-center gap-2">
                                                        <input
                                                            type="email"
                                                            placeholder="Enter Assignee Email"
                                                            value={email}
                                                            onChange={(e) => handleAssigneeChange(index, e)}
                                                            className="w-full rounded-md border-3 border border-[#0090FF] p-2"
                                                        />
                                                        <div className="flex gap-2">
                                                            {index === assignees?.length - 1 && (
                                                                <button
                                                                    type="button"
                                                                    onClick={addAssignee}
                                                                    className="transition-transform duration-200 ease-in-out"
                                                                >
                                                                    <AddCircleOutlineIcon className="text-blue-500 hover:text-blue-700" />
                                                                </button>
                                                            )}

                                                            {index !== 0 && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeAssignee(index)}
                                                                    className="transition-transform duration-200 ease-in-out"
                                                                >
                                                                    <RemoveCircleOutlineIcon className="text-red-500 hover:text-red-700" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))
                                                : null}

                                            {caseAssignee?.length
                                                ? caseAssignee?.map((email: any, index: any) => (
                                                    <div key={index} className="flex items-center gap-2">
                                                        <input
                                                            type="email"
                                                            disabled
                                                            placeholder="Enter Assignee Email"
                                                            value={email?.email}
                                                            onChange={(e) => handleAssigneeChange(index, e)}
                                                            className="w-full rounded-md border-3 border border-[#0090FF] p-2"
                                                        />
                                                        <div className="flex gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    removeAssigneFromCase(email?.email, email?.requestUuid)
                                                                }
                                                                className="transition-transform cursor-pointer duration-200 ease-in-out"
                                                            >
                                                                <RemoveCircleOutlineIcon className="text-red-500 hover:text-red-700" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))
                                                : null}
                                        </div>

                                    </div>}
                                    <DetailAccordion
                                        isEdit={true}
                                        onQueryDataChange={handleQueryDataChange} accordionData={accordionData} />
                                    {showEditor ?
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
                                                {/* <p>
                    The term "{findTerm}" was found {occurrenceCount} time(s).
                  </p> */}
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


                                        </div> :
                                        null

                                    }
                                    <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                                        <div className='flex flex-wrap gap-1'>

                                            {currentRowDetail?.caseData[0]?.caseAud?.map((e: any, index: any) =>
                                                <Tooltip title={e?.fileName}>
                                                    <div
                                                        key={index}
                                                        className='bg-[#e6f4ff] items-center mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between'
                                                    >
                                                        <span className='p-2 text-[10px] break-words'>
                                                            {e?.fileName?.length < 20 ? e.fileName : `${e?.fileName?.slice(0, 20)}...`}
                                                        </span>
                                                        <CloseOutlinedIcon
                                                            fontSize='small'
                                                            className='cursor-pointer'
                                                            onClick={() => deleteFile(e?.fileUuid, "caseAud")}
                                                        />
                                                    </div>
                                                </Tooltip>
                                            )}

                                            {/* {fileName.map((name, index) =>
                                            <div className='bg-[#e6f4ff] items-center mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between'>
                                                <span className='p-2 text-[10px] break-words' key={name + index}>{name}</span>
                                                <CloseOutlinedIcon fontSize='small'
                                                    className='cursor-pointer'
                                                    onClick={() => handleFileRemove(index)}
                                                />
                                            </div>
                                        )} */}
                                            {audioFileName.map((name, index) =>
                                                <div className='bg-[#e6f4ff] items-center mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between'>
                                                    <span className='p-2 text-[10px] break-words' key={name + index}>{name}</span>
                                                    <CloseOutlinedIcon fontSize='small'
                                                        className='cursor-pointer'
                                                        onClick={() => handleFileRemove(index)}
                                                    />
                                                </div>
                                            )}

                                        </div>
                                    </div>
                                    {showOldUi ?
                                        <div
                                            className='flex gap-2 justify-center'
                                        // onDragOver={handleDragOver}
                                        // onDrop={handleDrop}
                                        >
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
                                                        You can add docx, pdf, pptx, mp3, and txt
                                                    </p>
                                                </Box>
                                            </div>
                                        </div> : null}
                                    <div className='text-center mt-5 block mx-auto '>
                                        <p className='text-xs'>Click +  to upload.
                                            <br />
                                            Supported formats: DOCX, PDF, and TXT.
                                            <br />
                                            Currently, there's a limit of {fileLimit} files per case. If you have more than {fileLimit} files, consider combining them into a single document. Ensure each section is clearly labeled to assist the AI in accurately interpreting the content.
                                        </p>
                                        <Accordion isRequired={true} key={"files"} title={"Upload Files"}>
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
                                                        <div>
                                                            {currentRowDetail?.caseData[0]?.caseDoc?.length ? (
                                                                currentRowDetail?.caseData[0]?.caseDoc?.map((name: any, index: number) => (
                                                                    <div key={index} className="flex gap-3 flex-wrap">
                                                                        {name?.caseFile?.map((cases: any, caseIndex: number) => (
                                                                            name?.requestUuid === e?.requestUuid ? (
                                                                                <Tooltip title={cases?.fileName}>
                                                                                    <div

                                                                                        key={cases?.fileUuid || `${index}-${caseIndex}`}
                                                                                        className="bg-[#e6f4ff] items-center text-[10px] mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between p-1"
                                                                                    >
                                                                                        <span onClick={() => {
                                                                                            navigate(`${process.env.REACT_APP_CORE_BASE_VIDEO_URL}/download-file/${currentRowDetail?.caseUuid}/${cases?.fileName}`)
                                                                                        }}>
                                                                                            {cases?.fileName?.length < 20 ? cases?.fileName : `${cases?.fileName.slice(0, 20)}...`}
                                                                                        </span>


                                                                                        <CloseOutlinedIcon
                                                                                            sx={{ fontSize: "12px" }}
                                                                                            className="cursor-pointer ml-1"
                                                                                            onClick={() => deleteFile(cases?.fileUuid, "caseDoc")}
                                                                                        />
                                                                                    </div>
                                                                                </Tooltip>
                                                                            ) : null
                                                                        ))}
                                                                    </div>
                                                                ))
                                                            ) : null}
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

                                        </Accordion>
                                    </div>
                                    <div className='mt-3 mb-2'>
                                        <Button
                                            onClick={handleFormSubmission}
                                            disabled={loading}
                                            sx={{
                                                backgroundColor: "#0090FF",
                                                color: "#fff",
                                                '&:hover': {
                                                    backgroundColor: "#0066cc",
                                                },
                                                padding: "10px",
                                                width: "100px",
                                                borderRadius: "30px",
                                                display: "block",
                                                mx: "auto"
                                            }}
                                        >
                                            {loading ? <>Save <CircularProgress size={18} sx={{ color: "#fff" }} /></> : 'Save'}
                                        </Button>
                                    </div>
                                </div>





                            </div>
                        </div>
                    </div>
                </div>

            </div>
            <>
                <Dialog open={editPopup}>
                    <Box sx={{ padding: "24px", width: "431px", borderRadius: "12px" }}>
                        <Box sx={{ fontSize: "14px", fontWeight: 400, color: "#0F1826" }}>
                            <Box sx={{ display: "flex", justifyContent: "end" }}><CloseIcon onClick={() => setEditPopup(false)} className='text-sm cursor-pointer my-1' /></Box>
                            <span className='font-semibold  '>Would you like to anonymize the file before uploading? (.docx files only and one file at a time)</span> <br />
                            You have the option to replace any personally identifiable information (PII) directly in your browser, ensuring that your data remains private before it is uploaded to Kolabrya.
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
                                    // Ensure this is set to button type
                                    onClick={handleAddFileClick}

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
            </>

        </>
    );
};

export default EditAssistantCase;
