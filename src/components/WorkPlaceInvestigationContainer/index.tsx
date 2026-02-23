import React, { useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux';
import colors from 'styles/color';
import { LuSparkles, LuUpload, LuBrain, LuCircleCheck, LuPenLine, LuArrowRight, LuArrowLeft } from 'react-icons/lu';
import { HeaderSection, MainNavbar } from 'components/common';
import { HiSparkles } from 'react-icons/hi';
import { LiaCheckCircleSolid } from 'react-icons/lia';
import { FileDataDetail } from 'utils/interfaces';
import { HttpService } from 'services/httpservice';
import { toast } from 'react-toastify';
import { fetchHomeCases } from 'store/slices/case-slice';
import { LuX, LuFileText } from 'react-icons/lu';
import routes from 'router/routes';
import { useNavigate } from '@reach/router';

interface WorkPlaceInvestigationContainerProps {
    onClose: () => void;
    addCase: () => void;
}

const WorkPlaceInvestigationContainer: React.FC<WorkPlaceInvestigationContainerProps> = ({ onClose, addCase }) => {
    const dispatch = useDispatch();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [fileData, setFileData] = useState<FileDataDetail[]>([]);
    const [files, setFiles] = useState<(File[] | undefined)[]>([]);
    const [casefilesData, setCasefilesData] = useState<{ requestUuid: string; fileIndexes: number[] }[]>([]);
    const [loading, setLoading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [caseName, setCaseName] = useState(`AI Investigation - ${new Date().toLocaleDateString()}`);
    const fileLimit: any = import.meta.env.VITE_FILE_LIMIT;
    const fileInputRefs = useRef<HTMLInputElement[]>([]);
    const navigate = useNavigate();
    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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

        setCasefilesData(filteredCasefilesData);
        setFiles((prevFiles) => prevFiles.filter((_, index) => index !== fileIndex));
    };

    const getFileData = async () => {
        try {
            const response = await HttpService.CoreApiGet('case-file-type/get');
            setFileData(response?.data?.body || []);
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Something went wrong while fetching file types");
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

    const handleUploadFileButtonClick = (index: number) => {
        if (fileInputRefs.current[index]) {
            fileInputRefs.current[index]?.click();
        }
    };

    const handleFiles = (selectedFiles: FileList | File[], index: number, requestUuid: string) => {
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
            const updatedCasefilesData = [...casefilesData];
            const foundIndex = updatedCasefilesData.findIndex(data => data.requestUuid === requestUuid);
            updatedCasefilesData[foundIndex] = {
                ...existingData,
                fileIndexes: [...existingData.fileIndexes, ...newFileIndexes]
            };
            setCasefilesData(updatedCasefilesData);
        } else {
            const newEntry = {
                requestUuid,
                fileIndexes: newFileIndexes,
            };
            setCasefilesData([...casefilesData, newEntry]);
        }
    };

    const handleUploadFileChange = (event: React.ChangeEvent<HTMLInputElement>, index: number, requestUuid: string) => {
        const selectedFiles = event.target.files;
        if (selectedFiles) {
            handleFiles(selectedFiles, index, requestUuid);
        }
    };

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(false);

        const droppedFiles = event.dataTransfer.files;
        if (droppedFiles && droppedFiles.length > 0) {
            const lastIndex = fileData.length - 1;
            const lastItem = fileData[lastIndex];
            if (lastItem) {
                handleFiles(droppedFiles, lastIndex, lastItem.requestUuid || '');
            } else {
                toast.error("File metadata not loaded. Please try again.");
            }
        }
    };

    useEffect(() => {
        getFileData();
    }, []);

    const handleFormSubmission = async () => {
        if (files?.length === 0) {
            toast.error('At least one file is required');
            return;
        }

        setLoading(true);

        try {
            // STEP 1: Create Case
            const createResponse = await HttpService.CoreApiPost('case/create', { "isAi": true });
            const caseUuid = createResponse?.data?.body?.caseUuid;
            if (!caseUuid) {
                throw new Error("Failed to get Case UUID");
            }

            // STEP 2: Send File Names to Upload
            const filesToPresign = files.flatMap((fileArr) => {
                if (!fileArr || fileArr.length === 0) return [];
                const file = fileArr[0];
                return [{
                    fileName: file.name,
                    mimeType: file.type,
                    size: file.size,
                    fieldName: 'caseFiles'
                }];
            });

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
            let fileCounter = 0;
            for (let i = 0; i < files.length; i++) {
                const fileArr = files[i];
                if (!fileArr || fileArr.length === 0) continue;

                const originalFile = fileArr[0];
                const presignedFile = presignedData[fileCounter];

                if (!presignedFile) continue;

                await HttpService.Put(presignedFile.uploadUrl, originalFile, {
                    'x-ms-blob-type': 'BlockBlob',
                    'Content-Type': 'application/octet-stream'
                });

                caseFilesUploadResults.push({
                    fileName: presignedFile.fileName,
                    blobPath: presignedFile.blobPath,
                    uploadUrl: presignedFile.uploadUrl
                });

                fileCounter++;
            }

            // STEP 4: Finalize Case with Files
            const finalizeResponse = await HttpService.CoreApiPost('case/add-file', {
                requestUuid: caseUuid,
                caseFiles: caseFilesUploadResults
            });

            if (finalizeResponse?.data?.body?.message) {
                toast.success(finalizeResponse?.data?.body?.message);
            }

            // LAST Step: Navigate to the new case
            navigate(routes?.addCase?.replace(':caseuuid', caseUuid));

        } catch (error: any) {
            console.error("AI Case Creation Error:", error);
            toast.error(error?.response?.data?.message || error?.message || 'An error occurred while submitting the form.');
        } finally {
            setLoading(false);
        }
    };

    const SparkleIconBox = () => {
        return (
            <div className="
      w-14 h-14 
      flex items-center justify-center 
      rounded-xl 
      bg-gradient-to-br 
      from-[#003864] 
      via-[#0B6CB8] 
      to-[#0068b4]
    ">
                <LuSparkles className="text-white text-3xl" />
            </div>
        );
    };

    return (
        <div className=''>
            <div className='p-4 w-full bg-white flex justify-between items-center sticky top-0 z-100 border border-bottom border-[#e2e8f0] '>
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors px-2 py-1 rounded-lg hover:bg-gray-50"
                >
                    <LuArrowLeft size={20} />
                    <span className="font-semibold text-sm">Back to Home</span>
                </button>
                <MainNavbar />
            </div>
            <div className="bg-gray-50 w-full min-h-full flex flex-col items-center py-5 px-4 font-sans text-[#1a1a1a] ">
                <SparkleIconBox />
                <div className='text-center'>
                    <p className=' mt-5 '>AI-Powered Case Creation</p>
                    <p className='mt-2 text-sm text-gray-600'>Upload your case documents and our AI will automatically extract key information to jumpstart your investigation

                    </p>
                </div>
                {/* Upload Area */}
                <div className={`w-full max-w-[800px] mt-5 custom-dashed-border p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 group mb-6 ${isDragging ? 'dragging' : 'bg-white'}`}
                    onClick={() => {
                        if (fileData.length > 0) {
                            handleUploadFileButtonClick(fileData.length - 1);
                        }
                    }}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                >
                    {fileData.length > 0 && (() => {
                        const lastIndex = fileData.length - 1;
                        const lastItem = fileData[lastIndex];
                        return (
                            <input
                                type="file"
                                ref={(el: HTMLInputElement | null) => {
                                    if (fileInputRefs.current && el) {
                                        fileInputRefs.current[lastIndex] = el;
                                    }
                                }}
                                onChange={(event) => handleUploadFileChange(event, lastIndex, lastItem?.requestUuid || '')}
                                className="hidden"
                                multiple
                            />
                        );
                    })()}
                    <LuUpload size={40} className="text-gray-400 mb-5 group-hover:text-blue-500 transition-colors" />
                    <p className="text-[16px] font-medium mb-1">
                        <span className="font-semibold text-blue-600">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-[12px] text-gray-400">PDF, DOCX, TXT up to 10MB each</p>
                </div>

                {/* Uploaded Documents List */}
                {files.length > 0 && (
                    <div className="w-full max-w-[800px] bg-white border border-[#f1f5f9] rounded-[20px] p-6 mb-8 shadow-sm">
                        <h3 className="text-[16px] font-semibold mb-6 text-[#1a1a1a]">
                            Uploaded Documents ({files.length})
                        </h3>
                        <div className="space-y-4">
                            {casefilesData.map((category) => (
                                <div key={category.requestUuid} className="contents">
                                    {category.fileIndexes.map((fileIdx) => {
                                        const file = files[fileIdx]?.[0];
                                        if (!file) return null;
                                        return (
                                            <div key={`${category.requestUuid}-${fileIdx}`} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 group">
                                                <div className="flex items-center gap-4">
                                                    <div className="bg-white p-2.5 rounded-lg border border-gray-200">
                                                        <LuFileText size={20} className="text-gray-500" />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-[14px] text-[#1a1a1a] mb-0.5">{file.name}</p>
                                                        <p className="text-[12px] text-gray-400">{formatFileSize(file.size)}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-6">
                                                    <span className="text-[12px] text-gray-400 font-medium">Ready</span>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleRemoveFile(fileIdx, category.requestUuid);
                                                        }}
                                                        className="p-1 hover:bg-gray-200 rounded-md transition-colors"
                                                    >
                                                        <LuX size={18} className="text-gray-400" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-center gap-6 mb-10 w-full">
                    {files.length > 0 && (
                        <button
                            disabled={loading}
                            onClick={handleFormSubmission}
                            className="bg-[#0B6CB8] text-white py-3.5 px-8 rounded-xl font-bold text-[15px] hover:bg-[#005ba1] transition-all flex items-center justify-center gap-3 shadow-[0_4px_14px_0_rgba(11,108,184,0.39)]"
                        >
                            <LuBrain size={20} />
                            {loading ? 'Processing...' : `Process ${files.length} Document${files.length > 1 ? 's' : ''} with AI`}
                        </button>
                    )}

                    {/* <button
                        onClick={addCase}
                        className="flex items-center gap-2 text-[#64748b] hover:text-[#1a1a1a] text-[15px] font-semibold transition-colors"
                    >
                        Skip AI Processing <LuArrowRight size={18} />
                    </button> */}
                </div>

                {/* Feature Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-[800px] w-full">
                    {/* Card 1 */}
                    <div className="bg-white rounded-[20px] border border-[#f1f5f9] p-4 flex flex-col items-center text-center shadow-[0_4px_20px_-10_rgba(0,0,0,0.1)] hover:shadow-[0_8px_30px_-10_rgba(0,0,0,0.12)] transition-shadow">
                        <div className="bg-blue-100 p-3 rounded-[14px] mb-6">
                            <LuBrain size={24} className="text-blue-600" />
                        </div>
                        <h3 className="font-bold mb-1 text-[14px]" style={{ color: colors.secondary }}>Smart Extraction</h3>
                        <p className="text-[12px] text-gray-600 leading-relaxed px-2">
                            AI identifies parties, allegations, dates, and key facts
                        </p>
                    </div>

                    {/* Card 2 */}
                    <div className="bg-white rounded-[20px] border border-[#f1f5f9] p-4 flex flex-col items-center text-center shadow-[0_4px_20px_-10_rgba(0,0,0,0.1)] hover:shadow-[0_8px_30px_-10_rgba(0,0,0,0.12)] transition-shadow">
                        <div className="bg-green-100 p-3 rounded-[14px] mb-6">
                            <LiaCheckCircleSolid size={29} className="text-green-600" />
                        </div>
                        <h3 className="font-bold mb-1 text-[14px]" style={{ color: colors.secondary }}>Time Savings</h3>
                        <p className="text-[12px] text-gray-600 leading-relaxed px-2">
                            Reduce manual data entry by up to 80%
                        </p>
                    </div>

                    {/* Card 3 */}
                    <div className="bg-white rounded-[20px] border border-[#f1f5f9] p-4 flex flex-col items-center text-center shadow-[0_4px_20px_-10_rgba(0,0,0,0.1)] hover:shadow-[0_8px_30px_-10_rgba(0,0,0,0.12)] transition-shadow">
                        <div className="bg-purple-100 rounded-[14px] p-3 mb-6">
                            <LuPenLine size={24} className="text-purple-600" />
                        </div>
                        <h3 className="font-bold mb-1 text-[14px]" style={{ color: colors.secondary }}>Full Control</h3>
                        <p className="text-[12px] text-gray-600 leading-relaxed px-2">
                            Review and edit all extracted information
                        </p>
                    </div>/
                </div>
            </div></div>
    )
}

export default WorkPlaceInvestigationContainer
