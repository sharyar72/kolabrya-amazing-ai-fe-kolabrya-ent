import {
    Box, Button, CircularProgress, Divider, FormControl, FormControlLabel, Radio, RadioGroup, Typography,
} from "@mui/material";
import { FaArrowRight } from "react-icons/fa";
import { useState } from "react";
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import ReactMarkdown from 'react-markdown';

interface promptItem {
    prompt: string;
}

interface stateItem {
    state: string;
}

interface AnalysisComponentProps {
    settingStateName: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    settingQuestion: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    stateName: string;
    buttonDisable: boolean;
    question: string;
    statesName: stateItem[];
    stateLoading: boolean;
    defaulyChatPrompts: promptItem[];
    openUpload: () => void;
    handleChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    handleDoubleClick: () => void;
    filterList: any;
    setSuggestedPrompt: (userQuery: string) => void;
    continousText: string;
    selectedValue: string | null;
    improvePrompt: () => void;
}

const Analysis: React.FC<AnalysisComponentProps> = ({
    statesName,
    question,
    handleChange,
    stateName,
    settingStateName,
    buttonDisable,
    openUpload,
    handleDoubleClick,
    settingQuestion,
    defaulyChatPrompts,
    setSuggestedPrompt,
    stateLoading,
    filterList,
    continousText,
    selectedValue,
    improvePrompt,
}) => {
    const [promptText, setPromptText] = useState("");
    const [improveDisable, setImproveDisable] = useState(true);
    const [promptImproveLoading, setPromptImproveLoading] = useState(false);
    const [concateQuestion, setConcateQuestion] = useState<string | null>(null);

    return (
        <Box sx={{ padding: "15px" }}>
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                </Box>
            </Box>
            <Box>
                <p className="text-center font-semibold mt-5">Select your case files to be analyzed</p>
                <Button
                    onClick={openUpload}
                    sx={{
                        display: "block",
                        mx: "auto",
                        color: "#fff",
                        bgcolor: "#0090FF",
                        mt: 1,
                        mb: 1,
                        '&:hover': {
                            color: "#fff",
                            bgcolor: "#0090FF",
                        }
                    }}
                >
                    <FileUploadOutlinedIcon /> Select File(s)
                </Button>
            </Box>
            <Box
                sx={{
                    px: 1,
                    borderRadius: "6px",
                    mt: 1,
                    gap: 2,
                    display: "flex",
                    flexDirection: "column",
                    border: "1px solid #0090FF",
                    padding: 2,
                    position: 'relative',
                }}
            >
                <Box>
                    <div className="mt-2">
                        <textarea
                            disabled={buttonDisable || !!continousText}
                            value={question}
                            onChange={(e) => settingQuestion(e)}
                            name="question"
                            rows={5}
                            className="w-full outline-none rounded-md px-2 mt-1"
                            placeholder="Enter your questions and instruction to Kolabrya..."
                        ></textarea>
                        {filterList?.length ? (
                            <div className="border shadow-md absolute top-16 h-[100px] overflow-y-scroll z-5 w-[90%] p-1">
                                {filterList.map((e: any) => (
                                    <div
                                        key={e.userQuery}
                                        className="mt-1 hover:bg-[#EEF4FF] cursor-pointer p-1"
                                        onClick={() => setSuggestedPrompt(e.userQuery)}
                                    >
                                        <p>{e.userQuery}</p>
                                    </div>
                                ))}
                            </div>
                        ) : null}
                        <div className="flex justify-center mt-2">
                            <button
                                onClick={improvePrompt}
                                disabled={improveDisable}
                                type="button"
                                className={`m-2 text-white p-2 text-[12px] rounded-md ${improveDisable ? "cursor-not-allowed bg-[#0090FF]" : "cursor-pointer bg-[#0090FF]"}`}
                            >
                                {promptImproveLoading ? "Improving..." : "Tips to improve analysis result"}
                            </button>
                        </div>
                        <div className="bg-[#EEF4FF] p-2">
                            {promptImproveLoading ? (
                                <Box
                                    sx={{
                                        display: "flex",
                                        justifyContent: "center",
                                        width: "100%",
                                        padding: "16%",
                                    }}
                                >
                                    <CircularProgress size={50} />
                                </Box>
                            ) : (
                                <div>
                                    {!promptText ? (
                                        <p className="text-sm font-light">Tips to improve analysis result will appear here</p>
                                    ) : (
                                        <div>
                                            <ReactMarkdown>
                                                {promptText.replace(/\\n/g, "\n").replace("###", "h3")}
                                            </ReactMarkdown>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </Box>
                <Divider />
                <Box>
                    <Typography fontWeight={600}>
                        You can also select different options and ask Kolabrya to:
                    </Typography>
                    <FormControl sx={{ mt: 2 }} disabled={buttonDisable}>
                        <RadioGroup
                            aria-labelledby="demo-radio-buttons-group-label"
                            name="radio-buttons-group"
                            value={selectedValue}
                            onChange={handleChange}  // Handle change event
                        >
                            {defaulyChatPrompts?.map((option: promptItem, index: number) => (
                                <div className="flex items-center mt-3" key={index}>
                                    <FormControlLabel
                                        sx={{ fontWeight: 500, display: "flex" }}
                                        value={option.prompt}
                                        control={<Radio />}
                                        label={option.prompt}
                                        onDoubleClick={handleDoubleClick}  // Handle double-click event
                                    />
                                </div>
                            ))}
                        </RadioGroup>
                    </FormControl>
                </Box>
                {!buttonDisable ? (
                    <button type="submit" className="ms-auto">
                        <FaArrowRight className="h-[36px] w-[36px] me-1 text-[#0090FF]" />
                    </button>
                ) : null}
            </Box>
        </Box>
    );
};

export default Analysis;
