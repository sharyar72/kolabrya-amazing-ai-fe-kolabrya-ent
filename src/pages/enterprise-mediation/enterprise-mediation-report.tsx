import { Box, FormControl } from '@mui/material'
import { GetDashboardMenuItems, GetInsuranceMenuItems } from 'components/Menu-Items/menu-items'
import DocumentNavbar from 'layout/CaseLibraryDashboard'
import React, { useEffect, useState, useRef } from 'react'
import NearMeOutlinedIcon from '@mui/icons-material/NearMeOutlined';
import { LuBrain, LuSparkle } from 'react-icons/lu';
import { IoDocumentTextOutline, IoSparklesOutline } from 'react-icons/io5';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ReactMarkdown from 'react-markdown'
import { HttpService } from 'services/httpservice';
import rehypeRaw from 'rehype-raw';
import { FaCaretDown } from 'react-icons/fa6'
import { CiFileOn, CiLocationArrow1 } from "react-icons/ci";
import { useParams } from '@reach/router';
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { IoIosArrowDown } from 'react-icons/io';
import { FiUser, FiShield } from 'react-icons/fi';

import { toast } from 'react-toastify';
import { DeleteOutline } from '@mui/icons-material';
import { BiTrash } from 'react-icons/bi';
import { truncate } from 'node:fs';
import Loader from 'components/common/Loader/loader';
import CaseReportLoading from 'pages/mediation-report/case-report-loading';
import CaseReportIntroSection from 'pages/mediation-report/case-report-section';
import remarkGfm from 'remark-gfm';
import { marked } from 'marked';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, IBorderOptions, BorderStyle, ExternalHyperlink } from 'docx';
import CustomSections from 'components/CustomSection/custom-section';
import { RoomService } from 'services/roomservice';
// import CustomSections from 'components/CustomSection/custom-section';

interface FileItem {
    requestUuid: string;
    createdAt: string;
    status: string;
    jobUuid: string;
    summaryName: string;
    fileDetails: {
        fileName: string,
        fileUuid: string
    }[]
}
interface FileItemProps {
    icon: any;
    name: string;

