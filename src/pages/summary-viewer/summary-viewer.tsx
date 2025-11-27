import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useParams } from '@reach/router';
import { GetInsuranceMenuItems } from 'components/Menu-Items/menu-items';
import UserInputSummary from 'components/userInput/userInputSummary';
import DocumentNavbar from 'layout/CaseLibraryDashboard';
import { FiFilter } from 'react-icons/fi';
import { IoIosArrowDown } from 'react-icons/io';
import { HttpService } from 'services/httpservice';
import { RoomService } from 'services/roomservice';

// --- New Interfaces for Duplicate Logic ---
interface DuplicateInfo {
    group_id?: string;
    similarity?: number;
    is_primary?: boolean;
}

// --- Updated SummaryData Interface ---
interface SummaryData {
    date?: string;
    summary?: string;
    reference?: string;
    pages?: number[];
    fileUrl?: string;
    fileName?: string;
    // New fields:
    record_uuid?: string;
    fileType?: number;
    duplicate_flag?: 'unique' | 'duplicate';
    duplicate_info?: DuplicateInfo | {};
    // ... existing fields
    provider?: string;
    provider_category?: string;
    insurer_decision?: string;
    expense_amount?: any;
    total_cost?: any;
    year?: string;
    EI?: any;
    RentalIncome?: any;
    employeeIncome?: any;
    otherIncome?: any;
    [key: string]: any;
}

interface Case {
    caseName?: string;
    defendant?: string;
    plaintiffFirstName?: string;
    applicantiffFirstName?: string;
    applicantiffLastName?: string;
    plaintiffLastName?: string;
    applicantiffDOB?: string;
    plaintiffDOB?: string;
    dateOfLossAB?: string;
    dateOfLoss?: string;
}

interface summaryPrompts {
    key: string;
    tabtitle: string;
    heading: string;
    display?: string;
}

interface caseData {
    caseData?: Case;
    summaryData?: SummaryData[];
}

interface FileItem {
    requestUuid?: string;
    createdAt?: string;
    status?: string;
    summaryName?: string;
}

// Pagination component
interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    itemsPerPage: number;
    totalItems: number;
}
const PaginationControls: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange, itemsPerPage, totalItems }) => {
    if (totalPages <= 1) return null;
    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);
    const handlePrevious = () => {
        if (currentPage > 1) onPageChange(currentPage - 1);
    };
    const handleNext = () => {
        if (currentPage < totalPages) onPageChange(currentPage + 1);
    };

    const pageNumbers: number[] = [];
    const maxPageButtons = 5;
    let startPage = 1, endPage = totalPages;
    if (totalPages <= maxPageButtons) {
        startPage = 1;
        endPage = totalPages;
    } else {
        const maxBefore = Math.floor(maxPageButtons / 2);
        const maxAfter = Math.ceil(maxPageButtons / 2) - 1;
        if (currentPage <= maxBefore) {
            startPage = 1;
            endPage = maxPageButtons;
        } else if (currentPage + maxAfter >= totalPages) {
            startPage = totalPages - maxPageButtons + 1;
            endPage = totalPages;
        } else {
            startPage = currentPage - maxBefore;
            endPage = currentPage + maxAfter;
        }
    }

    for (let i = startPage; i <= endPage; i++) pageNumbers.push(i);
    return (
        <div className="flex flex-col sm:flex-row justify-between items-center mt-4 px-1">
            <p className="text-sm text-gray-600 mb-2 sm:mb-0">
                Showing <span className="font-medium">{startItem}</span> to <span className="font-medium">{endItem}</span> of <span className="font-medium">{totalItems}</span> results
            </p>
            <nav>
                <ul className="inline-flex items-center 
-space-x-px">
                    <li>
                        <button
                            onClick={handlePrevious}

                            
disabled={currentPage === 1}
                            className="px-3 py-2 ml-0 leading-tight text-gray-500 bg-white border border-gray-300 rounded-l-lg hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Previous

      
                        </button>
                    </li>
                    {startPage > 1 && (
                        <li><span className="px-3 py-2 leading-tight text-gray-500 bg-white border border-gray-300">...</span></li>

       
                     )}
                    {pageNumbers.map(number => (
                        <li key={number}>
                            <button

            
                            onClick={() => onPageChange(number)}
                                className={`px-3 py-2 leading-tight border border-gray-300 ${currentPage === number ?
'bg-[#0068B4] text-white' : 'text-gray-500 bg-white hover:bg-gray-100'}`}
                            >
                                {number}
                            </button>

       
                         </li>
                    ))}
                    {endPage < totalPages && (
                        <li><span className="px-3 py-2 leading-tight text-gray-500 bg-white border border-gray-300">...</span></li>

        
                     )}
                    <li>
                        <button
                            onClick={handleNext}

                
                        disabled={currentPage === totalPages}
                            className="px-3 py-2 leading-tight text-gray-500 bg-white border border-gray-300 rounded-r-lg hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >

                       
             Next
                        </button>
                    </li>
                </ul>
            </nav>
        </div>
    );
};

