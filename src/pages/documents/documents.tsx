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
import { ArrowLeft, Person as PersonIcon } from '@mui/icons-material';
import { GetDashboardMenuItems } from "components/Menu-Items/menu-items";
import DocumentNavbar from "layout/CaseLibraryDashboard";
import { HttpService } from 'services/httpservice';
import CommonModal from 'components/common/Modal/common-modal';
import AddFiles from './add-file/add-file';
import { useParams } from '@reach/router';
import { FaArrowRight } from 'react-icons/fa';
import colors from 'styles/color';
import { projectName } from 'utils/functions';
import { toast } from 'react-toastify';
import { useAppSelector } from 'store/store-hooks';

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
            console.log({ body });
            setDocuments(body);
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

    useEffect(() => {
        getData();
    }, []);

    return (
        <DocumentNavbar menuItems={menuItems}>
            <Box sx={{ width: '100%', margin: '0 auto' }}>

                <Box className="grid grid-cols-4 gap-1" sx={{ mb: 2, width: '100%' }}>
                    <TableContainer
                        className="col-span-3"
                        component={Paper}
                        variant="outlined"
                        sx={{ width: '100%', border: '1px solid #ccc', maxHeight: '80vh', overflowY: "scroll" }}
                    >
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 'bold', display: 'flex', justifyContent: "space-between", alignItems: "center", borderRight: '1px solid #ccc' }}>Name
                                        <button onClick={() => setOpen(true)} className={`bg-[${colors.button}] text-white rounded-md text-sm px-3 font-normal`}>+ Add</button>
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', borderRight: '1px solid #ccc' }}>Parties Involved</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', borderRight: '1px solid #ccc' }}>Evidence</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', borderRight: '1px solid #ccc' }}>Brief Summary</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold', borderRight: '1px solid #ccc' }}>Relevance</TableCell>


                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredDocuments?.length ? (
                                    filteredDocuments.map((doc) => (
                                        <TableRow key={doc.id} hover>
                                            {/* File Name */}
                                            <TableCell sx={{ borderRight: '1px solid #ccc' }}>
                                                {doc.status === 0 ? (
                                                    <>
                                                        {doc.fileName} - In Progress...
                                                        <Typography variant="body2" color="textSecondary">
                                                            {doc.message || "Processing..."}
                                                        </Typography>
                                                    </>
                                                ) : (
                                                    doc.fileName
                                                )}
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
                                                                icon={<PersonIcon />}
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
                            height: '80vh',
                            display: 'flex',
                            p: 1,
                            borderRadius: "5px",
                            flexDirection: 'column',
                            border: '1px solid #ccc',
                            backgroundColor: '#f9f9f9',
                            boxSizing: 'border-box'
                        }}
                    >
                        {/* Response Box */}
                        <Box
                            component={Paper}
                            sx={{
                                flexGrow: 1,
                                overflowY: 'auto',
                                p: 2,

                                maxHeight: '75vh' // optional: restrict max height if needed
                            }}
                        >
                            <div className={` relative cursor-pointer glow-container z-50 `}>
                                <img
                                    src="/images/agent.svg"
                                    alt={projectName}
                                    className={`w-[60px] h-[60px] relative z-50 rounded-full border-2 border-white`}
                                />
                            </div>
                            {/* <Typography variant="h6">Here is Your Output</Typography>
                            <Typography variant="body2">
                                Response will be displayed here...

                            </Typography> */}
                        </Box>

                        {/* Input Box Fixed at Bottom */}
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, width: "100%" }}>
                            <Input
                                fullWidth
                                multiline
                                disabled
                                sx={{ mt: 1 }}
                                placeholder="Type your question..."
                                endAdornment={<FaArrowRight className="text-[#0090FF]" />}

                            />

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
