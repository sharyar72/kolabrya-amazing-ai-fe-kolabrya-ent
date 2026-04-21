import React, { useEffect, useState, useRef, useCallback } from 'react';
import { navigate, useParams } from '@reach/router';
import routes from 'router/routes';
import AddCaseContainer from 'components/AddCaseContainer';
import { HttpService } from 'services/httpservice';
import { toast } from 'react-toastify';
import { FileDataDetail } from 'utils/interfaces';
import { MainNavbar } from 'components/common';
import { fetchHomeCases } from 'store/slices/case-slice';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
// Import components for manual case edit layout (exact same as manual-add-case)
import { Box, Button, CircularProgress, IconButton, Chip, Paper } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { MdOutlineDescription, MdOutlineAssignmentInd, MdOutlineFileUpload, MdInfoOutline } from 'react-icons/md';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import DetailAccordian from 'pages/mainPage/innerAccordian';
import { IoMdAdd, IoIosArrowDown } from 'react-icons/io';
import { LuFileText, LuCircleCheck } from 'react-icons/lu';
import CloseIcon from '@mui/icons-material/Close';
import { RoomService } from 'services/roomservice';
import Input from 'components/form/Input';
import { formatDateForAPI, formatDateForUI } from 'utils/common';

const EditCasePage: React.FC = () => {
    const { caseUuid } = useParams();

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
    const [fileData, setFileData] = useState<FileDataDetail[]>([]);
    const [initialCaseData, setInitialCaseData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const dispatch = useAppDispatch();

    // State for manual case edit (exact same as manual-add-case)
    const { userType } = useAppSelector((state) => state.userReducer.value);
    const [assignees, setAssignees] = useState(['']);
    const [caseName, setCaseName] = useState("");
    const [accordionData, setAccordianData] = useState([]);
    const [queryData, setQueryData] = useState<any[]>([]);
    const [openSections, setOpenSections] = useState<string[]>([]);
    const [activeSection, setActiveSection] = useState<string>("case-name");
    const [accordianLoader, setAccordianLoader] = useState(false);
    const [files, setFiles] = useState<(File[] | undefined)[]>([]);
    const [casefilesData, setCasefilesData] = useState<any[]>([]);
    const [investigationPrompts, setInvestigationPrompts] = useState<any[]>([]);
    const [basicCaseInfo, setBasicCaseInfo] = useState<Record<string, any>>({});
    const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const fileLimit = Number(import.meta.env.VITE_FILE_LIMIT);

    const getFileData = useCallback(async () => {
        try {
            const response = await HttpService.CoreApiGet('case-file-type/get');
            setFileData(response?.data?.body || []);
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Something went wrong while fetching file types");
        }
    }, []);

    const getQueryData = useCallback(async () => {
        try {
            setAccordianLoader(true);
            const response = await HttpService.CoreApiGet("case-queries/get");
            setAccordianData(response?.data?.body);
            setAccordianLoader(false);
        } catch (error) {
            setAccordianLoader(false);
        }
    }, []);

    const getInvestigationPrompts = useCallback(async () => {
        try {
            const response = await RoomService.GetInvestigationPrompts();
            let prompt = JSON.parse(response?.data?.body[0]?.prompt);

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
    }, []);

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

    // File handling functions (exact same as manual-add-case)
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

    const handleRemoveFile = (fileIndex: number, requestUuid: string) => {
        const updatedCasefilesData = casefilesData.map((data) => {
            if (data.requestUuid === requestUuid) {
                const newFileIndexes = data.fileIndexes.filter((index: number) => index !== fileIndex);
                return { ...data, fileIndexes: newFileIndexes };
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
            return { ...data, fileIndexes: updatedFileIndexes };
        });

        const filteredCasefilesData = shiftedCasefilesData.filter(
            (data) => data.fileIndexes.length > 0
        );

        setCasefilesData(filteredCasefilesData);
        setFiles((prevFiles) => {
            const newFilesArray = prevFiles.filter((_, index) => index !== fileIndex);
            return newFilesArray;
        });
    };

    // Function to toggle accordion state
    const toggleAccordion = useCallback((sectionId: string) => {
        setOpenSections((prevState) =>
            prevState.includes(sectionId)
                ? prevState.filter((id) => id !== sectionId)
                : [...prevState, sectionId]
        );
    }, []);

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

    const handleQueryDataChange = useCallback((newData: any) => {
        setQueryData(prevData => {
            const existingIndex = prevData.findIndex(item => item.requestUuid === newData.requestUuid);
            if (existingIndex !== -1) {
                const updatedData = [...prevData];
                updatedData[existingIndex] = newData;
                return updatedData;
            } else {
                return [...prevData, newData];
            }
        });
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value.includes("/")) {
            toast.error("Slash (/) character is not allowed.");
        } else {
            setCaseName(value);
            setBasicCaseInfo(prev => ({ ...prev, caseName: value }));
        }
    };

    const handleSidebarItemClick = (sectionId: string) => {
        setActiveSection(sectionId);

        if (sectionId === "case-name" || sectionId === "upload-files") {
            const element = (window as any).document.getElementById(`section-${sectionId}`);
            if (element) {
                element.classList.add('bg-blue-50');
                element.classList.add('border-l-4');
                element.classList.add('border-blue-500');
                element.scrollIntoView({ behavior: "smooth", block: "start" });

                setTimeout(() => {
                    element.classList.remove('bg-blue-50');
                    element.classList.remove('border-l-4');
                    element.classList.remove('border-blue-500');
                }, 2000);

                if (sectionId === "case-name") {
                    const caseNameInput = (window as any).document.querySelector('#section-case-name input');
                    if (caseNameInput) {
                        (caseNameInput as HTMLInputElement).focus();
                    }
                }
            }
            return;
        }

        const accordionSection = accordionData.find((section: any) => section.requestUuid === sectionId);
        if (accordionSection) {
            const headerElement = (window as any).document.getElementById(`accordion-${sectionId}`);
            if (headerElement) {
                headerElement.scrollIntoView({ behavior: "smooth", block: "start" });

                if (!openSections.includes(sectionId)) {
                    toggleAccordion(sectionId);
                }

                const scrollToSectionWhenReady = () => {
                    const sectionElement = (window as any).document.getElementById(`section-${sectionId}`);
                    if (sectionElement) {
                        sectionElement.classList.add('bg-blue-50');
                        sectionElement.classList.add('border-l-4');
                        sectionElement.classList.add('border-blue-500');
                        sectionElement.scrollIntoView({ behavior: "smooth", block: "start" });

                        setTimeout(() => {
                            sectionElement.classList.remove('bg-blue-50');
                            sectionElement.classList.remove('border-l-4');
                            sectionElement.classList.remove('border-blue-500');
                        }, 2000);

                        setTimeout(() => {
                            const inputElement = sectionElement.querySelector('input');
                            if (inputElement) {
                                inputElement.focus();
                            }
                        }, 100);
                    } else {
                        setTimeout(scrollToSectionWhenReady, 100);
                    }
                };

                setTimeout(scrollToSectionWhenReady, 500);
            }
        }
    };

    const getCaseDetails = useCallback(async () => {
        setLoading(true);
        try {
            // First, get the case list to determine isAi flag
            const basicResponse = await HttpService.CoreApiGet(`case/get?group=true`);
            const allCases = basicResponse?.data?.body || [];
            const currentCase = allCases.find((c: any) => c.caseUuid === caseUuid);

            if (!currentCase) {
                toast.error("Case not found");
                navigate(routes.home);
                return;
            }

            const isAi = currentCase.isAi;

            // Use conditional API based on isAi flag
            const endpoint = isAi ? `case-creation/${caseUuid}` : `case/get-case/${caseUuid}`;

            const response = await HttpService.CoreApiGet(endpoint);
            const data = response?.data?.body;

            if (data?.[0]) {
                const caseData = {
                    ...data[0],
                    isAi: isAi
                };
                setInitialCaseData(caseData);

                // For manual cases, populate the form fields
                if (!isAi) {
                    setCaseName(caseData.caseName || '');
                    setAssignees(caseData.assignees || ['']);

                    // Populate basicCaseInfo
                    const initialBasicInfo: Record<string, any> = {};
                    // Use caseData fields directly
                    initialBasicInfo.caseName = caseData.caseName || "";
                    initialBasicInfo.caseNumber = caseData.caseNumber || "";
                    initialBasicInfo.location = caseData.location || "";
                    initialBasicInfo.department = caseData.department || "";
                    initialBasicInfo.intakeMethod = caseData.intakeMethod || "";
                    initialBasicInfo.dateReported = formatDateForUI(caseData.dateReported) || "";
                    initialBasicInfo.dateReceived = formatDateForUI(caseData.dateReceived) || "";
                    initialBasicInfo.caseType = caseData.caseType || "";
                    initialBasicInfo.closeDate = formatDateForUI(caseData.closeDate) || "";

                    // Map any other root level fields that match investigation prompt keys
                    investigationPrompts.forEach(prompt => {
                        if (caseData[prompt.key] && !initialBasicInfo[prompt.key]) {
                            const value = caseData[prompt.key];
                            initialBasicInfo[prompt.key] = prompt.type === 'date' ? formatDateForUI(value) : value;
                        }
                    });

                    setBasicCaseInfo(initialBasicInfo);

                    // Populate query data if available
                    if (caseData.caseQuery) {
                        const flatQueryData: any[] = [];
                        caseData.caseQuery.forEach((section: any) => {
                            section.questions?.forEach((question: any) => {
                                if (question.response?.answer) {
                                    flatQueryData.push({
                                        requestUuid: question.requestUuid,
                                        request: question.response.answer,
                                        form: question.response.form
                                    });
                                }
                            });
                        });
                        setQueryData(flatQueryData);
                    }
                }
            } else if (data && !Array.isArray(data)) {
                const caseData = {
                    ...data,
                    isAi: isAi
                };
                setInitialCaseData(caseData);

                // For manual cases, populate the form fields
                if (!isAi) {
                    setCaseName(caseData.caseName || '');
                    setAssignees(caseData.assignees || ['']);

                    // Populate basic info from caseData
                    const initialBasicInfo: Record<string, any> = {};
                    initialBasicInfo.caseName = caseData.caseName || "";
                    initialBasicInfo.caseNumber = caseData.caseNumber || "";
                    initialBasicInfo.location = caseData.location || "";
                    initialBasicInfo.department = caseData.department || "";
                    initialBasicInfo.intakeMethod = caseData.intakeMethod || "";
                    initialBasicInfo.dateReported = formatDateForUI(caseData.dateReported) || "";
                    initialBasicInfo.dateReceived = formatDateForUI(caseData.dateReceived) || "";
                    initialBasicInfo.caseType = caseData.caseType || "";
                    initialBasicInfo.closeDate = formatDateForUI(caseData.closeDate) || "";

                    // Map any other root level fields that match investigation prompt keys
                    investigationPrompts.forEach(prompt => {
                        if (caseData[prompt.key] && !initialBasicInfo[prompt.key]) {
                            const value = caseData[prompt.key];
                            initialBasicInfo[prompt.key] = prompt.type === 'date' ? formatDateForUI(value) : value;
                        }
                    });

                    setBasicCaseInfo(initialBasicInfo);

                    // Populate query data if available - transform the nested structure to flat array
                    if (caseData.caseQuery) {
                        const flatQueryData: any[] = [];
                        caseData.caseQuery.forEach((section: any) => {
                            section.questions?.forEach((question: any) => {
                                if (question.response?.answer) {
                                    flatQueryData.push({
                                        requestUuid: question.requestUuid,
                                        request: question.response.answer,
                                        form: question.response.form
                                    });
                                }
                            });
                        });
                        setQueryData(flatQueryData);
                    }
                }
            }
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Failed to fetch case details");
        } finally {
            setLoading(false);
        }
    }, [caseUuid]);

    const deleteFile = useCallback(async (id: string, value: string) => {
        const endpoint = initialCaseData?.userType === "Assistant" ? 'assistant/case/delete-file' : 'case/delete-file';
        try {
            await HttpService.CoreApiPost(endpoint, {
                caseUuid: caseUuid,
                fileUuid: id
            })
            getCaseDetails()
            // Local update of row detail to reflect deletion
            setInitialCaseData((prevDetail: any) => {
                if (!prevDetail) return prevDetail;

                if (value === "caseAud") {
                    return {
                        ...prevDetail,
                        caseAud: (prevDetail.caseAud || []).filter((file: any) => file.fileUuid !== id)
                    };
                }

                return {
                    ...prevDetail,
                    caseDoc: (prevDetail.caseDoc || [])
                        .map((doc: any) => ({
                            ...doc,
                            caseFile: (doc.caseFile || []).filter((file: any) => file.fileUuid !== id)
                        }))
                        .filter((doc: any) => (doc.caseFile || []).length > 0)
                };
            });

            toast.success('File deleted successfully');
            dispatch(fetchHomeCases());
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Failed to Delete File');
        }
    }, [caseUuid, initialCaseData?.userType, getCaseDetails, dispatch]);

    const allRequiredFieldsFilled = useCallback(() => {
        // Check dynamic investigation prompts for required fields in basic info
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

        // Iterate through accordionData to check for missing answers in required sections
        const missingField = accordionData?.reduce((found: any, section: any) => {
            if (found) return found;

            // Check if section itself is marked required
            const isSectionRequired = section.required === true || section.required === "true" || section.required === 1 || section.required === "1";

            if (isSectionRequired) {
                // Find first question in this required section that doesn't have a non-empty answer in queryData
                const incompleteQuestion = (section.questions || []).find((question: any) => {
                    const qUuid = question.requestUuid || question.id || (question.response && question.response.requestUuid);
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

                if (incompleteQuestion) {
                    return {
                        question: incompleteQuestion,
                        section: section
                    };
                }
            } else {
                // If section is not required, individual questions might still be
                const incompleteRequiredQuestion = (section.questions || []).find((question: any) => {
                    const isQuestionRequired = question.required === true || question.required === "true" || question.required === 1 || question.required === "1";
                    if (!isQuestionRequired) return false;

                    const qUuid = question.requestUuid || question.id || (question.response && question.response.requestUuid);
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

                if (incompleteRequiredQuestion) {
                    return {
                        question: incompleteRequiredQuestion,
                        section: section
                    };
                }
            }
            return null;
        }, null);

        if (missingField) {
            const { section } = missingField;
            const sectionId = section.requestUuid;

            // Open accordion if needed
            if (!openSections.includes(sectionId)) {
                toggleAccordion(sectionId);
            }

            // Scroll to the accordion header and highlight it
            setTimeout(() => {
                const element = (window as any).document.getElementById(`accordion-${sectionId}`);
                if (element) {
                    element.scrollIntoView({ behavior: "smooth", block: "center" });
                    element.classList.add('bg-red-50', 'border-red-200');
                    setTimeout(() => {
                        element.classList.remove('bg-red-50', 'border-red-200');
                    }, 3000);
                }

                // Focus on the input within that section
                const sectionContent = (window as any).document.getElementById(`section-${sectionId}`);
                if (sectionContent) {
                    const input = sectionContent.querySelector('input, textarea');
                    if (input) {
                        (input as HTMLElement).focus();
                    }
                }
            }, 300);

            return false;
        }

        return true;
    }, [accordionData, queryData, openSections, toggleAccordion]);

    const handleUpdateCase = async () => {
        if (!initialCaseData?.isAi) {
            // Manual case update logic (same validation as manual-add-case)
            const validAssignees = assignees.filter(email => email.trim() !== '');

            if (!caseName) {
                toast.error('Case Name is required');
                return;
            }

            if (userType === "assistant" && validAssignees.length === 0) {
                toast.error('At Least One Assignee is required');
                return;
            }

            if (!allRequiredFieldsFilled()) {
                toast.error("Please Complete All Fields Marked as Required");
                return;
            }

            setLoading(true);

            try {
                // STEP 1: Update Case basic info
                const updatePayload = {
                    caseName,
                    ...basicCaseInfo,
                    caseQueries: queryData,
                    ...(userType === 'assistant' && { assignees: validAssignees })
                };

                await HttpService.CoreApiPost(`case/update/${caseUuid}`, updatePayload);

                // STEP 2: Handle new file uploads if any
                if (files.length > 0 && casefilesData.length > 0) {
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
                        // Get Presigned URLs for ALL files
                        const presignedPayload = {
                            caseUuid,
                            files: allFilesToPresign
                        };

                        const presignedUrlsResponse = await HttpService.CoreApiPost('case/presigned-urls', presignedPayload);
                        const urlsData = presignedUrlsResponse?.data?.body;

                        if (urlsData && Array.isArray(urlsData)) {
                            const uploadedFilesNotification: any[] = [];
                            for (let i = 0; i < urlsData.length; i++) {
                                const urlInfo = urlsData[i];
                                const { file, categoryUuid } = fileMapping[i];

                                try {
                                    await HttpService.Put(urlInfo.uploadUrl, file, {
                                        'x-ms-blob-type': 'BlockBlob',
                                        'Content-Type': 'application/octet-stream'
                                    });

                                    uploadedFilesNotification.push({
                                        fileName: urlInfo.fileName,
                                        blobPath: urlInfo.blobPath,
                                        uploadUrl: urlInfo.uploadUrl,
                                        requestUuid: categoryUuid
                                    });
                                } catch (putError) {
                                    console.error(`Error uploading ${urlInfo.fileName}:`, putError);
                                    toast.error(`Failed to upload ${urlInfo.fileName}`);
                                }
                            }

                            // Notify backend about the new files once
                            if (uploadedFilesNotification.length > 0) {
                                await HttpService.CoreApiPost('case/add-file', {
                                    requestUuid: caseUuid,
                                    caseFiles: uploadedFilesNotification
                                });
                            }
                        }
                    }
                }

                toast.success("Case updated successfully!");
                dispatch(fetchHomeCases());
                navigate(routes.home);
            } catch (error: any) {
                console.error("Update failed:", error);
                toast.error(error?.response?.data?.message || 'An error occurred during case update.');
            } finally {
                setLoading(false);
            }
        }
    };

    const handleClose = () => {
        navigate(routes.home);
    };

    useEffect(() => {
        if (caseUuid) {
            getCaseDetails();
        }
        getFileData();
        getQueryData();
        getInvestigationPrompts();
    }, [caseUuid, getCaseDetails, getFileData, getQueryData, getInvestigationPrompts]);

    const headerRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
        if (headerRef.current) {
            const scrollAmount = 200;
            headerRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    // Generate sidebar items based on accordion data (exact same as manual-add-case)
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

    return (
        <div className=''>
            {/* Conditional rendering based on isAi flag */}
            {initialCaseData?.isAi ? (
                // AI Case Edit - Use AddCaseContainer
                <>
                    <div className='p-4 w-full bg-white flex justify-end sticky top-0 z-20 border-b border-[#e2e8f0]'>
                        <MainNavbar />
                    </div>

                    {loading ? (
                        <div className="flex w-full min-h-[60vh] items-center justify-center">
                            <div className="flex flex-col items-center gap-4">
                                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                                <p className="text-gray-500 font-medium">Loading Case Details...</p>
                            </div>
                        </div>
                    ) : (
                        <AddCaseContainer
                            onClose={handleClose}
                            fileData={fileData}
                            getCaseDetails={getCaseDetails}
                            getFileData={getFileData}
                            caseUuid={caseUuid}
                            initialCaseData={initialCaseData}
                            onDeleteFile={deleteFile}
                            isEdit={true}
                        />
                    )}
                </>
            ) : (
                // Manual Case Edit - Use manual-add-case layout
                loading ? (
                    <div className="flex w-full min-h-[60vh] items-center justify-center">
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                            <p className="text-gray-500 font-medium">Loading Case Details...</p>
                        </div>
                    </div>
                ) : (
                    <div className="bg-[#F9FAFB] min-h-full">
                        <div className='flex flex-col' style={{ height: '100%' }}>
                            {/* Combined Sticky Header */}
                            <div className='sticky top-0 z-30 bg-white border-b shadow-sm'>
                                <div className="w-full mx-auto px-8 py-4 flex justify-between items-center">
                                    <div className="flex items-center gap-4">
                                        <IconButton
                                            onClick={handleClose}
                                            sx={{
                                                bgcolor: '#F3F4F6',
                                                '&:hover': { bgcolor: '#E5E7EB' },
                                                borderRadius: '12px'
                                            }}
                                        >
                                            <ArrowBackIcon sx={{ color: '#374151', fontSize: 20 }} />
                                        </IconButton>
                                        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Edit Investigation</h1>
                                    </div>
                                    <Button
                                        onClick={handleUpdateCase}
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
                                        {loading ? <CircularProgress size={18} color="inherit" /> : 'Update Case'}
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
                                                                type={prompt.type === 'date' ? 'date' : 'text'}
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
                                                For the best AI results, please ensure your responses follow the format provided in the examples for each question.
                                                Only sections marked with <span className="text-red-500 font-bold">*</span> are mandatory.
                                            </p>
                                        </div>
                                    </Box>

                                    {/* 2. Assign To Section (Conditional) */}
                                    {userType === "assistant" && (
                                        <Paper elevation={0} id='section-assignee-name' className='p-8 rounded-3xl border border-gray-100 shadow-sm'>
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
                                            parentElement={undefined}
                                            openSections={openSections}
                                            toggleAccordion={toggleAccordion}
                                            accordianLoader={accordianLoader}
                                            accordionData={accordionData}
                                            onQueryDataChange={handleQueryDataChange}
                                            queryData={queryData}
                                            isEdit={true}
                                        />
                                    </div>

                                    {/* 4. File Upload Section (exact same as manual-add-case) */}
                                    <Paper elevation={0} id="section-upload-files" className='p-8 rounded-3xl border border-gray-100 shadow-sm'>
                                        <div className="flex justify-between items-center mb-8">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2.5 bg-orange-50 rounded-xl">
                                                    <MdOutlineFileUpload className="text-orange-500 text-xl" />
                                                </div>
                                                <h3 className='font-bold text-xl text-gray-800 tracking-tight'>Case Documents </h3>
                                            </div>
                                        </div>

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
                                                        {/* Show existing files first */}
                                                        {initialCaseData?.caseDoc?.filter((doc: any) => doc.requestUuid === category?.requestUuid)?.map((doc: any, docIndex: number) => (
                                                            doc.caseFile?.map((file: any, fileIndex: number) => (
                                                                <div key={`existing-${docIndex}-${fileIndex}`} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                                                                    <div className="flex items-center gap-4">
                                                                        <div className="p-3 bg-gray-50 rounded-xl group-hover:bg-blue-50 transition-colors">
                                                                            <LuFileText className="text-2xl text-gray-400 group-hover:text-blue-500" />
                                                                        </div>
                                                                        <div>
                                                                            <p className="font-bold text-gray-800 text-[14px]">{file.fileName}</p>
                                                                            <p className="text-[11px] text-gray-400 font-medium">Existing File</p>
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex items-center gap-4">
                                                                        <div className="flex items-center gap-1.5 bg-green-50 text-green-600 px-3 py-1 rounded-full border border-green-100">
                                                                            <LuCircleCheck size={14} className="stroke-[3]" />
                                                                            <span className="text-[10px] font-bold uppercase tracking-wider">Processed</span>
                                                                        </div>
                                                                        <IconButton
                                                                            size="small"
                                                                            onClick={() => deleteFile(file.fileUuid, "caseDoc")}
                                                                            className="text-gray-300 hover:text-red-500"
                                                                        >
                                                                            <CloseIcon sx={{ fontSize: 18 }} />
                                                                        </IconButton>
                                                                    </div>
                                                                </div>
                                                            ))
                                                        ))}

                                                        {/* Show new uploaded files */}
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
                                                                                            <span className="text-[10px] font-bold uppercase tracking-wider">Ready</span>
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
                                    </Paper>

                                    {/* Sticky Bottom Actions (same as manual-add-case) */}
                                    <div className="sticky bottom-8 z-10 mx-auto max-w-5xl">
                                        <Box className="p-4 bg-white/90 rounded-md border border-white flex justify-between items-center shadow-md">
                                            <Button
                                                sx={{ color: '#6B7280', fontWeight: 600, textTransform: 'none', px: 4 }}
                                                onClick={handleClose}
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                onClick={handleUpdateCase}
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
                                                {loading ? <CircularProgress size={24} color="inherit" /> : 'Update Case'}
                                            </Button>
                                        </Box>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            )}
        </div>
    );
};

export default EditCasePage;
