import React, { useRef, useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { HttpService } from 'services/httpservice';
import { RoomService } from 'services/roomservice';
import colors from 'styles/color';
import ProcessingModal from './processingModal';
import { Check, Edit } from '@mui/icons-material';
import { FaTimes } from 'react-icons/fa';
import { UpgradeModal } from 'pages/kolabrya/componenent/upgrade-modal';
import { UpgradeGmailModal } from 'pages/kolabrya/componenent/upgrade-gmail';
import CommonModal from 'components/common/Modal/common-modal';
import { Typography } from '@mui/material';

// --- MODIFIED INTERFACES ---

// Type for the dynamic dropdown prompt options
interface DropdownPrompt {
  key: string;
  display: string;
  value: string;
}

// Updated interface to include a 'type' for each staged file
interface StagedFile {
  id: string;
  file: File;
  reviewName: string;
  type: string; // Added file type
}

interface GenerateSummaryCardProps {
  requestUuid: string;
  singleCaseData: any,
  fileLoading: Boolean,
  getSingleCase: (id: string) => void;
  onCloseMagic?: () => void;
  magic?: boolean; // Changed to boolean as it's a flag
}

const CombineSummaryCard: React.FC<GenerateSummaryCardProps> = ({ requestUuid, fileLoading,onCloseMagic, singleCaseData, getSingleCase, magic }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [close, setClose] = useState(false)
  const [fileSubmitLoading, setFileSubmitLoading] = useState(false);

  // State for newly selected files, now with reviewName and type
  const [stagedFiles, setStagedFiles] = useState<StagedFile[]>([]);

  // --- NEW STATE VARIABLES ---

  // State to hold the dynamic dropdown options from the API
  const [dropdownPrompt, setDropdownPrompt] = useState<DropdownPrompt[]>([]);
  // State to manage the selected type for already existing/uploaded files
  const [existingFileTypes, setExistingFileTypes] = useState<{ [fileUuid: string]: string }>({});
  // State for controlling the visibility of the upgrade modal
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // --- NEW USEEFFECT HOOKS ---

  // Effect to fetch dropdown prompts when the component mounts
  useEffect(() => {
    const fetchPrompts = async () => {
      try {
        const res = await RoomService.GetInsuranceDropDownFormPrompts();
        const data = JSON.parse(res?.data?.body[0]?.prompt);
        const filteredPrompts = data.filter((p: DropdownPrompt) => p.display === 'true');
        setDropdownPrompt(filteredPrompts);
      } catch (error) {
        console.error("Failed to fetch dropdown prompts:", error);
        toast.error('Could not load file types.');
      }
    };
    fetchPrompts();
  }, []);

  // Effect to set types for existing files when data is loaded
  useEffect(() => {
    if (singleCaseData?.combineFiles?.length > 0 && dropdownPrompt.length > 0) {
      const defaultType = dropdownPrompt[0].value;
      const initialTypes = singleCaseData.combineFiles.reduce((acc: any, file: any) => {
        // Use existing type from state, from the API object (file.fileType), or the default
        acc[file.fileUuid] = existingFileTypes[file.fileUuid] || file.caseFileTypes || defaultType;
        return acc;
      }, {});
      setExistingFileTypes(initialTypes);
    }
  }, [singleCaseData?.combineFiles, dropdownPrompt]);


  const handleUploadClick = () => {
    if (magic) {
      setShowUpgradeModal(true); // Open upgrade modal if magic is true
    } else {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
        fileInputRef.current.click();
      }
    }
  };

  const handleRemoveStagedFile = (id: string) => {
    setStagedFiles((prev) => prev.filter(file => file.id !== id));
  };

  // --- MODIFIED FILE HANDLER ---

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      // Ensure dropdown prompts are loaded before adding files
      if (dropdownPrompt.length === 0) {
        toast.warn("File types are still loading, please try again shortly.");
        return;
      }

      const allFiles = Array.from(files);

      // Only allow PDF files
      const invalidFiles = allFiles.filter(
        file => !file.name.toLowerCase().endsWith('.pdf')
      );

      if (invalidFiles.length > 0) {
        toast.error('Only PDF files are allowed.');
        return;
      }

      const defaultType = dropdownPrompt[0].value; // Get default type

      const newFiles: StagedFile[] = allFiles.map((file) => ({
        id: `${file.name}-${Date.now()}`,
        file: file,
        reviewName: '',
        type: defaultType, // Assign default type
      }));

      setStagedFiles((prev) => [...prev, ...newFiles]);
    }
  };


  const handleReviewNameChange = (id: string, newName: string) => {
    setStagedFiles((prev) =>
      prev.map((stagedFile) =>
        stagedFile.id === id
          ? { ...stagedFile, reviewName: newName }
          : stagedFile
      )
    );
  };

  // --- NEW HANDLER FOR FILE TYPE ---
  const handleStagedFileTypeChange = (id: string, newType: string) => {
    setStagedFiles((prev) =>
      prev.map((stagedFile) =>
        stagedFile.id === id ? { ...stagedFile, type: newType } : stagedFile
      )
    );
  };

  // --- MODIFIED SAVE HANDLER ---

  const handleSave = async () => {
    const isAnyReviewNameEmpty = stagedFiles.some(sf => sf.reviewName.trim() === '');
    if (isAnyReviewNameEmpty) {
      toast.error('Please provide a review name for all files.');
      return;
    }

    const formData = new FormData();
    stagedFiles.forEach((file) => formData.append('caseFiles', file?.file));

    // Prepare both reviewers and file types arrays
    const reviewArray = stagedFiles.map(sf => sf.reviewName.trim());
    const caseFileTypes = stagedFiles.map(sf => sf.type);

    formData.append('reviewers', JSON.stringify(reviewArray));
    formData.append('caseFileTypes', JSON.stringify(caseFileTypes)); // Add file types
    formData.append("requestUuid", requestUuid);

    try {
      setFileSubmitLoading(true);
      const response = await HttpService.CoreApiPost('inc-case/add-file', formData);
      toast.success(response?.data?.body?.message || 'Files uploaded successfully!');
      getSingleCase(requestUuid);
      setFileSubmitLoading(false);
      setStagedFiles([]);
      if (fileInputRef?.current) {
        fileInputRef.current.value = "";
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Something went wrong while uploading files.');
      setFileSubmitLoading(false);
    } finally {
      setFileSubmitLoading(false);
    }
  };

  const [editableId, setEditableId] = useState<string | null>(null);
  const [editedReviewNames, setEditedReviewNames] = useState<{ [key: string]: string }>({});

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };
  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const files = event.dataTransfer.files;
    if (files) {
      // Ensure dropdown prompts are loaded before adding files
      if (dropdownPrompt.length === 0) {
        toast.warn("File types are still loading, please try again shortly.");
        return;
      }
      const allFiles = Array.from(files);

      const invalidFiles = allFiles.filter(
        file => !file.name.toLowerCase().endsWith('.docx')
      );

      if (invalidFiles.length > 0) {
        toast.error('Only .docx files are allowed.');
        return;
      }

      const defaultType = dropdownPrompt[0].value; // Get default type

      const newFiles: StagedFile[] = allFiles.map((file) => ({
        id: `${file.name}-${Date.now()}`,
        file: file,
        reviewName: '',
        type: defaultType, // Assign default type
      }));

      setStagedFiles((prev) => [...prev, ...newFiles]);
    };
  };
  const handleEditClick = (fileUuid: string, currentValue: string) => {
    setEditableId(fileUuid);
    setEditedReviewNames(prev => ({ ...prev, [fileUuid]: currentValue }));
  };

  const handleSaveClick = async (id: string) => {
    const updatedValue = editedReviewNames[id];
    if (!updatedValue || updatedValue.trim() === '') {
      toast.error('Reviewer name cannot be empty.');
      return;
    }
    try {
      await HttpService.CoreApiPost('inc-case/update-reviewer', {
        caseUuid: requestUuid,
        fileUuid: id,
        reviewers: updatedValue,
      });
      setEditedReviewNames({});
      setEditableId(null);
      getSingleCase(requestUuid);
    } catch (error) {
      toast.error("Failed to update reviewer name.");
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
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Something went wrong');
    }
  };

  const submitFiles = async () => {
    try {
      setLoading(true);
      await HttpService.CoreApiPost('inc-case/send-report', {
        caseUuid: requestUuid,
        caseFiles: singleCaseData?.combineFiles,
      });
      setClose(true);
      setLoading(false);
    } catch (error: any) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Something went wrong while sending files.');
      setLoading(false);
    }
  };
  // Updates the type for an already uploaded (existing) file
  const handleExistingFileTypeChange = async (fileUuid: string, newType: string) => {
    setExistingFileTypes((prevTypes) => ({
      ...prevTypes,
      [fileUuid]: newType,
    }));
    try {
      const res = await HttpService.CoreApiPost("inc-case/update-casefile-type", {
        caseUuid: requestUuid,
        fileUuid,
        caseFileTypes: newType
      })
      toast.success(res?.data?.body?.message || "Edit Successfully")
      getSingleCase(requestUuid)
    } catch (error: any) {
      toast.error(error?.response?.data?.message)
    }
  };
  return (
    <div className="bg-white border  border-gray-300 rounded-lg shadow p-6 w-full lg:w-[50%] mx-auto">
      <h2 className="text-lg font-bold mb-1">Combine Summaries</h2>
      <p className="text-sm mb-4">
        Upload files, assign a type and reviewer to each, and save them.
      </p>

      <div className="w-full mb-2 mx-auto">
        <input
          type="file"
          multiple
          accept='.pdf'
          onChange={handleFileChange}
          ref={fileInputRef}
          className="hidden"
        />

        <div
          onClick={handleUploadClick}
          onDrop={handleDrop}
          onDragOver={handleDragOver}

          className={`mt-4 py-10 px-4 border-2 border-dashed rounded-lg text-sm font-medium text-gray-700 bg-white text-center cursor-pointer transition
         
        `}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="mx-auto mb-2 h-8 w-8 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M12 12V4m0 0L8 8m4-4l4 4"
            />
          </svg>

          <p className="text-gray-600">
            Drag & Drop or{" "}
            <span className="text-blue-500 underline">Choose file</span> to upload
          </p>
          <p className="text-xs text-gray-400">.PDF only</p>
          {stagedFiles.length > 0 && (
            <p className="mt-2 text-sm text-green-600">
              {stagedFiles.length} file(s) selected
            </p>
          )}
        </div>
      </div>
     
      <div className="space-y-1 mt-1 max-h-64 overflow-y-auto">
        {/* --- MODIFIED JSX FOR STAGED FILES --- */}
        {stagedFiles.map((stagedFile) => (
          <div key={stagedFile.id} className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-2 p-2 bg-gray-50 rounded-md border">
            <span className="flex-1 font-medium text-gray-800 truncate w-full sm:w-auto" title={stagedFile.file.name}>
              {stagedFile.file.name}
            </span>
            {/* File Type Dropdown */}
            <select
              value={stagedFile.type}
              onChange={(e) => handleStagedFileTypeChange(stagedFile.id, e.target.value)}
              className="w-full sm:w-auto border border-gray-300 rounded px-3 py-2 text-sm"
            >
              {dropdownPrompt?.length && dropdownPrompt?.map(p => <option key={p.value} value={p.value}>{p.key}</option>)}
            </select>
            {/* Reviewer Name Input */}
            <input
              type="text"
              placeholder="Reviewer Name"
              value={stagedFile.reviewName}
              onChange={(e) => handleReviewNameChange(stagedFile.id, e.target.value)}
              className="w-full sm:w-1/3 border border-gray-300 rounded px-3 py-2 text-sm"
            />
            <button onClick={() => handleRemoveStagedFile(stagedFile.id)} className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-100">
              <FaTimes />
            </button>
          </div>
        ))}
        {/* --- MODIFIED JSX FOR EXISTING FILES --- */}
        {singleCaseData?.combineFiles?.length > 0 &&
          singleCaseData.combineFiles.map((stagedFile: any) => {
            const isEditing = editableId === stagedFile.fileUuid;
            return (
              <div key={stagedFile.fileUuid} className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-2 p-2 bg-gray-50 rounded-md border">
                <span className="flex-1 font-medium text-gray-800 truncate w-full sm:w-auto" title={stagedFile.fileName}>
                  {stagedFile.fileName}
                </span>
                {/* File Type Dropdown (Disabled for existing) */}
                <select
                  value={existingFileTypes[stagedFile.fileUuid] || ''}
                  onChange={(e) => handleExistingFileTypeChange(stagedFile.fileUuid, e.target.value)}
                  className="w-full sm:w-auto border border-gray-300 rounded px-3 py-2 text-sm bg-gray-200 cursor-pointer"
                >
                  {dropdownPrompt.map((prompt) => (
                    <option key={prompt.value} value={prompt.value}>{prompt.key}</option>
                  ))}
                </select>
                {/* Reviewer Name Input (Editable) */}
                <input
                  type="text"
                  disabled={!isEditing}
                  value={isEditing ? editedReviewNames[stagedFile.fileUuid] : stagedFile.reviewers}
                  onChange={(e) => setEditedReviewNames(prev => ({ ...prev, [stagedFile.fileUuid]: e.target.value, }))}
                  className={`w-full sm:w-1/3 border rounded px-3 py-2 text-sm ${!isEditing && 'bg-gray-200'}`}
                />
                <div className="flex space-x-2">
                  {isEditing ? (
                    <button onClick={() => handleSaveClick(stagedFile?.fileUuid)} className="text-green-600 hover:text-green-800 p-1" title="Save">
                      <Check />
                    </button>
                  ) : (
                    <button onClick={() => handleEditClick(stagedFile.fileUuid, stagedFile.reviewers)} className="text-blue-600 hover:text-blue-800 p-1" title="Edit">
                      <Edit />
                    </button>
                  )}
                  <button onClick={() => handleDeleteFile(stagedFile.fileUuid)} className="text-red-600 hover:text-red-800 p-1" title="Delete">
                    <FaTimes />
                  </button>
                </div>
              </div>
            );
          })}
      </div>

      {stagedFiles.length > 0 && (
        <button
          onClick={handleSave}
          disabled={fileSubmitLoading}
          className={`block mx-auto p-2 mt-5 px-5 text-xs text-white rounded-full ${fileSubmitLoading ? 'bg-gray-400 cursor-not-allowed' : `bg-[${colors.button}]`}`}
        >
          {fileSubmitLoading ? "Saving..." : `Save Files (${stagedFiles.length})`}
        </button>
      )}

      <button
        onClick={submitFiles}
        disabled={loading || !(singleCaseData?.combineFiles?.length) || Boolean(stagedFiles?.length)}
        type="button" // Changed to button to prevent form submission
        className={`w-full mt-6 py-2.5 font-semibold rounded-md shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-offset-2
          ${loading || !(singleCaseData?.combineFiles?.length) || (stagedFiles?.length)
            ? 'bg-gray-400 text-white cursor-not-allowed'
            : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500'}`}
      >
        {loading ? "Generating..." : "Generate Report"}
      </button>
      {close && <ProcessingModal text={`Kolabrya automatically deletes your files from our servers as soon as the summary is generated.`} onClose={() => setClose(false)} />}

      {showUpgradeModal &&

        <UpgradeGmailModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} />} {/* Render upgrade modal */}
      {magic ?
        <CommonModal open={magic} onClose={onCloseMagic ?? (() => { })} heading="Upgrade Required">
          <Typography>To access this feature, please contact Kolabrya at <a className="text-blue-600 underline" href="https://mail.google.com/mail/?view=cm&fs=1&tf=1&to=info@kolabrya.com" target="blank">info@kolabrya.com</a> </Typography>
        </CommonModal>
        : null}
    </div>
  );
};

export default CombineSummaryCard;