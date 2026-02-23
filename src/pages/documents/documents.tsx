import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Tooltip,
    Button,
    TextField,
    IconButton,
    Input
} from '@mui/material';
import CommonModal from 'components/common/Modal/common-modal';
import AddFiles from './add-file/add-file';
import { useParams } from '@reach/router';
import { FaArrowRight, FaPlus, FaSearch } from 'react-icons/fa';
import colors from 'styles/color';
import { projectName } from 'utils/functions';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { FaArrowUp, FaCircle, FaSyncAlt } from 'react-icons/fa';
import { RoomService } from 'services/roomservice';
import { Payload, setPayload } from 'store/slices/payloadSlice';
import { GetDashboardMenuItems } from 'components/Menu-Items/menu-items';
import { HttpService } from 'services/httpservice';
import DocumentNavbar from 'layout/CaseLibraryDashboard';
import { PersonPinCircleOutlined } from '@mui/icons-material';

interface CaseResponse {
    summary: string;
    partiesInvolved: {
        title: string;
        text: string;
    }[];
    relevance: string;
    evidence: string;
}

interface CaseDetails {
    caseName: string;
    caseUuid: string;
    requestUuid: string;
    fileUuid?: string; // Adding just in case the API uses this instead
    fileName: string;
    status: number;
    response: CaseResponse | null;
    userNote: string | null;
    message: string;
    id: number;
}

