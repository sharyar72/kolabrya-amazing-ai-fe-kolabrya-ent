import { Box, FormControl } from '@mui/material'
import { GetInsuranceMenuItems } from 'components/Menu-Items/menu-items'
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
import CaseReportIntroSection from './case-report-section';
import CaseReportLoading from './case-report-loading';
import { toast } from 'react-toastify';
import { DeleteOutline } from '@mui/icons-material';
import { BiTrash } from 'react-icons/bi';
import { truncate } from 'node:fs';
import Loader from 'components/common/Loader/loader';
import remarkGfm from 'remark-gfm';
import Markdown from 'react-markdown';
import "./mediation-report.css"


interface FileItem {
    requestUuid: string;
    createdAt: string;
    status: string;
    jobUuid? : string ;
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
const MediationReport = () => {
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
    const [isExpanded, setIsExpanded] = useState<boolean>(true);
    const isActiveRef = useRef(true);
    const [loading, setLoading] = useState(false);
    const markdownRef: any = useRef(null);
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);
    const handleCopy = (response: string) => {
        const htmlContent = markdownRef.current.innerHTML;

        navigator.clipboard.write([
            new ClipboardItem({
                "text/html": new Blob([htmlContent], { type: "text/html" }),
                "text/plain": new Blob([response], { type: "text/plain" }) // fallback
            })
        ])
            .then(() => toast.success(" Formatted content copied!"))
            .catch((err) => console.error("Copy failed", err));
    };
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
    const getReport = async (caseUuid: string) => {
        setIsFilesLoading(true);
        try {
            const { data } = await HttpService.CoreApiGet(`inc-case/get-case-file/${caseUuid}`);
            const fetchedFiles = data?.body?.filename?.reverse() || [];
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
            const { data } = await HttpService.CoreApiGet(`inc-case/summary/report-all/${caseuuid}/1`);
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
            const { data } = await HttpService.CoreApiGet(`inc-case/summary/delete/report/${caseuuid}/1`);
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
        loadingNode.innerText = "AI is refining... 🧠";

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
        setButtonDisable(true)
        try {
            const { data } = await HttpService.CoreApiPost('inc-case/summary/report', {
                reportType: 1,
                caseUuid: caseuuid,
                jobUuid : selectedFile?.jobUuid
            })
            const id = data?.body?.requestUuid
            if (id) {
                handleResponse(id)
            }

        } catch (error: any) {
            const message = error?.response.data?.body?.message || error?.response.data?.message;
            toast.error(message || 'Something went wrong');
        }
    }
    const handleResponse = async (id: string) => {
        if (!isActiveRef.current) return; // stop if user switched tab/screen

        try {
            const data: any = await HttpService.CoreApiGet(`inc-case/summary/report/${id}/${caseuuid}/1`);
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
            setTimeout(() => {
                if (isActiveRef.current) handleResponse(id);
            }, 15000);

            const message = error?.response?.data?.body?.message || error?.response?.data?.message;
            toast.error(message || 'Something went wrong');
        }
    };
    const canSelectText = data && Object.keys(data).length > 0 && !buttonDisable;
    return (
        <DocumentNavbar menuItems={GetInsuranceMenuItems()}>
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
                        <p className='text-sm'>Generate Your Case Report</p>

                    </Box>
                    <Box sx={{ border: "1px solid #E5E7EB", padding: 1, borderRadius: "6px" , m : 1 }}>
                         {files?.length ?    <div ref={dropdownRef} className="relative  w-full">
                            <div onClick={() => setOpen(!open)} className="flex justify-between items-center border rounded-lg bg-[#F3F3F5] px-3 py-1 shadow-sm cursor-pointer">
                                <div className="truncate pr-2">
                                    <p className="text-sm font-medium truncate">{selectedFile?.summaryName}</p>
                                    <p className="text-xs text-gray-500">{selectedFile?.createdAt}</p>
                                </div>
                                <IoIosArrowDown className={`transition ${open ? "rotate-180" : ""}`} />
                            </div>

                            {open && (
                                <div className="absolute mt-1 w-full bg-white border rounded-md shadow-lg z-10 max-h-56 overflow-y-auto">
                                    {files?.length ? files.map((file, index) => (
                                        <div key={index} onClick={() => {
                                            setSelectedFile(file)
                                            setOpen(!open)
                                        }} className={`px-3 py-2 cursor-pointer hover:bg-gray-100 ${selectedFile?.summaryName === file.summaryName ? "bg-gray-200" : ""}`}>
                                            <p className="text-sm truncate">{file?.summaryName}</p>
                                            <p className="text-xs text-gray-500">{file?.createdAt}</p>
                                        </div>
                                    )) : null}
                                </div>
                            )}
                        </div> : null}
                        {files?.length ? <Box sx={{ border: "1px solid #E5E7EB", padding: 1, borderRadius: "6px", my: 1 }}>

                            {/* Card Header */}
                            <div className="flex justify-between items-center p-4 bg-gray-50 border-b border-gray-200">
                                <div className="flex items-center">
                                    <IoDocumentTextOutline fontSize={18} />
                                    <span className=" text-gray-800 text-xs font-semibold px-1  ">
                                        Data Sources
                                    </span>
                                </div>

                                {/* <div className="flex items-center space-x-3">
                                                                             Info Badge
                                                                             <span className="bg-white  border text-xs font-medium px-3 py-1.5 rounded-md">
                                                                               1 {" "}  Summary •    {`${selectedFile?.fileDetails?.length + " files" || "No Files"}`}
                                                                             </span>
                                                       
                                                                             Toggle Button (Closeable)
                                                                             <button
                                                                               onClick={toggleExpand}
                                                                               type='button'
                                                                               className="p-1  transition-transform duration-300"
                                                                               aria-expanded={isExpanded}
                                                                               aria-controls="card-content"
                                                                             >
                                                                               <IoIosArrowDown
                                                                                 className={`w-5 h-5 transition-transform duration-300 ${!isExpanded ? 'rotate-0' : 'rotate-180'}`}
                                                                               />
                                                                             </button>
                                                                           </div> */}
                            </div>

                            {/* Card Content (Collapsible) */}
                            <div
                                id="card-content"
                                className={`transition-all duration-500 ease-in-out overflow-hidden ${isExpanded ? 'max-h-[500px] py-2' : 'max-h-0 p-0'
                                    }`}
                            >


                                {/* <Box sx={{ border: "1px solid #E5E7EB", padding: 1, borderRadius: "6px" }} className="mb-3">
                                                       
                                                                             <div className="space-y-2">
                                                       
                                                                               <div className="font-medium">
                                                       
                                                                                 <span className="font-semibold">{selectedFile?.summaryName}</span>
                                                       
                                                                               </div>
                                                       
                                                                             </div>
                                                                           </Box> */}

                                {/* Case Files Section */}
                                <Box sx={{ border: "1px solid #E5E7EB", padding: 1, borderRadius: "6px", maxHeight: "300px", overflowY: "auto", width: "100%" }}>
                                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Case Files ({selectedFile?.fileDetails?.length})</h3>
                                    <div className="space-y-1">
                                        {selectedFile?.fileDetails?.length ? selectedFile?.fileDetails?.map((file: any, index: number) => (
                                            <FileItem
                                                key={index}
                                                icon={CiFileOn}
                                                name={file.fileName}
                                                tag={file?.fileUuid}
                                            // jobUuid={file?.jobUuid}
                                            />
                                        )) : null}
                                    </div>
                                </Box>
                            </div>
                        </Box> : <p className='my-2 text-center'>No Summary Found</p>}
                    </Box>
                    <Box sx={{ padding: 1 }}>
                        {data &&
                            (Object?.keys(data)?.length && !buttonDisable) ?
                            <Box sx={{ border: "1px solid #E5E7EB", padding: 2, borderRadius: "6px" }} >
                                <p className='text-sm font-medium flex gap-2 items-center'><LuSparkle
                                    size={16} />Report Refinement</p>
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
                                        className={`mx-auto cursor-not-allowed justify-center w-full flex gap-2 text-sm mt-3 px-5 items-center bg-[#0068B4] text-white p-2 rounded-md ${!selectedText ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#005c9e]'}`}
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
                                <p className='text-sm font-semibold flex gap-2 items-center'><LuSparkle
                                    size={16} />Generate Report</p>
                                <p className='text-xs  flex gap-2 items-center text-[#6A7282] mt-3'>Create a comprehensive legal case report with AI-powered analysis.</p>


                                <button
                                    type="submit"
                                    className={`mx-auto justify-center w-full flex gap-2 text-sm mt-3 px-5 items-center bg-[#0068B4] text-white p-2 rounded-md ${buttonDisable ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#005c9e]'}`}
                                    onClick={generateReport}
                                    disabled={buttonDisable}
                                >
                                    <NearMeOutlinedIcon fontSize="small" />
                                    Generate Report
                                </button>
                                <div className='flex gap-2 mt-3 text-xs  items-center text-[#6A7282]'>
                                    <AccessTimeIcon fontSize='small' className="text-[#6A7282]" /> <p>Takes 3-5 minutes. You'll be emailed when ready.</p>
                                </div>


                            </Box>
                        }


                        {/* --- Selected Text Box --- */}
                        {selectedText && (
                            <Box sx={{ mt: 1 }}>
                                <Box sx={{ border: "1px solid #FEEBC8", padding: 2, borderRadius: "6px", background: "#FFFBEB", color: "#B45309" }}>
                                    <p className='text-sm font-bold mb-1'>Selected Text:</p>
                                    <p className='text-sm italic overflow-y-auto max-h-24 bg-white p-1 rounded'>
                                        "{selectedText}"
                                    </p>
                                </Box>
                            </Box>
                        )}
                        {data && Object.keys(data).length > 0 ? (
                            <Box sx={{ color: "#193CB8", border: "1px solid #BEDBFF", padding: 2, borderRadius: "6px", background: "#EFF6FF", mt: 1 }} >
                                <p className='text-sm font-medium flex gap-2 items-center text-[#193CB8]'><IoSparklesOutline size={16} />How to Use</p>
                                <ul className='list-disc flex flex-col gap-3 p-3 text-sm'>
                                    <li>Highlight any text in the report to select it</li>
                                    <li>Use AI prompts like "make this more concise" or "expand on this"</li>
                                    <li>Click the edit icon to manually edit any section</li>
                                </ul>
                            </Box>
                        ) : null}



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
                            <p className='font-bold'>Case Report Document</p>
                            <p className='text-sm'>Click to edit, highlight to refine or view sources</p>
                        </div>
                        <div onClick={() => deleteData(caseuuid)}>
                            <RestartAltIcon />
                        </div>

                    </Box>
                    <Box
                        sx={{ height: "65vh", overflow: "auto", padding: 3 }}
                        ref={reportContentRef}
                        onMouseUp={canSelectText ? handleTextSelection : undefined}
                        onMouseDown={canSelectText ? handleTextSelection : undefined}
                    >

                        {loading ? <Loader /> : data &&
                            (Object?.keys(data)?.length && !buttonDisable) ?
                            <div >
                                <div style={{ position: "relative" }}>
                                    <div className='flex justify-end '>
                                        <button
                                            onClick={() => handleCopy(data?.response)}
                                            disabled={buttonDisable}
                                            className={`${!buttonDisable ? 'bg-[#1677FF] hover:bg-[#0A5FFF]' : 'bg-gray-400'
                                                } text-[13px] font-medium text-white py-1.5 px-3 rounded-md transition-all duration-200`}
                                        >
                                            Copy
                                        </button>
                                    </div>

                                    <div className="markdown-content" ref={markdownRef}>
                                        <ReactMarkdown>{data?.response}</ReactMarkdown>
                                    </div>

                                </div>
                            </div> :
                            buttonDisable ? <CaseReportLoading /> :


                                <CaseReportIntroSection />

                        }

                    </Box>


                </Box>
            </Box>
        </DocumentNavbar>
    )
}

export default MediationReport