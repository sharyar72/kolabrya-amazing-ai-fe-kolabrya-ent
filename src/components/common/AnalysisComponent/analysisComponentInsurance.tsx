import { Box, CircularProgress, Input, Stack, Switch, Tooltip, Typography } from "@mui/material";
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ReactMarkdown from 'react-markdown';
import React, { RefObject, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useAppSelector } from "store/store-hooks";
import ProgressBar from "../progressBar";
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AudioRecorder from "components/voice-recorder";
import { handleKeyPress, projectName } from "utils/functions";
import TextTyper from "../TextTyper/text-typer";
import UserInput from "components/userInput/userInput";
import rehypeRaw from "rehype-raw";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, IBorderOptions, BorderStyle } from 'docx';
import colors from "styles/color";

// --- Interface Definition (unchanged) ---
interface AnalysisComponentInsuranceProps {
    name: string;
    deleteChat: () => void;
    chatContainerRef: RefObject<HTMLDivElement | null>;
    chatData: any;
    loadingRef: RefObject<HTMLDivElement | null>;
    buttonDisable: boolean;
    resetTrigger: boolean;
    showResponse?: (data: any) => void;
    gettingText: (e: any) => void;
    triggerChanging: () => void;
    continousText: string;
    onSubmit: () => void;
    sendingResponse?: (promptQuestion?: any, requestUuid?: string) => void;
    question: string;
    concate_step: boolean;
    settingRecordQuestion?: (value: string) => void
    caidiLoading?: boolean;
    isLoading?: boolean;
    text?: string;
    errorMessage?: string;
    textFormatting?: boolean;
    streamingText?: boolean;
    activeTab?: string;
    reportComponent?: string;
    settingCitation?: (e: string) => void;
    citationText?: string;
    citationEnabling?: Boolean;
    postCitation?: () => void;
    caseName?: string;
}


