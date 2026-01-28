import React, { useState, useRef, ChangeEvent, FormEvent, useEffect, useMemo, useCallback } from 'react';
import { FaMagic, FaRegFileAlt, FaTimes, FaChevronDown, FaChevronUp } from 'react-icons/fa'; // Added Chevron icons
import { toast } from 'react-toastify';
import Select from 'react-select';
import { HttpService } from 'services/httpservice';
import ProcessingModal from './processingModal';
import { RoomService } from 'services/roomservice';
import { UpgradeGmailModal } from 'pages/kolabrya/componenent/upgrade-gmail';
// import Input from 'components/form/Input';
// Commented out as per original code
import { Tooltip } from '@mui/material';
// import { IoMdAdd } from 'react-icons/io';
// Replaced with category icons
import { useNavigate } from '@reach/router';
import routes from 'router/routes';
import { CiFolderOn } from 'react-icons/ci';
import axios from 'axios';
import { UserService } from 'services/userservice';
import Input from 'components/form/Input';
import QuickUploadInstructions from './quick-upload-ins';
import FileTagNotice from './file-tag';
import GenerateFilePopup from './generate-file';
import { handleKeyPress } from 'utils/functions';
import { IoSaveOutline } from 'react-icons/io5';
import FileSelectionNotice from './file-selection-tag';
import { PDFDocument } from 'pdf-lib';

export const getPdfPageCount = async (file: File) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    return pdfDoc.getPageCount();
  } catch (error) {
    console.error("Error reading PDF pages:", error);
    return 0; // Agar error aaye to 0 pages
  }
};
// --- INTERFACES ---
interface GenerateSummaryCardProps {
  requestUuid: string;
  singleCaseData: any;
  fileLoading: boolean;
  getSingleCase: (id: string) => Promise<any>;
  magic?: boolean;
}

interface DropdownPrompt {
  key: string;
  display: string;
  value: string;
}

interface SelectedFile {
  file: File;
  type: string;
}

// --- Styles for the react-select portal ---
const menuPortalStyles = {
  menuPortal: (base: any) => ({ ...base, zIndex: 9999 })
};