    tag?: string; // Tag is optional for the source files
}
const FileItem: React.FC<FileItemProps> = ({ icon: Icon, name, tag }) => (
    <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-200">
        <div className="flex items-center space-x-3">
            <Icon className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-800 text-wrap">{name}</span>
        </div>
        {/* <span className="bg-gray-200 text-gray-600 text-xs font-medium px-2.5 py-1 rounded-md border border-gray-300">
      {tag}
    </span> */}
    </div>
);
const EnterpriseMediationReport = () => {
    const [data, setData] = useState<any>()
    const { caseuuid } = useParams();
    // --- State for new functionality ---
    const [selectedText, setSelectedText] = useState('');
    const [selectionRange, setSelectionRange] = useState<Range | null>(null);
    const [userPrompt, setUserPrompt] = useState('');
    const [isRefining, setIsRefining] = useState(false);
    const [isFilesLoading, setIsFilesLoading] = useState(true);
    const [files, setFiles] = useState<FileItem[]>();
    const [selectedFile, setSelectedFile] = useState<FileItem>();
    // --- Refs for positioning ---
    const reportContentRef = useRef<HTMLDivElement>(null);
    const reportHeaderRef = useRef<HTMLDivElement>(null);
    const [buttonDisable, setButtonDisable] = useState(false);
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement | null>(null);
    const [isExpanded, setIsExpanded] = useState<boolean>(false);
    const isActiveRef = useRef(true);
    const [loading, setLoading] = useState(false)
    const [clientType, setClientType] = useState<any>([])
    const [selectedClient, setSelectedClient] = useState<string | null>("0");
    const [reportType, setReportType] = useState<any>([]);
    const [selectedReportType, setSelectedReportType] = useState<string | null>("0");
    const [selectedSections, setSelectedSections] = useState<string[]>([]);
    console.log({ files });

    const getClientType = async () => {
        try {

            const res = await RoomService.GetClientSidePrompt()
            const prompt = res?.data?.body[0]?.prompt
            const parsedPrompt = JSON.parse(prompt)
            setClientType(parsedPrompt)
        } catch (error) {
            console.log(error)
        }
    }
    const getReportType = async () => {
        try {

            const res = await RoomService.GetOptionPrompt()
            const prompt = res?.data?.body[0]?.prompt
            const parsedPrompt = JSON.parse(prompt)
            setReportType(parsedPrompt)
        } catch (error) {
            console.log(error)
        }
    }
    useEffect(() => {
        getClientType()
        getReportType()
    }, [])

    useEffect(() => {
        // Clear selected sections if report structure is changed
        setSelectedSections([]);
    }, [selectedReportType]);
    console.log({ reportType });

    console.log({ clientType });

    useEffect(() => {
        // Jab component mount hota hai
        isActiveRef.current = true;

        return () => {
            // Jab component unmount hota hai (user dusre tab/screen par chala gaya)
            isActiveRef.current = false;
        };
    }, []);
    const toggleExpand = () => {
        setIsExpanded(!isExpanded);
    };
    const markdownRef: any = useRef(null);
    const stripCitations = (text: string) => {
        if (!text) return "";
        return text
            // Remove [[num][Reference/Source: ...]] (url)
            .replace(/\[\[\d+\]\[(Reference|Source):[^\]]+\]\]\([^\)]+\)/g, '')
            // Remove [num][Reference/Source: ...]
            .replace(/\[\d+\]\[(Reference|Source):[^\]]+\]/g, '')
            // Remove any bracketed Source or Reference block, including multi-source ones
            .replace(/\[(Reference|Source):[^\]]+\]/g, '')
            // Remove standalone citation numbers like [1], [2]
            .replace(/\s?\[\d+\]/g, '')
            // Clean up trailing dots or spaces left behind
            .replace(/\s+\./g, '.')
            .replace(/\.\./g, '.')
            .trim();
    };

    const parseInlineFormatting = (text: string) => {
        const elements: TextRun[] = [];
        const regex = /(\*\*\*[^*]+\*\*\*|___[^_]+___|\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|`[^`]+`|\^[^^]+\^|\[([^\]]+)\]\(([^)]+)\)|[^*_`^\[]+|.)/g;

        let match;
        while ((match = regex.exec(text)) !== null) {
            const token = match[0];
            if ((token.startsWith('***') && token.endsWith('***')) || (token.startsWith('___') && token.endsWith('___'))) {
                elements.push(new TextRun({ text: token.slice(3, -3), bold: true, italics: true }));
            } else if ((token.startsWith('**') && token.endsWith('**')) || (token.startsWith('__') && token.endsWith('__'))) {
                elements.push(new TextRun({ text: token.slice(2, -2), bold: true }));
            } else if ((token.startsWith('*') && token.endsWith('*')) || (token.startsWith('_') && token.endsWith('_'))) {
                elements.push(new TextRun({ text: token.slice(1, -1), italics: true }));
            } else if (token.startsWith('`') && token.endsWith('`')) {
                elements.push(new TextRun({ text: token.slice(1, -1), font: { name: 'Courier New' } }));
            } else if (token.startsWith('^') && token.endsWith('^')) {
                elements.push(new TextRun({ text: token.slice(1, -1), superScript: true }));
            } else if (token.startsWith('[') && token.includes('](')) {
                const linkText = match[2];
                const linkUrl = match[3];
                // @ts-ignore
                elements.push(new ExternalHyperlink({
                    children: [new TextRun({ text: linkText, color: "1677FF", underline: { type: "single" } })],
                    link: linkUrl
                }));
            } else {
                elements.push(new TextRun({ text: token }));
            }
        }
        return elements;
    };

    const handleDownload = async (markdownText: string) => {
        try {
            const strippedMarkdown = stripCitations(markdownText);
            const lines = strippedMarkdown.split('\n');
            const docxContent = [];

            for (const line of lines) {
                if (line.trim() === '') {
                    docxContent.push(new Paragraph({ children: [new TextRun("")] }));
                    continue;
                }

                if (line.startsWith('# ')) {
                    docxContent.push(new Paragraph({
                        children: parseInlineFormatting(line.substring(2)),
                        heading: HeadingLevel.HEADING_1,
                        spacing: { before: 200, after: 100 },
                    }));
                } else if (line.startsWith('## ')) {
                    docxContent.push(new Paragraph({
                        children: parseInlineFormatting(line.substring(3)),
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 180, after: 90 },
                    }));
                } else if (line.startsWith('### ')) {
                    docxContent.push(new Paragraph({
                        children: parseInlineFormatting(line.substring(4)),
                        heading: HeadingLevel.HEADING_3,
                        spacing: { before: 160, after: 80 },
                    }));
                } else if (line.startsWith('- ')) {
                    docxContent.push(new Paragraph({
                        children: parseInlineFormatting(line.substring(2)),
                        bullet: { level: 0 },
                        spacing: { after: 120 },
                    }));
                } else if (/^\d+\.\s/.test(line)) {
                    docxContent.push(new Paragraph({
                        children: parseInlineFormatting(line.replace(/^\d+\.\s/, '')),
                        numbering: { reference: 'my-numbered-list', level: 0 },
                        spacing: { after: 120 },
                    }));
                } else if (line.startsWith('---')) {
                    const border: IBorderOptions = { color: '000000', space: 1, size: 6, style: BorderStyle.SINGLE };
                    docxContent.push(new Paragraph({
                        children: [new TextRun({ text: ' ', break: 1 })],
                        border: { bottom: border },
                        spacing: { before: 200, after: 200 },
                    }));
                } else {
                    docxContent.push(new Paragraph({
                        children: parseInlineFormatting(line),
                        spacing: { after: 150 },
                    }));
                }
            }

            const doc = new Document({
                sections: [{ children: docxContent }],
                numbering: {
                    config: [{
                        reference: 'my-numbered-list',
                        levels: [{ level: 0, format: 'decimal', text: '%1.', alignment: 'left' }]
                    }]
                }
            });

            const blob = await Packer.toBlob(doc);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'Mediation_Report.docx';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Error generating or downloading DOCX:", error);
            toast.error("Failed to download the document.");
        }
    };

    const handleCopy = async (response: string) => {
        const strippedMarkdown = stripCitations(response);
        // Use marked to generate clean HTML without citations
        const htmlContent = await marked.parse(strippedMarkdown);

        navigator.clipboard.write([
            new ClipboardItem({
                "text/html": new Blob([htmlContent], { type: "text/html" }),
                "text/plain": new Blob([strippedMarkdown], { type: "text/plain" })
            })
        ])
            .then(() => toast.success("content copied"))
            .catch((err) => console.error("Copy failed", err));
    };
    const getReport = async (caseUuid: string) => {
        setIsFilesLoading(true);
        try {
            const { data } = await HttpService.CoreApiGet(`inc-case/get-case-file-analysis/${caseUuid}`);
            console.log({ data }, "checking files");

            const fetchedFiles = data?.body?.filename || [];
            setFiles(fetchedFiles);
            if (fetchedFiles.length > 0) {
                setSelectedFile(fetchedFiles[0]);
            }
        } catch (error) {
            console.error('Error fetching files:', error);
            setFiles([]);
        } finally {
            setIsFilesLoading(false);
        }
    };
    useEffect(() => {
        if (caseuuid) {

            getReport(caseuuid)
        }

    }, [caseuuid])
    const getData = async (caseuuid: string) => {
        setLoading(true)
        try {
            const { data } = await HttpService.CoreApiGet(`case/summary/report-all/${caseuuid}/2`);
            setLoading(false);
            console.log({ data });
            if (data?.body?.status === 0) {
                setButtonDisable(true)
                handleResponse(data?.body?.requestUuid)
                setData({})
            }
            else {
                setData(data?.body[0])
            }

        } catch (error) {
            setLoading(false);
            // Handle error
        }
    }
    const deleteData = async (caseuuid: string) => {
        try {
            const { data } = await HttpService.CoreApiGet(`case/summary/delete/report/${caseuuid}/2`);
            const message = data?.body?.message || data?.message;
            getData(caseuuid)
            toast.success(message || "Report Delete SuccessFully")
        } catch (error) {
            // Handle error
        }
    }
    useEffect(() => {
        if (caseuuid) {
            getData(caseuuid)
        }
    }, [caseuuid])

    // --- Handlers for new functionality ---

    /**
     * Captures text selection on the right-hand panel.
     */
    const handleTextSelection = () => {
        // Don't allow new selection if a suggestion is active or refining
        if (isRefining) return;

        // Check for an existing suggestion box and remove it if user clicks away
        const existingBox = document.getElementById("ai-suggestion-box");
        if (existingBox) {
            // If user clicks away without accepting/rejecting, default to rejecting
            const originalText = existingBox.getAttribute('data-original-text') || '';
            handleDomReject(existingBox, originalText);
        }

        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
            const range = selection.getRangeAt(0);

            // Ensure the selection is within the report content area
            if (reportContentRef.current && reportContentRef.current.contains(range.commonAncestorContainer)) {
                setSelectedText(selection.toString());
                setSelectionRange(range);
            } else {
                setSelectedText('');
                setSelectionRange(null);
            }
        } else {
            setSelectedText('');
            setSelectionRange(null);
        }
    };
    console.log({ data });

    /**
     * Rejects the AI suggestion (DOM manipulation helper).
     */
    const handleDomReject = (suggestionBox: HTMLElement, originalText: string) => {
        const originalTextNode = document.createTextNode(originalText);
        suggestionBox.parentNode?.replaceChild(originalTextNode, suggestionBox);
    };

    /**
     * Accepts the AI suggestion (DOM manipulation helper).
     */
    const handleDomAccept = (suggestionBox: HTMLElement, newText: string) => {
        const newTextNode = document.createTextNode(newText);
        suggestionBox.parentNode?.replaceChild(newTextNode, suggestionBox);
    };


    /**
     * Simulates AI refinement on button click.
     */
    const handleRefineClick = () => {
        if (!selectedText || !selectionRange || isRefining) return;

        setIsRefining(true); // Disable left panel button

        // --- 1. Store local copies of state ---
        const currentSelectedText = selectedText;
        const currentRange = selectionRange;
        const currentPrompt = userPrompt;

        // --- 2. Create and insert a loading placeholder ---
        const loadingNode = document.createElement('span');
        loadingNode.className = "p-2 bg-yellow-100 border border-yellow-300 rounded text-sm text-yellow-700";
        loadingNode.innerText = "AI is refining... ";

        try {
            currentRange.deleteContents();
            currentRange.insertNode(loadingNode);
        } catch (e) {
            console.error("Error inserting loading node:", e);
            setIsRefining(false);
            return;
        }

        // --- 3. Clear React selection state ---
        setSelectedText('');
        setSelectionRange(null);
        setUserPrompt('');

        // --- 4. Simulate 20-second AI response ---
        setTimeout(() => {
            const dummyResponse = `[This is a dummy AI refinement for: "${currentSelectedText}". Your prompt was: "${currentPrompt}"]`;

            // --- 5. Create the suggestion box element ---
            const suggestionBox = document.createElement('div');
            suggestionBox.id = "ai-suggestion-box"; // Add ID for tracking
            suggestionBox.setAttribute('data-original-text', currentSelectedText); // Store original text
            suggestionBox.style.border = "1px solid #0068B4";
            suggestionBox.style.borderRadius = "6px";
            suggestionBox.style.padding = "10px";
            suggestionBox.style.backgroundColor = "#EFF6FF"; // Light blue bg
            suggestionBox.style.display = "inline-block";
            suggestionBox.style.width = "100%";

            // --- 6. Build inner HTML for the box (INLINE STYLES) ---
            suggestionBox.innerHTML = `
                <div style="background-color: #FEE2E2; border: 1px solid #FCA5A5; color: #B91C1C; padding: 8px; border-radius: 6px; margin-bottom: 8px;">
                    <span style="font-weight: bold; font-size: 0.75rem; text-transform: uppercase;">Original:</span>
                    <p style="text-decoration: line-through; margin: 0; font-size: 0.9em;">${currentSelectedText}</p>
                </div>
                <div style="background-color: #D1FAE5; border: 1px solid #6EE7B7; color: #047857; padding: 8px; border-radius: 6px;">
                    <span style="font-weight: bold; font-size: 0.75rem; text-transform: uppercase;">Suggestion:</span>
                    <p style="margin: 0; font-size: 0.9em;">${dummyResponse}</p>
                </div>
                <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px;">
                    <button id="ai-reject-btn" style="font-size: 0.875rem; padding: 4px 12px; border-radius: 6px; border: 1px solid #9CA3AF; cursor: pointer;">
                        Reject
                    </button>
                    <button id="ai-accept-btn" style="font-size: 0.875rem; padding: 4px 12px; border-radius: 6px; background-color: #0068B4; color: white; border: none; cursor: pointer;">
                        Accept
                    </button>
                </div>
            `;

            // --- 7. Replace loading node with suggestion box ---
            // Check if loadingNode is still in the DOM
            if (loadingNode.parentNode) {
                loadingNode.parentNode.replaceChild(suggestionBox, loadingNode);
            } else {
                console.error("Loading node was removed before refinement finished.");
                setIsRefining(false);
                return;
            }

            // --- 8. Add event listeners ---
            const rejectBtn = suggestionBox.querySelector("#ai-reject-btn");
            const acceptBtn = suggestionBox.querySelector("#ai-accept-btn");

            if (rejectBtn) {
                rejectBtn.addEventListener('click', () => handleDomReject(suggestionBox, currentSelectedText));
            }
            if (acceptBtn) {
                acceptBtn.addEventListener('click', () => handleDomAccept(suggestionBox, dummyResponse));
            }

            // --- 9. Re-enable the Refine button ---
            setIsRefining(false);

        }, 20000); // 20-second delay
    };

    const generateReport = async () => {
        if (selectedReportType === "1" && selectedSections.length === 0) {
            toast.warning("Please select at least one custom section")
            return
        }
        setButtonDisable(true)
        try {
            const payload: any = {
                reportType: "2",
                caseUuid: caseuuid,
                // jobUuid: selectedFile?.jobUuid,
                clientSide: selectedClient,
                reportStructure: selectedReportType
            }

            if (selectedReportType === "1") {
                payload.selectedSections = selectedSections;
            }

            const { data } = await HttpService.CoreApiPost('case/summary/report', payload)
            const id = data?.body?.requestUuid
            if (id) {
                handleResponse(id)
                // Clear selected sections after successful generation
                setSelectedSections([]);
            }

        } catch (error: any) {
            setButtonDisable(false)
            const message = error?.response.data?.body?.message || error?.response.data?.message;
            toast.error(message || 'Something went wrong');
        }
    }
    const handleResponse = async (id: string) => {
        if (!isActiveRef.current) return; // stop if user switched tab/screen

        try {
            const data: any = await HttpService.CoreApiGet(`case/summary/report/${id}/${caseuuid}/2`);
            const status = data?.data?.body?.status;

            if (!isActiveRef.current) return; // check again to be safe

            if (status === 0) {
                setTimeout(() => {
                    if (isActiveRef.current) handleResponse(id);
                }, 15000);
            } else if (data?.data?.body[0]?.status === 1) {
                setButtonDisable(false);
                setData(data?.data?.body[0]);
            } else {
                console.warn('Unexpected status:', status);
            }
        } catch (error: any) {
            if (!isActiveRef.current) return;

            console.error('Error while fetching response:', error);
            setButtonDisable(false)

            const message = error?.response?.data?.body?.message || error?.response?.data?.message;
            toast.error(message || 'Something went wrong');
        }
    };
    const canSelectText = data && Object.keys(data).length > 0 && !buttonDisable;
    console.log({ selectedFile });
    // State for the internal Dropdown
    const [dropdownOpen, setDropdownOpen] = useState(false);


    // Close dropdown if clicked outside (Optional helper)
    useEffect(() => {
        function handleClickOutside(event: any) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [dropdownRef]);
    return (
        <DocumentNavbar menuItems={GetDashboardMenuItems()}>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: '28% 71.5%',
                    justifyContent: 'space-between',
                    gap: '8px',
                    height: '73vh',
                    width: '100%'
                }}>
                <FormControl
                    sx={{
                        bgcolor: '#ffffff',
                        width: '100%',
                        overflowY: 'auto',
                        borderRadius: '6px',
                        border: "1px solid #E5E7EB",
                        position: 'relative',
                        boxShadow: 'rgba(99, 99, 99, 0.2) 0px 2px 8px 0px'
                    }}
                >

                    {/* Header */}
                    <Box
                        sx={{
                            bgcolor: "#F9FAFB",
                            position: 'sticky',
                            top: 0,
                            padding: '15px 15px',
                            zIndex: 5,
                            color: "#003864",
                            borderBottom: "1px solid #E5E7EB"
                        }}
                    >
                        <p className='font-bold'>AI Assistant</p>
                        <p className='text-sm'>Generate Your Case Draft</p>

                    </Box>
                    <Box sx={{ border: "1px solid #E5E7EB", borderRadius: "8px", bgcolor: "white", m: 1 }}>

                        {/* --- 1. ACCORDION HEADER (Clean & Minimal) --- */}
                        {/* {
                            files?.length ? <>
                                <div
                                    onClick={() => setIsExpanded(!isExpanded)}
                                    className={`flex justify-between items-center p-3 cursor-pointer transition-colors duration-200 ${isExpanded ? 'bg-gray-50 border-b border-gray-100' : 'bg-white hover:bg-gray-50'}`}
                                >
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        Icon with a subtle background circle
                                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-50 text-blue-600">
                                            <IoDocumentTextOutline fontSize={16} />
                                        </div>

                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Current Summary</span>
                                            <span className="text-sm font-semibold text-gray-800 truncate">
                                                {selectedFile?.summaryName || "Select a Summary"}
                                            </span>
                                        </div>
                                    </div>

                                    <IoIosArrowDown
                                        className={`text-gray-400 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
                                    />
                                </div>

                                --- 2. ACCORDION BODY (Gray Background for Contrast) ---
                                <div
                                    className={`transition-all duration-500 ease-in-out bg-gray-50/50 ${isExpanded ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'
                                        }`}
                                >
                                    <div className="p-4 space-y-4">

                                        A. SUMMARY SWITCHER (Input Style)
                                        <div className="relative" ref={dropdownRef}>
                                            <label className="text-xs font-medium text-gray-500 mb-1.5 block ml-1">Switch Summary</label>
                                            <div
                                                onClick={() => setDropdownOpen(!dropdownOpen)}
                                                className="flex justify-between items-center bg-white border border-gray-200 rounded-md px-3 py-2 cursor-pointer shadow-sm hover:border-blue-300 transition-colors"
                                            >
                                                <div className="truncate pr-2">
                                                    <p className="text-sm text-gray-700 font-medium truncate">{selectedFile?.summaryName}</p>
                                                    <p className="text-[10px] text-gray-400">{selectedFile?.createdAt}</p>
                                                </div>
                                                <IoIosArrowDown className={`text-gray-400 text-xs transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
                                            </div>

                                            Absolute Dropdown List
                                            {dropdownOpen && (
                                                <div className="absolute mt-1 w-full bg-white border border-gray-200 rounded-md shadow-xl z-20 max-h-48 overflow-y-auto custom-scrollbar">
                                                    {files?.length ? files.map((file, index) => (
                                                        <div
                                                            key={index}
                                                            onClick={() => {
                                                                setSelectedFile(file);
                                                                setDropdownOpen(false);
                                                            }}
                                                            className={`px-3 py-2.5 cursor-pointer hover:bg-blue-50 border-b border-gray-50 last:border-0 group ${selectedFile?.summaryName === file.summaryName ? "bg-blue-50/50" : ""
                                                                }`}
                                                        >
                                                            <div className="flex justify-between items-center">
                                                                <p className={`text-sm truncate ${selectedFile?.summaryName === file.summaryName ? "text-blue-700 font-medium" : "text-gray-700 group-hover:text-blue-700"}`}>
                                                                    {file?.summaryName}
                                                                </p>
                                                                {selectedFile?.summaryName === file.summaryName && <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>}
                                                            </div>
                                                            <p className="text-[10px] text-gray-400 mt-0.5">{file?.createdAt}</p>
                                                        </div>
                                                    )) : null}
                                                </div>
                                            )}
                                        </div>

                                        B. FILE LIST SECTION (White Card Look)
                                        <div>
                                            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2 ml-1 flex items-center gap-2">
                                                Case Files <span className="bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded text-[10px]">{selectedFile?.fileDetails?.length || 0}</span>
                                            </h3>

                                            <div className="bg-white border border-gray-200 rounded-md shadow-sm overflow-hidden">
                                                <Box sx={{ maxHeight: "220px", overflowY: "auto", width: "100%" }}>
                                                    <div className="divide-y divide-gray-100">
                                                        {selectedFile?.fileDetails?.length ? selectedFile?.fileDetails?.map((file: any, index: any) => (
                                                            <div key={index} className="flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors group cursor-default">
                                                                <div className="p-1.5 bg-gray-100 rounded text-gray-500 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                                                                    <CiFileOn size={16} />
                                                                </div>
                                                                <span className="text-sm text-gray-600 group-hover:text-gray-900 truncate font-medium">
                                                                    {file.fileName}
                                                                </span>
                                                            </div>
                                                        )) : (
                                                            <div className="py-6 text-center">
                                                                <p className="text-xs text-gray-400">No files available for this summary.</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </Box>
                                            </div>
                                        </div>

                                    </div>
                                </div></>
                                : <p className="text-center p-1 ">No Summary Found
                                </p>} */}
                    </Box>


                    <Box sx={{ padding: 1 }}>
                        {data &&
                            (Object?.keys(data)?.length && !buttonDisable) ?
                            <Box sx={{ border: "1px solid #E5E7EB", padding: 2, borderRadius: "6px" }} >
                                <p className='text-sm font-medium flex gap-2 items-center'><LuSparkle
                                    size={16} />Report Refinement (Coming Soon)</p>
                                <textarea
                                    disabled={isRefining}
                                    value={userPrompt}
                                    onChange={(e) => setUserPrompt(e?.target?.value)}
                                    rows={5}
                                    className="w-full outline-none rounded-md  mt-3 p-2  text-sm bg-[#F3F3F5] "
                                    placeholder="Ask me to improve any section,add details, or show sources..."
                                ></textarea>
                                {!isRefining ? (
                                    <button
                                        type="submit"
                                        className={`mx-auto justify-center cursor-not-allowed w-full flex gap-2 text-sm mt-3 px-5 items-center bg-gray-400 text-white p-2 rounded-md ${!selectedText ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#005c9e]'}`}
                                        // onClick={handleRefineClick}
                                        disabled
                                    >
                                        <NearMeOutlinedIcon fontSize="small" />
                                        Refine
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        className="mx-auto justify-center w-full flex gap-2 text-sm mt-3 px-5 items-center bg-gray-400 text-white p-2 rounded-md cursor-wait"
                                        disabled
                                    >
                                        <LuBrain className="animate-spin" size={16} />
                                        Refining...
                                    </button>
                                )}
                            </Box>
                            :
                            <Box sx={{ border: "1px solid #E5E7EB", padding: 2, borderRadius: "6px" }} >
                                <p className='text-sm font-bold text-gray-900 mb-4'>1. Select Client Side</p>
                                <div className="grid grid-cols-2 gap-3 mb-6">
                                    {clientType?.filter((item: any) => item.display === "true")?.map((item: any) => (
                                        <div
                                            key={item.key}
                                            onClick={() => setSelectedClient(item.value)}
                                            className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${selectedClient === item.value
                                                ? 'border-blue-500 bg-blue-50 text-blue-600'
                                                : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200 hover:bg-gray-50'
                                                }`}
                                        >
                                            {item.key === 'Plaintiff' ? (
                                                <FiUser size={24} className="mb-2" />
                                            ) : (
                                                <FiShield size={24} className="mb-2" />
                                            )}
                                            <span className="text-sm font-semibold">{item.key}</span>
                                        </div>
                                    ))}
                                </div>

                                <p className='text-sm font-bold text-gray-900 mb-4'>2. Draft Structure</p>
                                <div className="space-y-3 mb-6">
                                    {reportType?.filter((item: any) => item.display === "true")?.map((item: any) => (
                                        <div
                                            key={item.key}
                                            onClick={() => setSelectedReportType(item.value)}
                                            className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${selectedReportType === item.value
                                                ? 'border-blue-500 bg-blue-50'
                                                : 'border-gray-100 bg-white hover:border-gray-200'
                                                }`}
                                        >
                                            <div className={`mt-1 h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors ${selectedReportType === item.value ? 'border-blue-500' : 'border-gray-300'}`}>
                                                {selectedReportType === item.value && (
                                                    <div className="h-2.5 w-2.5 rounded-full bg-blue-500"></div>
                                                )}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className={`text-[15px] font-semibold ${selectedReportType === item.value ? 'text-blue-900' : 'text-gray-900'}`}>{item.key}</span>
                                                <span className="text-xs text-gray-500 mt-0.5">{item.placeholder}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <p className='text-sm font-bold text-gray-900 mb-3'>3. Draft Details</p>

                                <p className='text-sm font-semibold flex gap-2 items-center'><LuSparkle
                                    size={16} />Generate Draft</p>
                                <p className='text-xs  flex gap-2 items-center text-[#6A7282] mt-3'>Create a comprehensive legal case draft with AI-powered analysis.</p>


                                <button
                                    type="submit"
                                    className={`mx-auto justify-center w-full flex gap-2 text-[15px] font-bold mt-5 px-5 py-3 items-center bg-[#0068B4] text-white rounded-xl shadow-sm transition-all active:scale-[0.98] ${buttonDisable || Boolean(!files?.length) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#005c9e] shadow-md'}`}
                                    onClick={generateReport}
                                    disabled={buttonDisable || Boolean(!files?.length)}
                                >
                                    <LuSparkle size={18} />
                                    Generate {clientType?.find((c: any) => c.value === selectedClient)?.key || "Medical"} Draft
                                </button>
                                {/* <CustomSections /> */}

                                {Boolean(!files?.length) && <p className='text-xs  flex gap-2 items-center text-[#6A7282] mt-3'>Generate summary for creating report.</p>}
                                {/* <div className='flex gap-2 mt-3 text-xs  items-center text-[#6A7282]'>
                                    <AccessTimeIcon fontSize='small' className="text-[#6A7282]" /> <p>Takes 3-5 minutes. You'll be emailed when ready.</p>
                                </div> */}


                            </Box>
                        }
                        {selectedReportType === "1" && <CustomSections id={caseuuid || ""} type={2} selectedSections={selectedSections} setSelectedSections={setSelectedSections} />}

                        {/* --- Selected Text Box --- */}
                        {/* {selectedText && (
                            <Box sx={{ mt: 1 }}>
                                <Box sx={{ border: "1px solid #FEEBC8", padding: 2, borderRadius: "6px", background: "#FFFBEB", color: "#B45309" }}>
                                    <p className='text-sm font-bold mb-1'>Selected Text:</p>
                                    <p className='text-sm italic overflow-y-auto max-h-24 bg-white p-1 rounded'>
                                        "{selectedText}"
                                    </p>
                                </Box>
                            </Box>
                        )} */}
                        {/* {data && Object.keys(data).length > 0 ? (
                            <Box sx={{ color: "#193CB8", border: "1px solid #BEDBFF", padding: 2, borderRadius: "6px", background: "#EFF6FF", mt: 1 }} >
                                <p className='text-sm font-medium flex gap-2 items-center text-[#193CB8]'><IoSparklesOutline size={16} />How to Use</p>
                                <ul className='list-disc flex flex-col gap-3 p-3 text-sm'>
                                    <li>Highlight any text in the report to select it</li>
                                    <li>Use AI prompts like "make this more concise" or "expand on this"</li>
                                    <li>Click the edit icon to manually edit any section</li>
                                </ul>
                            </Box>
                        ) : null} */}



                    </Box>

                </FormControl>

                <Box
                    sx={{
                        bgcolor: '#ffffff',
                        position: 'relative',
                        border: "1px solid #E5E7EB",
                        pb: '10px',
                        borderRadius: '6px',
                        boxShadow: 'rgba(99, 99, 99, 0.2) 0px 2px 8px 0px'
                    }}
                >
                    <Box
                        ref={reportHeaderRef}
                        sx={{
                            bgcolor: "#F9FAFB",
                            position: 'sticky',
                            top: 0,
                            padding: '15px 15px',
                            zIndex: 5,
                            color: "#003864",
                            borderBottom: "1px solid #E5E7EB",
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: "center"
                        }}
                    >
                        <div>
                            <p className='font-bold'>Case Draft Document</p>
                            <p className='text-sm'>Click to edit, highlight to refine or view sources</p>
                        </div>
                        <button
                            onClick={() => deleteData(caseuuid)}
                            className="text-[13px] font-medium text-white py-1.5 px-4 rounded-md transition-all duration-200 bg-[#0068B4] hover:bg-[#005c9e]"
                        >
                            Start New Draft
                        </button>
                    </Box>
                    <Box
                        sx={{ height: "65vh", overflow: "auto", padding: 3 }}
                        ref={reportContentRef}
                    // onMouseUp={canSelectText ? handleTextSelection : undefined}
                    // onMouseDown={canSelectText ? handleTextSelection : undefined}
                    >

                        {loading ? <Loader /> : data &&
                            (Object?.keys(data)?.length && !buttonDisable) ?
                            <div>
                                <div className='flex justify-end gap-2'>
                                    <button
                                        onClick={() => handleCopy(data?.response)}
                                        disabled={buttonDisable}
                                        className={`${!buttonDisable ? 'bg-[#1677FF] hover:bg-[#0A5FFF]' : 'bg-gray-400'
                                            } text-[13px] font-medium text-white py-1.5 px-3 rounded-md transition-all duration-200`}
                                    >
                                        Copy
                                    </button>
                                    <button
                                        onClick={() => handleDownload(data?.response)}
                                        disabled={buttonDisable}
                                        className={`${!buttonDisable ? 'bg-[#1677FF] hover:bg-[#0A5FFF]' : 'bg-gray-400'
                                            } text-[13px] font-medium text-white py-1.5 px-4 rounded-md transition-all duration-200`}
                                    >
                                        Download
                                    </button>
                                </div>
                                <div className='markdown-content' ref={markdownRef}>
                                    <ReactMarkdown remarkPlugins={[remarkGfm]} >
                                        {data?.response}
                                    </ReactMarkdown>
                                </div>

                            </div> :
                            buttonDisable ? <CaseReportLoading isDraft={true} /> :


                                <CaseReportIntroSection isDraft={true} />

                        }

                    </Box>


                </Box>
            </Box>
        </DocumentNavbar>
    )
}

export default EnterpriseMediationReport
