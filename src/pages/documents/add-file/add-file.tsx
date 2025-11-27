import { CircularProgress, Tooltip } from '@mui/material';
import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify';
import { HttpService } from 'services/httpservice'
import { FileDataDetail } from 'utils/interfaces';
import CloseIcon from '@mui/icons-material/Close';
import Accordion from 'components/common/Accordian/AccordianComponent';
import { IoMdAdd } from 'react-icons/io';
import colors from 'styles/color';
import Loader from 'components/common/Loader/loader';
import { FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from '@reach/router';
import { useSelector } from 'react-redux';
import { RootState } from 'store/store';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
import { fetchCaseDetails } from 'store/slices/caseFileSlice';
import CommonModal from 'components/common/Modal/common-modal';
interface AddFilesProps {
    caseUuid: string,
    getData: ()=>void;
    onClose: () => void;
    open: boolean;


}
interface fileArray {
    fileName: string,
    fileUuid: string,
}
const AddFiles: React.FC<AddFilesProps> = ({ caseUuid, onClose, open , getData }) => {
    const dispatch = useAppDispatch();
    const [fileLoading, setFileLoading] = useState(false)
       const { caseFile, caseDocument, caseLoading, error, } = useAppSelector((state: RootState) => state.fileCase);
    const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const [caseDoc, setCaseDoc] = useState<any>()
    const fileLimit: any = process.env.REACT_APP_FILE_LIMIT;
    const [loading, setLoading] = useState(false)
    const [fileData, setFileData] = useState<FileDataDetail[]>([]);
    const [casefilesData, setCasefilesData] = useState<any[]>([]);
    const [files, setFiles] = useState<(File[] | undefined)[]>([]);
    const navigate = useNavigate();
    const isFileTypeAllowed = (file: File): boolean => {
        const allowedFileTypes = [
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'video/mp4',
            'video/webm',
            'audio/wav',
            'audio/mpeg',
            'audio/mp4',
        ];
        return allowedFileTypes.includes(file.type);
    };
console.log({caseDocument});

useEffect(() => {
        dispatch(fetchCaseDetails({ caseUuid }));
    }, [caseUuid])


    const getFileData = async () => {
        setFileLoading(true)
        try {
            const response = await HttpService.CoreApiGet('case-file-type/get');
            setFileData(response?.data?.body)
            setFileLoading(false)
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Something went wrong")
            setFileLoading(false)
        }
    }


    useEffect(() => {

        getFileData();
    }, [])
    const handleUploadFileChange = (event: React.ChangeEvent<HTMLInputElement>, index: number, requestUuid: string) => {
        const selectedFiles = event.target.files;

        if (selectedFiles) {
            const updatedFiles = [...files];


            const newFileIndexes: number[] = [];




            const totalFileIndexes = casefilesData.reduce((total: number, item) => total + (item.fileIndexes?.length || 0), 0);
            const totalFiles = caseDoc?.caseDoc?.reduce((total: number, item: any) => total + (item.caseFile?.length || 0), 0) || 0;
            const sumOfFiles = totalFiles + totalFileIndexes + selectedFiles.length;


            // Check if the current number of files plus the selected files exceeds the limit
            if (sumOfFiles > fileLimit) {
                toast.error(`You can only upload up to ${fileLimit} files.`);
                return;
            }


            // Loop through each selected file and handle them individually
            for (let i = 0; i < selectedFiles.length; i++) {
                const file = selectedFiles[i];

                // Check if the file type is allowed using the external functionm
                if (!isFileTypeAllowed(file)) {
                    toast.error(`${file.name} is not an allowed file type.`);
                    continue; // Skip this file and move to the next one
                }

                const fileIndex = updatedFiles.length; // New index for the current file (based on total files already present)

                // Add the new file to the appropriate index
                updatedFiles.push([file]); // Add new file to the files array
                newFileIndexes.push(fileIndex); // Push the new index for each uploaded file
            }

            setFiles(updatedFiles); // Update the state with all files (separate indexes for each file)

            // Check if the requestUuid already exists in casefilesData
            const existingData = casefilesData.find((data) => data.requestUuid === requestUuid);

            if (existingData) {
                // If the requestUuid exists, add the new fileIndexes to its fileIndexes
                existingData.fileIndexes = [...existingData.fileIndexes, ...newFileIndexes];
            } else {
                // Otherwise, create a new entry in casefilesData for this requestUuid
                const newEntry = {
                    requestUuid, // Use the provided requestUuid directly
                    fileIndexes: newFileIndexes, // Add the new indexes of the selected files
                };

                setCasefilesData([...casefilesData, newEntry]); // Add the new entry to the state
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


    const handleFormSubmission = async () => {
        // Check if both `caseDoc` and `files` are empty
        if (!caseDoc?.caseDoc?.length && !files?.length) {
            toast.error('Please upload at least one document or file.');
            return;
        }

        // Proceed with form submission
        setLoading(true);
        const formData = new FormData();

        // Append files safely
        files.forEach((fileArray) => {
            if (Array.isArray(fileArray) && fileArray.length > 0) {
                fileArray.forEach((file) => formData.append('caseFiles', file));
            }
        });

        formData.append("casefilesData", JSON.stringify(casefilesData));
        const endpoint = caseDocument?.userType === 'Assistant' ? `assistant/case/edit/${caseUuid}`:`case/update/${caseUuid}`
        try {
            const response = await HttpService.CoreApiPost(endpoint , formData);

            if (response?.data?.message) {
                toast.success(response?.data?.body?.message);
                onClose();
            }

            // Proceed with the next step after successful submission
            // getFile();
            setFiles([]); // 🔹 Clears the files array
            setCasefilesData([]);
           
                getData();
            

        } catch (error: any) {
            toast.error(error.response?.data?.message || 'An error occurred while submitting the form.');
        } finally {
            setLoading(false);
        }

    };





    return (
        <>
            {fileLoading ? <div className="flex justify-center items-center p-5">
                <CircularProgress size={100} />
            </div> :

                <div className="p-4">
                    <p className="font-medium text-center">


                        <span>To upload files: Click the "+" button.</span>
                        <br />
                        <span>To remove a file: Click the "X" at the end of the file name.</span>
                    </p>

                    <div className="mt-5 space-y-6">
                        {fileData?.length > 0 &&
                            fileData.map((e: any, index: number) => (
                                <div className="flex flex-col gap-4" key={index}>
                                    <p className="font-medium">{e?.title}</p>
                                    <div className="flex flex-col items-center">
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
                                            className="rounded-md p-2 border-2 border-dashed w-full text-center border-blue-500 text-blue-500"
                                        >
                                            <IoMdAdd className="block mx-auto text-2xl" />
                                        </button>
                                    </div>

                                    {casefilesData?.map((outerFile) => {
                                        if (outerFile?.requestUuid !== e?.requestUuid) return null;

                                        return (
                                            <div className="flex flex-wrap gap-3 mt-2" key={`outer-${outerFile.requestUuid}`}>
                                                {outerFile?.fileIndexes?.map((file: number, idx: number) => {
                                                    const fileData = files?.[file];
                                                    const fileName = Array.isArray(fileData) && fileData[0]?.name ? fileData[0].name : "Unnamed File";

                                                    return (
                                                        <Tooltip title={fileName} key={`${outerFile.requestUuid}-${idx}`}>
                                                            <div className="bg-blue-100 items-center text-[12px] border-blue-500 cursor-pointer rounded-md border flex justify-between p-2 min-w-[150px]">
                                                                {fileName.length > 20 ? `${fileName.slice(0, 15)}...` : fileName}
                                                                <CloseIcon
                                                                    sx={{ fontSize: "14px" }}
                                                                    className="cursor-pointer ml-2"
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
                            ))}
                    </div>

                    <div className="flex justify-center mt-6">
                        <button
                            disabled={loading}
                            onClick={handleFormSubmission}
                            className="bg-blue-500 px-10 py-2 font-medium text-white rounded-full"
                        >
                            {loading ? "Saving..." : 'Save'}
                        </button>
                    </div>
                </div>

            }



        </>

    )
}

export default AddFiles