// --- React Component ---
const GenerateSummaryCard: React.FC<GenerateSummaryCardProps> = ({
  requestUuid,
  fileLoading,
  singleCaseData,
  getSingleCase,
  magic = false,
}) => {
  // --- STATE MANAGEMENT ---
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [close, setClose] = useState(false);
  const [fileSubmitLoading, setFileSubmitLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);

  // --- MODIFIED: State type updated to match new data structure ---
  const [dropdownPrompt, setDropdownPrompt] = useState<{ [key: string]: DropdownPrompt[] }>({});
  const [dropdownsPrompt, setDropdownsPrompt] = useState<string[]>([]);
  const [existingFileTypes, setExistingFileTypes] = useState<{ [fileUuid: string]: string }>({});
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [currentPreviewItem, setCurrentPreviewItem] = useState<any>(null);
  const [shouldScrollToSave, setShouldScrollToSave] = useState(false);

  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [summaryName, setSummaryName] = useState('');
  const navigate = useNavigate()
  const saveSectionRef = useRef<HTMLDivElement | null>(null);
  // --- NEW STATE for Category-based UI ---
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  // --- MODIFIED: Renamed state for clarity ---
  const [openSavedCategories, setOpenSavedCategories] = useState<Set<string>>(new Set());
  // --- NEW: State for new file accordions ---
  const [openNewCategories, setOpenNewCategories] = useState<Set<string>>(new Set());

  // --- NEW: State for summary file selection ---
  const [selectedForSummary, setSelectedForSummary] = useState<Set<string>>(new Set());

  const isUploadLimitReached = magic && (selectedFiles.length + (singleCaseData?.caseFiles?.length || 0) >= 1);

  const backFunction = () => {
    setCurrentPreviewItem(null);
    setPreviewUrl('');
    setClose(false);
  };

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

  // --- MODIFIED: DERIVED STATE FOR REACT-SELECT (Still needed as a fallback/reference) ---
  const selectOptions = useMemo(() => {
    return Object.values(dropdownPrompt) // Get all arrays, e.g., [[...medical...], [...ime...]]
      .flat() // Flatten into one array: [...medical..., ...ime...]
      .filter(p => p.display === 'true') // Filter based on display flag
      .map(p => ({ value: p.value, label: p.key })); // Map to { value, label }
  }, [dropdownPrompt]);

  // --- NEW: Helper map to find category by file type value ---
  // Creates a map like: { "1": { category: "Medical", key: "CNR" }, ... }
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

  // --- NEW: Function to get category-specific options for Select dropdown ---
  const getCategoryOptions = (fileType: string) => {
    // 1. Get the category info from the fileType (value)
    const categoryInfo = fileTypeMap[fileType];
    // 2. Fallback to all options if category not found or map is empty
    if (!categoryInfo || !categoryInfo.category) return selectOptions;

    const categoryName = categoryInfo.category; // e.g., "Medical"

    // 3. Return only the options for that specific category
    return (dropdownPrompt[categoryName] || [])
      .filter(p => p.display === 'true')
      .map(p => ({ value: p.value, label: p.key }));
  };

  // --- MODIFIED: Renamed function ---
  const toggleSavedCategory = (categoryName: string) => {
    console.log({ categoryName });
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

  // --- NEW: Toggle function for new file accordions ---
  const toggleNewCategory = (categoryName: string) => {
    setOpenNewCategories(prevOpen => {
      const newOpen = new Set(prevOpen);
      if (newOpen.has(categoryName)) {
        newOpen.delete(categoryName);
      } else {
        newOpen.add(categoryName);
      }
      return newOpen;
    });
  };

  // --- MODIFIED: Group new files by category key ---
  const groupedNewFiles = useMemo(() => {
    return selectedFiles.reduce((acc, file) => {
      // Use the new fileTypeMap to find the category
      const categoryInfo = fileTypeMap[file.type];
      const categoryName = categoryInfo ? categoryInfo.category : 'Other'; // "Medical", "IME", etc.

      if (!acc[categoryName]) {
        acc[categoryName] = [];
      }
      acc[categoryName].push(file);

      return acc;
    }, {} as { [key: string]: SelectedFile[] });
  }, [selectedFiles, fileTypeMap]);

  // --- MODIFIED: Group existing files by category key ---
  const groupedExistingFiles = useMemo(() => {
    if (!singleCaseData?.caseFiles || Object.keys(fileTypeMap).length === 0) return {};
    return singleCaseData.caseFiles.reduce((acc: any, file: any) => {

      const typeValue = existingFileTypes[file.fileUuid] || file.caseFileTypes;

      // Use the new fileTypeMap to find the category
      const categoryInfo = fileTypeMap[typeValue];
      const categoryName = categoryInfo ? categoryInfo.category : 'Other'; // "Medical", "IME", etc.

      if (!acc[categoryName]) {

        acc[categoryName] = [];
      }

      acc[categoryName].push(file);
      return acc;
    }, {} as { [key: string]: any[] });
  }, [singleCaseData?.caseFiles, existingFileTypes, fileTypeMap]);

  console.log({ dropdownsPrompt });

  // --- MODIFIED: Removed allCategories and created two specific key arrays ---
  const newCategoryKeys = useMemo(() => {
    const keys = Object.keys(groupedNewFiles);
    keys.sort((a, b) => {
      if (a === "Medical") return -1; // Changed from "Medical Files"
      if (b === "Medical") return 1; // Changed from "Medical Files"
      return a.localeCompare(b);
    });
    return keys;
  }, [groupedNewFiles]);

  console.log({ groupedExistingFiles });

  const existingCategoryKeys = useMemo(() => {
    const keys = Object.keys(groupedExistingFiles);
    console.log({ keys });

    keys.sort((a, b) => {
      if (a === "Medical") return -1; // Changed from "Medical Files"
      if (b === "Medical") return 1; // Changed from "Medical Files"
      return a.localeCompare(b);
    });
    return keys;
  }, [groupedExistingFiles]);

  // --- NEW: Get all saved file UUIDs for selection logic ---
  const allSavedFileUuids = useMemo(() => {
    return singleCaseData?.caseFiles?.map((f: any) => f.fileUuid) || [];
  }, [singleCaseData?.caseFiles]);

  // --- Effect to manage preview ---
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

  // --- Effect to auto set preview ---
  useEffect(() => {
    if (!currentPreviewItem && selectedFiles.length > 0) {
      setCurrentPreviewItem(selectedFiles[0]);
    } else if (selectedFiles.length === 0 && (!singleCaseData?.caseFiles || singleCaseData.caseFiles.length === 0)) {
      setCurrentPreviewItem(null);
    }
    // Logic to clear preview if file is removed
    const isCurrentFileStillSelected = currentPreviewItem && selectedFiles.some(sf => sf.file.name === currentPreviewItem.file?.name);
    const isCurrentFileStillExisting = currentPreviewItem && singleCaseData?.caseFiles?.some((f: any) => f.fileUuid === currentPreviewItem.fileUuid);

    if (currentPreviewItem && currentPreviewItem.file && !isCurrentFileStillSelected) {
      // It was a new file and got removed
      setCurrentPreviewItem(null);
    } else if (currentPreviewItem && currentPreviewItem.fileUuid && !isCurrentFileStillExisting) {
      // It was an existing file and got deleted
      setCurrentPreviewItem(null);
    }

  }, [selectedFiles, currentPreviewItem, singleCaseData?.caseFiles]);

  // --- Get dropdown prompts ---
  useEffect(() => {
    const reportSummary = async () => {
      try {
        const res = await RoomService.GetInsuranceDropDownFormPrompts();

        // --- CRASH CHECK ADDED ---
        const promptString = res?.data?.body?.[0]?.prompt;

        if (!promptString || typeof promptString !== 'string') {
          console.error('Dropdown prompts string is missing or invalid in API response.');
          toast.error('Could not parse summary types.');
          return;
        }
        // --- End Check ---

        const data = JSON.parse(promptString); // This is now safe and is the { "Medical": [...] } object
        console.log({ data });
        console.log(Object?.keys(data), "data");
        setDropdownsPrompt(Object?.keys(data)); // Sets ["Medical", "IME", ...]
        setDropdownPrompt(data) // Sets { "Medical": [...] }

      } catch (error) {
        console.error('Failed to fetch dropdown prompts:', error);
        toast.error('Could not load summary types.');
      }
    };
    reportSummary();
  }, [singleCaseData?.caseFiles]);

  // --- Effect to set initial types for existing files ---
  useEffect(() => {
    // --- MODIFIED: Check all dependencies are ready ---
    if (singleCaseData?.caseFiles?.length > 0 && dropdownsPrompt.length > 0 && Object.keys(dropdownPrompt).length > 0) {

      // --- MODIFIED: Get defaultType from the new structure ---
      const firstCategoryKey = dropdownsPrompt[0]; // e.g., "Medical"
      const defaultType = dropdownPrompt[firstCategoryKey]?.[0]?.value || ''; // e.g., "1"

      const initialTypes = singleCaseData.caseFiles.reduce((acc: any, file: any) => {
        acc[file.fileUuid] = existingFileTypes[file.fileUuid] || file.caseFileTypes || defaultType;
        return acc;
      }, {});
      console.log({ initialTypes });

      setExistingFileTypes(initialTypes);
    }
    console.log((existingFileTypes));

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [singleCaseData?.caseFiles, dropdownPrompt, dropdownsPrompt]);
  // Added dropdownsPrompt dependency

  // --- NEW: Effect to default select all saved files ---
  // useEffect(() => {w
  //   // Default to all saved files being selected
  //   setSelectedForSummary(new Set(allSavedFileUuids));
  // }, [allSavedFileUuids]);

  // --- Effect to check reportStatus and redirect to Generate Summaries page ---
  // useEffect(() => {
  //   // reportStatus: null = Normal, 0 = Processing, 1 = Completed, 2 = Failed
  //   // Only redirect if reportStatus is 0 (processing)
  //   if (singleCaseData?.reportStatus === 0) {
  //     console.log('Report status is 0 (processing), redirecting to Generate Summaries page...');
  //     navigate(`/generate/summaries/${requestUuid}`);
  //   }
  // }, [singleCaseData?.reportStatus, requestUuid, navigate]);

  // --- HANDLER FUNCTIONS ---

  // --- NEW: Handle click on a category box ---
  const handleCategoryClick = (categoryName: string) => { // Receives category *name* e.g., "Medical"
    if (magic && isUploadLimitReached) {
      toast.error("Upgrade to upload more files.");
      return;
    }
    // Set which category is being uploaded to
    setActiveCategory(categoryName);
    // Trigger file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; // Reset file input
      fileInputRef.current.click();
    }
  };

  // Import the helper function at the top
  // import { getPdfPageCount } from './your-utils-path';

  // 1. Make the function ASYNC
  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const newFiles = event.target.files ? Array.from(event.target.files) : [];

    if (dropdownsPrompt?.length === 0 || Object.keys(dropdownPrompt).length === 0) {
      toast.warn('Summary types are still loading, please wait.');
      return;
    }

    const uploadCategory: string | null = activeCategory;
    if (!uploadCategory) {
      toast.error('No upload category selected. Please click a category box.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setActiveCategory(null);
      return;
    }

    const pdfFiles = newFiles.filter(file => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'));

    if (pdfFiles.length !== newFiles.length) {
      toast.error('Only PDF files are allowed.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setActiveCategory(null);
      return;
    }

    if (magic && (selectedFiles.length + (singleCaseData?.caseFiles?.length || 0) + pdfFiles.length > 1)) {
      toast.error('You can only upload one file in this mode. Please upgrade for more.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setActiveCategory(null);
      return;
    }

    const defaultType: string | undefined = dropdownPrompt[uploadCategory]?.[0]?.value;
    if (!defaultType) {
      toast.error(`Could not find a default file type for category "${uploadCategory}".`);
      setActiveCategory(null);
      return;
    }

    // 2. Filter duplicates first (Raw Files)
    const uniqueRawFiles = pdfFiles.filter(newFile => !selectedFiles.some(sf => sf.file.name === newFile.name));

    // 3. --- NEW LOGIC STARTS HERE ---
    // Har file ke liye page count nikalne ka wait karein
    const filesWithPages = await Promise.all(
      uniqueRawFiles.map(async (file) => {
        const count = await getPdfPageCount(file); // Helper function call
        return {
          file,
          type: defaultType,
          pageCount: count // Yahan page count set ho raha hai
        };
      })
    );
    // --- NEW LOGIC ENDS HERE ---

    // 4. State update karein
    setSelectedFiles(prevFiles => [...prevFiles, ...filesWithPages]);
    setActiveCategory(null);

    // Optional: Reset input value to allow re-uploading same file if needed later
    if (fileInputRef.current) fileInputRef.current.value = '';
  };


  console.log({selectedFiles});
  

  // --- MODIFIED: Added categoryName parameter ---
  const handleDrop = (event: React.DragEvent<HTMLDivElement>, categoryName: string) => { // e.g., "Medical"
    event.preventDefault();
    event.stopPropagation(); // Stop event from bubbling up

    const newFiles = event.dataTransfer.files ? Array.from(event.dataTransfer.files) : [];
    if (dropdownsPrompt.length === 0) {
      toast.warn('Summary types are still loading, please wait.');
      return;
    }
    if (magic && (selectedFiles.length + (singleCaseData?.caseFiles?.length || 0) + newFiles.length > 1)) {
      toast.error('You can only upload one file in this mode. Please upgrade for more.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // --- MODIFIED: Use the categoryName from the drop target to find the first *type value* ---
    const defaultType: string | undefined = dropdownPrompt[categoryName]?.[0]?.value; // e.g., "1"

    if (!defaultType) {
      toast.error(`Could not find a default file type for category "${categoryName}".`);
      return;
    }

    const uniqueNewFiles = newFiles
      .filter(newFile => !selectedFiles.some(sf => sf.file.name === newFile.name))
      .map(file => ({ file, type: defaultType }));
    // --- End Modification ---

    setSelectedFiles(prevFiles => [...prevFiles, ...uniqueNewFiles]);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault(); // Necessary to allow dropping
  };

  // This handler is no longer a generic upload click, but we keep the name for the ref
  const handleUploadClick = () => {
    // This function is now triggered by handleCategoryClick
    // console.log('File input ref clicked');
  };

  const handleRemoveFile = (fileName: string) => {
    setSelectedFiles(prevFiles => prevFiles.filter(item => item.file.name !== fileName));
  };

  const handleNewFileTypeChange = (fileName: string, newType: string) => {
    // --- MODIFIED: Use the category-specific options ---
    const options = getCategoryOptions(newType);
    const selectedPromptIndex = options.findIndex(opt => opt.value === newType);

    if (magic && selectedPromptIndex >= 1) {
      setShowUpgradeModal(true);
      return;
    }
    setSelectedFiles(prevFiles =>
      prevFiles.map(item => (item.file.name === fileName ? { ...item, type: newType } : item))
    );
  };

  const handleExistingFileTypeChange = async (fileUuid: string, newType: string) => {
    // --- MODIFIED: Use the category-specific options ---
    const options = getCategoryOptions(newType);
    const selectedPromptIndex = options.findIndex(opt => opt.value === newType);

    if (magic && selectedPromptIndex >= 1) {
      setShowUpgradeModal(true);
      return;
    }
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
      setShouldScrollToSave(true);
      getSingleCase(requestUuid);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Something went wrong');
    }
  };
  console.log({ selectedFiles });

  // --- NEW: Handlers for summary selection ---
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

  // --- NEW: Handler for category-level selection ---
  const handleToggleCategorySelection = useCallback((fileUuids: string[]) => {
    setSelectedForSummary(prevSet => {
      const newSet = new Set(prevSet);
      const allInCategory = fileUuids.every(uuid => prevSet.has(uuid));

      if (allInCategory) {
        // All are selected, so deselect them all
        fileUuids.forEach(uuid => newSet.delete(uuid));
      } else {
        // Some or none are selected, so select them all
        fileUuids.forEach(uuid => newSet.add(uuid));
      }
      return newSet;
    });
  }, []);
  useEffect(() => {
    if (shouldScrollToSave && saveSectionRef.current) {
      saveSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
      setShouldScrollToSave(false); // Reset the flag
    }
  }, [shouldScrollToSave, singleCaseData]);


  // --- MODIFIED: This function now ONLY saves new files ---
  const handleSubmit = async () => {
    if (selectedFiles.length === 0) return;
    
    const payload = {
      caseUuid: requestUuid,
      files: selectedFiles?.map((item : any) => ({
        fileName: item.file.name,
        mimeType: item.file.type,
        size: item.file.size,
        pageCount : item.pageCount,
        fieldName: 'caseFiles',
      })),
    };

    try {
      setFileSubmitLoading(true);

      // STEP 1: Get pre-signed URLs
      const { data } = await HttpService.CoreApiPost('inc-case/presigned-urls', payload);
      const presignedResponse = data?.body;
      console.log({ presignedResponse });

      // STEP 2: Upload each file binary to Azure
      for (const fileInfo of presignedResponse) {
        const matchedFile = selectedFiles?.find(f => f.file.name === fileInfo.fileName);
        console.log({ matchedFile });

        if (!matchedFile) continue;

        const file = matchedFile?.file;
        const uploadResponse = await axios.put(fileInfo.uploadUrl, file, {
          headers: {
            'x-ms-blob-type': 'BlockBlob',
            'Content-Type': 'application/octet-stream',
          },
        });
        if (!uploadResponse) {
          throw new Error(`Upload failed for ${fileInfo.fileName}`);
        }
      }

      // STEP 3: Once all uploads succeed, call add-file API
      const addFilePayload = {
        requestUuid: requestUuid,
        caseFileTypes: selectedFiles.map(item => item.type || '1'), // adjust based on your type logic
        caseFiles: presignedResponse.map((item: any) => ({
          blobPath: item.blobPath,
          fileName: item.fileName,
          pageCount : item.pageCount

        })),
      };

      await HttpService.CoreApiPost('inc-case/add-file', addFilePayload);

      toast.success('Files uploaded successfully!');
      await getSingleCase(requestUuid); // Wait for fresh data to load fully

      setSelectedFiles([]);
      setCurrentPreviewItem(null);
      if (fileInputRef?.current) fileInputRef.current.value = '';

      // Trigger scroll to Generate Summary section after files are saved
      setShouldScrollToSave(true);

    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Something went wrong while uploading files.');
      console.error(error);
    } finally {
      setFileSubmitLoading(false);
    }
  };

  // --- MODIFIED: This function now ONLY generates summaries from SAVED files ---
  const submitFiles = async () => {
    if (!summaryName?.trim() && !magic) { // Assuming summaryName is not needed for magic
      return toast.error("Enter Summary Name");
    }

    // --- NEW: Check for unsaved files ---
    if (selectedFiles.length > 0) {
      toast.error("You have unsaved files. Please save them first before generating a summary.");
      return;
    }

    // --- NEW: Check for selection ---
    if (selectedForSummary.size === 0) {
      toast.error("No files selected. Please select files from the 'Saved Files' list to generate a summary.");
      return;
    }

    // --- (handleSubmit call removed) ---

    setLoading(true);
    try {
      const freshCaseData = await getSingleCase(requestUuid);

      if (!freshCaseData?.caseFiles || freshCaseData.caseFiles.length === 0) {
        toast.error("No saved files found for this case. Cannot generate summary.");
        setLoading(false);
        return;
      }

      // --- NEW: Filter saved files based on selection ---
      const filesForReport = freshCaseData.caseFiles.filter((f: any) => selectedForSummary.has(f.fileUuid));

      if (filesForReport.length === 0) {
        toast.error("No selected files found. Please select files to generate a summary.");
        setLoading(false);
        return;
      }

      await HttpService.CoreApiPost("inc-case/send-report", {
        caseUuid: requestUuid,
        caseFiles: filesForReport, // --- MODIFIED: Pass only selected files
        summaryName: summaryName
      });

      setSummaryName('')
      setClose(true);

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

  // --- RENDER ---
  return (
    <div className={`flex flex-col lg:flex-row gap-8 w-full max-w-7xl mx-auto p-4 ${!currentPreviewItem ? 'justify-center items-start' : ''}`}>
     

      {/* Processing Modal - Show when reportStatus is 0 */}
      {singleCaseData?.reportStatus === 0 && requestUuid && (
        <ProcessingModal
          onClose={backFunction}
          caseUuid={requestUuid}
        />
      )}

      {/* --- COLUMN 1: UPLOAD & FILE MANAGEMENT --- */}
      <div className={`w-full ${currentPreviewItem ? 'lg:w-1/2' : 'lg:w-full'}`}> {/* Changed to lg:w-full when no preview */}
        <div className="">
          {/* We keep the form for the final submitFiles button */}
          <form onSubmit={(e) => e.preventDefault()}> {/* Modified to prevent default submit */}


            {/* Hidden file input that will be triggered programmatically */}
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              ref={fileInputRef}
              className="hidden"
              disabled={magic && isUploadLimitReached}
              accept="application/pdf"
            />

            {(fileLoading && !shouldScrollToSave) ? (
              <div className="flex justify-center items-center h-48">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <>
                <div className='bg-white border border-gray-200 rounded-xl shadow-sm p-6'>
                  <h3 className="text-xl font-bold text-gray-800 mb-1">Add Files</h3>
                  <p className="text-sm text-gray-500 mb-4">Upload files organized by document type.</p>
                  <div className='bg-[#F9FAFB] border rounded-xl '>
                    {/* --- NEW: Category Upload Grid --- */}
                    <div>
                      <h4 className="text-md font-semibold text-gray-700 bg-[#E5E7EB] p-4 rounded-t-xl border-b mb-3">Upload by Category</h4>
                      <div className='p-4'>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">

                          {/* --- MODIFIED: Loop over category names (strings) --- */}
                          {dropdownsPrompt?.map((category: string) => {

                            // --- MODIFIED: Use category string as key ---
                            const newCount = (groupedNewFiles[category] || []).length;
                            const existingCount = (groupedExistingFiles[category] || []).length;
                            const isDisabled = (magic && isUploadLimitReached) || (category === "Employment");

                            return (
                              <div
                                // --- MODIFIED: Use category string as key ---
                                key={category}

                                // --- MODIFIED: Pass category string to handlers ---
                                onClick={() => !isDisabled && handleCategoryClick(category)}
                                onDrop={(e) => !isDisabled && handleDrop(e, category)}
                                onDragOver={handleDragOver}
                                className={`p-4 border border-gray-300 rounded-lg text-center transition-colors group relative
                              ${isDisabled ?
                                    "bg-gray-100 cursor-not-allowed opacity-70"
                                    : "hover:border-blue-500 hover:bg-blue-50 cursor-pointer"}`
                                }
                              >
                                {/* You can map category.value to a specific icon here if you have them */}
                                <CiFolderOn className="text-gray-500 text-3xl mx-auto mb-2" />
                                <div className="flex justify-center gap-2 mt-2">
                                  {existingCount > 0 && (
                                    <span className="text-xs text-gray-600 px-2 py-0.5 rounded-full bg-gray-200">
                                      {existingCount}
                                    </span>
                                  )}
                                  {newCount > 0 && (
                                    <span className="text-xs text-white px-2 py-0.5 rounded-full bg-blue-600">
                                      {newCount} new
                                    </span>
                                  )}
                                </div>
                                {/* --- MODIFIED: Render category string --- */}
                                <p className="text-sm font-medium text-gray-800">{category}</p>
                                <p className="text-xs text-gray-600 mt-1 break-words whitespace-normal overflow-hidden text-ellipsis">
                                  {dropdownPrompt[category]
                                    ?.map(item => item.key)
                                    .join(', ')}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                        {/* --- End Category Grid --- */}
                        {/* --- Button  removed from here --- */}
                        {/* --- MODIFIED: Section 1 - Uploaded Files (Staged) --- */}
                        {selectedFiles?.length ? <div className="mt-6 space-y-4">
                          <div className="flex justify-between items-center">
                            <h4 className="text-md font-semibold text-gray-700 mb-0">Uploaded Files Preview</h4>
                          </div>
                          <FileTagNotice />

                          {newCategoryKeys.length === 0 && (
                            <p className="text-sm text-gray-500 text-center py-4">No new files staged for upload. Click a category above to start.</p>
                          )}

                          {newCategoryKeys.map(categoryName => {
                            const newFilesInCategory = groupedNewFiles[categoryName] || [];
                            const totalCount = newFilesInCategory.length;
                            if (totalCount === 0) return null; // Shouldn't happen, but good check

                            const isOpen = !(openNewCategories.has(categoryName));

                            return (
                              <div key={categoryName} className="bg-gray-50 rounded-xl border border-gray-200 shadow-sm">
                                {/* --- Accordion Header --- */}
                                <h3
                                  className="text-sm p-4 font-semibold text-gray-700 flex items-center justify-between cursor-pointer"
                                  onClick={() => toggleNewCategory(categoryName)}
                                >
                                  <div className="flex items-center">
                                    {categoryName}
                                    <span className="ml-2 bg-[#E5E7EB] p-1 px-3 rounded-full text-xs">{totalCount} files</span>
                                  </div>
                                  {isOpen ? <FaChevronUp size={14} /> : <FaChevronDown size={14} />}
                                </h3>

                                {/* --- Accordion Content --- */}
                                {isOpen && (
                                  <ul className="p-2 border-t border-gray-200">
                                    {/* Render New (Staged) Files */}
                                    {newFilesInCategory.map((item) => (
                                      <li
                                        key={item.file.name}
                                        className={`grid grid-cols-2 items-center justify-between gap-2  bg-white mt-3 rounded-lg cursor-pointer transition-all border ${currentPreviewItem?.file?.name === item.file.name ? 'ring-2 ring-blue-500 border-transparent' : 'border-gray-200'
                                          }`}
                                        onClick={() => setCurrentPreviewItem(item)}
                                      >
                                        {/* Left side: file details */}
                                        <div className="flex items-center gap-2 flex-1 p-3">
                                          <div className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-md flex-shrink-0">
                                            <FaRegFileAlt className="text-gray-600" size={18} />
                                          </div>

                                          <Tooltip title={item.file.name}>
                                            <div className="flex flex-col w-full">
                                              <span className="text-sm font-medium text-gray-800 truncate">
                                                {item.file.name.length > 20
                                                  ? item.file.name.slice(0, 20) + '...'
                                                  : item.file.name}

                                              </span>
                                            </div>
                                          </Tooltip>
                                        </div>

                                        {/* Right side: select + close */}
                                        <div className="flex items-center justify-end gap-2 pl-2 pr-3">
                                          <div
                                            className="w-40"
                                            onClick={(e) => e.stopPropagation()}
                                          >
                                            <Select
                                              value={getCategoryOptions(item.type).find(
                                                (opt) => opt.value === item.type
                                              )}
                                              onChange={(selectedOption) => {
                                                if (selectedOption) {
                                                  handleNewFileTypeChange(item.file.name, selectedOption.value);
                                                }
                                              }}
                                              options={getCategoryOptions(item.type)}
                                              menuPlacement="auto"
                                              menuPortalTarget={document.body}
                                              styles={selectStyles}
                                            />
                                          </div>

                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleRemoveFile(item.file.name);
                                            }}
                                            className="text-gray-400 hover:text-red-600 transition p-1 rounded-full hover:bg-red-50 flex-shrink-0"
                                          >
                                            <FaTimes size={14} />
                                          </button>
                                        </div>
                                      </li>


                                    ))}
                                  </ul>
                                )}
                              </div>
                            );
                          })}
                        </div> : null}
                      </div>
                    </div>
                    <QuickUploadInstructions />
                    {/* --- NEW: Save Files Button (Moved) --- */}
                    {selectedFiles.length > 0 && (
                      <div className="m-4 flex justify-center">
                        <button
                          type="button"
                          onClick={handleSubmit}
                          disabled={fileSubmitLoading || selectedFiles.length === 0}
                          className="  py-3 px-4 inline-flex justify-center items-center gap-2 rounded-lg border border-gray-300 font-semibold bg-[#0068B4] text-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all text-sm disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
                        >

                          {fileSubmitLoading ? (
                            <>
                              <IoSaveOutline />

                              <span
                                className="animate-spin inline-block w-4 h-4 border-[3px] border-current border-t-transparent text-gray-600 rounded-full"
                                role="status"
                                aria-label="loading"
                              ></span>
                              Saving Files...
                            </>
                          ) : (
                            `Save  All File(s) ${selectedFiles.length}`
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                {
                  singleCaseData?.caseFiles?.length ?
                    <div ref={saveSectionRef} id="save-section" className='bg-white border border-gray-200 rounded-xl shadow-sm p-6 mt-10'>
                      <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-semibold text-gray-700">Saved Files</h3>
                          <span className="bg-[#E5E7EB] px-2 py-1 rounded text-xs text-gray-700">{allSavedFileUuids.length} files</span>
                        </div>
                        {/* <div className="flex gap-2">
                          <button className="px-3 py-1 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded">By Category</button>
                          <button className="px-3 py-1 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded">List</button>
                        </div> */}
                      </div>

                      <div className="space-y-3">


                        {existingCategoryKeys.length === 0 && !fileLoading && (
                          <p className="text-sm text-gray-500 text-center py-8">No files have been saved to this case yet.</p>
                        )}

                        {existingCategoryKeys?.length ? existingCategoryKeys.map(categoryName => {
                          const existingFilesInCategory = groupedExistingFiles[categoryName] || [];
                          const totalCount = existingFilesInCategory.length;
                          if (totalCount === 0) return null;

                          const isOpen = openSavedCategories.has(categoryName);

                          return (
                            <div key={categoryName} className="bg-gray-50 rounded-lg border border-gray-200">
                              <div
                                className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-100 transition-colors"
                                onClick={() => toggleSavedCategory(categoryName)}
                              >
                                <div className="flex items-center gap-2">
                                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                                  </svg>
                                  <span className="text-sm font-semibold text-gray-700">{categoryName}</span>
                                  <span className="text-xs text-gray-500">{totalCount}</span>
                                </div>
                                {isOpen ? <FaChevronUp size={14} className="text-gray-400" /> : <FaChevronDown size={14} className="text-gray-400" />}
                              </div>

                              {isOpen && (
                                <div className="border-t border-gray-200 bg-white">
                                  {existingFilesInCategory.map((file: any, index: number) => {
                                    const currentTypeValue = existingFileTypes[file.fileUuid] || file.caseFileTypes;
                                    const categoryOptions = getCategoryOptions(currentTypeValue);

                                    return (
                                      <div
                                        key={file.fileUuid}
                                        className={`flex items-center justify-between p-3 hover:bg-gray-50 transition-colors cursor-pointer ${index !== 0 ? 'border-t border-gray-100' : ''} ${currentPreviewItem?.fileUuid === file.fileUuid ? 'bg-blue-50' : ''}`}
                                        onClick={() => setCurrentPreviewItem(file)}
                                      >
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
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
                                          {getFileStatusBadge(file.isProcessed)}
                                          <div onClick={(e) => e.stopPropagation()} className="w-40">
                                            <Select
                                              value={categoryOptions?.find(opt => opt?.value == currentTypeValue) || null}
                                              onChange={(selectedOption) => {
                                                if (selectedOption) {
                                                  handleExistingFileTypeChange(file.fileUuid, selectedOption.value)
                                                }
                                              }}
                                              options={categoryOptions}
                                              menuPlacement="auto"
                                              menuPortalTarget={document.body}
                                              styles={{
                                                ...menuPortalStyles,
                                                ...selectStyles,
                                                control: (base: any, state: any) => ({
                                                  ...selectStyles.control(base, state),
                                                  minHeight: '32px',
                                                  fontSize: '13px',
                                                }),
                                              }}
                                            />
                                          </div>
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

                        {/* Ready to proceed info box */}
                        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-3">
                          <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                          </svg>
                          <div>
                            <p className="text-sm font-medium text-gray-800">Ready to proceed?</p>
                            <p className="text-sm text-gray-600 mt-1">You'll have a chance to review and select specific files on the next page before generating.</p>
                          </div>
                        </div>

                        {/* Next button */}
                        <div className="mt-6 flex justify-center">
                          <button
                            type="button"
                            onClick={() => navigate(`/generate/summaries/${requestUuid}`)}
                            disabled={loading || fileSubmitLoading || (allSavedFileUuids.length === 0) || selectedFiles.length > 0}
                            className="px-6 py-2.5 inline-flex items-center gap-2 rounded-lg font-semibold bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all text-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
                          >
                            Next: Generate Summary
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                    : <div className='bg-white border text-center border-gray-200 rounded-xl shadow-sm p-6 mt-10'>
                      <p>Save Files for Generating summaries</p>
                    </div>
                }

              </>
            )}


          </form>
        </div>
      </div>

      {/* --- COLUMN 2: PDF PREVIEWER --- */}
      {currentPreviewItem && (
        <div className="w-full lg:w-1/2">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 flex flex-col h-[85vh] sticky top-4"> {/* Added sticky top-4 for better scrolling */}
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

      {/* --- Modals --- */}
      {close && requestUuid && (<ProcessingModal onClose={backFunction} caseUuid={requestUuid} />)}
      {showUpgradeModal && <UpgradeGmailModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} />}
    </div>
  );
};

export default GenerateSummaryCard;