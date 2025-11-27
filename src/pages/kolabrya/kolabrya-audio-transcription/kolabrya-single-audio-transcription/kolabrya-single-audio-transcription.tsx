import { Layout } from 'pages/kolabrya/componenent/layout'
import { Box, Button, Switch, Typography, TextField, FormControlLabel, Radio, FormControl, RadioGroup } from '@mui/material';
import { useNavigate, useParams } from '@reach/router';
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards';
import CommonModal from 'components/common/Modal/common-modal';
import UserInput from 'components/userInput/userInput';
import React, { useEffect, useState } from 'react';
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import ReactQuill from 'react-quill';
import { HttpService } from 'services/httpservice';
import { RoomService } from 'services/roomservice';
import { FaArrowLeftLong } from 'react-icons/fa6';

const KolabryaAudioSingleTranscription = () => {
    const [editMode, setEditMode] = useState(false);
    const [loading, setLoading] = useState(false);
    const [editValue, setEditValue] = useState<any>('');
    const [showDropDown, setShowDropdown] = useState(true)
    const [transcriptData, setTranscriptData] = useState<any>();
    const [subscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
    const [editLoading, setEditLoading] = useState(false);
    const { requestUuid } = useParams();
    const navigate = useNavigate();
    const [url, setUrl] = useState("")
    const [defaulyChatPrompts, setdefaulyChatPrompts] = useState<any[]>([])
    // Find & Replace State
    const [findText, setFindText] = useState('');
    const [replaceText, setReplaceText] = useState('');
    const [findCount, setFindCount] = useState(0);
    const [replaceCount, setReplaceCount] = useState(0);
    const getPromptData = () => {
        RoomService.GetPrompts().then((response) => {

            console.log(JSON.parse(response.data.body[0].prompt));

            setdefaulyChatPrompts(JSON.parse(response.data.body[0].prompt))
        }).catch((err) => {

        });
    }

    useEffect(() => {
        getPromptData()
    }, [])
    const getAudioData = async () => {
        try {
            setLoading(true);
            const response = await HttpService.CoreApiGet(`voice/get/${requestUuid}`);
            setTranscriptData(response?.data?.body[0]);
            setLoading(false);
        } catch (error: any) {
            setLoading(false);
        }
    };

    useEffect(() => {
        getAudioData();
    }, []);

    useEffect(() => {
        if (editMode) {
            setEditValue(transcriptData?.transcript || '');
        }
    }, [editMode, transcriptData]);

    const updateTranscript = async () => {
        try {
            setEditLoading(true);
            await HttpService.CoreApiPost('voice/edit', {
                requestUuid,
                transcript: editValue
            });
            setEditLoading(false);
            getAudioData();
            setEditMode(false);
        } catch (error: any) {
            setEditLoading(false);
        }
    };

    const downloadTranscript = async () => {
        try {
            const response = await HttpService.CoreApiGet(`voice/download-transcript/${requestUuid}`);
            const { data } = response;
            navigate(`${process.env.REACT_APP_CORE_BASE_VIDEO_URL}/speech-to-text/${data?.body?.botId}/${data?.body?.fileName}`);
        } catch (error: any) { }
    };

    // Find Function
    const handleFind = () => {
        if (!findText.trim()) {
            setFindCount(0);
            return;
        }

        const regex = new RegExp(findText, 'gi');
        const matches = editValue.match(regex);
        setFindCount(matches ? matches.length : 0);
    };

    // Replace Function
    const handleReplace = () => {
        if (!findText.trim()) {
            setReplaceCount(0);
            return;
        }

        const regex = new RegExp(findText, 'gi');
        const matches = editValue.match(regex);
        if (matches) {
            const updatedText = editValue.replaceAll(findText, replaceText);
            setEditValue(updatedText);
            setReplaceCount(matches.length);
            setFindCount(0)
            setFindText('')
            setReplaceText('')
            setReplaceCount(0)
        } else {
            setReplaceCount(0);
        }
    };

    useEffect(() => {
        if (transcriptData) {
            setUrl(transcriptData?.url)
        }
    }, [transcriptData])
    // console.log({ url });
    return (
        <Layout>
            <div className="flex flex-col flex-1  overflow-y-auto p-8">
                <Box className="h-full">
                    {/* Left Section - Audio Transcript */}
                    <Box className="">
                        <FaArrowLeftLong
                            onClick={() => navigate(-1)}
                            className=" text-2xl cursor-pointer ml-2 text-white "
                        />
                        {/* <DashboardLayoutCard caseLibrary={true} padding={10} height={80} title="Audio Transcript"> */}
                        <Box className="p-4">


                            {/* Edit & Download Buttons */}
                            <Box className="flex justify-between items-center mb-2">
                                <Box className="flex items-center gap-2">
                                    <Typography className='text-white'>Edit</Typography>
                                    <Switch
                                        disabled={editLoading}
                                        checked={editMode}
                                        onChange={() => setEditMode(!editMode)}
                                        sx={{
                                            '& .MuiSwitch-switchBase.Mui-checked': {
                                                color: '#fff',
                                            },
                                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                                backgroundColor: '#444',
                                            },
                                            '& .MuiSwitch-track': {
                                                backgroundColor: '#777',
                                            }
                                        }}
                                    />
                                </Box>
                                <Box sx={{ display: "flex", gap: 1 }}>
                                    <Button onClick={updateTranscript} size='small' variant="contained" disabled={!editMode || editLoading}>
                                        {editLoading ? "Saving" : "Save"}
                                    </Button>
                                    <Button onClick={downloadTranscript} disabled={editLoading} variant="contained" size="small">
                                        Download Transcript
                                    </Button>
                                </Box>
                            </Box>

                            {/* Transcript Box with Find & Replace */}
                            <Box className="border p-3 rounded-md h-[70vh] overflow-y-auto bg-gray-100">
                                <div className="">
                                    {url?.length ? <audio controls>
                                        <source className="bg-white" src={url} type="audio/mp3" />
                                        <source className="bg-white" src={url} type="audio/x-m4a" />
                                        <source className="bg-white" src={url.replace('.m4a', '.mp4')} type="audio/mp4" />
                                        <source className="bg-white" src={transcriptData?.url} type="audio/mpeg" />
                                        <source className="bg-white" src={url.replace('.m4a', '.ogg')} type="audio/ogg" />
                                        Your browser does not support the audio element.
                                    </audio> : null}
                                </div>


                                {loading ? (
                                    <p className='text-xl font-semibold'>Loading....</p>
                                ) : editMode ? (
                                    <>

                                        <div className="flex flex-col gap-2 mt-4 p-2 border rounded-md bg-white">
                                            <TextField
                                                label="Find Text"
                                                variant="outlined"
                                                fullWidth
                                                value={findText}
                                                onChange={(e) => setFindText(e.target.value)}
                                            />
                                            <TextField
                                                label="Replace With"
                                                variant="outlined"
                                                fullWidth
                                                value={replaceText}
                                                onChange={(e) => setReplaceText(e.target.value)}
                                            />

                                            <Box className="flex gap-2">
                                                <Button onClick={handleFind} variant="outlined">Find</Button>
                                                <Button onClick={handleReplace} variant="contained" color="primary">Replace</Button>
                                            </Box>

                                            {/* Show Find & Replace Counts */}
                                            <Box className="flex gap-4 mt-2">
                                                <Typography variant="body2">
                                                    Found: <strong>{findCount}</strong>
                                                </Typography>
                                                <Typography variant="body2">
                                                    Replaced: <strong>{replaceCount}</strong>
                                                </Typography>
                                            </Box>
                                        </div>
                                        <ReactQuill
                                            theme="snow"
                                            value={editValue}
                                            onChange={setEditValue}
                                            className="mt-3 mb-5 w-full h-full rounded-md"
                                        />

                                        {/* Find & Replace Section */}

                                    </>
                                ) : (
                                    <UserInput userInput={transcriptData?.transcript} />
                                )}
                            </Box>
                            {/* <Box sx={{ display: "flex", mt: 2, justifyContent: "space-between" }}>
                                <Typography fontWeight={600}>
                                    You can also select different options and ask Kolabrya to:
                                </Typography>
                                <Box>
                                    {showDropDown ? (
                                        <IoIosArrowUp onClick={() => setShowDropdown(false)} size={'18px'} className="mt-2 cursor-pointer" />
                                    ) : (
                                        <IoIosArrowDown onClick={() => setShowDropdown(true)} size={'18px'} className="mt-2 cursor-pointer" />
                                    )}
                                </Box>
                            </Box> */}

                            {/* Generate Summary Button */}
                            {/* {showDropDown && (
                                <FormControl sx={{ mt: 2, height: "150px", overflowY: "scroll" }}>
                                    <RadioGroup
                                        aria-labelledby="demo-radio-buttons-group-label"
                                        name="radio-buttons-group"
                                        // value={selectedValue}
                                        onChange={(e) => setSubscriptionModalOpen(true)}
                                    >
                                        {defaulyChatPrompts.map((option, index) => (
                                            <div className="flex items-center mt-3" key={index}>
                                                <FormControlLabel
                                                    // onClick={handleDoubleClick}
                                                    sx={{ fontWeight: 500, display: "flex" }}
                                                    value={option.detail}
                                                    control={<Radio />}
                                                    label={option.prompt}
                                                />
                                            </div>
                                        ))}
                                    </RadioGroup>
                                </FormControl>
                            )} */}
                        </Box>
                        {/* </DashboardLayoutCard> */}
                    </Box>



                </Box>
            </div>
        </Layout>
    )
}

export default KolabryaAudioSingleTranscription