const CaseManagementSystem = () => {
    const { userType } = useAppSelector((state) => state.userReducer.value);
    const { caseuuid } = useParams();
    const [open, setOpen] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [question, setQuestion] = useState('');
    const [documents, setDocuments] = useState<CaseDetails[]>();
    const [caseFiles, setCaseFiles] = useState<any[]>([]);
    const [caidiData, setCaidiData] = useState<any[]>([]);
    const [caidiLoading, setCaidiLoading] = useState(false);
    const chatContainerRef = React.useRef<HTMLDivElement>(null);
    const dispatch = useAppDispatch();
    const menuItems = GetDashboardMenuItems(caseuuid);

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchText(event.target.value);
    };

    const handleQuestionChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setQuestion(event.target.value);
    };

    const handleSendQuestion = () => {
        console.log("User Question:", question);
        setQuestion('');
    };

    // Fetch data from API
    const getData = async () => {
        try {
            const response = await HttpService.CoreApiGet(`document/${caseuuid}`);
            const { data } = response;
            const { body } = data;
            setDocuments(body);

            // Fetch case details for correct fileUUIDs
            const caseResponse = await HttpService.CoreApiGet(`case/get-case/${caseuuid}`);
            if (caseResponse?.data?.body?.[0]?.caseFiles) {
                setCaseFiles(caseResponse.data.body[0].caseFiles);
            }
        } catch (error: any) {
            console.error("Error fetching data:", error);
            toast.error(error?.response?.data?.message);
            setDocuments([])
        }
    };

    // Poll API every 15 seconds for rows with status 0 and response null
    useEffect(() => {
        console.log({ documents });

        const intervalId = setInterval(() => {
            if (documents?.length) {
                if (documents?.some(doc => doc.status === 0)) {
                    getData();
                }
            }
        }, 15000);

        return () => clearInterval(intervalId); // Cleanup interval on component unmount
    }, [documents]);

    // Filter documents based on search text
    const filteredDocuments = documents?.length ? documents?.filter(doc =>
        doc.fileName.toLowerCase().includes(searchText.toLowerCase())
    ) : null;

    const getCaidiData = () => {
        RoomService.documentResponse(caseuuid).then((response) => {
            setCaidiData(response?.data?.body);
            setTimeout(() => {
                if (chatContainerRef.current) {
                    chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
                }
            }, 100);
        }).catch((err) => {
            console.error("Error fetching analysis history:", err);
        });
    }

    const sendQuestion = async () => {
        if (!question.trim()) return;

        const currentQuestion = question;
        setQuestion("");
        setCaidiLoading(true);

        try {
            const libraryItem = {
                caseName: documents?.[0]?.caseName || "Case",
                caseUuid: caseuuid || "",
                caseDetails: caseFiles?.map(f => ({
                    fileName: f.fileName,
                    fileUuid: f.fileUuid
                })) || []
            };

            const payload = {
                kolabryaType: 1,
                caseData: libraryItem,
                userQuery: currentQuestion
            };

            const response = await HttpService.CoreApiPost("analysis/generate", payload);
            await checkStatus(response);
        } catch (error) {
            console.error("Error sending analysis request:", error);
            setCaidiLoading(false);
            toast.error("Failed to send request");
        }
    };

    const checkStatus = async (response: any) => {
        const requestUuid = response?.data?.body?.requestUuid;
        if (!requestUuid) {
            setCaidiLoading(false);
            return;
        }

        const pollStatus = async () => {
            try {
                const endpoint = caseuuid
                    ? `analysis/${requestUuid}/${caseuuid}`
                    : `analysis/${requestUuid}`;
                const getResponse = await HttpService.CoreApiGet(endpoint);
                const statusData = getResponse?.data?.body;

                if (statusData?.status === 0 || getResponse?.data?.body?.retry === true) {
                    setTimeout(pollStatus, 15000);
                } else {
                    setCaidiLoading(false);
                    getCaidiData();
                }
            } catch (error: any) {
                if (error?.response?.data?.body?.retry === true) {
                    setTimeout(pollStatus, 15000);
                } else {
                    console.error("Error checking analysis status:", error);
                    setCaidiLoading(false);
                    getCaidiData();
                }
            }
        };
        pollStatus();
    };

    const deleteChat = async () => {
        try {
            const endPoint = caseuuid ? `analysis/clear/${caseuuid}` : "analysis/clear";
            await HttpService.CoreApiGet(endPoint);
            setCaidiData([]);
            toast.success("Chat cleared");
        } catch (error) {
            console.error("Error clearing chat:", error);
            toast.error("Failed to clear chat");
        }
    };

    const handleKeyPress = (event: React.KeyboardEvent) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            sendQuestion();
        }
    };

    useEffect(() => {
        getData();
        getCaidiData();
    }, []);

    return (
        <DocumentNavbar menuItems={menuItems}>
            <Box sx={{ width: '100%', margin: '0 auto' }}>



                <Box className="grid grid-cols-4 gap-4" sx={{ mb: 2, width: '100%' }}>
                    <TableContainer
                        className="col-span-3"
                        component={Paper}
                        elevation={0}
                        sx={{
                            width: '100%',
                            border: '1px solid #EAECF0',
                            borderRadius: '12px',
                            maxHeight: '78vh',
                            overflowY: "auto",
                            boxShadow: '0 1px 3px rgba(16, 24, 40, 0.1), 0 1px 2px rgba(16, 24, 40, 0.06)'
                        }}
                    >
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{
                                        fontWeight: 700,
                                        color: '#344054',
                                        bgcolor: '#F9FAFB',
                                        py: 2,
                                        borderBottom: '2px solid #EAECF0'
                                    }}>
                                        <Box sx={{ display: 'flex', justifyContent: "space-between", alignItems: "center" }}>
                                            Name
                                            {/* <Button
                                                variant="contained"
                                                size="small"
                                                onClick={() => setOpen(true)}
                                                startIcon={<FaPlus size={12} />}
                                                sx={{
                                                    textTransform: 'none',
                                                    bgcolor: colors.secondary,
                                                    borderRadius: '8px',
                                                    '&:hover': { bgcolor: '#004d85' }
                                                }}
                                            >
                                                Add
                                            </Button> */}
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 700, color: '#344054', bgcolor: '#F9FAFB', borderBottom: '2px solid #EAECF0' }}>Parties Involved</TableCell>
                                    <TableCell sx={{ fontWeight: 700, color: '#344054', bgcolor: '#F9FAFB', borderBottom: '2px solid #EAECF0' }}>Evidence</TableCell>
                                    <TableCell sx={{ fontWeight: 700, color: '#344054', bgcolor: '#F9FAFB', borderBottom: '2px solid #EAECF0' }}>Brief Summary</TableCell>
                                    <TableCell sx={{ fontWeight: 700, color: '#344054', bgcolor: '#F9FAFB', borderBottom: '2px solid #EAECF0' }}>Relevance</TableCell>


                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredDocuments?.length ? (
                                    filteredDocuments.map((doc) => (
                                        <TableRow
                                            key={doc.id}
                                            hover
                                            sx={{
                                                '&:hover': { bgcolor: '#F9FAFB' },
                                                '& td': { borderBottom: '1px solid #EAECF0', py: 2 }
                                            }}
                                        >
                                            {/* File Name */}
                                            <TableCell>
                                                <Typography variant="body2" sx={{ fontWeight: 500, color: '#101828' }}>
                                                    {doc.status === 0 ? (
                                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                {doc.fileName}
                                                                <Chip label="Processing" size="small" sx={{ height: 20, fontSize: '0.65rem', bgcolor: '#E0E0E0' }} />
                                                            </Box>
                                                            <Typography variant="caption" sx={{ color: '#667085' }}>
                                                                {doc.message || "Initializing analysis..."}
                                                            </Typography>
                                                        </Box>
                                                    ) : (
                                                        doc.fileName
                                                    )}
                                                </Typography>
                                            </TableCell>

                                            {/* Relevant Persons */}
                                            <TableCell sx={{ borderRight: '1px solid #ccc' }}>
                                                <div className="flex flex-col gap-3 cursor-pointer">
                                                    {doc?.response?.partiesInvolved?.map((person, index) => (
                                                        <Tooltip slotProps={{
                                                            tooltip: {
                                                                sx: {
                                                                    color: "#514E6A",
                                                                    backgroundColor: "#ffff",
                                                                },
                                                            },
                                                        }} key={index} title={person?.text}>
                                                            <Chip
                                                                className="cursor-pointer"
                                                                label={person?.title}
                                                                size="small"
                                                                icon={<PersonPinCircleOutlined />}
                                                                sx={{ mr: 0.5 }}
                                                            />
                                                        </Tooltip>
                                                    ))}
                                                </div>
                                            </TableCell>
                                            <TableCell sx={{ borderRight: '1px solid #ccc' }}>{doc.response?.evidence || ""}</TableCell>
                                            {/* Summary */}
                                            <TableCell sx={{ borderRight: '1px solid #ccc' }}>
                                                {doc.response?.summary ? (
                                                    doc.response.summary.length > 100 ? (
                                                        <>
                                                            {doc.response.summary.substring(0, 100)}...
                                                            <Tooltip slotProps={{
                                                                tooltip: {
                                                                    sx: {
                                                                        color: "#514E6A",
                                                                        backgroundColor: "#ffff",
                                                                    },
                                                                },
                                                            }} title={doc.response.summary} arrow>
                                                                <Button size="small">Show</Button>
                                                            </Tooltip>
                                                        </>
                                                    ) : (
                                                        doc.response.summary
                                                    )
                                                ) : (
                                                    ""
                                                )}
                                            </TableCell>
                                            {/* Relevance */}
                                            <TableCell sx={{ borderRight: '1px solid #ccc' }}>
                                                <span
                                                    className={`
      font-bold 
      ${doc.response?.relevance === 'High' ? 'text-green-600' : ''}
      ${doc.response?.relevance === 'Medium' ? 'text-yellow-600' : ''}
      ${doc.response?.relevance === 'Low' ? 'text-red-600' : ''}
    `}
                                                >
                                                    {doc.response?.relevance || ""}
                                                </span>
                                            </TableCell>




                                            {/* Evidence */}

                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center">
                                            No documents found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    {/* Output Box */}
                    <Box
                        sx={{
                            height: '78vh',
                            display: 'flex',
                            borderRadius: "12px",
                            flexDirection: 'column',
                            border: '1px solid #EAECF0',
                            backgroundColor: '#ffffff',
                            boxSizing: 'border-box',
                            overflow: 'hidden',
                            boxShadow: '0 4px 24px rgba(0,0,0,0.06)'
                        }}
                    >
                        {/* Chat Header */}
                        <Box sx={{
                            background: `linear-gradient(90deg, ${colors.secondary} 0%, #004d85 100%)`,
                            p: 2,
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                        }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <img src="/images/agent.svg" alt="Kolabrya" style={{ width: 32, height: 32, borderRadius: '50%' }} />
                                <Typography variant="subtitle1" fontWeight={700} sx={{ letterSpacing: '0.5px' }}>Ask Kolabrya Assistant</Typography>
                            </Box>
                            <Tooltip title="Clear Chat">
                                <IconButton
                                    size="small"
                                    onClick={deleteChat}
                                    sx={{ color: 'white', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
                                >
                                    <FaSyncAlt size={16} />
                                </IconButton>
                            </Tooltip>
                        </Box>

                        {/* Message Area */}
                        <Box
                            ref={chatContainerRef}
                            sx={{
                                flexGrow: 1,
                                overflowY: 'auto',
                                p: 2,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 2,
                                bgcolor: '#fdfdfd',
                                scrollBehavior: 'smooth'
                            }}
                        >
                            {caidiData?.length > 0 ? caidiData.map((caidi: any, index: number) => (
                                <Box key={index} sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                    {(caidi.userQuery || caidi.question) && (
                                        <Box sx={{
                                            alignSelf: 'flex-end',
                                            bgcolor: '#F2F4F7',
                                            color: '#1D2939',
                                            p: 1.5,
                                            borderRadius: '20px 20px 4px 20px',
                                            maxWidth: '90%',
                                            boxShadow: '0 1px 2px rgba(16, 24, 40, 0.05)',
                                            border: '1px solid #EAECF0'
                                        }}>
                                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', fontWeight: 500, lineHeight: 1.5 }}>
                                                {caidi.userQuery || caidi.question}
                                            </Typography>
                                        </Box>
                                    )}

                                    {(caidi.response || caidi.answer || caidi.prompt || caidi.message) && (
                                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', color: '#fff', cursor: 'pointer' }}>
                                            <img src="/images/agent.svg" alt="Bot" style={{ width: 28, height: 28, borderRadius: '50%', marginTop: 4 }} />
                                            <Box sx={{
                                                bgcolor: '#eef4ff',
                                                p: 2,
                                                borderRadius: '4px 20px 20px 20px',
                                                maxWidth: '88%',
                                                color: '#000',
                                                boxShadow: '0 4px 12px rgba(0, 104, 180, 0.15)',
                                                position: 'relative',
                                                overflowWrap: 'break-word',
                                                wordBreak: 'break-word',
                                                '& .markdown-content': {
                                                    overflowX: 'auto',
                                                    '& table': {
                                                        minWidth: '100%',
                                                        display: 'block',
                                                        overflowX: 'auto',
                                                        borderCollapse: 'collapse',
                                                        mb: 2,
                                                        '& th, & td': {
                                                            border: '1px solid rgba(255,255,255,0.3)',
                                                            p: 1,
                                                            textAlign: 'left',
                                                            whiteSpace: 'nowrap'
                                                        }
                                                    },
                                                    '& img': {
                                                        maxWidth: '100%',
                                                        height: 'auto'
                                                    }
                                                },
                                                '& .markdown-content p': { color: '#000 !important' },
                                                '& .markdown-content li': { color: '#000 !important' },
                                                '& .markdown-content h1, & .markdown-content h2, & .markdown-content h3': { color: '#000 !important' },
                                                '&::before': {
                                                    content: '""',
                                                    position: 'absolute',
                                                    left: -8,
                                                    top: 0,
                                                    width: 8,
                                                    height: 16,
                                                    bgcolor: '#eef4ff',
                                                    color: '#fff',
                                                    clipPath: 'polygon(100% 0, 0 0, 100% 100%)',
                                                    cursor: 'pointer'

                                                }
                                            }}>
                                                <ReactMarkdown
                                                    remarkPlugins={[remarkGfm]}
                                                    rehypePlugins={[rehypeRaw]}
                                                    className="markdown-content  text-sm leading-relaxed font-medium"
                                                >
                                                    {caidi.response || caidi.answer || caidi.prompt || caidi.message}
                                                </ReactMarkdown>
                                            </Box>
                                        </Box>
                                    )}
                                </Box>
                            )) : (
                                <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', flexDirection: 'column', gap: 2, p: 4, textAlign: 'center' }}>
                                    <Box sx={{
                                        width: 80,
                                        height: 80,
                                        borderRadius: '50%',
                                        bgcolor: '#f0f4f8',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        mb: 1
                                    }}>
                                        <img src="/images/agent.svg" alt="Kolabrya" style={{ width: 50, height: 50, opacity: 0.5 }} />
                                    </Box>
                                    <Typography variant="h6" sx={{ color: '#101828', fontWeight: 700 }}>Ask Kolabrya</Typography>
                                    <Typography variant="body2" sx={{ maxWidth: '240px', color: '#667085', lineHeight: 1.6 }}>
                                        Ready to analyze your documents. Ask me to summarize findings or extract specific details.
                                    </Typography>
                                </Box>
                            )}

                            {caidiLoading && (
                                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', p: 1 }}>
                                    <Box sx={{
                                        width: 28,
                                        height: 28,
                                        bgcolor: '#F2F4F7',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        <FaCircle className="animate-pulse" style={{ fontSize: 6, color: colors.secondary }} />
                                    </Box>
                                    <Typography variant="caption" sx={{ color: '#667085', fontStyle: 'italic' }}>
                                        Kolabrya is thinking...
                                    </Typography>
                                </Box>
                            )}
                        </Box>

                        {/* Input Area */}
                        <Box sx={{
                            p: 2,
                            bgcolor: 'white',
                            borderTop: '1px solid #EAECF0',
                            boxShadow: '0 -4px 10px rgba(0,0,0,0.02)'
                        }}>
                            <Box sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                                bgcolor: '#F9FAFB',
                                borderRadius: '16px',
                                p: '8px 16px',
                                border: '1px solid #D0D5DD',
                                transition: 'all 0.2s',
                                '&:focus-within': {
                                    borderColor: colors.secondary,
                                    boxShadow: `0 0 0 4px rgba(0, 104, 180, 0.1)`,
                                    bgcolor: 'white'
                                }
                            }}>
                                <Input
                                    fullWidth
                                    disableUnderline
                                    multiline
                                    maxRows={6}
                                    value={question}
                                    onChange={(e) => setQuestion(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    placeholder="Ask Kolabrya about these files..."
                                    sx={{ fontSize: '0.9rem', py: 0.5, color: '#101828' }}
                                />
                                <IconButton
                                    onClick={() => sendQuestion()}
                                    disabled={caidiLoading || !question.trim()}
                                    sx={{
                                        bgcolor: question.trim() ? colors.secondary : '#EAECF0',
                                        color: 'white',
                                        width: 36,
                                        height: 36,
                                        '&:hover': { bgcolor: '#004d85' },
                                        '&.Mui-disabled': { bgcolor: '#EAECF0', color: '#98A2B3' }
                                    }}
                                >
                                    <FaArrowUp size={16} />
                                </IconButton>
                            </Box>
                        </Box>
                    </Box>
                </Box>

                {/* Add File Modal */}
                {open && (
                    <CommonModal height={50} width={80} heading="Add File" open={open} onClose={() => setOpen(false)}>
                        <AddFiles getData={getData} open={open} caseUuid={caseuuid} onClose={() => setOpen(false)} />
                    </CommonModal>
                )}
            </Box>
        </DocumentNavbar >
    );
};

export default CaseManagementSystem;
