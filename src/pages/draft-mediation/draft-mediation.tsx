import { RefObject } from '@fullcalendar/core/preact'
import {
  Box,
  Divider,
  FormControl,
  FormControlLabel,

  Radio,
  RadioGroup,
  Tooltip,
  Typography
} from '@mui/material'
import { GetInsuranceMenuItems } from 'components/Menu-Items/menu-items'
import DocumentNavbar from 'layout/CaseLibraryDashboard'
import React, { useEffect, useRef, useState } from 'react'
import { FaArrowRight } from 'react-icons/fa'
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io'
import { RoomService } from 'services/roomservice'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import colors from 'styles/color'
import Loader from 'components/common/Loader/loader'
import TextTyper from 'components/common/TextTyper/text-typer'
import { HttpService } from 'services/httpservice'
import { toast } from 'react-toastify'
import { handleKeyPress, projectName } from 'utils/functions'
import { useAppDispatch, useAppSelector } from 'store/store-hooks'
import ReactMarkdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import { IoArrowForwardCircleOutline, IoDocumentTextOutline, IoSparklesOutline } from 'react-icons/io5'
import AudioRecorder from 'components/voice-recorder'
import { continous_summary_status } from 'store/slices/user-slice'
import Input from 'components/form/Input'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, IBorderOptions, BorderStyle } from 'docx';
import CopyToClipboard from 'react-copy-to-clipboard'
import { LuBrain } from 'react-icons/lu';
import { CiFileOn, CiLocationArrow1 } from "react-icons/ci";
import NearMeOutlinedIcon from '@mui/icons-material/NearMeOutlined';
import { useParams } from '@reach/router'
import { FaCaretDown } from 'react-icons/fa6'
import TextTyperInsurace from 'components/common/TextTyper/text-typer-insurace'
import CustomSections from 'components/CustomSection/custom-section'
import { marked } from 'marked'
interface FileItemProps {
  icon: any;
  name: string;
  jobUuid?: string;
  tag?: string; // Tag is optional for the source files
}
const FileItem: React.FC<FileItemProps> = ({ icon: Icon, name, tag }) => (
  <div className="flex justify-between items-center  mt-1  ">
    <div className="flex items-center space-x-3">
      <Icon className="w-4 h-4 text-gray-500" />
      <span className="text-sm font-medium text-gray-800 text-wrap">{name}</span>
    </div>
    {/* <span className="bg-gray-200 text-gray-600 text-xs font-medium px-2.5 py-1 rounded-md border border-gray-300">
      {tag}
    </span> */}
  </div>
);
interface defaultyChatPromptsProps {
  key: string
  value: string
  display: boolean
  description: string
  placeholder: string
}
interface FileItem {
  requestUuid: string;
  createdAt: string;
  status: string;
  summaryName: string;
  fileDetails: {
    fileName: string,
    fileUuid: string
  }[]
}