// --- Main component ---
const SummaryViewer: React.FC = () => {
    const { caseuuid } = useParams();
    // base state
    const [fileUrl, setFileUrl] = useState('');
    const [page, setPage] = useState(1);
    const [data, setData] = useState<caseData>({});
    const [selectedIndex, setSelectedIndex] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [selectedFile, setSelectedFile] = useState<FileItem | undefined>(undefined);
    const [files, setFiles] = useState<FileItem[] | undefined>(undefined);
    // loading
    const [isFilesLoading, setIsFilesLoading] = useState(true);
    const [isSummaryLoading, setIsSummaryLoading] = useState(false);
    // processed
    const [preDolData, setPreDolData] = useState<SummaryData[]>([]);
    const [postDolData, setPostDolData] = useState<SummaryData[]>([]);
    const [prompts, setPrompts] = useState<summaryPrompts[] | undefined>(undefined);

    // filter options
    const [documentOptions, setDocumentOptions] = useState<string[]>([]);
    const [providerOptions, setProviderOptions] = useState<string[]>([]);
    const [sectionOptions, setSectionOptions] = useState<string[]>([]);

    const [providerCategoryOptions, setProviderCategoryOptions] = useState<string[]>([]);
    const [insurerDecisionOptions, setInsurerDecisionOptions] = useState<string[]>([]);
    // filter inputs
    const [filterDate, setFilterDate] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [filterDocument, setFilterDocument] = useState('All');
    const [dolFilter, setDolFilter] = useState('All');
    const [t4Data, setT4Data] = useState<any>([])
    const [noaData, setNoaData] = useState<any>([])
    const [filterProvider, setFilterProvider] = useState('All');
    const [filterSection, setFilterSection] = useState('All');
    const [filterProviderCategory, setFilterProviderCategory] = useState('All');
    const [filterInsurerDecision, setFilterInsurerDecision] = useState('All');
    // START: ADDED NEW STATE FOR DUPLICATE FILTER
    const [filterDuplicate, setFilterDuplicate] = useState('All');
    // END: ADDED NEW STATE FOR DUPLICATE FILTER
    const [incomeType, setIncomeType] = useState<any>([]);
    // resizable columns (keeps px widths but min widths enforced)
    const [columnWidths, setColumnWidths] = useState({
        date: 160,
        reference: 180,
        description: 300,
        status: 180,
        action: 160,
    });
    const [resizingColumn, setResizingColumn] = useState<string | null>(null);
    const startX = useRef(0);
    const startWidth = useRef(0);
    const MIN_WIDTH = 80;
    // pagination
    const [preDolCurrentPage, setPreDolCurrentPage] = useState(1);
    const [postDolCurrentPage, setPostDolCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 10;
    const filterRef = useRef<HTMLDivElement | null>(null);
    const [incomeActiveTab, setIncomeActiveTab] = useState("")
    // active tab
    const [activeTab, setActiveTab] = useState<summaryPrompts |
undefined>(undefined);
    const getSummaryCardStyles = (record: SummaryData) => {
        let summaryClass = 'text-gray-900';
        let rowClass = 'border border-gray-300';

        const info = record.duplicate_info as DuplicateInfo;
        if (record.duplicate_flag === 'duplicate' && info?.group_id) {
            if (info.is_primary === true) {
                summaryClass = 'font-semibold';
// Only left purple (color + width), rest gray
                rowClass = 'border border-gray-300 border-l-4 border-l-purple-400';
            } else {
                summaryClass = 'text-gray-700';
                rowClass = 'border border-gray-300 border-l-4 border-l-purple-400';
            }
        }

        return { summaryClass, rowClass };
    };



    // -----------------------------------------

    // Mouse handlers for resizing
    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>, columnName: string) => {
        e.preventDefault();
        setResizingColumn(columnName);
        startX.current = e.clientX;
        startWidth.current = columnWidths[columnName as keyof typeof columnWidths] ?? 150;
    };
    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!resizingColumn) return;
        const deltaX = e.clientX - startX.current;
        const newWidth = Math.max(MIN_WIDTH, Math.round(startWidth.current + deltaX));
        setColumnWidths(prev => ({
            ...prev,
            [resizingColumn]: newWidth
        }));
    }, [resizingColumn]);
    const handleMouseUp = useCallback(() => {
        setResizingColumn(null);
    }, []);
    useEffect(() => {
        if (resizingColumn) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [resizingColumn, handleMouseMove, handleMouseUp]);
    // fetch prompts
    const getSummaryViewerPrompts = async () => {
        try {
            const { data } = await RoomService.GetSummaryViewerPrompts();
            const prompt = JSON.parse(data?.body[0]?.prompt || '[]');
            setPrompts(prompt);
            if (prompt && prompt.length > 0) setActiveTab(prompt[0]);
        } catch (error) {
            console.error("Error fetching prompts:", error);
        }
    };

    // fetch files for case
    const getData = async (caseUuid: string) => {
        setIsFilesLoading(true);
        try {
            const { data } = await HttpService.CoreApiGet(`inc-case/get-all-summary/${caseUuid}`);
            const fetchedFiles = (data?.body || []);
            setFiles(fetchedFiles);
            if (fetchedFiles.length > 0) setSelectedFile(fetchedFiles[0]);
        } catch (error) {
            console.error('Error fetching files:', error);
            setFiles([]);
        } finally {
            setIsFilesLoading(false);
        }
    };
    // fetch summary data for selected file & active tab
    const getSummaryData = async (activeTabParam: summaryPrompts | undefined, id?: string) => {
        if (!activeTabParam || !id) return;
        setIsSummaryLoading(true);
        try {
            const response = await HttpService.CoreApiGet(`inc-case/get-${activeTabParam.key}-summary/${id}`);
            setData(response?.data?.body || {});
        } catch (error) {
            console.error("Error fetching summary data:", error);
            setData({});
        } finally {
            setIsSummaryLoading(false);
        }
    };

    // Effects
    useEffect(() => { getSummaryViewerPrompts(); }, []);
    useEffect(() => { if (caseuuid) getData(caseuuid); }, [caseuuid]);
    useEffect(() => { if (selectedFile?.requestUuid && activeTab) getSummaryData(activeTab, selectedFile.requestUuid); }, [selectedFile, activeTab]);
    // derive filter options when data changes
    useEffect(() => {
        if (!data?.summaryData) {
            setDocumentOptions([]);
            setProviderOptions([]);
            setSectionOptions([])
            setProviderCategoryOptions([]);
            setInsurerDecisionOptions([]);
            return;

      
        }
        const uniqueFiles = Array.from(
            new Set(
                data.summaryData
                    .map(item => item.fileName)
                    .filter((item): item is string => Boolean(item))

           
             )
        );
        setDocumentOptions(uniqueFiles);

        setProviderOptions(
            Array.from(
                new Set(
                    data.summaryData

                        .map(item =>
 
                           item.provider)
                        .filter((item): item is string => Boolean(item))
                )
            )
        );
        
        setSectionOptions(

            Array.from(

                new Set(
                    data.summaryData
                        .map(item => item.section)

                        .filter((item): 
                           item is string => Boolean(item))
                )

            )
        );
        setProviderCategoryOptions(
            Array.from(
                new Set(
                    data.summaryData
                        .map(item => item.provider_category)
                        .filter((item):
 
                           item is string => Boolean(item))
                )
            )
        );
        setInsurerDecisionOptions(
            Array.from(
                new Set(
                    data.summaryData
                        .map(item => item.insurer_decision)
                        .filter((item):
 
                           item is string => Boolean(item))
                )
            )
        );
    }, [data]);
    useEffect(() => {
        if (activeTab?.key === "income") {
            const incomeTypes = data?.summaryData?.map(item => item.incomeType);

            // ✅ unique banana
            const uniqueIncomeTypes = [...new Set(incomeTypes)];
            setIncomeType(uniqueIncomeTypes || [])
        }
    }, [activeTab, data])
    useEffect(() => {

  
        setIncomeActiveTab(incomeType[0])

    }, [incomeType, preDolData])
    useEffect(() => {
        // setIncomeActiveTab(incomeType[0])
        const currentData = preDolData?.filter((e) => e?.incomeType === incomeActiveTab)

        setT4Data(currentData)

    }, [incomeActiveTab])

    // process data + filters
    useEffect(() => {
        if (!data?.summaryData) {
            setPreDolData([]);

         
            setPostDolData([]);
            return;
        }

        let filtered = [...data.summaryData];

        if (filterDate) filtered = filtered.filter(item => item.date === filterDate);
        if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            filtered = filtered.filter(item => {
                const itemDate = item.date ? new Date(item.date) : null;
                return itemDate ? itemDate >= start && itemDate <= end : false;
            });
        }
        if (filterDocument !== 'All') filtered = filtered.filter(item => item.fileName === filterDocument);
        if (filterProvider !== 'All') filtered = filtered.filter(item => item.provider === filterProvider);
        if (filterProviderCategory !== 'All') filtered = filtered.filter(item => item.provider_category === filterProviderCategory);
        if (filterInsurerDecision !== 'All') filtered = filtered.filter(item => item.insurer_decision === filterInsurerDecision);
        if (filterSection !== 'All') filtered = filtered.filter(item => item.section === filterSection);

        // START: ADDED DUPLICATE FILTER LOGIC
        if (filterDuplicate !== 'All') {
            const filterValue = filterDuplicate.toLowerCase();
            filtered = filtered.filter(item => item.duplicate_flag === filterValue);
        }
        // END: ADDED DUPLICATE FILTER LOGIC

        const dateOfLossValue = data?.caseData?.dateOfLossAB ?? data?.caseData?.dateOfLoss;
        const dateOfLoss = dateOfLossValue ? new Date(dateOfLossValue) : null;

        if (dateOfLoss && !isNaN(dateOfLoss.getTime()) && activeTab?.key !== "income") {
            const pre: SummaryData[] = [];
            const post: SummaryData[] = [];
            filtered.forEach(item => {
                const itemDate = item.date ? new Date(item.date) : null;
                if (!itemDate || itemDate >= dateOfLoss) post.push(item);
                else pre.push(item);
            });
            setPreDolData(pre);
            setPostDolData(post);
        } else {
            console.log({ filtered }, "this condition");
            setPreDolData(filtered);
            setPostDolData([]);
        }

        setPreDolCurrentPage(1);
        setPostDolCurrentPage(1);
    }, [data, filterDate, startDate, endDate, filterDocument, filterProvider, filterProviderCategory, filterInsurerDecision, filterSection, activeTab, filterDuplicate]); // filterDuplicate dependency added
    // helpers for columns / colSpan
    const getTotalColumns = () => {
        if (activeTab?.key === "medical") return 3;
        if (activeTab?.key === "ocf" || activeTab?.key === "ocf6") return 4;
        return 5;
    };
    // pagination slicing
    const indexOfLastPreDolItem = preDolCurrentPage * ITEMS_PER_PAGE;
    const indexOfFirstPreDolItem = indexOfLastPreDolItem - ITEMS_PER_PAGE;
    const currentPreDolItems = preDolData.slice(indexOfFirstPreDolItem, indexOfLastPreDolItem);

    const indexOfLastPostDolItem = postDolCurrentPage * ITEMS_PER_PAGE;
    const indexOfFirstPostDolItem = indexOfLastPostDolItem - ITEMS_PER_PAGE;
    const currentPostDolItems = postDolData.slice(indexOfFirstPostDolItem, indexOfLastPostDolItem);

    // clear filters
    const handleClearFilters = () => {
        setFilterDate('');
        setStartDate('');
        setEndDate('');
        setFilterDocument('All');
        setDolFilter('All');
        setFilterProvider('All');
        setFilterSection('All')
        setFilterProviderCategory('All');
        setFilterInsurerDecision('All');
        // START: ADDED NEW CLEAR FOR DUPLICATE FILTER
        setFilterDuplicate('All');
        // END: ADDED NEW CLEAR FOR DUPLICATE FILTER
        setFileUrl('')
    };
    // file select
    const handleSelect = (file: FileItem) => {
        handleClearFilters();
        setSelectedFile(file);
        setOpen(false);
    };

    // loading / empty handlers
    if (isFilesLoading) {
        return (
            <DocumentNavbar menuItems={GetInsuranceMenuItems()}>
                <div className="flex justify-center items-center h-[80vh]">
                    <p className="text-lg font-semibold text-gray-600">Loading Summaries...</p>
                </div>

     
            </DocumentNavbar>
        );
    }

    if (!files || files.length === 0) {
        return (
            <DocumentNavbar menuItems={GetInsuranceMenuItems()}>
                <div className="flex justify-center items-center h-[80vh]">
                    <div className="text-center p-8 bg-gray-50 rounded-lg shadow-sm">

                       
                        <h2 className="text-xl font-bold text-gray-700">No Summaries Found</h2>
                        <p className="text-gray-500 mt-2">There are no summary documents available for this case yet.</p>
                    </div>
                </div>
            </DocumentNavbar>
        );
    }


    // render
    return (
        <DocumentNavbar menuItems={GetInsuranceMenuItems()}>
            <div className={`grid ${fileUrl ? "grid-cols-2" : "grid-cols-1"} items-start w-full gap-5 h-[75vh] overflow-hidden`}>
                <div className='relative shadow-md rounded-md h-[75vh] overflow-auto bg-white'>
                    {isSummaryLoading && (

              
                        <div className="absolute inset-0 bg-white bg-opacity-75 flex justify-center items-center z-30">
                            <p className="text-lg font-semibold text-gray-600">Loading Chronology...</p>
                        </div>

                    )}



      
                    {/* header controls */}
                    <div className='p-5 border-b sticky top-0 bg-white z-20'>
                        <div className='flex w-full justify-between items-center'>

                            <p
 
                                className='font-semibold'>{activeTab?.heading || "Untitled"}</p>
                            <div className='flex gap-3 items-center '>
                                <p onClick={() => 
{

                                    setShowFilters(true)
                                    // Scroll smoothly to filters area every time it's clicked
                   
                                    setTimeout(() => {

                                        filterRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
}, 100);
                                }} className='bg-[#F3F3F5] border shadow-sm p-3 items-center text-[#717182] flex gap-2 text-sm rounded-md px-4 cursor-pointer'>
                                    <FiFilter /> Filter...
                                </p>

                
                                <div className="relative w-[360px] max-w-full">
                                    <div onClick={() => setOpen(!open)} className="flex justify-between items-center border rounded-lg bg-[#F3F3F5] px-3 py-1 shadow-sm cursor-pointer">

                                
                                        <div className="truncate pr-2">

                                            <p className="text-sm font-medium truncate">{selectedFile?.summaryName}</p>

                                           
                                            <p className="text-xs text-gray-500">{selectedFile?.createdAt}</p>

                                        </div>
                                        <IoIosArrowDown className={`transition ${open ?
"rotate-180" : ""}`} />
                                    </div>

                                    {open && (

                       
                                        <div className="absolute mt-1 w-full bg-white border rounded-md shadow-lg z-10 max-h-56 overflow-y-auto">
                                            {files?.length ? files.map((file, index) => (

                        
                                                <div key={index} onClick={() => handleSelect(file)} className={`px-3 py-2 cursor-pointer hover:bg-gray-100 ${selectedFile?.summaryName === file.summaryName ? "bg-gray-200" : ""}`}>

                                                    <p className="text-sm truncate">{file?.summaryName}</p>

       
                                                    <p className="text-xs text-gray-500">{file?.createdAt}</p>
                                                </div>

     
                                            )) : null}
                                        </div>

                   
                                    )}

                                </div>
                            </div>


                       
                        </div>

                        <div className="mt-4 border-b border-gray-200 overflow-x-auto">
                            <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                                {prompts?.map((item) => (

     
                                    <button
                                        key={item.key}

                             
                                        onClick={() => {
                                            setActiveTab(item);
                                            handleClearFilters();
                                        }}
                                        className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${activeTab?.key === item.key ?
'border-[#0068B4] text-[#0068B4]' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                                    >
                                        {item.tabtitle}

                  
                                    </button>
                                ))}
                            </nav>

                      
                        </div>
                    </div>
                    <div ref={filterRef}></div>


                    {/* Filters panel */}
                    {showFilters && (

            
                        <div className="border rounded-lg bg-white p-4 mt-5 shadow-sm m-5">
                            <div
                                className="flex items-center justify-between mb-4">
                  
                                <div className="flex items-center gap-2">

                                    <FiFilter className="text-gray-600" />

                                    <h2 className="text-sm font-medium text-gray-700">Advanced Filters</h2>
     
                                </div>

                                <button onClick={() => setShowFilters(false)} className="text-xs text-gray-500 hover:underline">Hide Filters</button>
                            </div>

      
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">


                                <div>
                                    <label className="text-xs text-gray-500">Filter by 
Specific Date</label>


                                    <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="w-full border rounded-md px-2 py-1 mt-1 text-sm" />
                                </div>

                  
                                <div>


                                    <label className="text-xs text-gray-500">Date Range</label>
                                    <div className="flex gap-2 mt-1">

        
                                        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-1/2 border rounded-md px-2 py-1 text-sm" />

                                        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-1/2 border rounded-md px-2 py-1 text-sm" />

    
                                    </div>

                                </div>

                                <div>


    
                                    <label className="text-xs text-gray-500">Pre/Post Date of Loss</label>
                                    <select value={dolFilter} onChange={(e) => setDolFilter(e.target.value)} className="w-full border rounded-md px-2 py-1 mt-1 text-sm bg-white">

               
                                         <option value="All">Show All</option>

                                        <option value="Pre">Pre Date of Loss Only</option>

                            
                                        <option value="Post">Post Date of Loss Only</option>

                                    </select>

                                </div>

               
                                {activeTab?.key === "medical" && (

                                    <div>

                                        <label className="text-xs text-gray-500">Reference 
Document</label>

                                        <select value={filterDocument} onChange={(e) => setFilterDocument(e.target.value)} className="w-full border rounded-md px-2 py-1 mt-1 text-sm bg-white">
                                            <option value="All">All documents</option>


  
                                            {documentOptions.map(doc => <option key={doc} value={doc}>{doc}</option>)}
                                        </select>

              
                                    </div>

                                )}

                                {activeTab?.key === "medical" && (

          
                                    <div>

                                        <label className="text-xs text-gray-500">Provider Category</label>

                               
                                        <select value={filterProviderCategory} onChange={(e) => setFilterProviderCategory(e.target.value)} className="w-full border rounded-md px-2 py-1 mt-1 text-sm bg-white">

                                            <option value="All">All Categories</option>

                                 
                                            {providerCategoryOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}

                                        </select>

                                    </div>
         
                                )}



                                {activeTab?.key === "medical"
                                    && (
      
                                        <div>


                                            <label className="text-xs text-gray-500">Provider</label>
                    
                                            <select value={filterProvider} onChange={(e) => setFilterProvider(e.target.value)} className="w-full border rounded-md px-2 py-1 mt-1 text-sm bg-white">

                                                <option value="All">All Providers</option>
              
                                                {providerOptions?.length
                                                    ?
                                                    providerOptions.map(opt => <option key={opt} value={opt}>{opt}</option>) : "No Provider Found"}
                                            </select>
                                        </div>

        
                                    )}
                                {sectionOptions?.length ?
                                    <div>
                                        <label className="text-xs text-gray-500">Section</label>
                                        <select value={filterSection} onChange={(e) => setFilterSection(e.target.value)} className="w-full border rounded-md px-2 py-1 mt-1 text-sm bg-white">

      
                                            <option value="All">All Section</option>
                                            {sectionOptions?.length ?
                                                sectionOptions?.map(opt => <option key={opt} value={opt}>{opt}</option>) : "No Provider Found"}
                                        </select>
                                    </div>



                
                                    : null}


                                {activeTab?.key === "ocf" && (

                                    <div>

       
                                        <label className="text-xs text-gray-500">Insurer Decision</label>
                                        <select
                        
                                            value={filterInsurerDecision} onChange={(e) => setFilterInsurerDecision(e.target.value)} className="w-full border rounded-md px-2 py-1 mt-1 text-sm bg-white">

                                            <option value="All">All Decisions</option>

                       
                                            {insurerDecisionOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}

                                        </select>

                                   
                                    </div>
                                )}
                                
                                {/* START: ADDED DUPLICATE FILTER DROPDOWN */}
                                <div>
                                    <label className="text-xs text-gray-500">Duplicate Status</label>
                                    <select
                                        value={filterDuplicate}
                                        onChange={(e) => setFilterDuplicate(e.target.value)}
                                        className="w-full border rounded-md px-2 py-1 mt-1 text-sm bg-white"
                                    >
                                        <option value="All">Show All</option>
                                        <option value="Unique">Unique</option>
                                        <option value="Duplicate">Duplicate</option>
                                    </select>
                                </div>
                                {/* END: ADDED DUPLICATE FILTER DROPDOWN */}

                            </div>


                            <div className="flex items-center justify-end mt-4">
       
                                <button onClick={handleClearFilters} className="px-3 py-1 border rounded-md text-sm hover:bg-gray-50">Clear All Filters</button>

                            </div>

                        </div>
              
                    )}

                    {/* Case summary box */}

                    <div className='bg-[#E5F0FF] border border-[#E5F0FF] rounded-md p-5 grid grid-cols-2 
m-5'>
                        <div>
                  
                            <p><span className='text-[#0068B4]'>Case Name : </span> {data?.caseData?.caseName}</p>


                            <p className='mt-3'><span className='text-[#0068B4] '>Plaintiff/Applicant : </span> {data?.caseData?.plaintiffFirstName ||
                                data?.caseData?.applicantiffFirstName} {data?.caseData?.plaintiffLastName ||
                                    data?.caseData?.applicantiffLastName}</p>
                        </div>
                        <div>
                            <p><span className='text-[#0068B4]'>Defendant : </span> {data?.caseData?.defendant}</p>


                 
                            <p className='mt-3'><span className='text-[#0068B4] '>Date of Birth : </span> {data?.caseData?.applicantiffDOB ||
                                data?.caseData?.plaintiffDOB}</p>
                        </div>
                    </div>

                    {activeTab?.key === 'income' ?
                        // START INCOME TABLE
                        <div>
                            <div className="overflow-auto flex flex-col items-center">
                                {/* FIXED: Apply outer border, rounding, and shadow to a wrapper div */}
                                <div className="min-w-[98%] rounded-lg overflow-hidden shadow-sm border border-gray-300">
                                    {/* FIXED: Table uses border-collapse and w-full, removing redundant border classes */}
                                    <table className="w-full text-left table-fixed border-collapse">
                                        <thead className="bg-gray-100">
                                            <tr>
                                                <th className="border border-gray-300 px-4 py-2 font-semibold relative" style={{ minWidth: `${columnWidths.date}px` }}>
                                                    Date
                                                    <div onMouseDown={(e) => handleMouseDown(e, 'date')} className="absolute top-0 right-0 w-2 h-full cursor-col-resize bg-transparent hover:bg-gray-300" />
                                                </th>
                                                <th className="border border-gray-300 px-4 py-2 font-semibold relative" style={{ minWidth: `${columnWidths.reference}px` }}>
                                                    Pin Point Reference
                                                    <div onMouseDown={(e) => handleMouseDown(e, 'reference')} className="absolute top-0 right-0 w-2 h-full cursor-col-resize bg-transparent hover:bg-gray-300" />
                                                </th>
                                                <th className="border border-gray-300 px-4 py-2 font-semibold relative" style={{ minWidth: `${columnWidths.description}px` }}>
                                                    Summary
                                                    <div onMouseDown={(e) => handleMouseDown(e, 'description')} className="absolute top-0 right-0 w-2 h-full cursor-col-resize bg-transparent hover:bg-gray-300" />
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {t4Data?.length > 0 ? t4Data.map((item: SummaryData, index : number) => { // Added SummaryData type
                                                const rowKey = `income-${index}`;
                                                // 💡 Use helper function for dynamic styling
                                                const { summaryClass, rowClass } = getSummaryCardStyles(item);
                                                const info = item.duplicate_info as DuplicateInfo;
                                                // Check for duplicate flag
                                                const isDuplicate = item?.duplicate_flag === "duplicate";
                                                // Show badge if it's a duplicate and the previous one wasn't (to only show it once)
                                                const showDuplicateBadge = isDuplicate && (index === 0 || t4Data[index - 1]?.duplicate_flag !== "duplicate");
                                                return (
                                                    <tr
                                                        key={rowKey}
                                                        onClick={() => {
                                                            setFileUrl(item.fileUrl || '');
                                                            setPage(item.pages?.[0] ?? 1);
                                                            setSelectedIndex(rowKey);
                                                        }}
                                                        className={`cursor-pointer transition-colors ${selectedIndex === rowKey ?
                                                            "bg-yellow-50" : "hover:bg-yellow-50"}`}
                                                    >
                                                        {/* Apply border/background styling and remove old inline styling */}
                                                        <td className={` ${rowClass} border-gray-200 px-4 py-2 align-top break-words whitespace-pre-wrap`} style={{ minWidth: `${columnWidths.date}px` }}>
                                                            {item.date ||
                                                                "N/A"}
                                                            {/* Update badge logic to check for is_primary */}
                                                        </td>
                                                        <td className="border border-gray-300 px-4 py-2 align-top break-words whitespace-pre-wrap" style={{ minWidth: `${columnWidths.reference}px` }}>
                                                            {item.reference ||
                                                                "N/A"}
                                                            {showDuplicateBadge && (
                                                                <div className="mt-1 inline-block px-2 py-0.5 text-[10px] font-bold text-purple-800 rounded border ">
                                                                    {info.is_primary ? 'Possible Duplicate' : 'Duplicate'}
                                                                </div>
                                                            )}
                                                        </td>
                                                        {/* Apply summaryClass for text color */}
                                                        <td className={`border border-gray-300 px-4 py-2 align-top break-words whitespace-pre-wrap ${summaryClass}`} style={{ minWidth: `${columnWidths.description}px` }}>
                                                            <UserInputSummary userInput={item.summary ||
                                                                ""} />
                                                        </td>
                                                    </tr>
                                                );
                                            }) : <tr>
                                                <td colSpan={getTotalColumns()} className="text-center py-4 text-gray-500">
                                                    {isSummaryLoading ?
                                                        "Loading data..." : "No income summary data found."}
                                                </td>
                                            </tr>}
                                        </tbody>
                                    </table>
                                    {/* NEW: Closing the wrapper div */}
                                </div>
                                {/* Pagination Controls outside the wrapper, inside the overflow-auto div */}
                                <PaginationControls
                                    currentPage={preDolCurrentPage}
                                    totalPages={Math.ceil(preDolData.length / ITEMS_PER_PAGE)}
                                    onPageChange={setPreDolCurrentPage}
                                    itemsPerPage={ITEMS_PER_PAGE}
                                    totalItems={preDolData.length}
                                />
                            </div>
                        </div> // Income tab sub-menu
                        : activeTab?.key === "t4" ||
                            activeTab?.key === "noa" ? null : (
                                <>
                                    {/* Pre-DOL Table */}
                                    {preDolData.length > 0 && (
                                        <div className="p-5">
                                            <h3 className="text-lg font-semibold mb-3 text-gray-800">Pre Date of Loss</h3>
                                            <div className="overflow-auto flex flex-col items-center">
                                                {/* FIXED: Apply outer border, rounding, and shadow to a wrapper div */}
                                                <div className="min-w-[98%] rounded-lg overflow-hidden shadow-sm border border-gray-300">
                                                    {/* FIXED: Table uses border-collapse and w-full, removing redundant border classes */}
                                                    <table className="w-full text-left table-fixed border-collapse">
                                                        <thead className="bg-gray-100">
                                                            <tr>
                                                                <th className="border border-gray-300 px-4 py-2 font-semibold relative" style={{ minWidth: `${columnWidths.date}px` }}>
                                                                    {activeTab?.key === 'medical' ? 'Visit Date' : 'Date'}
                                                                    <div onMouseDown={(e) => handleMouseDown(e, 'date')} className="absolute top-0 right-0 w-2 
h/full cursor-col-resize bg-transparent hover:bg-gray-300" />
                                                                </th>
                                                                <th className="border border-gray-300 px-4 py-2 font-semibold relative" style={{ minWidth: `${columnWidths.reference}px` }}>
                                                                    Pinpoint Reference
                                                                    <div onMouseDown={(e) => handleMouseDown(e, 'reference')} className="absolute top-0 right-0 w-2 h-full cursor-col-resize bg-transparent hover:bg-gray-300" />
                                                                </th>
                                                                {activeTab?.key === "ocf6" && (
                                                                    <th className="border border-gray-300 px-4 py-2 font-semibold relative" style={{ minWidth: `${columnWidths.description}px` }}>
                                                                        Total Expenses
                                                                        <div onMouseDown={(e) => handleMouseDown(e, 'description')} className="absolute top-0 right-0 w-2 h-full cursor-col-resize bg-transparent hover:bg-gray-300" />
                                                                    </th>
                                                                )}
                                                                {activeTab?.key === "ocf" && (
                                                                    <th className="border border-gray-300 px-4 py-2 font-semibold relative" style={{ minWidth: `${columnWidths.description}px` }}>
                                                                        Total Cost
                                                                        <div onMouseDown={(e) => handleMouseDown(e, 'description')} className="absolute top-0 right-0 w-2 h-full cursor-col-resize bg-transparent hover:bg-gray-300" />
                                                                    </th>
                                                                )}
                                                                <th className="border border-gray-300 px-4 py-2 font-semibold">Summary</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {currentPreDolItems.length > 0 ? currentPreDolItems.map((item: SummaryData, index) => { // Added SummaryData type
                                                                const rowKey = `pre-${indexOfFirstPreDolItem + index}`;
                                                                // 💡 Use helper function for dynamic styling
                                                                const { summaryClass, rowClass } = getSummaryCardStyles(item);
                                                                const info = item.duplicate_info as DuplicateInfo;
                                                                // Check for duplicate flag
                                                                const isDuplicate = item?.duplicate_flag === "duplicate";
                                                                // Show badge if it's a duplicate and the previous one wasn't (to only show it once) 
                                                                const showDuplicateBadge = isDuplicate && (index === 0 || preDolData[indexOfFirstPreDolItem + index - 1]?.duplicate_flag !== "duplicate");
                                                                return (
                                                                    <tr
                                                                        key={rowKey}
                                                                        onClick={() => {
                                                                            setFileUrl(item.fileUrl ||
                                                                                '');
                                                                            setPage(item.pages?.[0] ?? 1);
                                                                            setSelectedIndex(rowKey);
                                                                        }}
                                                                        className={`cursor-pointer transition-colors ${selectedIndex === rowKey ?
                                                                            "bg-yellow-50" : "hover:bg-yellow-50"}`}
                                                                    >
                                                                        {/* Apply border/background styling and remove old inline styling */}
                                                                        <td className={` ${rowClass} border-gray-200 px-4 py-2 align-top break-words whitespace-pre-wrap`} style={{ minWidth: `${columnWidths.date}px` }}>
                                                                            {item.date ??
                                                                                "N/A"}
                                                                            {/* Update badge logic to check for is_primary */}
                                                                        </td>
                                                                        <td className="border border-gray-300 px-4 py-2 align-top break-words whitespace-pre-wrap" style={{ minWidth: `${columnWidths.reference}px` }}>{item.reference ??
                                                                            "N/A"}
                                                                            {showDuplicateBadge && (
                                                                                <div className="mt-1 inline-block px-2 py-0.5 text-[10px] font-bold text-purple-800 bg-purple-100 rounded border ">
                                                                                    {info.is_primary ? 'Possible Duplicate' : 'Duplicate'}
                                                                                </div>
                                                                            )}</td>
                                                                        {activeTab?.key === "ocf6" && <td className="border border-gray-300 px-4 py-2 align-top break-words whitespace-pre-wrap" style={{ minWidth: `${columnWidths.description}px` }}>{item.expense_amount ??
                                                                            "N/A"}</td>}
                                                                        {activeTab?.key === "ocf" && <td className="border border-gray-300 px-4 py-2 align-top break-words whitespace-pre-wrap" style={{ minWidth: `${columnWidths.description}px` }}>{item.total_cost ??
                                                                            "N/A"}</td>}
                                                                        {/* Apply summaryClass for text color */}
                                                                        <td className={`border border-gray-300 px-4 py-2 align-top break-words whitespace-pre-wrap ${summaryClass}`}><UserInputSummary userInput={item.summary ||
                                                                            ""} /></td>
                                                                    </tr>
                                                                );
                                                            }) : <tr>
                                                                <td colSpan={getTotalColumns()} className="text-center py-4 text-gray-500">
                                                                    {isSummaryLoading ?
                                                                        "Loading data..." : "No pre-Date of Loss summary data found."}
                                                                </td>
                                                            </tr>}
                                                        </tbody>
                                                    </table>
                                                </div> {/* NEW: Closing the wrapper div */}
                                                <PaginationControls
                                                    currentPage={preDolCurrentPage}
                                                    totalPages={Math.ceil(preDolData.length / ITEMS_PER_PAGE)}
                                                    onPageChange={setPreDolCurrentPage}
                                                    itemsPerPage={ITEMS_PER_PAGE}
                                                    totalItems={preDolData.length}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Post-DOL Table */}
                                    {postDolData.length > 0 && (
                                        <div className="p-5">
                                            <h3 className="text-lg font-semibold mb-3 text-gray-800">Post Date of Loss</h3>
                                            <div className="overflow-auto flex flex-col items-center">
                                                {/* FIXED: Apply outer border, rounding, and shadow to a wrapper div */}
                                                <div className="min-w-[98%] rounded-lg overflow-hidden shadow-sm border border-gray-300">
                                                    {/* FIXED: Table uses border-collapse and w-full, removing redundant border classes */}
                                                    <table className="w-full text-left table-fixed border-collapse">
                                                        <thead className="bg-gray-100">
                                                            <tr>
                                                                <th className="border border-gray-300 px-4 py-2 font-semibold relative" style={{ minWidth: `${columnWidths.date}px` }}>
                                                                    {activeTab?.key === 'medical' ?
                                                                        'Visit Date' : 'Date'}
                                                                    <div onMouseDown={(e) => handleMouseDown(e, 'date')} className="absolute top-0 right-0 w-2 h-full cursor-col-resize bg-transparent hover:bg-gray-300" />
                                                                </th>
                                                                <th className="border border-gray-300 px-4 py-2 font-semibold relative" style={{ minWidth: `${columnWidths.reference}px` }}>
                                                                    Pinpoint Reference
                                                                    <div onMouseDown={(e) => handleMouseDown(e, 'reference')} className="absolute top-0 right-0 w-2 h-full cursor-col-resize bg-transparent hover:bg-gray-300" />
                                                                </th>
                                                                {activeTab?.key === "ocf6" && (
                                                                    <th className="border border-gray-300 px-4 py-2 font-semibold relative" style={{ minWidth: `${columnWidths.description}px` }}>
                                                                        Total Expenses
                                                                        <div onMouseDown={(e) => handleMouseDown(e, 'description')} className="absolute top-0 right-0 w-2 h-full cursor-col-resize bg-transparent hover:bg-gray-300" />
                                                                    </th>
                                                                )}
                                                                {activeTab?.key === "ocf" && (
                                                                    <th className="border border-gray-300 px-4 py-2 font-semibold relative" style={{ minWidth: `${columnWidths.description}px` }}>
                                                                        Total Cost
                                                                        <div 
                                                                            onMouseDown={(e) => handleMouseDown(e, 'description')} className="absolute top-0 right-0 w-2 h-full cursor-col-resize bg-transparent hover:bg-gray-300" />
                                                                    </th>
                                                                )}
                                                                <th className="border border-gray-300 px-4 py-2 font-semibold">Summary</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {currentPostDolItems.length > 0 ?
                                                                currentPostDolItems.map((item: SummaryData, index) => { // Added SummaryData type
                                                                    const rowKey = `post-${indexOfFirstPostDolItem + index}`;
                                                                    // 💡 Use helper function for dynamic styling
                                                                    const { summaryClass, rowClass } = getSummaryCardStyles(item);
                                                                    const info = item.duplicate_info as DuplicateInfo;
                                                                    const isDuplicate = item?.duplicate_flag === "duplicate";
                                                                    const showDuplicateBadge = isDuplicate && (index === 0 || postDolData[indexOfFirstPostDolItem + index - 1]?.duplicate_flag !== "duplicate");
                                                                    return (
                                                                        <tr
                                                                            key={rowKey}
                                                                            onClick={() => {
                                                                                setFileUrl(item.fileUrl || '');
                                                                                setPage(item.pages?.[0] ?? 1);
                                                                                setSelectedIndex(rowKey);
                                                                            }}
                                                                            className={`cursor-pointer transition-colors ${selectedIndex === rowKey ?
                                                                                "bg-yellow-50" : "hover:bg-yellow-50"}`}
                                                                        >
                                                                            <td className={` ${rowClass} border-gray-200 px-4 py-2 align-top break-words whitespace-pre-wrap`} style={{ minWidth: `${columnWidths.date}px` }}>
                                                                                {item.date ?? "N/A"}
                                                                            </td>
                                                                            <td className="border border-gray-300 px-4 py-2 align-top break-words whitespace-pre-wrap" style={{ minWidth: `${columnWidths.reference}px` }}>{item.reference ?? "N/A"}
                                                                                {showDuplicateBadge && (
                                                                                    <div className="mt-1 inline-block px-2 py-0.5 text-[10px] font-bold text-purple-800 bg-purple-100 rounded border ">
                                                                                        {info.is_primary ? 'Possible Duplicate' : 'Duplicate'}
                                                                                    </div>
                                                                                )}</td>
                                                                            {activeTab?.key === "ocf6" && <td className="border border-gray-300 px-4 py-2 align-top break-words whitespace-pre-wrap" style={{ minWidth: `${columnWidths.description}px` }}>{item.expense_amount ?? "N/A"}</td>}
                                                                            {activeTab?.key === "ocf" && <td className="border border-gray-300 px-4 py-2 align-top break-words whitespace-pre-wrap" style={{ minWidth: `${columnWidths.description}px` }}>{item.total_cost ?? "N/A"}</td>}
                                                                            {/* Apply summaryClass for text color */}
                                                                            <td className={`border border-gray-300 px-4 py-2 align-top break-words whitespace-pre-wrap ${summaryClass}`}><UserInputSummary userInput={item.summary ||
                                                                                ""} /></td>
                                                                        </tr>
                                                                    );
                                                                }) : <tr>
                                                                    <td colSpan={getTotalColumns()} className="text-center py-4 text-gray-500">
                                                                        {isSummaryLoading ?
                                                                            "Loading data..." : "No post-Date of Loss summary data found."}
                                                                    </td>
                                                                </tr>}
                                                        </tbody>
                                                    </table>
                                                </div> {/* NEW: Closing the wrapper div */}
                                                <PaginationControls
                                                    currentPage={postDolCurrentPage}
                                                    totalPages={Math.ceil(postDolData.length / ITEMS_PER_PAGE)}
                                                    onPageChange={setPostDolCurrentPage}
                                                    itemsPerPage={ITEMS_PER_PAGE}
                                                    totalItems={postDolData.length}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* If neither Pre nor Post data exists */}
                                    {preDolData.length === 0 && postDolData.length === 0 && (
                                        <div className="text-center p-5 text-gray-500">
                                            {isSummaryLoading ?
                                                "Loading summary data..." : "No summary data found for the current tab and filters."}
                                        </div>
                                    )}
                                </>

                            )}
                </div>

                {/* PDF preview panel */}
                {fileUrl && (
                    <div className="border rounded shadow-sm p-2 bg-white relative">

                        <button
                            onClick={() => {
                                setSelectedIndex('');

                                setFileUrl(''); setPage(0);
                            }}
                            className="absolute top-2 left-2 z-10 text-white rounded-md bg-red-500 text-sm px-3 py-1 shadow-md hover:bg-red-600"

                        >
                            Close
                        </button>
                        <iframe

                            key={`${fileUrl}-${page}`}
                            src={`${fileUrl}#page=${page}`}
                            title="PDF Preview"
                            className="w-full h-[80vh] border rounded 
shadow"
                        />
                        <div className="text-center mt-2 text-sm text-gray-600">Showing page {page}</div>
                    </div>
                )}

            </div>
        </DocumentNavbar>
    );
};

export default SummaryViewer;