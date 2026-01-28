import React from 'react'
import { Layout } from '../componenent/layout'
import { Box, Button, CircularProgress, Tooltip } from '@mui/material';
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards';
import { GetMenuItems } from 'components/Menu-Items/menu-items';
import { DashboardLayout } from 'layout';
import CloseIcon from '@mui/icons-material/Close';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { useEffect, useRef, useState } from 'react';
import CommonModal from 'components/common/Modal/common-modal';
import Input from 'components/form/Input';
import colors from 'styles/color';
import { toast } from 'react-toastify';
import { HttpService } from 'services/httpservice';
import Table from 'components/common/table/table';
import { useNavigate } from '@reach/router';
import routes from 'router/routes';
import DeleteConfirmationModal from 'components/common/DeleteConfirmationModal';
interface TranscriptType {
    requestUuid: string,
    transcriptName: string,
    status: number,
    createdAt: string
}
const KolabryaAudioTranscription = () => {
     const [deletePopup, setDeletePopup] = useState(false);
        const [requestUuid, setRequestUuid] = useState('')
        const [audioPopup, setAudioPopup] = useState(false);
        const fileUploadRef = useRef<HTMLInputElement | null>(null);
        const [audioLoading, setAudioLoading] = useState(false);
        const [deletePopupLoading, setDeletePopupLoading] = useState(false)
        const [transcriptName, setTranscriptName] = useState('');
        const [uploading, setUploading] = useState(false)
        const [loading, setLoading] = useState(false)
        const [selectedFile, setSelectedFile] = useState<File | null>(null);
        const navigate = useNavigate();
        const [transcripts, setTranscripts] = useState<TranscriptType[]>();
        useEffect(() => {
            const checkCases = () => {
                const hasFalseDashboard = transcripts?.length && transcripts?.some((caseItem: any) => caseItem?.status === 0);
                if (hasFalseDashboard) {
                    setAudioLoading(true);
                    getAllAudio()
                    // dispatch(fetchHomeCases());
    
                    setTimeout(() => {
                        setAudioLoading(false);
                    }, 3000);
                }
            };
    
            const intervalId = setInterval(() => {
                checkCases();
            }, 15000);
    
    
            return () => clearInterval(intervalId);
        }, [transcripts]);
        const handleUploadButtonClick = () => {
    
            fileUploadRef?.current?.click();
        };
        const columns = [
            {
                accessor: 'transcriptName',
                label: 'Transcript Name',
                header: 'Transcript Name',
                cell: (row: any) => (
                    <div className=''>
                        {row?.status === 'completed' ? (
                            <a
                                className='text-blue-500 underline capitalize cursor-pointer'
                                onClick={() => {
                                    navigate(`/kolabrya-audio-transcription/${row.requestUuid}`);
                                }}
                            >
                                {row?.transcriptName}
                            </a>
                        ) : (
                            <Tooltip title="Kolabrya is generating your transcript. This may take several minutes">
                                <p className='text-gray-500'>{row?.transcriptName}</p>
                            </Tooltip>
                        )}
                    </div>
                )
            },
            {
                accessor: 'createdAt',
                label: 'Date',
                header: 'Date',
            },
            {
                accessor: 'status',
                label: 'Status',
                header: 'Status',
                cell: (row: any) => (
                    <div className='flex items-center gap-2'>
                        <div className={`w-2 h-2 rounded-full ${row?.status === 'completed' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                        <p className='capitalize'>{row?.status}</p>
                    </div>
                )
            },
            {
                accessor: 'actions',
                label: 'Actions',
                header: 'Actions',
                cell: (row: any) => (
                    <div className='flex items-center gap-2'>
                        <button
                            onClick={() => {
                                setDeletePopup(true);
                                setRequestUuid(row.requestUuid);
                            }}
                            type="button"
                            className='px-2 py-1 text-xs font-medium text-white bg-red-500 rounded-md focus:z-10 focus:ring-1'
                        >
                            Delete
                        </button>
                    </div>
                )
            }
        ];
        const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
            const file = event.target.files?.[0];
    
            if (file) {
                const allowedTypes = ["audio/wav", "audio/mpeg", "video/mp4", "video/webm"];
    
                // if (!allowedTypes.includes(file.type)) {
                //     toast.error("Invalid file type. Only MP4, WebM (video), and WAV, MPEG, MP4 (audio) are allowed.");
                //     return;
                // }
    
                setSelectedFile(file);
            }
        };
    
    
        const handleRemoveFile = () => {
            setSelectedFile(null);
            if (fileUploadRef.current) {
                fileUploadRef.current.value = "";
            }
        };
        const uploadAudio = async () => {
            try {
                // Check if both conditions are met
                if (!transcriptName) {
                    toast.error("Please Enter Name");
                    return; // Prevent further execution if the name is missing
                }
    
                if (!selectedFile) {
                    toast.error("Please Upload your file");
                    return; // Prevent further execution if the file is missing
                }
                setUploading(true)
                // Create FormData to append the data
                const formData = new FormData();
                formData.append("transcriptName", transcriptName); // Append the name
                if (selectedFile) {
                    formData.append("audioFile", selectedFile); // Append the file
                }
    
                // Call the API to upload the form data
                const response = await HttpService.CoreApiPost('voice/upload-file', formData)
                setUploading(false)
                handleRemoveFile();
                setTranscriptName('')
                setAudioPopup(false)
                getAllAudio()
    
    
                toast.success(response?.data?.body?.message || "File Uploaded Successfully");
    
    
    
            } catch (error: any) {
                setUploading(false)
                // toast.error("An error occurred while uploading.");
                toast.error(error?.response?.data?.message || "Something Went Wrong")
                setAudioPopup(false)
            }
        };
        const getAllAudio = async () => {
    
            try {
                setLoading(true)
                const response = await HttpService.CoreApiGet('voice/get-all')
                setLoading(false)
                const { data } = response;
                const { body } = data
                console.log({ body });
                setTranscripts(body)
    
    
            } catch (error: any) {
                setLoading(false)
                toast.error(error?.response?.data?.message)
            }
        }
        useEffect(() => {
            getAllAudio()
        }, [])
    
        const deleteFile = async (id: string) => {
            try {
                setDeletePopupLoading(true)
                const response = await HttpService.CoreApiGet(`voice/delete/${id}`);
                setRequestUuid('')
                setDeletePopupLoading(false)
                const { data } = response;
                setDeletePopup(false)
                getAllAudio()
                toast.success(data.body.message)
            } catch (error: any) {
                toast.error(error?.response?.data?.message || "something went wrong");
                setDeletePopupLoading(false)
                setDeletePopup(false)
    
            }
        }
  return (
    
      <Layout>
        <div className="flex flex-col flex-1  overflow-y-auto p-8">
        <p className="font-semibold text-white">Upload your interview audio to receive a detailed transcript and summary</p>
                <Box>
                    <Button
                    className='!bg-slate-700 text-white'
                        onClick={() => setAudioPopup(true)}
                        sx={{
                            color: "#fff",
                           
                            mt: 2,
                            mb: 2,
                            '&:hover': {
                                bgcolor: "#fffff",

                            },
                        }}
                    >
                        <AddOutlinedIcon /> Add Interview Audio
                    </Button>
                    {(loading && !audioLoading) ?
                        <div className='flex justify-center'><CircularProgress size={50} /></div> :
                        <Table  data={transcripts || []} columns={columns} />
                    }
                    {deletePopup && (
                        <CommonModal heading="Delete Transcript" onClose={() => setDeletePopup(false)}>
                            <DeleteConfirmationModal
                                text=' Are you sure you want to delete this Transcript? This action cannot be undone.'
                                onClose={() => setDeletePopup(false)}
                                confirmFunction={() => deleteFile(requestUuid)}
                                loading={deletePopupLoading}
                            />
                        </CommonModal>
                    )}
                    {audioPopup && (
                        <CommonModal width={30} heading='Upload Audio & Name Transcript' open={audioPopup} onClose={() => setAudioPopup(false)}>
                            <Box>
                                <form>
                                    <Box sx={{ mt: 2 }}>
                                        <label htmlFor="transcriptName" style={{ fontWeight: 'bold' }}>Transcript Name</label>
                                        <input
                                            id="transcriptName"
                                            type="text"
                                            value={transcriptName}
                                            accept=".mp4, .webm, .wav, .mpeg, audio/mp4"
                                            onChange={(e) => setTranscriptName(e.target.value)}
                                            placeholder="Transcript Name"
                                            style={{
                                                width: '100%',
                                                padding: '5px',
                                                marginTop: '10px',
                                                borderRadius: '5px',
                                                border: '1px solid #ccc'
                                            }}
                                        />
                                    </Box>

                                    <Box sx={{ mt: 2 }}>
                                        <Button onClick={handleUploadButtonClick} variant="outlined">
                                            Choose File
                                        </Button>
                                        <input
                                            type="file"
                                            ref={fileUploadRef}
                                            onChange={handleFileUpload}
                                            style={{ display: "none" }}
                                        />
                                        {selectedFile && (
                                            <Tooltip title={selectedFile.name}>
                                                <div

                                                    className='bg-[#e6f4ff] items-center w-fit mt-2 px-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between'
                                                >
                                                    {selectedFile.name?.length < 20 ? (
                                                        <span className='p-2 text-[10px] break-words'>{selectedFile.name}</span>
                                                    ) : (
                                                        <span className='p-2 text-[10px] break-words'>{selectedFile.name?.slice(0, 20)}...</span>
                                                    )}
                                                    <CloseIcon sx={{ fontSize: "14px" }} onClick={handleRemoveFile} />
                                                </div>
                                            </Tooltip>

                                        )}
                                        <Box className="flex justify-end">
                                            <Button disabled={uploading} onClick={uploadAudio} sx={{
                                                background: colors?.secondary, color: "white", display: "block", me: "auto", mt: 1, '&:hover': {
                                                    background: "white",
                                                    color: colors?.secondary,
                                                    border: `1px solid ${colors?.secondary}`
                                                }
                                            }}>
                                                {uploading ? "Uploading" : "Upload"}
                                            </Button>
                                        </Box>
                                    </Box>

                                </form>
                            </Box>
                        </CommonModal>
                    )}
                </Box>
        </div>
      </Layout>
    
  )
}

export default KolabryaAudioTranscription