import { Box, CircularProgress, Input, Stack, Switch, Tooltip, Typography } from "@mui/material";
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ReactMarkdown from 'react-markdown';
import React, { RefObject, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import ProgressBar from "../progressBar";
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AudioRecorder from "components/voice-recorder";
import { handleKeyPress, projectName } from "utils/functions";
import TextTyper from "../TextTyper/text-typer";
import UserInput from "components/userInput/userInput";
import useTextSelection from "../text-selection/text-selection";
import rehypeRaw from "rehype-raw";
import colors from "styles/color";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, IBorderOptions, BorderStyle } from 'docx';
import { useSelector } from "react-redux";
import { setDocumentTextScrolling } from "store/slices/text-scrolling-slice";
interface AnalysisComponentProps {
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
    autoScrollToggle?: boolean
}

const AnalysisComponent: React.FC<AnalysisComponentProps> = ({ caseName, autoScrollToggle, postCitation, citationEnabling, settingCitation, citationText, reportComponent, activeTab, sendingResponse, streamingText, errorMessage, textFormatting, caidiLoading, text, isLoading, showResponse, name, deleteChat, chatContainerRef, chatData, loadingRef, buttonDisable, resetTrigger, triggerChanging, continousText, onSubmit, question, concate_step, gettingText, settingRecordQuestion }) => {
    const { email: userName, deleteChatLoader } = useAppSelector(
        (state) => state?.userReducer?.value
    );
    const isScrolling = useSelector((state: any) => state?.textScrolling?.documentTextScrolling);
    const dispatch = useAppDispatch()
    const transcript = useAppSelector(state => state.files.transcript);
    const libraryName = useAppSelector(state => state.files.libraryCase);
    const audioName = useAppSelector(state => state.files.audioCase);
    const cite = process.env.REACT_APP_CITATION_BUTTON
    // useEffect(() => {
    //     if (settingCitation && activeTab === "file-analysis") {
    //         if (selectedText) {
    //             settingCitation(selectedText);
    //         } else {
    //             settingCitation("");  // Clear citationText when selectedText is empty
    //         }
    //     }
    // }, [selectedText, settingCitation , activeTab]);


    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatData]);

    useEffect(() => {
        const checkSelection = () => {
            if (activeTab === "file-analysis") {
                const selection = window.getSelection();
                const boxes = document.querySelectorAll(".text-box");

                let selectedText = "";

                boxes.forEach((box) => {
                    // Ensure selection?.anchorNode is not undefined
                    if (selection?.anchorNode instanceof Node && box.contains(selection.anchorNode)) {
                        selectedText = selection.toString().trim() || "";
                    }
                });

                if (settingCitation) {
                    const currentCitation = ""; // Replace with actual state or prop

                    if (selectedText.length > 0 && selectedText !== currentCitation) {
                        settingCitation(selectedText);
                    } else if (selectedText.length === 0) {
                        settingCitation(""); // Clear citation if nothing is selected
                    }
                }
            }
        };

        // Set an interval to check selection
        const intervalId = setInterval(checkSelection, 500);

        // Cleanup on unmount
        return () => clearInterval(intervalId);
    }, [activeTab, settingCitation]);


    const citationSending = () => {
        if (libraryName?.length || transcript?.length || audioName?.length) {
            if (sendingResponse) {
                sendingResponse()
            }
        }
        else {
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
                        border: {
                            bottom: border,
                        },
                    }));
                } else {
                    // Handle inline formatting (bold, italic, superscript)
                    const paragraph = new Paragraph({
                        children: parseInlineFormatting(line),
                    });
                    docxContent.push(paragraph);
                }
            }

            const doc = new Document({
                sections: [{
                    children: docxContent,
                }],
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

    function parseInlineFormatting(text: string) {
        const elements = [];
        let currentText = "";
        let isBold = false;
        let isItalic = false;

        for (let i = 0; i < text.length; i++) {
            const char = text[i];

            if (char === '*' && text[i + 1] === '*') {
                // Bold
                if (currentText) {
                    elements.push(new TextRun({ text: currentText, bold: isBold, italics: isItalic }));
                    currentText = "";
                }
                isBold = !isBold;
                i++; // Skip the second *
            } else if (char === '_' && text[i + 1] === '_') {
                // Italic
                if (currentText) {
                    elements.push(new TextRun({ text: currentText, bold: isBold, italics: isItalic }));
                    currentText = "";
                }
                isItalic = !isItalic;
                i++; // Skip the second _
            } else if (char === '^') {
                // Superscript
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
                i = j; // Skip the superscripted text and the closing ^

            }
            else if (char === '`') {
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
                    text: currentText, bold: isBold, italics: isItalic, font: {
                        name: "Courier New",
                    },
                }));
                currentText = "";
                i = j;

            }
            else {
                currentText += char;
            }
        }

        if (currentText) {
            elements.push(new TextRun({ text: currentText, bold: isBold, italics: isItalic }));
        }

        return elements;
    }
    const downloadDocx = (contentString: string) => {

        const source = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset="utf-8"></head><body>${contentString}</body></html>`;

        const blob = new Blob(['\ufeff', source], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "exported.doc";
        link.click();
        URL.revokeObjectURL(url);

    };
    return (

        <Box sx={{
            bgcolor: "#ffffff",
            position: "relative",

            overflowY: "auto",
            pb: "10px",
            borderRadius: "6px",
            boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
            // padding: "0 20px",

        }} >
            <Box className="rounded-tl-md rounded-tr-md flex justify-between" sx={{
                                    bgcolor: colors.secondary,
                                    position: "sticky",
                                    width: "100%",
                                    top: 0,
                                    left: 0,
                                    padding:  "15px 10px ",
                                    mb: "15px",
                                    zIndex: 5,
                                    color: "white"
                                }}>
                <Typography className="text-white flex gap-2 ">
                    {`${name} `}
                    {caseName ? (
                        <Tooltip title={caseName}>
                            <p className='cursor-pointer'>
                                {`> ${caseName?.length > 20 ? caseName?.slice(0, 15) + '...' : caseName}`}
                            </p>
                        </Tooltip>
                    ) : libraryName[0]?.caseName ? (
                        <Tooltip title={libraryName[0]?.caseName}>
                            <p className='cursor-pointer'>
                                {`> ${libraryName[0]?.caseName?.length > 20 ? libraryName[0]?.caseName?.slice(0, 15) + '...' : libraryName[0]?.caseName}`}
                            </p>
                        </Tooltip>
                    ) : ''}
                </Typography>

                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    {text && (
                        <Typography color={'white'}>
                            {text}
                        </Typography>
                    )}

                    {/* 👇 Auto Scroll Toggle */}
                    {autoScrollToggle ? <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Typography sx={{ fontSize: "12px", color: "white", fontWeight: 500 }}>
                            Auto Scroll
                        </Typography>
                        <Switch
                            size="small"

                            checked={isScrolling}
                            onChange={(e) => dispatch(setDocumentTextScrolling(e.target.checked))} // 👈 your state setter
                            sx={{
                                '& .MuiSwitch-switchBase': {
                                    color: '#fff',
                                },
                                '& .MuiSwitch-switchBase.Mui-checked': {
                                    color: '#0068B4',
                                },
                                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                    backgroundColor: '#fff',
                                },
                                '& .MuiSwitch-track': {
                                    backgroundColor: '#fff',
                                },
                            }}
                        />
                    </Box> : null}

                    {/* 🔄 Clear Chat Icon */}
                    <Tooltip title="Clear">
                        <RestartAltIcon
                            onClick={deleteChat}
                            fontSize="medium"
                            sx={{ color: "#ffffff", cursor: "pointer" }}
                        />
                    </Tooltip>
                </Box>
            </Box>

            {deleteChatLoader ?
                <div className="flex justify-center items-center py-48">
                    <CircularProgress size={100} />
                </div>
                :
                <Box ref={chatContainerRef} sx={{ height: "67vh", overflowY: "scroll" }}>

                    {chatData?.length ? chatData?.map((data: any, index: number) => {

                        const answerText = data?.answer || data?.response;




                        return (
                            <div className="mt-2 px-[25px]" key={data.id}>
                                <Box sx={{ padding: "12px", background: "#CED1D830", borderRadius: "8px" }}>
                                    <Box component={"span"} sx={{ color: "#0A5FFF", fontWeight: "600" }} className="font-semiisCanceld">
                                        {userName?.split("@")[0] || "You"}
                                    </Box>
                                    <br />
                                    <Typography fontWeight={"500"} mt="20px">
                                        {data?.userQuery || data?.question}
                                    </Typography>
                                </Box>

                                <Box sx={{ padding: "12px", background: "#EEF4FF", borderRadius: "8px" }} className="text-sm mt-2 [&_ul]:!list-disc [&_ul]:!list-inside bg-slate-600">
                                    <Box component={"span"} sx={{ color: "#000", fontWeight: "600" }} className="font-semiisCanceld">
                                        {projectName}
                                    </Box>
                                    <br />

                                    <Box className="text-box" style={{ userSelect: 'text' }}>
                                        {streamingText && index === chatData.length - 1 ? (
                                            data?.visuals ? (
                                                <TextTyper
                                                    text={answerText}
                                                    interval={1}
                                                    chatContainerRef={chatContainerRef}
                                                    {...(autoScrollToggle && { autoScroll: isScrolling })}
                                                />

                                            ) : (
                                               <>
                                                    {/* {activeTab !== "file-analysis" */}
                                                    {/* && */}
                                                    <UserInput userInput={`${answerText}`} />
                                                      <button
                                                        onClick={() => {
                                                            const isHTML = /<\/?[a-z][\s\S]*>/i.test(answerText);
                                                            if (!isHTML) {
                                                                handleDownload(answerText)
                                                            }
                                                            else {
                                                                downloadDocx(answerText)
                                                            }
                                                        }}
                                                        className={`${!buttonDisable ? "bg-[#0090FF]" : "bg-gray-500"} text-center text-[14px] text-[#fff] py-1 px-3 rounded-md block ms-auto mt-5`}

                                                    >
                                                        Download
                                                    </button>
                                                  
                                                    {/* } */}
                                                </>
                                            )
                                        ) : (
                                            data?.visuals || (reportComponent && reportComponent === "create-report") ? (
                                                <ReactMarkdown rehypePlugins={[rehypeRaw]} className="mt-5">
                                                    {answerText
                                                        .replace(/#{1,6}\s*(.*?)(?=\n\n|\n\n-)/g, "<b>$1</b>")
                                                        .replace(/\n{2,}-/g, '<br /><br /><span style="margin-right: 8px; color: #333;">&#8226;</span>')
                                                        .replace(/\n\*(?!\*)/g, '<br /><br /><span style="margin-right: 8px; color: #333;">&#8226;</span>')
                                                        .replace(/\n{2,}/g, "<br /><br />")
                                                        .replace(/\^([^\^]+)\^/g, "<sup>$1</sup>")
                                                        .replace(/---/g, '<hr style="height:2px; background-color:black; margin:12px 0;" />')
                                                    }
                                                </ReactMarkdown>

                                            ) : (
                                                <>
                                                    {/* {activeTab !== "file-analysis" */}
                                                    {/* && */}
                                                    <UserInput userInput={`${answerText}`} />
                                                      <button
                                                        onClick={() => {
                                                            const isHTML = /<\/?[a-z][\s\S]*>/i.test(answerText);
                                                            if (!isHTML) {
                                                                handleDownload(answerText)
                                                            }
                                                            else {
                                                                downloadDocx(answerText)
                                                            }
                                                        }}
                                                        className={`${!buttonDisable ? "bg-[#0090FF]" : "bg-gray-500"} text-center text-[14px] text-[#fff] py-1 px-3 rounded-md block ms-auto mt-5`}

                                                    >
                                                        Download
                                                    </button>
                                                  
                                                    {/* } */}
                                                </>
                                            )
                                        )}
                                    </Box>


                                    {(data?.visuals && activeTab === "file-analysis") ||
                                        (data?.caseDetails?.length && !(activeTab === "case-visualizer")) ||
                                        (data?.visuals && !(activeTab === "case-visualizer")) ? (
                                        <Box sx={{ display: "flex", justifyContent: "end" }}>
                                            <Box sx={{ display: "flex", padding: "10px", margin: "10px", marginTop: "30px", gap: 1, borderRadius: "10px" }}>
                                                {data?.visuals && (activeTab === "file-analysis") ? (
                                                    <Tooltip title="Highlight text, then click 'Cite' to see the original file and source.">
                                                        <button
                                                            onClick={citationSending}
                                                            className={`${buttonDisable || citationText === "" ? "bg-gray-500" : "bg-[#0090FF]"} text-[14px] text-center text-[#fff] py-1 px-3 rounded-md`}
                                                            disabled={buttonDisable || citationText === ""}
                                                        >
                                                            Cite
                                                        </button>
                                                    </Tooltip>
                                                ) : null}

                                                {!(activeTab === "case-visualizer") ? (
                                                    <CopyToClipboard
                                                        text={data?.response?.replace(/\\\n/g, "\n") || data?.answer?.replace(/\\\n/g, "\n")}
                                                        onCopy={() => toast.success("Analysis copied successfully")}
                                                    >
                                                        <button disabled={buttonDisable || Boolean(citationText)} className={`${!buttonDisable ? "bg-[#0090FF]" : "bg-gray-500"} text-[14px] text-center text-[#fff] py-1 px-3 rounded-md`}>Copy</button>
                                                    </CopyToClipboard>
                                                ) : null}

                                                {data?.caseDetails?.length && !(activeTab === "case-visualizer") ? (
                                                    <button onClick={() => { if (showResponse) { showResponse(data) } }} className={`text-[14px] ${!buttonDisable ? "bg-[#0090FF]" : "bg-gray-500"} text-center text-[#fff] py-1 px-3 rounded-md`}>Save</button>
                                                ) : null}

                                                {data?.visuals && !(activeTab === "case-visualizer") ? (
                                                    <button
                                                        disabled={buttonDisable || Boolean(citationText)}
                                                        onClick={() => sendingResponse?.(undefined, data?.requestUuid)}
                                                        className={`${!buttonDisable ? "bg-[#0090FF]" : "bg-gray-500"} text-center text-[14px] text-[#fff] py-1 px-3 rounded-md`}
                                                    >
                                                        Generate Visuals
                                                    </button>
                                                ) : null}


                                                <button
                                                    onClick={() => {
                                                        const isHTML = /<\/?[a-z][\s\S]*>/i.test(answerText);
                                                        if (!isHTML) {
                                                            handleDownload(answerText)
                                                        }
                                                        else {
                                                            downloadDocx(answerText)
                                                        }
                                                    }}
                                                    className={`${!buttonDisable ? "bg-[#0090FF]" : "bg-gray-500"} text-center text-[14px] text-[#fff] py-1 px-3 rounded-md`}

                                                >
                                                    Download
                                                </button>

                                            </Box>
                                        </Box>
                                    ) : null}

                                </Box>
                            </div>
                        );
                    }) : null}

                    {errorMessage ? <p className="text-red-600 text-sm m-3">{errorMessage}</p> : null}
                    {buttonDisable ?
                        <Box ref={loadingRef} sx={{ padding: "15px" }}>
                            <Typography sx={{ fontSize: 16, color: 'black' }}>{textFormatting ? `${projectName} is analyzing  requests…` : `${projectName} is analyzing files and requests…`}</Typography>
                            <ProgressBar triggerFalse={triggerChanging} resetTrigger={resetTrigger} />
                        </Box>

                        : ""}
                </Box>
            }
            {(concate_step && !(activeTab === "text-enhancement")) && (
                <div className="p-2 mt-auto">
                    <Input
                        placeholder="You can improve the result by providing additional instructions .."
                        disabled={buttonDisable || Boolean(question) || Boolean(citationText)}
                        sx={{ border: "2px solid #0090FF" }}
                        multiline
                        maxRows={5}
                        value={continousText}
                        onKeyPress={(e) => handleKeyPress(e, onSubmit)} // Passing the event
                        onChange={(e) => gettingText(e)}
                        className="w-full bg-[#fff] outline-none"
                        endAdornment={
                            <div className="flex gap-3">
                                {settingRecordQuestion && (
                                    <AudioRecorder
                                        buttonDisable={buttonDisable || Boolean(caidiLoading)}
                                        settingRecordQuestion={settingRecordQuestion}
                                    />
                                )}
                                <ArrowForwardIcon
                                    onClick={() => {
                                        if (!buttonDisable || !caidiLoading) onSubmit();
                                    }}
                                    fontSize="medium"
                                    sx={{
                                        color: buttonDisable || caidiLoading ? "#B0BEC5" : "#0090FF", // Gray color if disabled
                                        cursor: buttonDisable || caidiLoading ? "not-allowed" : "pointer", // Not-allowed cursor if disabled
                                        pointerEvents: buttonDisable || caidiLoading ? "none" : "auto", // Disable click events when disabled
                                    }}
                                />

                            </div>
                        }
                    />
                </div>
            )}



        </Box>

    )
}
export default AnalysisComponent;