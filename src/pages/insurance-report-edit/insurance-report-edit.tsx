import { Button, IconButton, Box, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import Input from 'components/form/Input';
import { GetMenuItems } from 'components/Menu-Items/menu-items';
import { DashboardLayout } from 'layout';
import React, { useEffect, useRef, useState } from 'react';
import { HttpService } from 'services/httpservice';
import { toast } from 'react-toastify';
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import colors from 'styles/color';
import { useNavigate } from '@reach/router';
import DescriptionIcon from '@mui/icons-material/Description';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import FilePresentIcon from '@mui/icons-material/FilePresent';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import SyncIcon from '@mui/icons-material/Sync';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import VerifiedIcon from '@mui/icons-material/Verified';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { Grid, Card, CardContent, Divider, Chip } from '@mui/material';
const StatCard = ({ title, value, icon, color }: any) => (
  <Card sx={{
    borderRadius: '16px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
    border: '1px solid #f0f0f0',
    height: '100%',
    transition: '0.3s',
    '&:hover': { boxShadow: '0 8px 16px rgba(0,0,0,0.06)' }
  }}>
    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, p: '24px !important' }}>
      <Box sx={{
        backgroundColor: `${color}10`,
        p: 1.5,
        borderRadius: '12px',
        display: 'flex'
      }}>
        {React.cloneElement(icon, { sx: { color: color, fontSize: 32 } })}
      </Box>
      <Box>
        <Typography variant="body2" color="text.secondary" fontWeight={500}>
          {title}
        </Typography>
        <Typography variant="h5" fontWeight={700}>
          {value}
        </Typography>
      </Box>
    </CardContent>
  </Card>
);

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
    // Assuming this URL construction is correct based on your original code
    await navigate(
      `${import.meta.env.VITE_CORE_BASE_VIDEO_URL}/doc-inhance/${fileuuid}/${downloadFileuuid}`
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
      // Reset value to allow uploading the same file again after removal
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

      toast.success('Enhancement request sent! Processing document...');
      setFile(null);
      setPrompt('');
      getAllEnhanceDocument();

      console.log('Enhance Response:', data);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || 'Error enhancing document');
    } finally {
      setLoading(false);
    }
  };

  const getAllEnhanceDocument = async () => {
    try {
      const { data } = await HttpService.CoreApiGet(`doc-enhance/get`);
      setEnhanceDocument(Array.isArray(data?.body) ? data.body : []);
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
  console.log(enhanceDocument)
  const totalDocs = enhanceDocument?.length;
  const processedDocs = enhanceDocument?.filter((doc) => doc.isProcessed === 1).length;
  const processingDocs = enhanceDocument?.filter((doc) => doc.isProcessed === 0).length;
  const failedDocs = enhanceDocument?.filter((doc) => doc.isProcessed === 2).length;


  return (
    <DashboardLayout menuItems={GetMenuItems()}>
      <Box sx={{ p: 4 }}>

        {/* Top Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#001a41', mb: 0.5 }}>
              Document Enhancement
            </Typography>
            <Typography variant="body1" color="text.secondary">
              AI-powered document and image enhancement for investigation materials
            </Typography>
          </Box>

        </Box>

        {/* hidden input */}
        <input
          type="file"
          accept=".doc,.docx"
          onChange={handleFileChange}
          ref={fileInputRef}
          className="hidden"
        />

        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 5 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Total Documents" value={totalDocs} icon={<DescriptionIcon />} color="#0090FF" />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Enhanced" value={processedDocs} icon={<AutoFixHighIcon />} color="#28a745" />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Processing" value={processingDocs} icon={<SyncIcon />} color="#ffc107" />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard title="Failed Documents" value={failedDocs} icon={<ErrorOutlineIcon />} color="#dc3545" />
          </Grid>
        </Grid>

        <Grid container spacing={4}>
          {/* Left Column: Document Library */}
          <Grid item xs={12} md={6.5}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                Document Library
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage and enhance your investigation documents
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {enhanceDocument?.length > 0 ? (
                enhanceDocument.map((doc: any) => (
                  <Card key={doc.requestUuid} sx={{
                    borderRadius: '12px',
                    border: '1px solid #f0f0f0',
                    boxShadow: 'none',
                    '&:hover': { border: '1px solid #0090FF10', backgroundColor: '#fafafa' }
                  }}>
                    <CardContent sx={{ p: '20px !important' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ backgroundColor: '#f5f5f5', p: 1, borderRadius: '8px', display: 'flex' }}>
                          <DescriptionIcon sx={{ color: '#555' }} />
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="subtitle1" fontWeight={700} noWrap>
                            {doc.fileName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', gap: 2, mt: 0.5, alignItems: 'center', flexWrap: 'wrap' }}>
                            {doc.prompt && (
                              <Typography component="span" variant="caption" color="text.secondary" noWrap sx={{ textOverflow: 'ellipsis', fontStyle: 'italic' }}>
                                Prompt: "{doc.prompt.trim()}"
                              </Typography>
                            )}
                            {doc.jobUuid && (
                              <>
                                <Typography component="span" variant="caption" color="text.secondary">•</Typography>
                                <Typography component="span" variant="caption" color="text.secondary" noWrap>Job ID: {doc.jobUuid}</Typography>
                              </>
                            )}
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          {doc.isProcessed === 1 && (
                            <Chip
                              label="enhanced"
                              size="small"
                              icon={<CheckCircleIcon sx={{ fontSize: '16px !important', color: '#28a745 !important' }} />}
                              sx={{
                                backgroundColor: '#e6f4ea',
                                color: '#28a745',
                                fontWeight: 600,
                                borderRadius: '6px',
                                '& .MuiChip-label': { px: 1, paddingLeft: '8px', paddingRight: '12px' }
                              }}
                            />
                          )}
                          {doc.isProcessed === 0 && (
                            <Chip
                              label="processing"
                              size="small"
                              icon={<SyncIcon sx={{ fontSize: '16px !important', color: '#ffc107 !important' }} className="animate-spin" />}
                              sx={{
                                backgroundColor: '#fffcf0',
                                color: '#ffc107',
                                fontWeight: 600,
                                borderRadius: '6px'
                              }}
                            />
                          )}
                          {doc.isProcessed === 2 && (
                            <Chip
                              label="failed"
                              size="small"
                              icon={<ErrorOutlineIcon sx={{ fontSize: '16px !important', color: '#dc3545 !important' }} />}
                              sx={{
                                backgroundColor: '#fdecea',
                                color: '#dc3545',
                                fontWeight: 600,
                                borderRadius: '6px'
                              }}
                            />
                          )}

                          {doc.isProcessed === 1 && (
                            <Button
                              variant="text"
                              size="small"
                              onClick={() => downloadFile(doc.requestUuid, doc.downloadFile)}
                              sx={{ fontWeight: 600, textTransform: 'none', color: colors.button }}
                            >
                              Download
                            </Button>
                          )}

                          <IconButton size="small" onClick={() => handleDelete(doc.requestUuid)}>
                            <CloseIcon fontSize="small" sx={{ color: '#999' }} />
                          </IconButton>
                        </Box>
                      </Box>

                    </CardContent>
                  </Card>
                ))
              ) : (
                <Box sx={{ p: 4, textAlign: 'center', backgroundColor: '#fafafa', borderRadius: '12px', border: '1px dashed #ddd' }}>
                  <Typography color="text.secondary">No documents in library.</Typography>
                </Box>
              )}
            </Box>
          </Grid>

          {/* Right Column: Prompt & Enhancement */}
          <Grid item xs={12} md={5.5}>
            <Card sx={{ borderRadius: '16px', border: '1px solid #f0f0f0', boxShadow: '0 4px 12px rgba(0,0,0,0.02)', position: 'sticky', top: '20px' }}>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                  Enhance Content
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Select a file and describe how you want to enhance it.
                </Typography>

                {/* File Drop Area simplified */}
                <Box
                  onClick={handleUploadClick}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  sx={{
                    py: 3,
                    px: 2,
                    border: '2px dashed',
                    borderColor: dragOver ? '#0090FF' : '#eee',
                    backgroundColor: dragOver ? '#f0f9ff' : '#fafafa',
                    borderRadius: '12px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: '0.2s',
                    mb: 3
                  }}
                >
                  <CloudUploadIcon sx={{ fontSize: 32, color: dragOver ? '#0090FF' : '#aaa', mb: 1 }} />
                  <Typography variant="body2" fontWeight={600} color={dragOver ? '#0090FF' : 'text.primary'}>
                    {file ? file.name : 'Click or drag file to upload'}
                  </Typography>
                  {file && (
                    <Typography variant="caption" color="text.secondary" onClick={(e) => { e.stopPropagation(); handleRemoveFile(); }} sx={{ '&:hover': { color: 'red' }, cursor: 'pointer', textDecoration: 'underline', mt: 1, display: 'block' }}>
                      Remove file
                    </Typography>
                  )}
                </Box>

                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" fontWeight={600} sx={{ mb: 1, color: '#333' }}>
                    Enhancement Prompt
                  </Typography>
                  <Input
                    placeholder="e.g. 'Summarize key findings and highlight medical terminology'..."
                    multiline
                    rows={6}
                    fullWidth
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    name="prompt"
                    sx={{
                      backgroundColor: '#fff',
                      borderRadius: '12px',
                      border: '1px solid #e0e0e0',
                      padding: '10px'
                    }}
                  />
                </Box>

                <Button
                  variant="contained"
                  fullWidth
                  disabled={!file || !prompt.trim() || loading}
                  onClick={handleEnhance}
                  size="large"
                  sx={{
                    py: 1.5,
                    backgroundColor: colors.button,
                    borderRadius: '10px',
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '16px',
                    boxShadow: 'none',
                    '&:hover': { backgroundColor: '#0070cc', boxShadow: 'none' },
                    '&:disabled': { backgroundColor: '#e0e0e0', color: '#aaa' }
                  }}
                >
                  {loading ? <SyncIcon className="animate-spin" /> : 'Enhance Document'}
                </Button>

                <Box sx={{ mt: 3, p: 2, backgroundColor: '#fcfcfc', borderRadius: '12px', border: '1px solid #f0f0f0' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <AutoFixHighIcon sx={{ fontSize: 16, color: '#666' }} />
                    <Typography variant="caption" fontWeight={700} color="text.secondary">
                      TIPS FOR BETTER RESULTS
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary" component="div">
                    • Be specific about the tone and format.<br />
                    • Mention key sections to focus on.<br />
                    • Specify any data points to extract.
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

      </Box>
    </DashboardLayout>
  );
};

export default InsuranceReportEdit;