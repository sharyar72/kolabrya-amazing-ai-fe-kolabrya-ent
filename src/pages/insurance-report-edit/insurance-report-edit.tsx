import { Button, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards';
import Input from 'components/form/Input';
import { GetMenuItems } from 'components/Menu-Items/menu-items';
import { DashboardLayout } from 'layout';
import React, { useEffect, useRef, useState } from 'react';
import { HttpService } from 'services/httpservice';
import { toast } from 'react-toastify';
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import colors from 'styles/color';
import { useNavigate } from '@reach/router';

const InsuranceReportEdit = () => {
  const [file, setFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [enhanceDocument, setEnhanceDocument] = useState<any[]>([]);
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showDocument, setShowDocument] = useState(true);
  const [dragOver, setDragOver] = useState(false);

  const downloadFile = async (fileuuid: string, downloadFileuuid: string) => {
    await navigate(
      `${process.env.REACT_APP_CORE_BASE_VIDEO_URL}/doc-inhance/${fileuuid}/${downloadFileuuid}`
    );
  };

  // --- File change handler ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;

    if (file) {
      toast.warning(
        'Only one file can be uploaded at a time. Please remove the current file first.'
      );
      e.target.value = '';
      return;
    }

    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (selectedFile: File) => {
    const allowedTypes = [
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      toast.error('Invalid file type. Please upload a .doc or .docx file.');
      return;
    }

    setFile(selectedFile);
  };

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
  };

  const handleEnhance = async () => {
    if (!file || !prompt.trim()) return;
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('prompt', prompt);
      formData.append('document', file);

      const { data } = await HttpService.CoreApiPost(`doc-enhance/create`, formData);

      toast.success('Enhancement request sent!');
      setFile(null);
      setPrompt('');
      getAllEnhanceDocument();

      console.log('Enhance Response:', data);
    } catch (err) {
      console.error(err);
      toast.error('Error enhancing document');
    } finally {
      setLoading(false);
    }
  };

  const getAllEnhanceDocument = async () => {
    try {
      const { data } = await HttpService.CoreApiGet(`doc-enhance/get`);
      setEnhanceDocument(data?.body || []);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (uuid: string) => {
    try {
      await HttpService.CoreApiGet(`doc-enhance/delete-enhance/${uuid}`);
      toast.success('Document deleted!');
      getAllEnhanceDocument();
    } catch (error) {
      console.error(error);
      toast.error('Delete failed');
    }
  };

  // --- Drag & Drop Handlers ---
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);

    if (file) {
      toast.warning('Only one file can be uploaded at a time. Please remove the current file first.');
      return;
    }

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      validateAndSetFile(droppedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  // Polling for processing documents
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    const hasPending =
      enhanceDocument?.length && enhanceDocument?.some((doc) => doc?.isProcessed === 0);

    if (hasPending) {
      interval = setInterval(() => {
        getAllEnhanceDocument();
      }, 20000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [enhanceDocument]);

  useEffect(() => {
    getAllEnhanceDocument();
  }, []);

  return (
    <DashboardLayout menuItems={GetMenuItems()}>
      <DashboardLayoutCard title="Document Enhancement">
        <div className="max-w-lg mx-auto mt-10 p-6 border flex flex-col gap-5 rounded-lg shadow-md bg-white">
          <h2 className="text-lg font-semibold">Select your file to be enhanced:</h2>

          {/* File input with drag & drop */}
          <div
            onClick={handleUploadClick}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`mt-2 py-5 px-4 border-2 border-dashed rounded-lg text-center cursor-pointer transition 
              ${dragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:bg-gray-50'}`}
          >
            <input
              type="file"
              accept=".doc,.docx"
              onChange={handleFileChange}
              ref={fileInputRef}
              className="hidden"
            />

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
              Drag & Drop or <span className="text-blue-500 underline">Choose file</span>
            </p>
            <p className="text-xs text-gray-400">DOCX</p>
          </div>

          {/* Selected file preview */}
          {file && (
            <div className="flex items-center justify-between bg-[#e6f4ff] border border-[#0090FF] rounded-md px-3 py-2 mt-2">
              <span className="text-sm text-gray-800 truncate">{file.name}</span>
              <IconButton size="small" onClick={handleRemoveFile}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </div>
          )}

          {/* Prompt input */}
          <div>
            <label className="block font-medium mb-1">Prompt</label>
            <Input
              placeholder="Type your instructions for Kolabrya to enhance your Document..."
              multiline
              rows={5}
              fullWidth
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              name=""
            />
          </div>

          {/* Enhanced Documents List */}
          <div>
            <div className="flex justify-between items-center">
              <label className="block font-medium mb-2">Enhanced Documents</label>
              {showDocument ? (
                <IoIosArrowUp
                  className="cursor-pointer"
                  onClick={() => setShowDocument(false)}
                  size={20}
                />
              ) : (
                <IoIosArrowDown
                  className="cursor-pointer"
                  onClick={() => setShowDocument(true)}
                  size={20}
                />
              )}
            </div>

            {showDocument &&
              (enhanceDocument?.length ? (
                <div className="flex flex-col gap-2">
                  {enhanceDocument.map((e: any) => (
                    <div
                      key={e.requestUuid}
                      className="flex items-center justify-between bg-[#e6f4ff] border border-[#0090FF] rounded-md px-3 py-2 hover:bg-[#d9f0ff] transition"
                    >
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-800 truncate">
                          {e.fileName}
                        </span>
                        <span
                          className={`text-xs ${
                            e.isProcessed === 1
                              ? 'text-green-600'
                              : e.isProcessed === 0
                              ? 'text-orange-500'
                              : e.isProcessed === 2
                              ? 'text-red-500'
                              : ''
                          }`}
                        >
                          {e.isProcessed === 1
                            ? 'Processed'
                            : e.isProcessed === 0
                            ? 'Processing...'
                            : e.isProcessed === 2
                            ? 'Failed'
                            : null}
                        </span>
                      </div>

                      <div className="flex justify-between gap-2 items-center">
                        {e?.isProcessed === 1 ? (
                          <Button
                            onClick={() => downloadFile(e?.requestUuid, e?.downloadFile)}
                            variant="contained"
                            size="small"
                          >
                            Download
                          </Button>
                        ) : null}
                        <IconButton
                          size="small"
                          className="text-gray-600 hover:text-red-500"
                          onClick={() => handleDelete(e.requestUuid)}
                        >
                          <CloseIcon fontSize="small" />
                        </IconButton>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No documents found</p>
              ))}
          </div>

          {/* Enhance button */}
          <Button
            variant="contained"
            fullWidth
            disabled={!file || !prompt.trim() || loading}
            onClick={handleEnhance}
            sx={{
              backgroundColor: !file || !prompt.trim() ? '#a0a0a0' : colors.button,
              color: 'white',
              '&:hover': {
                backgroundColor: !file || !prompt.trim() ? '#a0a0a0' : colors.button,
              },
            }}
          >
            {loading ? 'Enhancing...' : 'Enhance'}
          </Button>
        </div>
      </DashboardLayoutCard>
    </DashboardLayout>
  );
};

export default InsuranceReportEdit;
