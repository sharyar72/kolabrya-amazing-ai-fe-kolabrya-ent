import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { FaRegFileAlt, FaTimes, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { toast } from 'react-toastify';
import Select from 'react-select';
import { HttpService } from 'services/httpservice';
import { RoomService } from 'services/roomservice';
import Input from 'components/form/Input';
import { Tooltip } from '@mui/material';
import ProcessingModal from './processingModal';
import FileSelectionNotice from './file-selection-tag';
import GenerateFilePopup from './generate-file';
import { handleKeyPress } from 'utils/functions';

interface SavedFilesGenerateSummaryProps {
    requestUuid: string;
    singleCaseData: any;
    fileLoading: boolean;
    getSingleCase: (id: string) => Promise<any>;
    onProcessingChange?: (isProcessing: boolean) => void;
}

interface DropdownPrompt {
    key: string;
    display: string;
    value: string;
}

const menuPortalStyles = {
    menuPortal: (base: any) => ({ ...base, zIndex: 9999 })
};

const SavedFilesGenerateSummary: React.FC<SavedFilesGenerateSummaryProps> = ({
    requestUuid,
    singleCaseData,
    fileLoading,
    getSingleCase,
    onProcessingChange,
}) => {
    const [close, setClose] = useState(false);
    const [loading, setLoading] = useState(false);
    const [dropdownPrompt, setDropdownPrompt] = useState<{ [key: string]: DropdownPrompt[] }>({});
    const [dropdownsPrompt, setDropdownsPrompt] = useState<string[]>([]);
    const [existingFileTypes, setExistingFileTypes] = useState<{ [fileUuid: string]: string }>({});
    const [currentPreviewItem, setCurrentPreviewItem] = useState<any>(null);
    const [previewUrl, setPreviewUrl] = useState<string>('');
    const [summaryName, setSummaryName] = useState('');
    const [openSavedCategories, setOpenSavedCategories] = useState<Set<string>>(new Set());
    const [selectedForSummary, setSelectedForSummary] = useState<Set<string>>(new Set());
    const saveSectionRef = useRef<HTMLDivElement | null>(null);

    const backFunction = () => {
        setCurrentPreviewItem(null);
        setPreviewUrl('');
        setClose(false);
        onProcessingChange?.(false); // Notify parent that processing stopped
    };

    // --- Helper function to get file status badge ---
    const getFileStatusBadge = (isProcessed: number) => {
        switch (isProcessed) {
            case 0:
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                        </svg>
                        New
                    </span>
                );
            case 1:
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Processed
                    </span>
                );
            case 2:
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        Not Processed - Check Tag
                    </span>
                );
            default:
                return null;
        }
    };

    const fileTypeMap = useMemo(() => {
        const newMap: { [value: string]: { category: string, key: string } } = {};
        for (const categoryName in dropdownPrompt) {
            const prompts = dropdownPrompt[categoryName];
            for (const prompt of prompts) {
                newMap[prompt.value] = { category: categoryName, key: prompt.key };
            }
        }
        return newMap;
    }, [dropdownPrompt]);

    const getCategoryOptions = (fileType: string) => {
        const categoryInfo = fileTypeMap[fileType];
        if (!categoryInfo || !categoryInfo.category) return [];

        const categoryName = categoryInfo.category;
        return (dropdownPrompt[categoryName] || [])
            .filter(p => p.display === 'true')
            .map(p => ({ value: p.value, label: p.key }));
    };

    const toggleSavedCategory = (categoryName: string) => {
        setOpenSavedCategories(prevOpen => {
            const newOpen = new Set(prevOpen);
            if (newOpen.has(categoryName)) {
                newOpen.delete(categoryName);
            } else {
                newOpen.add(categoryName);
            }
            return newOpen;
        });
    };

    const groupedExistingFiles = useMemo(() => {
        if (!singleCaseData?.caseFiles || Object.keys(fileTypeMap).length === 0) return {};
        return singleCaseData.caseFiles.reduce((acc: any, file: any) => {
            const typeValue = existingFileTypes[file.fileUuid] || file.caseFileTypes;
            const categoryInfo = fileTypeMap[typeValue];
            const categoryName = categoryInfo ? categoryInfo.category : 'Other';

            if (!acc[categoryName]) {
                acc[categoryName] = [];
            }
            acc[categoryName].push(file);
            return acc;
        }, {} as { [key: string]: any[] });
    }, [singleCaseData?.caseFiles, existingFileTypes, fileTypeMap]);

    const existingCategoryKeys = useMemo(() => {
        const keys = Object.keys(groupedExistingFiles);
        keys.sort((a, b) => {
            if (a === "Medical") return -1;
            if (b === "Medical") return 1;
            return a.localeCompare(b);
        });
        return keys;
    }, [groupedExistingFiles]);

    const allSavedFileUuids = useMemo(() => {
        return singleCaseData?.caseFiles?.map((f: any) => f.fileUuid) || [];
    }, [singleCaseData?.caseFiles]);

    useEffect(() => {
        if (currentPreviewItem) {
            let url = '';
            if (currentPreviewItem.file) {
                url = URL.createObjectURL(currentPreviewItem.file);
                setPreviewUrl(url);
                return () => URL.revokeObjectURL(url);
            } else if (currentPreviewItem.fileUrl) {
                setPreviewUrl(currentPreviewItem.fileUrl);
            }
        } else {
            setPreviewUrl('');
        }
    }, [currentPreviewItem]);

    useEffect(() => {
        const reportSummary = async () => {
            try {
                const res = await RoomService.GetInsuranceDropDownFormPrompts();
                const promptString = res?.data?.body?.[0]?.prompt;

                if (!promptString || typeof promptString !== 'string') {
                    console.error('Dropdown prompts string is missing or invalid in API response.');
                    toast.error('Could not parse summary types.');
                    return;
                }

                const data = JSON.parse(promptString);
                setDropdownsPrompt(Object?.keys(data));
                setDropdownPrompt(data);
            } catch (error) {
                console.error('Failed to fetch dropdown prompts:', error);
                toast.error('Could not load summary types.');
            }
        };
        reportSummary();
    }, [singleCaseData?.caseFiles]);

    useEffect(() => {
        if (singleCaseData?.caseFiles?.length > 0 && dropdownsPrompt.length > 0 && Object.keys(dropdownPrompt).length > 0) {
            const firstCategoryKey = dropdownsPrompt[0];
            const defaultType = dropdownPrompt[firstCategoryKey]?.[0]?.value || '';

            const initialTypes = singleCaseData.caseFiles.reduce((acc: any, file: any) => {
                acc[file.fileUuid] = existingFileTypes[file.fileUuid] || file.caseFileTypes || defaultType;
                return acc;
            }, {});

            setExistingFileTypes(initialTypes);
        }
    }, [singleCaseData?.caseFiles, dropdownPrompt, dropdownsPrompt]);

    const handleExistingFileTypeChange = async (fileUuid: string, newType: string) => {
        setExistingFileTypes(prevTypes => ({ ...prevTypes, [fileUuid]: newType }));
        try {
            const res = await HttpService.CoreApiPost('inc-case/update-casefile-type', {
                caseUuid: requestUuid,
                fileUuid,
                caseFileTypes: newType,
            });
            toast.success(res?.data?.body?.message || 'Edit Successfully');
            getSingleCase(requestUuid);
        } catch (error: any) {
            toast.error(error?.response?.data?.message);
        }
    };

    const handleDeleteFile = async (fileuuid: string) => {
        try {
            await HttpService.CoreApiPost(`inc-case/delete-file`, {
                caseUuid: requestUuid,
                fileUuid: fileuuid,
            });
            toast.success('File deleted successfully');
            getSingleCase(requestUuid);
            setSelectedForSummary(prev => {
                const newSet = new Set(prev);
                newSet.delete(fileuuid);
                return newSet;
            });
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Something went wrong');
        }
    };

    const handleToggleSelection = useCallback((fileId: string) => {
        setSelectedForSummary(prevSet => {
            const newSet = new Set(prevSet);
            if (newSet.has(fileId)) {
                newSet.delete(fileId);
            } else {
                newSet.add(fileId);
            }
            return newSet;
        });
    }, []);

    const handleSelectAll = useCallback(() => {
        setSelectedForSummary(new Set(allSavedFileUuids));
    }, [allSavedFileUuids]);

    const handleDeselectAll = useCallback(() => {
        setSelectedForSummary(new Set());
    }, []);

    const handleToggleCategorySelection = useCallback((fileUuids: string[]) => {
        setSelectedForSummary(prevSet => {
            const newSet = new Set(prevSet);
            const allInCategory = fileUuids.every(uuid => prevSet.has(uuid));

            if (allInCategory) {
                fileUuids.forEach(uuid => newSet.delete(uuid));
            } else {
                fileUuids.forEach(uuid => newSet.add(uuid));
            }
            return newSet;
        });
    }, []);

    const submitFiles = async () => {
        if (!summaryName?.trim()) {
            return toast.error("Enter Summary Name");
        }

        if (selectedForSummary.size === 0) {
            toast.error("No files selected. Please select files from the 'Saved Files' list to generate a summary.");
            return;
        }

        setLoading(true);
        try {
            const freshCaseData = await getSingleCase(requestUuid);

            if (!freshCaseData?.caseFiles || freshCaseData.caseFiles.length === 0) {
                toast.error("No saved files found for this case. Cannot generate summary.");
                setLoading(false);
                return;
            }

            const filesForReport = freshCaseData.caseFiles.filter((f: any) => selectedForSummary.has(f.fileUuid));

            if (filesForReport.length === 0) {
                toast.error("No selected files found. Please select files to generate a summary.");
                setLoading(false);
                return;
            }

            await HttpService.CoreApiPost("inc-case/send-report", {
                caseUuid: requestUuid,
                caseFiles: filesForReport,
                summaryName: summaryName
            });

            setSummaryName('');
            setClose(true);
            onProcessingChange?.(true); // Notify parent that processing started
            setSelectedForSummary(new Set());
            toast.success("Summary generation started for selected files");
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const selectStyles = {
        control: (base: any, state: any) => ({
            ...base,
            backgroundColor: "#fff",
            borderColor: state.isFocused ? "#3b82f6" : "#e5e7eb",
            boxShadow: state.isFocused ? "0 0 0 1px #3b82f6" : "none",
            borderRadius: "0.5rem",
            padding: "2px 4px",
            fontSize: "13px",
            minHeight: "34px",
            cursor: "pointer",
            transition: "all 0.2s ease-in-out",
            "&:hover": { borderColor: "#93c5fd" },
        }),
        menu: (base: any) => ({
            ...base,
            borderRadius: "0.5rem",
            marginTop: "4px",
            boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
            overflow: "hidden",
            zIndex: 9999,
        }),
        menuList: (base: any) => ({
            ...base,
            paddingTop: 0,
            paddingBottom: 0,
            fontSize: "12px",
        }),
        option: (base: any, state: any) => ({
            ...base,
            fontSize: "12px",
            lineHeight: "1.2",
            padding: "6px 12px",
            backgroundColor: state.isSelected ? "#3b82f6" : state.isFocused ? "#eff6ff" : "transparent",
            color: state.isSelected ? "#fff" : "#111827",
            cursor: "pointer",
            transition: "all 0.15s ease-in-out",
        }),
        singleValue: (base: any) => ({ ...base, color: "#111827", fontSize: "13px" }),
        dropdownIndicator: (base: any) => ({ ...base, color: "#6b7280", "&:hover": { color: "#3b82f6" } }),
        indicatorSeparator: () => ({ display: "none" }),
    };

    return (
        <div className={`flex flex-col lg:flex-row gap-8 w-full max-w-7xl mx-auto p-4 ${!currentPreviewItem ? 'justify-center items-start' : ''}`}>
            <div className={`w-full ${currentPreviewItem ? 'lg:w-1/2' : 'lg:w-full'}`}>
                {singleCaseData?.caseFiles?.length ? (
                    <div ref={saveSectionRef} id="save-section" className='bg-white border border-gray-200 rounded-xl shadow-sm p-6'>
                        <h3 className="text-xl font-bold text-gray-800 mb-1">Generate Summary</h3>
                        <p className="text-sm text-gray-500 mb-4">Each selected file will be individually processed and then combined into a comprehensive summary. Files marked "Processed" will be combined without reprocessing.</p>
                        
                        {/* Summary Name Input */}
                        <div className="mb-6">
                            <Input
                                name='Summary Name'
                                label='Summary Name'
                                placeholder='e.g., Medical Summary - John Doe - Nov 2024'
                                value={summaryName}
                                onChange={(e) => setSummaryName(e?.target?.value)}
                            />
                            <p className="text-xs text-gray-500 mt-1">Enter a descriptive name for this summary</p>
                        </div>
                        {/* Files to Process Section */}
                        <div className="mb-6">
                            <div className="flex justify-between items-center mb-3">
                                <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-semibold text-gray-700">Files to Process</h4>
                                    <span className="bg-[#E5E7EB] p-1 px-3 rounded-full text-xs">
                                        {selectedForSummary.size} of {allSavedFileUuids.length} selected
                                    </span>
                                </div>
                                {allSavedFileUuids.length > 0 && selectedForSummary.size > 0 && (
                                    <button
                                        type="button"
                                        onClick={handleDeselectAll}
                                        className="text-sm font-medium text-gray-600 hover:text-gray-800"
                                    >
                                        Deselect All
                                    </button>
                                )}
                            </div>

                            {existingCategoryKeys.length === 0 && !fileLoading && (
                                <p className="text-sm text-gray-500 text-center py-8">No files have been saved to this case yet.</p>
                            )}

                            <div className="space-y-3">
                                {existingCategoryKeys?.length ? existingCategoryKeys.map(categoryName => {
                                    const existingFilesInCategory = groupedExistingFiles[categoryName] || [];
                                    const totalCount = existingFilesInCategory.length;
                                    if (totalCount === 0) return null;

                                    const isOpen = openSavedCategories.has(categoryName);
                                    const fileUuidsInCategories = existingFilesInCategory.map((f: any) => f.fileUuid);
                                    const selectedInCategory = fileUuidsInCategories.filter((uuid: string) => selectedForSummary.has(uuid));
                                    const areAllSelected = selectedInCategory.length === fileUuidsInCategories.length;
                                    const areSomeSelected = selectedInCategory.length > 0 && !areAllSelected;

                                    return (
                                        <div key={categoryName} className="bg-[#F3F4F6] rounded-xl border border-[#D1D5DC] shadow-sm mt-3">
                                            <div
                                                className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                                                onClick={() => toggleSavedCategory(categoryName)}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="checkbox"
                                                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                        ref={el => {
                                                            if (el) {
                                                                el.indeterminate = areSomeSelected;
                                                            }
                                                        }}
                                                        checked={areAllSelected && fileUuidsInCategories.length > 0}
                                                        onChange={() => handleToggleCategorySelection(fileUuidsInCategories)}
                                                        onClick={(e) => e.stopPropagation()}
                                                    />
                                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                                                    </svg>
                                                    <span className="text-sm font-semibold text-gray-700">{categoryName}</span>
                                                    <span className="text-xs text-gray-500">{selectedInCategory.length}/{totalCount}</span>
                                                </div>
                                                {isOpen ? <FaChevronUp size={14} className="text-gray-400" /> : <FaChevronDown size={14} className="text-gray-400" />}
                                            </div>

                                            {isOpen && (
                                                <div className="p-2">
                                                    {existingFilesInCategory.map((file: any, index: number) => {
                                                        const currentTypeValue = existingFileTypes[file.fileUuid] || file.caseFileTypes;
                                                        const categoryOptions = getCategoryOptions(currentTypeValue);
                                                        const isSelected = selectedForSummary.has(file.fileUuid);
                                                        // Generate random file size between 0.5 MB to 3 MB for demo
                                                        const fileSize = file.fileSize || (Math.random() * (3 - 0.5) + 0.5) * 1024 * 1024;

                                                        return (
                                                            <div
                                                                key={file.fileUuid}
                                                                className={`flex items-center justify-between p-3 mt-3 rounded-lg transition-all cursor-pointer ${isSelected ? 'border-2 border-blue-400 bg-blue-50' : 'bg-white border border-transparent'} ${currentPreviewItem?.fileUuid === file.fileUuid ? 'ring-2 ring-blue-500' : ''}`}
                                                                onClick={() => setCurrentPreviewItem(file)}
                                                            >
                                                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                                                    <div onClick={(e) => e.stopPropagation()}>
                                                                        <input
                                                                            type="checkbox"
                                                                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                                            checked={selectedForSummary.has(file.fileUuid)}
                                                                            onChange={() => handleToggleSelection(file.fileUuid)}
                                                                        />
                                                                    </div>

                                                                    <div className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-md flex-shrink-0">
                                                                        <FaRegFileAlt className="text-gray-600" size={18} />
                                                                    </div>

                                                                    <div className="flex-1 min-w-0">
                                                                        <Tooltip title={file?.fileName}>
                                                                            <p className="text-sm font-medium text-gray-800 truncate">{file.fileName}</p>
                                                                        </Tooltip>
                                                                    </div>
                                                                </div>

                                                                <div className="flex items-center gap-3 ml-4">
                                                                    <div onClick={(e) => e.stopPropagation()} className="flex-shrink-0">
                                                                        <span className="text-sm font-medium text-gray-700">
                                                                            {categoryOptions?.find(opt => opt?.value == currentTypeValue)?.label || 'Unknown'}
                                                                        </span>
                                                                    </div>
                                                                    {getFileStatusBadge(file.isProcessed)}
                                                                    <button
                                                                        type="button"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleDeleteFile(file?.fileUuid)
                                                                        }}
                                                                        className="text-gray-400 hover:text-red-600 transition-colors p-1"
                                                                    >
                                                                        <FaTimes size={14} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    );
                                }) : null}
                            </div>
                        </div>

                        {/* Bottom Actions */}
                        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
                            <button
                                type="button"
                                onClick={() => window.history.back()}
                                className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Back
                            </button>
                            <button
                                type="button"
                                onClick={submitFiles}
                                disabled={
                                    loading ||
                                    !summaryName?.trim() ||
                                    (allSavedFileUuids.length === 0) ||
                                    selectedForSummary.size === 0
                                }
                                className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:bg-gray-400 disabled:cursor-not-allowed inline-flex items-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <span
                                            className="animate-spin inline-block w-4 h-4 border-[2px] border-current border-t-transparent rounded-full"
                                            role="status"
                                            aria-label="loading"
                                        ></span>
                                        Generating Summary...
                                    </>
                                ) : (
                                    `Generate Summary (${selectedForSummary.size} file${selectedForSummary.size !== 1 ? 's' : ''})`
                                )}
                            </button>
                        </div>
                    </div>
                ) : fileLoading ? (
                    <div className='bg-white border text-center border-gray-200 rounded-xl shadow-sm p-6'>
                        <p>Showing Files for Generating summaries</p>
                    </div>
                ) : (
                    <div className='bg-white border text-center border-gray-200 rounded-xl shadow-sm p-12'>
                        <div className="flex flex-col items-center justify-center">
                            <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <h3 className="text-lg font-semibold text-gray-700 mb-2">No Files Available</h3>
                            <p className="text-sm text-gray-500">There are no files to process for generating summaries.</p>
                            <p className="text-sm text-gray-500 mt-1">Please upload files first to generate a summary.</p>
                        </div>
                    </div>
                )}
            </div>

            {currentPreviewItem && (
                <div className="w-full lg:w-1/2">
                    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 flex flex-col h-[85vh] sticky top-4">
                        <div className='pb-3 border-b border-gray-200 mb-3'>
                            <p className='text-sm text-gray-500'>Previewing</p>
                            <h5 className="text-md font-semibold text-gray-800 truncate">{currentPreviewItem.file?.name || currentPreviewItem.fileName}</h5>
                        </div>
                        <div className="flex-grow w-full h-full">
                            <iframe
                                src={previewUrl}
                                title={currentPreviewItem.file?.name || currentPreviewItem.fileName}
                                className="w-full h-full border-none rounded-md"
                            ></iframe>
                        </div>
                    </div>
                </div>
            )}

            {close && requestUuid && <ProcessingModal onClose={backFunction} caseUuid={requestUuid} />}
        </div>
    );
};

export default SavedFilesGenerateSummary;
