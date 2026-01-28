// src/components/AnalysisView.tsx
import { Box, Button, FormControl, FormControlLabel, Radio, RadioGroup, Tooltip, Typography, TextField, IconButton, Menu, MenuItem, CircularProgress } from "@mui/material";
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import CloseIcon from '@mui/icons-material/Close';
import { IoIosArrowUp } from "react-icons/io";
import { FaArrowRight } from "react-icons/fa";
import React, { useEffect, useState, useRef, useCallback } from "react";
import { useParams } from "react-router-dom";
import { HttpService } from "services/httpservice"; // Ensure this path is correct
import { RoomService } from "services/roomservice"; // Assuming RoomService is in this path

// Interface for a file object
interface fileArray {
    fileName: string;
    fileUuid: string;
}

// Interface for chat prompt options
interface ChatPrompt {
    label: string;
    value: string;
}

// Props interface for AnalysisView component
interface AnalysisViewProps {
    id: string; // Case ID from router params
}

// Helper function to introduce a delay
const waitForDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const AnalysisView: React.FC<AnalysisViewProps> = ({ id }) => {
    // --- STATE MANAGEMENT ---
    const [question, setQuestion] = useState("");
    const [selectedFiles, setSelectedFiles] = useState<fileArray[]>([]);
    const [chatData, setChatData] = useState<any[]>([]);
    const [buttonDisable, setButtonDisable] = useState(false);
    const [selectedValue, setSelectedValue] = useState('');
    const [caseName, setCaseName] = useState("");
    const [caseFiles, setCaseFiles] = useState<fileArray[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    // --- DYNAMIC CHAT PROMPTS ---
    const [defaultChatPrompts, setDefaultChatPrompts] = useState<ChatPrompt[]>([]);

    // --- POLLING AND RETRY STATES ---
    const [analysisJobId, setAnalysisJobId] = useState<string | null>(null);
    const isCancelledRef = useRef(false);

    // --- UTILITY FUNCTIONS ---
    const scrollToBottom = useCallback(() => {
        // Delay scroll to allow DOM to update
        setTimeout(() => {
            const chatContainer = document.getElementById('chat-output-container');
            if (chatContainer) {
                chatContainer.scrollTop = chatContainer.scrollHeight;
            }
        }, 100);
    }, []);

    // --- EFFECTS ---
    useEffect(() => {
        if (!id) {
            setError("Case ID not found.");
            setIsLoading(false);
            return;
        }

        const fetchInitialData = async () => {
            setIsLoading(true);
            try {
                // Fetch case details
                const caseResponse = await HttpService.CoreApiGet(`inc-case/get-case/${id}`);
                setCaseFiles(caseResponse?.data?.body?.[0]?.caseFiles || []);
                setCaseName(caseResponse?.data?.body?.[0]?.caseName || "Unnamed Case");

                // Fetch dynamic chat prompts (no longer depends on activeTab)
                const promptsResponse = await RoomService.GetChatPrompts("file-analysis");
                const prompts = JSON.parse(promptsResponse.data.body[0].prompt);
                const formattedPrompts = Object.entries(prompts).map(([label, value]) => ({ label, value: String(value) }));
                setDefaultChatPrompts(prompts);

            } catch (err) {
                console.error("Failed to fetch initial data:", err);
                setError("Failed to load case details or chat prompts.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchInitialData();

        return () => {
            isCancelledRef.current = true; // Signal cancellation on unmount
        };
    }, [id]);

    // --- POLLING LOGIC ---
    const pollAnalysisStatus = useCallback(async (jobId: string, initialPrompt: string) => {
        if (isCancelledRef.current) {
            console.log("Polling cancelled.");
            setButtonDisable(false);
            return;
        }

        try {
            // Initial 15-second wait before the first status check
            await waitForDelay(15000);

            let statusData;
            let retries = 0;
            const maxRetries = 5; // Example max retries

            // Loop for polling
            while (retries < maxRetries) {
                if (isCancelledRef.current) return;

                const statusResponse = await HttpService.CoreApiGet(`analysis/${jobId}`);
                statusData = statusResponse?.data?.body;

                if (statusData?.status === 1) { // Completed successfully
                    const aiResponse = statusData.result?.answer || "Analysis completed successfully.";
                    // Set both user prompt and AI response at the very end
                    setChatData(prev => [...prev, { type: 'user', text: initialPrompt }, { type: 'ai', text: aiResponse }]);
                    setButtonDisable(false);
                    setAnalysisJobId(null);
                    scrollToBottom();
                    return; // Exit polling loop
                }

                if (statusData?.status === 2) { // Failed state
                    throw new Error(statusData?.message || "Analysis failed.");
                }

                // If status is 0 (pending), wait and continue loop
                retries++;
                await waitForDelay(10000); // Wait 10 seconds between polls
            }

            // If loop finishes without completion, it's a timeout
            throw new Error("Analysis is taking longer than expected. Please try again later.");

        } catch (pollError: any) {
            console.error("Error during polling:", pollError);
            const errorMessage = pollError.message || "An error occurred while checking the analysis status.";
            // Set user prompt and the error message
            setChatData(prev => [...prev, { type: 'user', text: initialPrompt }, { type: 'ai', text: errorMessage, isError: true }]);
            setButtonDisable(false);
            setAnalysisJobId(null);
            scrollToBottom();
        }
    }, [scrollToBottom]);

    // --- EVENT HANDLERS ---
    const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        if (caseFiles.length > 0) setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => setAnchorEl(null);

    const handleSelectFile = (file: fileArray) => {
        const isSelected = selectedFiles.some(f => f.fileUuid === file.fileUuid);
        setSelectedFiles(isSelected ? selectedFiles.filter(f => f.fileUuid !== file.fileUuid) : [...selectedFiles, file]);
    };

    const handleSendResponse = async () => {
        if (buttonDisable || !selectedFiles.length || (!question.trim() && !selectedValue)) {
            return;
        }

        setButtonDisable(true);
        isCancelledRef.current = false;

        const selectedOption = defaultChatPrompts.find(p => p.value === selectedValue);
        const combinedPrompt = [question.trim(), selectedOption?.label].filter(Boolean).join('\n').trim();

        // Clear inputs immediately
        setQuestion("");
        setSelectedValue('');

        try {
            const payload = {
                "kolabryaType": 1,
                "caseData": { "caseName": caseName, "caseUuid": id, "caseDetails": selectedFiles },
                "userQuery": combinedPrompt
            };

            const response = await HttpService.CoreApiPost('analysis/generate', payload);
            const newJobId = response?.data?.body?.requestId;

            if (newJobId) {
                setAnalysisJobId(newJobId);
                // Start polling without adding any message to the chat yet
                await pollAnalysisStatus(newJobId, combinedPrompt);
            } else {
                throw new Error("Failed to get a valid job ID from the server.");
            }
        } catch (apiError: any) {
            console.error("Analysis request failed:", apiError);
            const errorMessage = apiError.response?.data?.message || "Failed to submit analysis request.";
            // If the initial request fails, show the user's prompt and the error
            setChatData(prev => [...prev, { type: 'user', text: combinedPrompt }, { type: 'ai', text: errorMessage, isError: true }]);
            setButtonDisable(false);
            scrollToBottom();
        }
    };

    // --- RENDER LOGIC ---
    if (isLoading) return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <CircularProgress />
            <Typography sx={{ ml: 2 }}>Loading case details...</Typography>
        </Box>
    );
    if (error) return (
        <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography color="error" variant="h6">{error}</Typography>
        </Box>
    );

    return (
        <Box className='grid grid-cols-3 gap-2'>
            {/* Left Panel: File Selection and Input */}
            <Box sx={{ bgcolor: 'white', borderRadius: 2, p: 3, border: '1px solid #e0e0e0', display: 'flex', flexDirection: 'column' }}>
                <Typography align="center" fontWeight="bold" variant="h6" mb={2}>Select files from "{caseName}"</Typography>
                <Box sx={{ textAlign: 'center', mb: 2 }}>
                    <Button variant="contained" startIcon={<FileUploadOutlinedIcon />} sx={{ bgcolor: "#0090FF", '&:hover': { bgcolor: "#0077D1" } }} onClick={handleMenuClick}>
                        Select File(s) ({selectedFiles.length}/{caseFiles.length})
                    </Button>
                    <Menu anchorEl={anchorEl} open={open} onClose={handleMenuClose}>
                        {caseFiles.length > 0 ? caseFiles.map((file) => (
                            <MenuItem key={file.fileUuid} onClick={() => handleSelectFile(file)} selected={selectedFiles.some(f => f.fileUuid === file.fileUuid)}>
                                {file.fileName}
                            </MenuItem>
                        )) : <MenuItem disabled>No files available</MenuItem>}
                    </Menu>
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2, minHeight: '40px' }}>
                    {selectedFiles.map((file) => (
                        <Tooltip title={file.fileName} key={file.fileUuid}>
                            <div className='bg-[#e6f4ff] p-1 items-center border-[#0090FF] rounded-md border flex'>
                                <span className='text-[12px]'>{file.fileName.length > 20 ? `${file.fileName.slice(0, 15)}...` : file.fileName}</span>
                                <CloseIcon sx={{ fontSize: "12px", color: '#0090FF', ml: '4px', cursor: 'pointer' }} onClick={() => handleSelectFile(file)} />
                            </div>
                        </Tooltip>
                    ))}
                </Box>
                <textarea
                    disabled={buttonDisable}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    rows={8}
                    className="w-full outline-none rounded-md p-2 border border-gray-300 focus:border-[#0090FF] resize-none"
                    placeholder="Type your questions and instructions..."
                />
                <Box mt={2}>
                    <Typography fontWeight={600}>You can also select different options:</Typography>
                    <FormControl sx={{ mt: 1 }} disabled={buttonDisable}>
                        <RadioGroup value={selectedValue} onChange={(e) => setSelectedValue(e.target.value)}>
                            {defaultChatPrompts.map((option) => (
                                <FormControlLabel key={option.value} value={option.value} control={<Radio size="small" />} label={option.label} />
                            ))}
                        </RadioGroup>
                    </FormControl>
                </Box>
                  <Box sx={{ display: 'flex', alignItems: 'end' }}>
                <button onClick={handleSendResponse} disabled={buttonDisable || selectedFiles.length === 0 || (!question.trim() && !selectedValue)} style={{ background: (buttonDisable || selectedFiles.length === 0 || (!question.trim() && !selectedValue)) ? '#ccc' : '#0090FF', color: 'white', border: 'none', borderRadius: '50%', width: '48px', height: '48px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0px 2px 5px rgba(0,0,0,0.2)' }}>
                    {buttonDisable ? <CircularProgress size={24} color="inherit" /> : <FaArrowRight size={20} />}
                </button>
            </Box>

            </Box>

            {/* Middle Button: Send Action */}
          
            {/* Right Panel: Chat Output */}
            <Box className='col-span-2' sx={{ flex: 1, bgcolor: 'white', borderRadius: 2, p: 3, border: '1px solid #e0e0e0', display: 'flex', flexDirection: 'column' }}>
                <Typography variant="h6" fontWeight="bold" mb={2}>Kolabrya's Output</Typography>
                <Box id="chat-output-container" sx={{ flexGrow: 1, my: 2, p: 2, bgcolor: '#f9f9f9', borderRadius: 1, overflowY: 'auto' }}>
                    {chatData.length === 0 && !buttonDisable ? (
                        <Typography color="text.secondary" sx={{ textAlign: 'center', mt: 'auto', mb: 'auto' }}>
                            Start by selecting files and asking a question.
                        </Typography>
                    ) : (
                        chatData.map((message, index) => (
                            <Box key={index} sx={{ mb: 2 }}>
                                <Typography sx={{ fontWeight: 'bold', color: message.type === 'user' ? '#0077D1' : '#333' }}>
                                    {message.type === 'user' ? 'You:' : 'Kolabrya:'}
                                </Typography>
                                <Typography sx={{ whiteSpace: 'pre-wrap', color: message.isError ? 'red' : 'inherit' }}>
                                    {message.text}
                                </Typography>
                            </Box>
                        ))
                    )}
                    {/* General loading indicator while polling */}
                    {buttonDisable && (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 2 }}>
                             <CircularProgress size={20} />
                             <Typography sx={{ ml: 1, color: 'text.secondary' }}>Analyzing...</Typography>
                        </Box>
                    )}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
                    <TextField fullWidth variant="outlined" placeholder="Type your follow-up question here..." size="small" disabled={buttonDisable} />
                    <IconButton sx={{ bgcolor: '#0090FF', color: 'white', '&:hover': { bgcolor: '#0077D1' } }} disabled={buttonDisable}>
                        <IoIosArrowUp />
                    </IconButton>
                </Box>
            </Box>
        </Box>
    );
}

export default AnalysisView;