const AnalysisComponentInsurance: React.FC<AnalysisComponentInsuranceProps> = ({ caseName, postCitation, citationEnabling, settingCitation, citationText, reportComponent, activeTab, sendingResponse, streamingText, errorMessage, textFormatting, caidiLoading, text, isLoading, showResponse, name, deleteChat, chatContainerRef, chatData, loadingRef, buttonDisable, resetTrigger, triggerChanging, continousText, onSubmit, question, concate_step, gettingText, settingRecordQuestion }) => {
    const { email: userName, deleteChatLoader } = useAppSelector(
        (state) => state?.userReducer?.value
    );
    const { libraryCase: libraryName, audioCase: audioName, transcript } = useAppSelector(state => state.files);
    const cite = import.meta.env.VITE_CITATION_BUTTON;

    // --- Hooks (largely unchanged) ---
    useEffect(() => {
        if (chatContainerRef.current) {
            const twentyVhInPx = window.innerHeight * 0.2;
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight - twentyVhInPx;
        }

    }, [chatData]);

    useEffect(() => {
        const checkSelection = () => {
            if (activeTab === "file-analysis") {
                const selection = window.getSelection();
                const boxes = document.querySelectorAll(".text-box");
                let selectedText = "";

                boxes.forEach((box) => {
                    if (selection?.anchorNode instanceof Node && box.contains(selection.anchorNode)) {
                        selectedText = selection.toString().trim() || "";
                    }
                });

                if (settingCitation) {
                    const currentCitation = ""; // Replace with actual state or prop
                    if (selectedText.length > 0 && selectedText !== currentCitation) {
                        settingCitation(selectedText);
                    } else if (selectedText.length === 0) {
                        settingCitation("");
                    }
                }
            }
        };
        const intervalId = setInterval(checkSelection, 500);
        return () => clearInterval(intervalId);
    }, [activeTab, settingCitation]);

    // --- Helper Functions (unchanged) ---
    const citationSending = () => {
        if (libraryName?.length || transcript?.length || audioName?.length) {
            if (sendingResponse) {
                sendingResponse()
            }
        } else {
            toast.error("Kindly Attach a File")
        }
    }

    const handleDownload = async (markdownText: string) => {
        try {
            const lines = markdownText.split('\n');
            const docxContent = [];

            for (const line of lines) {
                if (line.startsWith('# ')) {
                    docxContent.push(new Paragraph({
                        children: [new TextRun({ text: line.substring(2), bold: true })],
                        heading: HeadingLevel.HEADING_1,
                    }));
                } else if (line.startsWith('## ')) {
                    docxContent.push(new Paragraph({
                        children: [new TextRun({ text: line.substring(3), bold: true })],
                        heading: HeadingLevel.HEADING_2,
                    }));
                } else if (line.startsWith('### ')) {
                    docxContent.push(new Paragraph({
                        children: [new TextRun({ text: line.substring(4), bold: true })],
                        heading: HeadingLevel.HEADING_3,
                    }));
                } else if (line.startsWith('- ')) {
                    docxContent.push(new Paragraph({
                        children: [new TextRun(line.substring(2))],
                        bullet: { level: 0 },
                    }));
                } else if (/^\d+\.\s/.test(line)) {
                    docxContent.push(new Paragraph({
                        children: [new TextRun(line.replace(/^\d+\.\s/, ''))],
                        numbering: { reference: 'my-numbered-list', level: 0 },
                    }));
                } else if (line.startsWith('---')) {
                    const border: IBorderOptions = {
                        color: '000000',
                        space: 1,
                        size: 6,
                        style: BorderStyle.SINGLE,
                    };
                    docxContent.push(new Paragraph({
                        children: [new TextRun({ text: ' ', break: 1 })],
                        border: { bottom: border },
                    }));
                } else {
                    const paragraph = new Paragraph({
                        children: parseInlineFormatting(line),
                    });
                    docxContent.push(paragraph);
                }
            }

            const doc = new Document({
                sections: [{ children: docxContent }],
                numbering: {
                    config: [{
                        reference: 'my-numbered-list',
                        levels: [{
                            level: 0,
                            format: 'decimal',
                            text: '%1.',
                            alignment: 'left'
                        }]
                    }]
                }
            });

            const blob = await Packer.toBlob(doc);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'download.docx';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

        } catch (error) {
            console.error("Error generating or downloading DOCX:", error);
            toast.error("Failed to download the document.");
        }
    };

    const handleCopy = (response: string, event: React.MouseEvent) => {
        const target = event.currentTarget as HTMLElement;

        // Search upwards for the nearest container that contains a .text-box
        let current: HTMLElement | null = target;
        let textBox = null;
        while (current && !textBox) {
            textBox = current.querySelector('.text-box');
            if (textBox) break;
            current = current.parentElement;
        }

        const htmlContent = textBox?.innerHTML || "";

        navigator.clipboard.write([
            new ClipboardItem({
                "text/html": new Blob([htmlContent], { type: "text/html" }),
                "text/plain": new Blob([response.replace(/\\\n/g, "\n")], { type: "text/plain" })
            })
        ])
            .then(() => toast.success("Formatted content copied!"))
            .catch((err) => {
                console.error("Copy failed", err);
                navigator.clipboard.writeText(response.replace(/\\\n/g, "\n"));
                toast.success("Content copied as plain text");
            });
    };

    function parseInlineFormatting(text: string) {
        const elements = [];
        let currentText = "";
        let isBold = false;
        let isItalic = false;

        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            if (char === '*' && text[i + 1] === '*') {
                if (currentText) {
                    elements.push(new TextRun({ text: currentText, bold: isBold, italics: isItalic }));
                    currentText = "";
                }
                isBold = !isBold;
                i++;
            } else if (char === '_' && text[i + 1] === '_') {
                if (currentText) {
                    elements.push(new TextRun({ text: currentText, bold: isBold, italics: isItalic }));
                    currentText = "";
                }
                isItalic = !isItalic;
                i++;
            } else if (char === '^') {
                if (currentText) {
                    elements.push(new TextRun({ text: currentText, bold: isBold, italics: isItalic }));
                    currentText = "";
                }
                let j = i + 1;
                while (j < text.length && text[j] !== '^') {
                    currentText += text[j];
                    j++;
                }
                elements.push(new TextRun({ text: currentText, superScript: true, bold: isBold, italics: isItalic }));
                currentText = "";
                i = j;
            } else if (char === '`') {
                if (currentText) {
                    elements.push(new TextRun({ text: currentText, bold: isBold, italics: isItalic }));
                    currentText = "";
                }
                let j = i + 1;
                while (j < text.length && text[j] !== '`') {
                    currentText += text[j];
                    j++;
                }
                elements.push(new TextRun({
                    text: currentText, bold: isBold, italics: isItalic, font: { name: "Courier New" },
                }));
                currentText = "";
                i = j;
            } else {
                currentText += char;
            }
        }
        if (currentText) {
            elements.push(new TextRun({ text: currentText, bold: isBold, italics: isItalic }));
        }
        return elements;
    }

    // --- Style for Action Buttons ---
    const actionButtonStyles = "bg-[#0090FF] text-[14px] text-center text-white py-1 px-3 rounded-md cursor-pointer hover:bg-[#007ae5]";
    const disabledCitetButtonStyles = "bg-gray-500 text-[14px] text-center text-white py-1 px-3 rounded-md";


    // --- Render Method ---
    return (
        <Stack sx={{
            bgcolor: "#ffffff",
            borderRadius: "6px",
            boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
            height: "100%", // Make stack fill its container
        }}>
            {/* --- Header --- */}
            <Box sx={{
                bgcolor: colors.secondary,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                position: "sticky",
                width: "100%",
                top: 0,
                left: 0,
                padding: "15px",
                color: 'white',
                borderTopLeftRadius: "6px",
                borderTopRightRadius: "6px"
            }}>
                <Typography sx={{ fontSize: "18px", fontWeight: "bold", display: "flex", alignItems: "center", gap: 1 }}>
                    {name}
                    {caseName ? (
                        <Tooltip title={caseName}>
                            <span className='cursor-pointer font-normal'>
                                {`> ${caseName.length > 20 ? `${caseName.slice(0, 15)}...` : caseName}`}
                            </span>
                        </Tooltip>
                    ) : libraryName[0]?.caseName ? (
                        <Tooltip title={libraryName[0].caseName}>
                            <span className='cursor-pointer font-normal'>
                                {`> ${libraryName[0].caseName.length > 20 ? `${libraryName[0].caseName.slice(0, 15)}...` : libraryName[0].caseName}`}
                            </span>
                        </Tooltip>
                    ) : ''}
                </Typography>
                <Tooltip title="Clear Chat">
                    <RestartAltIcon onClick={deleteChat} fontSize="medium" sx={{ cursor: "pointer", color: "white" }} />
                </Tooltip>
            </Box>

            {/* --- Main Content Area --- */}
            {deleteChatLoader ? (
                <Box sx={{ flexGrow: 1, display: "flex", justifyContent: "center", alignItems: "center" }}>
                    <CircularProgress size={80} />
                </Box>
            ) : (
                <Box ref={chatContainerRef} sx={{
                    height: concate_step ? "63vh" : "70vh", // Reduced height
                    overflowY: "auto",
                    p: "15px 25px"
                }}>
                    {chatData?.length > 0 && chatData.map((data: any, index: number) => {
                        const answerText = data?.answer || data?.response;
                        return (
                            <div className="mb-4" key={data.id || index}>
                                {/* --- User's Question --- */}
                                <Box sx={{ p: 2, bgcolor: "#F0F2F5", borderRadius: "8px" }}>
                                    <Typography component="span" sx={{ color: "#0A5FFF", fontWeight: "600", textTransform: "capitalize" }}>
                                        {userName?.split("@")[0] || "You"}
                                    </Typography>
                                    <Typography fontWeight="500" mt={1}>
                                        {data?.userQuery || data?.question}
                                    </Typography>
                                </Box>

                                {/* --- AI's Response --- */}
                                <Box sx={{ p: 2, bgcolor: "#EEF4FF", borderRadius: "8px", mt: 1 }}>
                                    <Typography component="span" sx={{ color: "#000", fontWeight: "600" }}>
                                        {projectName}
                                    </Typography>
                                    <Box className="text-box mt-2" style={{ userSelect: 'text' }}>
                                        {streamingText && index === chatData.length - 1 ? (
                                            <TextTyper text={answerText} interval={1} chatContainerRef={chatContainerRef} />
                                        ) : (
                                            data?.visuals || (reportComponent && reportComponent === "create-report") ? (
                                                <ReactMarkdown rehypePlugins={[rehypeRaw]} className="prose">
                                                    {answerText}
                                                </ReactMarkdown>
                                            ) : (
                                                <UserInput userInput={`${answerText}`} />
                                            )
                                        )}
                                    </Box>
                                    <Stack direction="row" spacing={1} justifyContent="flex-end" mt={2}>
                                        <button
                                            className={actionButtonStyles}
                                            onClick={(e) => handleCopy(answerText || "", e)}
                                        >
                                            Copy
                                        </button>
                                        <button
                                            onClick={() => handleDownload(answerText)}
                                            className={actionButtonStyles}
                                        >
                                            Download
                                        </button>
                                    </Stack>
                                    {/* --- Action Buttons --- */}
                                    {((data?.visuals && activeTab === "file-analysis") || (data?.caseDetails?.length && activeTab !== "case-visualizer")) && (
                                        <Stack direction="row" spacing={1} justifyContent="flex-end" mt={2}>
                                            {data?.visuals && activeTab === "file-analysis" && (
                                                <Tooltip title="Highlight text, then click 'Cite' to see the original file and source.">
                                                    <button
                                                        onClick={citationSending}
                                                        className={buttonDisable || !citationText ? disabledCitetButtonStyles : actionButtonStyles}
                                                        disabled={buttonDisable || !citationText}
                                                    >
                                                        Cite
                                                    </button>
                                                </Tooltip>
                                            )}
                                            {/* {activeTab !== "case-visualizer" && (
                                               
                                            )} */}
                                            {data?.caseDetails?.length && activeTab !== "case-visualizer" && (
                                                <button onClick={() => showResponse?.(data)} className={actionButtonStyles}>
                                                    Save
                                                </button>
                                            )}
                                            {data?.visuals && activeTab !== "case-visualizer" && (
                                                <>
                                                    <button
                                                        onClick={() => sendingResponse?.(undefined, data?.requestUuid)}
                                                        className={actionButtonStyles}
                                                    >
                                                        Generate Visuals
                                                    </button>
                                                    <button
                                                        onClick={() => handleDownload(answerText)}
                                                        className={actionButtonStyles}
                                                    >
                                                        Download
                                                    </button>
                                                </>
                                            )}
                                        </Stack>
                                    )}
                                </Box>
                            </div>
                        );
                    })}

                    {errorMessage && <p className="text-red-600 text-sm m-3">{errorMessage}</p>}

                    {buttonDisable && (
                        <Box ref={loadingRef} sx={{ py: 2 }}>
                            <Typography sx={{ fontSize: 16, color: 'black', mb: 1 }}>
                                {textFormatting ? `${projectName} is analyzing requests…` : `${projectName} is analyzing files and requests…`}
                            </Typography>
                            <ProgressBar triggerFalse={triggerChanging} resetTrigger={resetTrigger} />
                        </Box>
                    )}
                </Box>
            )}

            {/* --- Input Area --- */}
            {(concate_step && activeTab !== "text-enhancement") && (
                <Box sx={{ p: 2, mt: "auto", borderTop: "1px solid #e0e0e0" }}>
                    <Input
                        placeholder="Provide additional instructions to improve the result..."
                        disabled={buttonDisable || !!question || !!citationText}
                        sx={{ border: "2px solid #0090FF", borderRadius: '8px', p: 1 }}
                        multiline
                        maxRows={5}
                        value={continousText}
                        onKeyPress={(e) => handleKeyPress(e, onSubmit)}
                        onChange={(e) => gettingText(e)}
                        disableUnderline
                        fullWidth
                        endAdornment={
                            <Stack direction="row" spacing={1.5} alignItems="center">
                                {settingRecordQuestion && (
                                    <AudioRecorder
                                        buttonDisable={buttonDisable || !!caidiLoading}
                                        settingRecordQuestion={settingRecordQuestion}
                                    />
                                )}
                                <ArrowForwardIcon
                                    onClick={() => !buttonDisable && !caidiLoading && onSubmit()}
                                    fontSize="medium"
                                    sx={{
                                        color: buttonDisable || caidiLoading ? "#B0BEC5" : "#0090FF",
                                        cursor: buttonDisable || caidiLoading ? "not-allowed" : "pointer",
                                    }}
                                />
                            </Stack>
                        }
                    />
                </Box>
            )}
        </Stack>
    );
}

export default AnalysisComponentInsurance;