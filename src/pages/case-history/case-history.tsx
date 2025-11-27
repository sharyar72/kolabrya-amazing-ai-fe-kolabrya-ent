import { Box, Button, Card, CardContent, Typography } from '@mui/material'
import { useNavigate, useParams } from '@reach/router'
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards'
import { GetDashboardMenuItems } from 'components/Menu-Items/menu-items'
import UserInput from 'components/userInput/userInput'
import { DashboardLayout } from 'layout'
import EditIcon from '@mui/icons-material/Edit';
import React, { useEffect, useState } from 'react'
import { endPoints } from 'services/endpoints/endpoint'
import { HttpService } from 'services/httpservice'
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import Loader from 'components/common/Loader/loader'
import DocumentNavbar from 'layout/CaseLibraryDashboard'
import TranscriptAudio from 'components/common/TranscriptAudio/transcript-audio'
import { toast } from 'react-toastify'

const CaseHistory = () => {
    const [interviewData, setInterviewData] = useState<any>();
    const [isEdit, setIsEdit] = useState(false);
    const [editLoading, setEditLoading] = useState(false);
    const [botId, setBotId] = useState("")
    const navigate = useNavigate()
    const [loader, setLoader] = useState(false)
    const [editValue, setEditValue] = useState<string>();
    const { requestUuid } = useParams();
    const [alignedWords, setAlignedWords] = useState([]);
    const [videoSrc, setVideoSrc] = useState("");
    const [enableMedia, setEnableMedia] = useState(false);
    const [expandedItems, setExpandedItems] = useState<{ [key: string]: boolean }>({});

    const getData = async () => {
        setLoader(true)
        try {


            const endpoint = endPoints?.caseHistory?.replace("requestUuid", requestUuid);
            const response = await HttpService.CoreApiGet(endpoint);

            if (response?.data?.body?.coreTranscript && Array.isArray(response?.data?.body?.coreTranscript)) {
                const flattenedWords: any = response?.data?.body?.coreTranscript?.flatMap((segment: any) => segment.words);
                console.log({ flattenedWords });



                if (flattenedWords.length > 0) {
                    setAlignedWords(flattenedWords);
                }

            }
            setLoader(false)

            setInterviewData(response?.data?.body)
            setBotId(response?.data?.body?.botId)
            setEnableMedia(response?.data?.body?.enableMedia || false)
            setVideoSrc(response?.data?.body?.videoUrl)
            // console.log({ response }, "response");
        } catch (error) {
            console.error("Error fetching data:", error);
            setLoader(false)
        }
    };

    useEffect(() => {
        if (requestUuid) {
            getData();
        }
    }, [requestUuid]);


    // Function to toggle individual items
    const toggleDetails = (key: string) => {
        setExpandedItems((prev) => ({
            ...prev,
            [key]: !prev[key], // Toggle only the clicked item
        }));
    };
    console.log({ interviewData });
    // useEffect(() => {
    //     if (requestUuid) {
    //         navigate(`${process.env.REACT_APP_CORE_BASE_VIDEO_URL}/videos/${requestUuid}.mp4`);
    //     }
    // }, [requestUuid])
    const openEdit = () => {
        setEditValue(interviewData?.transcript);
        setIsEdit(true);
    };
    const updateTranscript = async () => {
        try {
            setEditLoading(true);
            const response = await HttpService.CoreApiPost('rooms/update/transcript', {
                botId: botId,
                transcript: editValue
            });
            toast.success(response?.data?.body?.message);
            setEditLoading(false);
            setIsEdit(false);
            getData()
        } catch (error) {
            setEditLoading(false);
        }
    };
    const editingValue = (value: string) => {
    setEditValue(value);
  };
    return (
        <DocumentNavbar menuItems={GetDashboardMenuItems()}>
            {loader ?
                <DashboardLayoutCard title='Generating...'>
                    <Loader />
                </DashboardLayoutCard>
                :
                <Box className='grid grid-cols-2 gap-3'>
                    <Box sx={{ position: "relative" }}>
                        <DashboardLayoutCard buttonContent={
                            <Box sx={{ display: "flex", gap: 1 }}>
                                <EditIcon onClick={openEdit} className="cursor-pointer text-white" />
                            </Box>
                        } padding={10} caseLibrary={true} height={80} title="Transcript">
                            <Box sx={{ position: 'relative' }}>
                                <TranscriptAudio closeEditing={() => setIsEdit(false)}
                                    editLoading={editLoading}
                                    editValue={editValue}
                                    isEdit={isEdit}
                                    updateTranscript={updateTranscript}
                                    editingValue={editingValue} userInput={interviewData?.transcript || ""} videoUrl={videoSrc} alignedTranscript={alignedWords} enableMedia={enableMedia} />
                            </Box>
                        </DashboardLayoutCard>

                    </Box>
                    <DashboardLayoutCard align={true} height={80} title="Cross File Examinations">

                        <Box>
                            {interviewData?.fileInc?.map((caseItem: any, index: number) => (
                                <Card key={`case_${index}`} sx={{ mb: 2, p: 2, borderRadius: 2, boxShadow: 3 }}>
                                    <CardContent>
                                        {/* Matches Section */}
                                        {caseItem?.Matches?.length > 0 ? (
                                            caseItem?.Matches?.map((match: any, matchIndex: number) => {
                                                const key = `match_${index}_${matchIndex}`; // Ensure unique key
                                                return (
                                                    <Box key={key} mb={2}>
                                                        <Box display="flex" alignItems="center">
                                                            <CheckCircleIcon sx={{ color: "#4CAF50" }} />
                                                            <Typography variant="subtitle1" fontWeight="bold" sx={{ ml: 1 }}>
                                                                {match?.Reference || "No Reference Available"}
                                                            </Typography>
                                                        </Box>
                                                        {expandedItems[key] && (
                                                            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                                                                {match?.Summary || "No Summary Available"}
                                                            </Typography>
                                                        )}
                                                        <Button size="small" onClick={() => toggleDetails(key)} sx={{ textTransform: "none" }}>
                                                            {expandedItems[key] ? "Hide details" : "Show more detail"}
                                                        </Button>
                                                    </Box>
                                                );
                                            })
                                        ) : null}

                                        {/* Inconsistencies Section */}
                                        {caseItem?.Inconsistencies?.length > 0 ? (
                                            caseItem?.Inconsistencies?.map((inconsistency: any, inconsistencyIndex: number) => {
                                                const key = `inconsistency_${index}_${inconsistencyIndex}`; // Ensure unique key
                                                return (
                                                    <Box key={key} mb={2}>
                                                        <Box display="flex" alignItems="center">
                                                            <ErrorIcon sx={{ color: "red" }} />
                                                            <Typography variant="subtitle1" fontWeight="bold" sx={{ ml: 1 }}>
                                                                {inconsistency?.Reference || "No Reference Available"}
                                                            </Typography>
                                                        </Box>
                                                        <Typography variant="body2" sx={{ mt: 1 }}>
                                                            <span className="font-bold">Follow-up:</span> {inconsistency?.["Follow-Up Question"] || "No Follow-up Available"}
                                                        </Typography>
                                                        {expandedItems[key] && (
                                                            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                                                                {inconsistency?.Summary || "No Summary Available"}
                                                            </Typography>
                                                        )}
                                                        <Button size="small" onClick={() => toggleDetails(key)} sx={{ textTransform: "none" }}>
                                                            {expandedItems[key] ? "Hide details" : "Show more detail"}
                                                        </Button>
                                                    </Box>
                                                );
                                            })
                                        ) : null}
                                    </CardContent>
                                </Card>
                            ))}
                        </Box>

                    </DashboardLayoutCard>


                </Box >
            }
        </DocumentNavbar >
    )
}

export default CaseHistory 
