import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Button, CircularProgress, Box, Typography, TextField, IconButton, Paper, Divider } from '@mui/material';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import { useEffect, useState } from 'react';
import { toast } from "react-toastify";
import { HttpService } from 'services/httpservice';
import { useAppDispatch } from 'store/store-hooks';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import 'react-quill/dist/quill.bubble.css'
import { marked } from 'marked';

interface SaveResponseProps {
    rowDetail: any;
    onClose: () => void
}

const SaveResponse = ({ rowDetail, onClose }: SaveResponseProps) => {

    const combinedObject = rowDetail?.length ? rowDetail?.flatMap((item: any) => item.response) : null;
    const combinedString = combinedObject?.length && combinedObject?.join(' ');
    const htmlContent: any = !rowDetail?.length ? marked(rowDetail?.response?.replace(/\\n/g, "\n")) : marked(combinedString?.replace(/\\n/g, "\n"));

    const [currentRowDetail, setCurrentRowDetail] = useState(rowDetail);
    const [responseTitle, setResponseTitle] = useState("")
    const [responseAnswer, setResponseAnswer] = useState("")
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setResponseAnswer(htmlContent);
    }, [htmlContent]);

    const handleFormSubmission = async () => {
        if (!responseTitle) {
            toast.error("Kindly Enter Title");
            return;
        }
        if (!responseAnswer) {
            toast.error("Response is missing");
            return;
        }

        setLoading(true);

        try {
            const response = await HttpService.CoreApiPost(`case/add-response`, {
                caseUuid: currentRowDetail && currentRowDetail.length > 0
                    ? currentRowDetail[currentRowDetail.length - 1]?.caseDetails[0]?.caseUuid
                    : currentRowDetail?.caseDetails[0]?.caseUuid,
                caseTitle: responseTitle,
                caseData: responseAnswer
            });

            if (response?.data?.body?.message) {
                toast.success(response.data.body.message);
            }

            onClose();

        } catch (error: any) {
            toast.error(error.message || 'An error occurred while submitting the form.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                position: 'fixed',
                inset: 0,
                zIndex: 1300,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(52, 64, 84, 0.7)',
                backdropFilter: 'blur(4px)',
                p: 2
            }}
        >
            <Paper
                elevation={24}
                sx={{
                    width: '100%',
                    maxWidth: 700,
                    maxHeight: '90vh',
                    borderRadius: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    bgcolor: '#fff',
                }}
            >
                {/* Header */}
                <Box
                    sx={{
                        p: 2.5,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderBottom: '1px solid #EAECF0',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <IconButton
                            onClick={onClose}
                            size="small"
                            sx={{ color: '#667085', '&:hover': { bgcolor: '#F9FAFB' } }}
                        >
                            <ArrowBackIcon fontSize="small" />
                        </IconButton>
                        <Typography variant="h5" fontWeight={700} sx={{ color: '#101828' }}>
                            Save Response
                        </Typography>
                    </Box>
                    <IconButton
                        onClick={onClose}
                        size="small"
                        sx={{ color: '#667085', '&:hover': { bgcolor: '#F9FAFB' } }}
                    >
                        <CloseOutlinedIcon />
                    </IconButton>
                </Box>

                {/* Content */}
                <Box
                    sx={{
                        p: 3,
                        overflowY: 'auto',
                        flexGrow: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 3
                    }}
                >
                    <Box>
                        <Typography variant="body2" fontWeight={600} gutterBottom sx={{ color: '#344054' }}>
                            Case Name
                        </Typography>
                        <Typography variant="body1" sx={{ color: '#101828', p: 1.5, bgcolor: '#F9FAFB', borderRadius: '8px', border: '1px solid #EAECF0' }}>
                            {currentRowDetail && currentRowDetail.length > 0
                                ? currentRowDetail[currentRowDetail.length - 1]?.caseDetails[0]?.caseName
                                : currentRowDetail?.caseDetails[0]?.caseName}
                        </Typography>
                    </Box>

                    <Box>
                        <Typography variant="body2" fontWeight={600} gutterBottom sx={{ color: '#344054' }}>
                            Response Title
                        </Typography>
                        <TextField
                            fullWidth
                            placeholder="e.g., Executive Summary"
                            value={responseTitle}
                            onChange={(e) => setResponseTitle(e.target.value)}
                            variant="outlined"
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: '8px',
                                }
                            }}
                        />
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, minHeight: 300 }}>
                        <Typography variant="body2" fontWeight={600} gutterBottom sx={{ color: '#344054' }}>
                            Update Response
                        </Typography>
                        <Box sx={{
                            flexGrow: 1,
                            '& .quill': {
                                height: '250px',
                                display: 'flex',
                                flexDirection: 'column'
                            },
                            '& .ql-container': {
                                flexGrow: 1,
                                borderBottomLeftRadius: '8px',
                                borderBottomRightRadius: '8px',
                                border: '1px solid #D0D5DD !important',
                                fontSize: '1rem'
                            },
                            '& .ql-toolbar': {
                                borderTopLeftRadius: '8px',
                                borderTopRightRadius: '8px',
                                border: '1px solid #D0D5DD !important',
                                borderBottom: 'none !important'
                            }
                        }}>
                            <ReactQuill
                                theme="snow"
                                value={responseAnswer}
                                onChange={setResponseAnswer}
                            />
                        </Box>
                    </Box>
                </Box>

                {/* Footer */}
                <Divider />
                <Box
                    sx={{
                        p: 2.5,
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: 2,
                        bgcolor: '#F9FAFB'
                    }}
                >
                    <Button
                        onClick={onClose}
                        variant="outlined"
                        disabled={loading}
                        sx={{
                            textTransform: 'none',
                            borderRadius: '8px',
                            px: 4,
                            color: '#344054',
                            borderColor: '#D0D5DD',
                            '&:hover': { bgcolor: '#FEE4E2', color: '#B42318', borderColor: '#FDA29B' }
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleFormSubmission}
                        variant="contained"
                        disabled={loading}
                        sx={{
                            textTransform: 'none',
                            borderRadius: '8px',
                            px: 4,
                            bgcolor: '#0090FF',
                            boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)',
                            '&:hover': { bgcolor: '#007BD6' }
                        }}
                    >
                        {loading ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : 'Save Response'}
                    </Button>
                </Box>
            </Paper>
        </Box>
    );
};

export default SaveResponse;