const DraftMediation = () => {
  const [defaultyChatPrompts, setdefaultyChatPrompts] = useState<
    defaultyChatPromptsProps[]
  >([])
  const { caseuuid } = useParams();
  const [buttonDisable, setButtonDisable] = useState(false)
  const { email: userName, continousSummaryChat } = useAppSelector((state) => state?.userReducer?.value)
  const [dots, setDots] = useState('')
  const loadingRef: RefObject<HTMLDivElement> = useRef(null)
  const [chatData, setChatData] = useState<any>([])
  const [showDropDown, setShowDropDown] = useState(true)
  const [continousText, setContinousText] = useState('')
  const chatContainerRef = useRef<HTMLDivElement | null>(null)
  const [deleteChatLoader, setDeleteChatLoader] = useState(false)
  const [selectedValue, setSelectedValue] = useState<string>('')
  const [streamingText, setStreamingText] = useState(false)
  const [question, setQuestion] = useState('');
  const dispatch = useAppDispatch();
  const [isFilesLoading, setIsFilesLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<any>();
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [files, setFiles] = useState<FileItem[]>();
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const analysisInputRef = useRef<HTMLTextAreaElement | null>(null)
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
const handleCopy = async (markdown: string) => {
  const htmlContent = await marked(markdown); // await if marked returns a Promise

  await navigator.clipboard.write([
    new ClipboardItem({
      "text/html": new Blob([htmlContent], { type: "text/html" }),
      "text/plain": new Blob([markdown], { type: "text/plain" }), // fallback
    }),
  ]);

  toast.success("Formatted content copied!");
};


  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };
  const getData = async (caseUuid: string) => {
    setIsFilesLoading(true);
    try {
      const { data } = await HttpService.CoreApiGet(`inc-case/get-case-file/${caseUuid}`);
      const fetchedFiles = (data?.body?.filename || []);
      setFiles(fetchedFiles);
      if (fetchedFiles.length > 0) setSelectedFile(fetchedFiles[0]);
    } catch (error) {
      console.error('Error fetching files:', error);
      setFiles([]);
    } finally {
      setIsFilesLoading(false);
    }
  };
  useEffect(() => {
    if (caseuuid) {

      getData(caseuuid)
    }

  }, [caseuuid])
  // Animate dots
  useEffect(() => {
    const dotInterval = setInterval(() => {
      setDots((prev) => (prev.length < 3 ? prev + '.' : ''))
    }, 500)
    return () => clearInterval(dotInterval)
  }, [])

  // Smooth scroll to bottom
  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight
      }
    })
  }

  // Auto scroll when chatData updates
  useEffect(() => {
    if (chatData?.length) scrollToBottom()
  }, [chatData])

  const sendingResponse = async () => {
    try {
      if (!selectedValue && !question && !continousText) {
        toast.error('Write question or select option')
        return
      }

      const payload: any = {}
      if (selectedValue) payload.promptType = selectedValue
      if (question || continousText) payload.userQuery = question || continousText;
      payload.caseUuid = caseuuid
      payload.jobUuid = selectedFile?.jobUuid;

      setQuestion('')
      setSelectedValue('')
      setContinousText('')
      scrollToLoadingSection()
      setButtonDisable(true)

      const { data } = await HttpService.CoreApiPost('inc-case/report', payload)
      dispatch(continous_summary_status(true))
      const id = data?.body?.requestUuid
      if (id) {
        handleResponse(id)
      }
      else {
        setButtonDisable(false)
        const message = data?.body?.message || data?.message;
        toast.info(message)
      }
    } catch (error: any) {
      console.error('Error sending response:', error)
      setButtonDisable(false);
      const message = error?.response.data?.body?.message || error?.response.data?.message;
      toast.error(message || 'Something went wrong');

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
    const elements: TextRun[] = [];
    // Regex handles bold, italic, bold+italic, code, superscript, links, and plain text
    const regex =
      /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|__[^_]+__|_[^_]+_|`[^`]+`|\^[^^]+\^|\[([^\]]+)\]\(([^)]+)\)|[^*_`^\[]+)/g;

    let match;
    while ((match = regex.exec(text)) !== null) {
      const token = match[0];

      if (token.startsWith('***') && token.endsWith('***')) {
        // Bold + Italic
        elements.push(new TextRun({
          text: token.slice(3, -3),
          bold: true,
          italics: true
        }));

      } else if (token.startsWith('**') && token.endsWith('**')) {
        // Bold
        elements.push(new TextRun({
          text: token.slice(2, -2),
          bold: true
        }));

      } else if ((token.startsWith('__') && token.endsWith('__')) || (token.startsWith('_') && token.endsWith('_'))) {
        // Italic
        elements.push(new TextRun({
          text: token.replace(/^_+|_+$/g, ''),
          italics: true
        }));

      } else if (token.startsWith('`') && token.endsWith('`')) {
        // Inline code
        elements.push(new TextRun({
          text: token.slice(1, -1),
          font: { name: 'Courier New' }
        }));

      } else if (token.startsWith('^') && token.endsWith('^')) {
        // Superscript
        elements.push(new TextRun({
          text: token.slice(1, -1),
          superScript: true
        }));

      } else if (token.startsWith('[') && token.includes('](')) {
        // Markdown link [text](url)
        const linkText = match[2];
        const linkUrl = match[3];
        elements.push(new TextRun({
          text: linkText,
          style: "Hyperlink",
          underline: { type: "single" },
          color: "0000FF"
        }));
        // If you want the actual link to be clickable:
        elements.push(new TextRun({
          text: ` (${linkUrl})`,
          color: "808080"
        }));

      } else {
        // Plain text
        elements.push(new TextRun({ text: token }));
      }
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

  const prompts = async () => {
    try {
      const { data } = await RoomService.GetDraftMediationPrompts()
      const prompt = JSON.parse(data?.body[0]?.prompt)
      setdefaultyChatPrompts(prompt)
    } catch (error) {
      console.error('Error fetching prompts:', error)
    }
  }

  useEffect(() => {
    prompts()
    dispatch(continous_summary_status(false))
  }, [])
  // console.log({ selectedFile });
  const handleResponse = async (id: string) => {
    // ✅ If tab is not active, stop here
    // if (document.visibilityState !== 'visible') {
    //   console.log("Tab inactive, stopping polling");
    //   return;
    // }

    try {
      const data: any = await HttpService.CoreApiGet(`inc-case/report/${id}/${caseuuid}`);
      const status = data?.data?.body?.status;

      if (status === 0) {
        // ✅ Only continue polling if tab is visible
        // if (document.visibilityState === 'visible') {
        setTimeout(() => handleResponse(id), 15000);
        // }
      } else if (data?.data?.body[0]?.status === 1) {
        setStreamingText(true);
        setButtonDisable(false);
        setChatData(data?.data?.body);
      } else {
        console.warn('Unexpected status:', status);
      }
    } catch (error) {
      console.error('Error while fetching response:', error);
      // ✅ Retry only when user is on the tab
      // if (document.visibilityState === 'visible') {
      //   setTimeout(() => handleResponse(id), 15000);
      // }
    }
  };
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setContinousText(value);

    if (inputRef.current) {
      const el = inputRef.current;

      // Reset height to minimal before measuring scrollHeight
      el.style.height = "20px";

      if (value.trim() === "") {
        // Use requestAnimationFrame to ensure DOM updates before applying height reset
        requestAnimationFrame(() => {
          el.style.height = "20px";
        });
      } else {
        // Expand naturally but cap at 150px
        el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
      }
    }
  };

  const getFullData = async () => {
    try {
      const { data } = await HttpService.CoreApiGet(`inc-case/report/${caseuuid}`)
      setChatData(data?.body)

    } catch (error) {
      console.error('Error getting full data:', error)
    }
  }

  useEffect(() => {
    getFullData()
  }, [])

  const scrollToLoadingSection = () => {
    setTimeout(() => {
      if (loadingRef.current) {
        loadingRef.current.scrollIntoView({ behavior: 'smooth' })
      }
    }, 100)
  }
  const deleteChat = async () => {
    setButtonDisable(false);
    setDeleteLoading(true)
    try {
      const response = await HttpService.CoreApiGet('inc-case/delete/report');
      setChatData([])
      setDeleteLoading(false)
    } catch (error) {
      setDeleteLoading(false)
    }
  }
  return (
    <DocumentNavbar menuItems={GetInsuranceMenuItems()}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: '35% 64.5%',
          justifyContent: 'space-between',
          gap: '8px',
          height: '75vh',
          width: '100%'
        }}
      >
        {/* Left Panel */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            sendingResponse()
          }}
        >
          <FormControl
            sx={{
              bgcolor: '#ffffff',
              width: '100%',
              height: '78vh',
              overflowY: 'hidden',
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
                // mb: '5px',
                zIndex: 5,
                color: "@003864",
                borderBottom: "1px solid #E5E7EB"
              }}
            >
              <p className='font-bold'>Analysis</p>
              <p className='text-sm'>Analyze and Refine content</p>
            </Box>

            {/* Main Input */}
            <Box sx={{
              padding: 2, overflowY: "auto", scrollBehavior: 'smooth',

              // 🌈 custom scrollbar
              '&::-webkit-scrollbar': {
                width: '4px',
                height: "20px"
              },
              '&::-webkit-scrollbar-track': {
                background: '#f5f5f5',
                borderRadius: '10px',
                marginBlock: '14px', // 🧩 creates top & bottom space → makes thumb shorter
              },
              '&::-webkit-scrollbar-thumb': {
                background: 'linear-gradient(180deg, #003864 0%, #003864 100%)',
                borderRadius: '10px',
                minHeight: '25px', // ensures it doesn’t stretch
              },
              '&::-webkit-scrollbar-thumb:hover': {
                background: 'linear-gradient(180deg, #0F4FCF 0%, #0A3AA8 100%)',
              },
            }}>
              <Box
                sx={{
                  px: 1,
                  borderRadius: '6px',
                  gap: 2,
                  display: 'flex',
                  flexDirection: 'column',

                  // border: '1px solid #0090FF', 
                  // padding: 1
                }}
              >
                <Box sx={{ border: "1px solid #E5E7EB", padding: 1, borderRadius: "6px", m: 1 }}>
                  {files?.length ? <div ref={dropdownRef} className="relative  w-full">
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
                <Box sx={{ width: "100%" }}>
                  {/* <CustomSections /> */}
                </Box>

                <Box sx={{ border: "1px solid #E5E7EB", padding: 2, borderRadius: "6px" }} >
                  <p className='text-sm font-medium flex gap-2 items-center'><LuBrain size={16} />  Analysis Prompt</p>
                  <textarea
                    disabled={buttonDisable || Boolean(continousText)}
                    onKeyPress={(e) => handleKeyPress(e, sendingResponse)}
                    value={question}
                    ref={analysisInputRef}
                    onChange={(e) => setQuestion(e?.target?.value)}
                    rows={5}
                    className="w-full outline-none rounded-md  mt-3 p-2  text-sm bg-[#F3F3F5] "
                    placeholder="Analyze the documents, extract key points, identify patterns..."
                  ></textarea>
                  {!buttonDisable && (
                    <button type="submit" className="mx-auto  justify-center w-full flex gap-2 text-sm mt-3 px-5 items-center bg-[#0068B4] text-white p-2 rounded-md">
                      <NearMeOutlinedIcon fontSize="small" />
                      Generate Analysis
                    </button>
                  )}
                </Box>
                <Box sx={{ border: "1px solid #E5E7EB", padding: 1, borderRadius: "6px" }} >

                  <FormControl
                    sx={{

                      // height: '250px',
                      // overflowY: 'auto',
                      width: '100%',
                      padding: 1
                    }}
                    disabled={buttonDisable}
                  >
                    <p className='text-sm font-medium flex gap-2 items-center'><IoSparklesOutline size={16} /> Quick Actions</p>
                    <Box
                      sx={{
                        // maxHeight: 280,
                        // overflowY: 'auto',
                        // pr: 0.5,

                      }}
                    >
                      <RadioGroup>
                        {defaultyChatPrompts?.map(
                          (option: defaultyChatPromptsProps, index: number) =>
                            option?.display && (
                              <Box
                                key={index}
                                sx={{
                                  mb: 1.2,
                                  p: 1.2,
                                  // border:
                                  //   selectedValue === option.value
                                  //     ? '1.5px solid #1677FF'
                                  //     : '1px solid #E0E0E0',
                                  borderRadius: '10px',
                                  backgroundColor:
                                    selectedValue === option.value ? '#F5F9FF' : '#fff',
                                  // boxShadow:
                                  //   selectedValue === option.value
                                  //     ? '0 2px 6px rgba(22,119,255,0.15)'
                                  //     : '0 1px 2px rgba(0,0,0,0.05)',
                                  transition: '0.25s ease',
                                  cursor:
                                    option?.placeholder === 'coming soon'
                                      ? 'not-allowed'
                                      : 'pointer',
                                  opacity: option?.placeholder === 'coming soon' ? 0.7 : 1,
                                  // '&:hover': {
                                  //   boxShadow: '0 3px 6px rgba(0,0,0,0.1)',
                                  //   transform: 'translateY(-1px)',
                                  // },
                                }}
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                  }}
                                >
                                  <FormControlLabel
                                    value={option.value}
                                    disabled={option?.placeholder === 'coming soon'}
                                    control={<Radio size="small" />}
                                    checked={selectedValue === option.value}
                                    onClick={() => {
                                      setSelectedValue((prev) => {
                                        const newValue = prev === option.value ? '' : option.value;
                                        setQuestion(option ? option.key : '');
                                        return newValue;
                                      })
                                      setTimeout(() => {
                                        analysisInputRef.current?.scrollIntoView({
                                          behavior: 'smooth',
                                          block: 'center',
                                        });
                                      }, 100);
                                    }
                                    }
                                    label={
                                      <Typography
                                        variant="body2"
                                        sx={{
                                          fontWeight: 600,
                                          fontSize: '13px',
                                          color: '#1f1f1f',
                                        }}
                                      >
                                        {option.key}
                                      </Typography>
                                    }
                                  />

                                  {option?.placeholder && (
                                    <Box
                                      sx={{
                                        backgroundColor:
                                          option.placeholder === 'new' ? '#FF4D4F' : '#1677FF',
                                        color: '#fff',
                                        fontSize: '10px',
                                        fontWeight: 600,
                                        borderRadius: '999px',
                                        px: 1.2,
                                        py: 0.2,
                                        textTransform: 'uppercase',
                                      }}
                                    >
                                      {option.placeholder === 'new' ? 'New' : 'Coming Soon'}
                                    </Box>
                                  )}
                                </Box>

                                {option?.description && (
                                  <Typography
                                    variant="body2"
                                    sx={{
                                      color: '#555',
                                      fontSize: '11.5px',
                                      backgroundColor: '#F3F7FF',
                                      borderRadius: '6px',
                                      mt: 0.8,
                                      px: 1.2,
                                      py: 0.8,
                                      lineHeight: 1.5,
                                    }}
                                  >
                                    {option.description}
                                  </Typography>
                                )}
                              </Box>
                            )
                        )}
                      </RadioGroup>
                    </Box>



                  </FormControl>
                </Box>

                {/* Options */}
                {/* <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography fontWeight={600}>
                      You can also select different options and ask Kolabrya to:
                    </Typography>
                    <Box>
                      {showDropDown ? (
                        <IoIosArrowUp
                          onClick={() => setShowDropDown(false)}
                          size={'18px'}
                          className="mt-2 cursor-pointer"
                        />
                      ) : (
                        <IoIosArrowDown
                          onClick={() => setShowDropDown(true)}
                          size={'18px'}
                          className="mt-2 cursor-pointer"
                        />
                      )}
                    </Box>
                  </Box>

                  {showDropDown && (
                    <FormControl
                      sx={{
                        mt: 2,
                        height: '250px',
                        overflowY: 'auto',
                        width: '100%',
                        padding: 1
                      }}
                      disabled={buttonDisable}
                    >
                      <RadioGroup>
                        {defaultyChatPrompts?.map(
                          (option: defaultyChatPromptsProps, index: number) =>
                            option?.display && (
                              <Box
                                key={index}
                                sx={{
                                  mb: 2,
                                  p: 2,
                                  border:
                                    selectedValue === option.value
                                      ? '2px solid #1677FF'
                                      : '1px solid #e5e7eb',
                                  borderRadius: '12px',
                                  backgroundColor: '#fff',
                                  boxShadow:
                                    selectedValue === option.value
                                      ? '0 4px 12px rgba(22,119,255,0.2)'
                                      : '0 1px 3px rgba(0,0,0,0.08)',
                                  transition: '0.2s',
                                  '&:hover': {
                                    boxShadow: '0 4px 10px rgba(0,0,0,0.12)'
                                  }
                                }}
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between'
                                  }}
                                >
                                  <FormControlLabel
                                    value={option.value}
                                    disabled={
                                      option?.placeholder === 'coming soon'
                                    }
                                    control={<Radio />}
                                    checked={selectedValue === option.value}
                                    onClick={() =>
                                      setSelectedValue((prev) =>
                                        prev === option.value ? '' : option.value
                                      )
                                    }
                                    label={
                                      <Typography
                                        variant="body1"
                                        sx={{
                                          fontWeight: 600,
                                          fontSize: '15px'
                                        }}
                                      >
                                        {option.key}
                                      </Typography>
                                    }
                                  />
                                  {option?.placeholder === 'new' && (
                                    <Box
                                      sx={{
                                        backgroundColor: '#FF4D4F',
                                        color: '#fff',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        borderRadius: '12px',
                                        px: 1.5,
                                        py: 0.5
                                      }}
                                    >
                                      New
                                    </Box>
                                  )}
                                  {option?.placeholder === 'coming soon' && (
                                    <Box
                                      sx={{
                                        backgroundColor: '#1677FF',
                                        color: '#fff',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        borderRadius: '12px',
                                        px: 1.5,
                                        py: 0.5
                                      }}
                                    >
                                      Coming Soon
                                    </Box>
                                  )}
                                </Box>

                                {option?.description && (
                                  <Typography
                                    variant="body2"
                                    sx={{
                                      mt: 1,
                                      color: 'text.secondary',
                                      fontSize: '14px',
                                      backgroundColor: '#E5F0FF',
                                      borderRadius: '8px',
                                      p: 1.5
                                    }}
                                  >
                                    {option.description}
                                  </Typography>
                                )}
                              </Box>
                            )
                        )}
                      </RadioGroup>
                    </FormControl>
                  )}
                </Box> */}


              </Box>
            </Box>
          </FormControl>
        </form>

        {/* Right Panel */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            bgcolor: '#ffffff',
            border: '1px solid #E5E7EB',
            borderRadius: '6px',
            boxShadow: 'rgba(99, 99, 99, 0.2) 0px 2px 8px 0px',
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              bgcolor: "#F9FAFB",
              position: 'sticky',
              top: 0,
              padding: '15px 15px',
              // mb: '5px',
              zIndex: 5,
              color: "@003864",
              borderBottom: "1px solid #E5E7EB",
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: "center"
            }}
          >
            <div>
              <p className='font-bold'>Kolabrya's Output</p>
              <p className='text-sm'>AI Generated Analysis</p>
            </div>

            <Tooltip title="Clear">
              <RestartAltIcon
                onClick={deleteChat}
                fontSize="medium"
                sx={{ cursor: 'pointer' }}
              />
            </Tooltip>
          </Box>

          <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            overflow: 'hidden',
          }}>
            <Box
              ref={chatContainerRef}
              sx={{
                flex: 1,
                overflowY: 'auto',
                transition: 'flex-grow 0.3s ease',
                px: '10px',
                '&::-webkit-scrollbar': {
                  width: '4px',
                },
                '&::-webkit-scrollbar-thumb': {
                  background:
                    'linear-gradient(180deg, #003864 0%, #003864 100%)',
                  borderRadius: '10px',
                },
              }}

            >
              {deleteLoading ? (
                <Loader />
              ) : (
                <Box sx={{ p: 2 }}>
                  {chatData?.length
                    ? chatData.map((data: any, index: number) => {
                      const answerText = data?.answer || data?.response
                      return (
                        <div className="mb-4" key={data.id}>
                          {/* User Message */}
                          <Box
                            sx={{
                              p: 2,
                              bgcolor: '#F8FAFF',
                              borderRadius: '12px',
                              border: '1px solid #E0E6F0',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                              transition: '0.3s',
                              '&:hover': { boxShadow: '0 3px 6px rgba(0,0,0,0.08)' },
                            }}
                          >
                            <Typography
                              component="span"
                              sx={{
                                color: '#0A5FFF',
                                fontWeight: 600,
                                textTransform: 'capitalize',
                                fontSize: '13px',
                              }}
                            >
                              {userName?.split('@')[0] || 'You'}
                            </Typography>
                            <Typography sx={{ fontWeight: 500, mt: 0.6, color: '#2A2A2A' }}>
                              {data?.userQuery || data?.question}
                            </Typography>
                          </Box>

                          {/* AI Response */}
                          <Box
                            sx={{
                              p: 2,
                              bgcolor: '#EEF4FF',
                              borderRadius: '12px',
                              mt: 1.5,
                              border: '1px solid #E0E6F0',
                              boxShadow: '0 2px 6px rgba(22,119,255,0.08)',
                              transition: '0.3s',
                              '&:hover': { boxShadow: '0 3px 8px rgba(22,119,255,0.12)' },
                            }}
                          >
                            <Box sx={{ color: '#0A0A0A', fontWeight: 600, mb: 0.5 }}>
                              {projectName}
                            </Box>

                            <Box className="text-box" sx={{ userSelect: 'text', fontSize: '14px', lineHeight: 1.6 }}>
                              {streamingText && index === chatData.length - 1 ? (
                                <TextTyperInsurace text={answerText} interval={1} />
                              ) : (
                                <div ref={markdownRef} className='markdown-content'>
                                  <ReactMarkdown rehypePlugins={[rehypeRaw]}>
                                    {answerText}
                                    {/* {answerText?.replace(/#{1,6}\s*(.*?)(?=\n\n|\n\n-)/g, '<b>$1</b>')
                                  .replace(
                                    /\n{2,}-/g,
                                    '<br /><br /><span style="margin-right:8px; color:#333;">&#8226;</span>'
                                  )
                                  .replace(
                                    /\n\*(?!\*)/g,
                                    '<br /><br /><span style="margin-right:8px; color:#333;">&#8226;</span>'
                                  )
                                  .replace(/\n{2,}/g, '<br /><br />')
                                  .replace(/\^([^\^]+)\^/g, '<sup>$1</sup>')
                                  .replace(
                                    /---/g,
                                    '<hr style="height:2px; background-color:#ccc; margin:12px 0; border:none;" />'
                                  )} */}
                                  </ReactMarkdown>
                                </div>
                                // <ReactMarkdown rehypePlugins={[rehypeRaw]}>
                                //   {answerText
                                //     ?.replace(/#{1,6}\s*(.*?)(?=\n\n|\n\n-)/g, '<b>$1</b>')
                                //     .replace(
                                //       /\n{2,}-/g,
                                //       '<br /><br /><span style="margin-right:8px; color:#333;">&#8226;</span>'
                                //     )
                                //     .replace(
                                //       /\n\*(?!\*)/g,
                                //       '<br /><br /><span style="margin-right:8px; color:#333;">&#8226;</span>'
                                //     )
                                //     .replace(/\n{2,}/g, '<br /><br />')
                                //     .replace(/\^([^\^]+)\^/g, '<sup>$1</sup>')
                                //     .replace(
                                //       /---/g,
                                //       '<hr style="height:2px; background-color:#ccc; margin:12px 0; border:none;" />'
                                //     )}
                                // </ReactMarkdown>
                              )}
                            </Box>

                            {/* Buttons */}
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                              <Box
                                sx={{
                                  display: 'flex',
                                  gap: 1.5,
                                  alignItems: 'center',
                                  borderRadius: '10px',
                                }}
                              >

                                <button
                                  onClick={() => handleCopy(answerText)}
                                  disabled={buttonDisable}
                                  className={`${!buttonDisable ? 'bg-[#1677FF] hover:bg-[#0A5FFF]' : 'bg-gray-400'
                                    } text-[13px] font-medium text-white py-1.5 px-3 rounded-md transition-all duration-200`}
                                >
                                  Copy
                                </button>


                                <button
                                  onClick={() => handleDownload(answerText)}
                                  disabled={buttonDisable}
                                  className={`${!buttonDisable ? 'bg-[#1677FF] hover:bg-[#0A5FFF]' : 'bg-gray-400'
                                    } text-[13px] font-medium text-white py-1.5 px-3 rounded-md transition-all duration-200`}
                                >
                                  Download
                                </button>
                              </Box>
                            </Box>
                          </Box>
                        </div>

                      )
                    })
                    :
                    !buttonDisable ? <div className="h-full w-full flex flex-col justify-center items-center gap-3 mt-20">
                      <div className='bg-[#DBEAFE] p-5 rounded-full '>
                        <IoDocumentTextOutline className="text-[#155DFC]" size={48} />

                      </div>
                      <p className="text-[20] font-bold">No Analysis Yet</p>
                      <p>Use the prompt panel to generate an AI-powered legal analysis based on your case data. </p>

                    </div> : null


                  }

                  {buttonDisable && (
                    <div
                      ref={loadingRef}
                      className="flex items-center gap-3 mt-4 text-sm px-4 flex-1"
                    >
                      <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                        <div className="absolute w-full h-full animate-spin rounded-full border-2 border-t-transparent border-[#003864]" />
                        <img
                          src="/images/agent.png"
                          alt="Loading..."
                          className="w-10 h-10 slow-spin rounded-full"
                        />
                      </div>
                      <p className="text-[#003864] font-mono text-left min-w-[200px] h-5">
                        Kolabrya is Processing
                        <span className="inline-block w-[1.5ch] text-[#003864]">
                          {dots}
                        </span>
                      </p>
                    </div>
                  )}

                </Box>
              )}
            </Box>
            {continousSummaryChat && (
              <Box
                sx={{
                  p: 2,
                  borderTop: '1px solid #E5E7EB',
                  transition: 'height 0.3s ease',
                  mt: 'auto',
                  flexShrink: 0, // prevents pushing content beyond limit
                }}
              >
                <Input
                  inputRef={inputRef}
                  name="input"
                  rows={1}
                  multiline
                  maxRows={5}
                  placeholder="You can improve the result by providing additional instruction .."
                  disabled={buttonDisable || Boolean(question)}
                  sx={{
                    border: '2px solid #0090FF',
                    borderRadius: '6px',
                    backgroundColor: '#fff',
                    width: '100%',
                  }}
                  value={continousText}
                  onChange={handleInputChange}


                  onKeyDown={(e) => handleKeyPress(e, sendingResponse)}
                  endAdornment={
                    <div className="flex gap-3">
                      <AudioRecorder
                        buttonDisable={buttonDisable}
                        settingRecordQuestion={(e: any) =>
                          setContinousText(e)
                        }
                      />
                      <ArrowForwardIcon
                        className={`${!buttonDisable
                          ? 'cursor-pointer text-[#0090ff]'
                          : 'cursor-not-allowed text-[#939393]'
                          }`}
                        onClick={() => sendingResponse()}
                        fontSize="medium"
                      />
                    </div>
                  }
                />
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </DocumentNavbar>
  )
}

export default DraftMediation
