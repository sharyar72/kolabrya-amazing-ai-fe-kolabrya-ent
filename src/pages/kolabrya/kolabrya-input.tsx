import { FaArrowDown, FaArrowRight, FaArrowUp, FaCompass, FaMagnet } from 'react-icons/fa';
import { MdOutlineFileUpload } from 'react-icons/md'; // Not used, remove if unnecessary
import { UpgradeModal } from './componenent/upgrade-modal';
import { GoCheckCircleFill } from "react-icons/go";
import { Sidebar } from './componenent/Sidebar';
import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { IoClose, IoCloseSharp } from "react-icons/io5"; // IoCloseSharp not used
import { IoIosArrowForward, IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import { v4 as uuidv4 } from 'uuid';
// import colors from 'styles/color'; // Not used, remove if unnecessary
import { useKolabryaProcess } from './useKolabryaProcess';
import TextTyper from 'components/common/TextTyper/text-typer';
import { Box, Tooltip } from '@mui/material';
import { toast } from 'react-toastify';
import { FiPaperclip, FiPlus } from 'react-icons/fi';
import { AiOutlineGlobal } from "react-icons/ai";
import { BiCopy } from "react-icons/bi";

import { PiFileTextLight } from 'react-icons/pi';
import { useNavigate } from '@reach/router';
import { marked } from 'marked';
import rehypeRaw from 'rehype-raw';
import { HttpService } from 'services/httpservice';
import { RoomService } from 'services/roomservice';
import LegalAIAssistant from './componenent/jurdistation-law';
import { NavBar } from './componenent/nav-bar';
import { Footer } from './componenent/footer';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
import { ResultsSummaryTable } from './componenent/results-summary-table';
import { UpgradeSoon } from './componenent/upgrade-soon';
import { canCallAPI } from 'store/slices/prompt-limit';
import { useSelector } from 'react-redux';
import GetStartedTooltip from './componenent/StartTooltip';
import { RootState } from 'store/store';

import { setUserGotItFalse, setUserGotItTrue } from 'store/slices/popup';
import { UserService } from 'services/userservice';
import { SignupPopup } from './componenent/signup-required';
import { SidebarProvider } from './componenent/SidebarContext';
import { Layout } from './componenent/layout';
import { setCountry, setJurisdiction, setJurisdictionType, setPracticeArea } from 'store/slices/jurdistion_law';

const responseOptions = [
  {
    title: "Kolabrya's Recommended",
    description: "View the best response recommended by Kolabrya"
  },
  {
    title: "See Responses from All LLMs",
    description: "Compare answers from all integrated LLMs"
  }
];




const handleCopy = async (rawMarkdownText: string) => {
  if (!navigator.clipboard || !navigator.clipboard.write) {
    toast.error("Clipboard access not available or denied.");
    console.error("Clipboard API not supported or write method unavailable.");
    return;
  }

  try {
    const markdownText = rawMarkdownText ? rawMarkdownText.replace(/\\n/g, "\n") : '';

    const htmlText = await marked.parse(markdownText, { breaks: true, gfm: true });

    let plainTextStripped = '';
    if (typeof document !== 'undefined') { // Check if document is available (for SSR safety, though unlikely needed here)
      const tempElement = document.createElement('div');
      tempElement.innerHTML = htmlText;
      plainTextStripped = tempElement.textContent || tempElement.innerText || '';
      plainTextStripped = plainTextStripped.trim().replace(/\n{3,}/g, '\n\n'); // Replace 3+ newlines with 2
    } else {
      plainTextStripped = markdownText; // Use original markdown as fallback plain text
      console.warn("Document not available for HTML stripping, using original Markdown for plain text.")
    }
    const textBlob = new Blob([plainTextStripped], { type: 'text/plain' }); // Use stripped text
    const htmlBlob = new Blob([htmlText], { type: 'text/html' });      // Use generated HTML

    const clipboardItem = new ClipboardItem({
      'text/plain': textBlob,
      'text/html': htmlBlob,
    });

    await navigator.clipboard.write([clipboardItem]);

    toast.success("Formatted response copied!");

  } catch (err) {
    console.error('Failed to copy formatted text: ', err);
    const fallbackText = rawMarkdownText ? rawMarkdownText.replace(/\\n/g, "\n") : '';
    try {
      await navigator.clipboard.writeText(fallbackText);
      toast.warn("Copied as plain text (formatting failed).");
    } catch (fallbackErr) {
      console.error('Fallback plain text copy failed: ', fallbackErr);
      toast.error("Failed to copy response.");
    }
  }
};




export const MultiLLM = () => {
  // Removed navigate if not used directly
  const { userGotIt } = useSelector((state: RootState) => state.user);
  const [activeResponse, setActiveResponse] = useState<string | null>(responseOptions[0]?.title);
  const { subscription } = useAppSelector(
    (state) => state.userReducer.value
  );
  const [showPopupChecked, setShowPopupChecked] = useState(false); // ✅ fallback flag

  // const { combinedSummary } = useAppSelector((state) => state?.jurisdiction)

  let token = UserService.GetAccessToken()


  // const responseType = localStorage.getItem('responseType');
  const [responseType, setResponseType] = useState<string>('');

  // Function to handle response type change with upgrade modal
  const handleResponseTypeChange = (value: string) => {
    if (value !== 'best' && !subscription) {
      setIsUpgradeModalOpen(true);
    } else {
      setResponseType(value);
      localStorage.setItem('responseType', value);
    }
  };

  const { isLoading, error,
    result,
    isClearing,
    showPopup,
    setShowPopup,
    clearChatData,
    startKolabryaProcess, fetchFinalKolabryaData, limit } = useKolabryaProcess();
  const [userQuery, setUserQuery] = useState<string>('');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [showPopupOnLoad, setShowPopuponLoad] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [activeButton, setActiveButton] = useState<number | null>(0);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef<HTMLDivElement>(null);
  const [lawOption, setLawOption] = useState<any>([])
  const [isAvailableSoonModalOpen, setIsAvailableSoonModalOpen] = useState(false);
  const [lawPrompts, setLawPrompts] = useState([])
  const isAllowed = useSelector(canCallAPI);
  const [open, setOpen] = useState(false);
  const [loader, setLoader] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [modelComparisonVisibility, setModelComparisonVisibility] = useState<{ [key: number]: boolean }>({})
  const messages = [
    "Consulting top LLMs",
    "Selecting optimal models",
    "Aggregating responses",
    "Optimizing output",
    "Verifying reliability",
    "Checking accuracy",
  ];

  const [index, setIndex] = useState(0);
  const [dots, setDots] = useState("");
  const [fade, setFade] = useState(true);
  const [hasFinished, setHasFinished] = useState(false);
  // Rotate messages every 4 seconds
  // Change message every 10 seconds
  useEffect(() => {
    if (hasFinished) return; // Don't run the loop after it's finished

    const messageInterval = setInterval(() => {
      setIndex((prevIndex) => {
        if (prevIndex === messages.length - 1) {
          setHasFinished(true); // stop future intervals
          return prevIndex;     // stay on last message
        }
        return prevIndex + 1;
      });
    }, 10000); // 10 seconds


    return () => clearInterval(messageInterval);
  }, [hasFinished, messages.length]);
  useEffect(() => {
    if (isLoading) {
      // Reset when a new response cycle starts
      setIndex(0);
      setHasFinished(false);
    }
  }, [isLoading]);

  // Animate the dots (typing effect)
  useEffect(() => {
    const dotInterval = setInterval(() => {
      setDots((prev) => (prev.length < 3 ? prev + "." : ""));
    }, 500);

    return () => clearInterval(dotInterval);
  }, []);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'; // reset
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`; // set new height
    }
  }, [userQuery]);
  const getDefaultPlaceholder = (defaultActiveType: number | null) => {
    if (defaultActiveType !== null) {
      const defaultOption: any = lawPrompts?.find((option: any) => Number(option.value) === defaultActiveType);
      if (defaultOption) {
        return defaultOption?.placeholder;
      }
    }
    const fallbackOption: any = lawPrompts?.find((option: any) => Number(option.value) === 0);
    return fallbackOption ? fallbackOption?.key : "Enter a legal research question...";
  };

  const [placeholderText, setPlaceholderText] = useState<string>(getDefaultPlaceholder(0));
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const dispatch = useAppDispatch()
  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const atBottom =
        container.scrollHeight - container.scrollTop <= container.clientHeight + 10
      setShowScrollDown(!atBottom)
    };
    container.addEventListener("scroll", handleScroll);
    // handleScroll();
    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
  }, [chatContainerRef, result]);
  useEffect(() => {
    const container = chatContainerRef.current;
    if (container && result?.length) {
      setChatMessages(result);

      // setTimeout(() => {
      //   const atBottom =
      //     container.scrollHeight - container.scrollTop <= container.clientHeight + 10;
      //   if (atBottom) {
      //     container.scrollTop = container.scrollHeight;
      //     setShowScrollDown(false);
      //   } else {
      //     setShowScrollDown(true);
      //   }
      // }, 100);
    }
    else {
      setChatMessages([])
    }
  }, [result]);
  const deleteThread = async () => {
    setLoader(true)
    clearChatData()
    setLoader(false)
    // dispatch(clearAllJurisdictionData());
    setOpen(false);

  }
  const openPopup = (value: boolean) => {
    setOpen(value)
  }
  const handleScrollDown = () => {
    const container = chatContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
      setShowScrollDown(false);
    }
  };


  useEffect(() => {
    if (limit) {
      setIsUpgradeModalOpen(true)
    }
  }, [limit]);


  useEffect(() => {
    const isSigUP = chatMessages?.length && chatMessages?.some(msg => msg.blur);
    // if (!token && !isSigUP) {
    //   dispatch(setUserGotItTrue())
    // }
    // else {
    //   dispatch(setUserGotItFalse())
    // }
  }, [token, chatMessages])
  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }
  const handleGotIt = () => {
    dispatch(setUserGotItFalse());
  };
  useEffect(() => {
    setPlaceholderText(getDefaultPlaceholder(activeButton));
  }, [activeButton]);
  const scrollToLoadingSection = () => {
    setTimeout(() => {
      if (loadingRef.current) {
        loadingRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);

  }


  useEffect(() => {
    scrollToBottom();
    const existingSessionId = localStorage.getItem("sessionId");

    if (!existingSessionId) {
      const newSessionId = uuidv4();
      localStorage.setItem("sessionId", newSessionId);
      if (!token) {
        dispatch(setUserGotItTrue())
      }
      // Set your defaults
      dispatch(setCountry('United states'));
      dispatch(setJurisdictionType('State'));
      dispatch(setJurisdiction('California'));
      dispatch(setPracticeArea('Employment Law'))

      // Immediately set user query in state
      setUserQuery('Provide your best argument that after Adolph v. Uber Technologies, individual PAGA claims can still be compelled to arbitration while preserving standing to pursue representative claims in court.');



      fetchFinalKolabryaData();

      if (chatMessages?.length && chatMessages.some(msg => msg.blur)) {
        setShowPopup(true);
      }
    } else {

      fetchFinalKolabryaData();

      if (chatMessages?.length && chatMessages.some(msg => msg.blur)) {
        setShowPopup(true);
      }
    }
  }, []);


  useEffect(() => {
    if (!showPopupChecked && chatMessages?.length > 0) {
      const hasBlur = chatMessages.some(msg => msg.blur);


      if (hasBlur) {
        setShowPopup(true);
      }
      setShowPopupChecked(true);
    }
  }, [chatMessages, showPopupChecked]);



  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(setUserGotItFalse())
    const isUserQueryValid = !!userQuery?.trim();

    if (!isUserQueryValid && !uploadedFiles?.length) {
      if (activeButton !== null && activeButton > 0) {
        // Show relevant toast based on task
      } else {
        toast.error("Please enter a question or upload a file.");
      }
      return;
    }

    if (uploadedFiles?.length && !isUserQueryValid) {
      toast.error("Please provide instructions or context for the uploaded file in the text area.");
      return;
    }

    // ✅ CHAT LIMIT CHECK
    if (!isAllowed && !token) {
      setIsUpgradeModalOpen(true)
      return;
    }

    const promptTypeToSend =
      activeButton ?? (isUserQueryValid || uploadedFiles?.length ? 0 : null);

    if (promptTypeToSend === null) {
      toast.error("Cannot determine task type.");
      return;
    }




    startKolabryaProcess(
      isUserQueryValid ? userQuery : undefined,
      activeButton,
      uploadedFiles || undefined
    );
    setUserGotItFalse()
    scrollToLoadingSection();
    setUserQuery("");
  };



  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files);
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain"
      ];
      const maxFileSize = 10 * 1024 * 1024; // 10MB
      const maxFilesAllowed = subscription ? 5 : 1;

      const validFiles: File[] = [];

      for (let file of filesArray) {
        if (!allowedTypes.includes(file.type)) {
          toast.error(`Invalid file type: ${file.name}`);
          continue;
        }

        if (file.size > maxFileSize) {
          toast.error(`File too large: ${file.name} (Max: 10MB)`);
          continue;
        }

        validFiles.push(file);
      }

      // Check file limit before adding
      if ((uploadedFiles?.length ?? 0) + validFiles?.length > maxFilesAllowed) {
        if (maxFilesAllowed == 1) {
          setIsUpgradeModalOpen(true)
        }
        else {
          toast.error(`You’re allowed to upload ${maxFilesAllowed} files at a time.`)
        }
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      if (validFiles && validFiles.length > 0) {
        setUploadedFiles((prev) => [...prev, ...validFiles]);
      }

      // Reset input so same file(s) can be uploaded again if needed
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };
  const handleRemoveFile = (index: number) => {
    setUploadedFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
  };


  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (userQuery.trim() || uploadedFiles?.length || (activeButton !== null && activeButton !== 0)) {
        handleSubmit(e as any); // type cast to satisfy form event
      } else {

      }
    }
  };
  const getLaw = async () => {
    try {
      const response = await RoomService.GetLawPrompts()

      setLawOption(response?.data?.body)

    } catch (error) {

    }
  }
  const getLawPrompt = async () => {
    try {
      const response = await RoomService.GetLawsPrompts()

      setLawPrompts(response?.data?.body)

    } catch (error) {

    }
  }
  useEffect(() => {
    getLaw();
    getLawPrompt();
  }, []);




  useEffect(() => {
    if (isClearing) {

      setUploadedFiles([]);
    }
  }, [isClearing]);


  // Function to toggle model comparison visibility for a specific message
  const toggleModelComparison = (index: number) => {
    setModelComparisonVisibility(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };



  // Sidebar ke liye context value prepare karein
  const sidebarContextValue = {

    lawOption,
    responseType,
    changingResponseType: handleResponseTypeChange,
    onUpgradeRequired: () => setIsUpgradeModalOpen(true),
    availableSoon: () => setIsAvailableSoonModalOpen(true),
    onClearChat: clearChatData, // Ya phir deleteThread agar sidebar se direct thread delete karna hai
    isClearing,
    open,
    openPopup,
    loader,
    deleteThread,
  };
  const content = `### Harassment Lawyer in Pakistan, United States (California), and China\n\n ### Pakistan\n\n **Key Legislation**: The Protection Against Harassment of Women at the Workplace Act of 2010 is the primary law addressing workplace harassment. Online harassment is covered under the Prevention of Electronic Crimes Act of 2016.\n\n- **Scope and Enforcement**: These laws cover workplace and online harassment, with ongoing discussions about strengthening them. However, no major legislative changes were enacted in 2023. Implementation and enforcement remain focal points for authorities and civil society organizations.\n\n#### United States (California)\n\n- **Legal Framework**: California law, under Government Code §§ 12923, 12940, and 12950.1, prohibits workplace harassment based on protected characteristics such as race, gender, age, and sexual orientation.\n\n- **Employer Responsibilities**: Employers must take reasonable steps to prevent harassment and provide mandatory training: 2 hours for supervisors and 1 hour for non-supervisory employees every 2 years. Training must be conducted by qualified trainers, including attorneys with employment law experience or HR professionals with harassment prevention expertise.\n\n- **Definition of Harassment**: Harassment includes creating a hostile, offensive, oppressive, or intimidating work environment that disrupts an employee's ability to work. Tangible job losses are not necessary to establish harassment.\n\n#### China\n\n- **Key Legislation**: Article 246 of the Criminal Law addresses public insults and defamation, including online defamation and revenge porn. The Anti-Domestic Violence Law (2015) and the Law on Protection of Minors (2020) provide additional protections.\n\n- **Recent Developments**: In 2023, the Supreme People's Court released model cases demonstrating the application of Article 246, focusing on online harassment and cyberviolence. Penalties can include imprisonment.\n\n- **Specific Protections**: The laws penalize public insults, defamation, fabrication of false information, and non-consensual sharing of intimate images.\n\n### Conclusion\n\nWhile Pakistan, the US (specifically California), and China have established laws to address harassment, the scope, enforcement, and recent developments vary significantly. Understanding these laws is crucial for employers, employees, and legal professionals to navigate the complex landscape of harassment legislation in these countries.`


  return (
    <div className="flex h-screen w-full font-ibm overflow-hidden">
      <div className="flex flex-col flex-1 overflow-hidden">
        <Layout sidebarProps={sidebarContextValue}>
          <div className={`w-full flex  flex-col flex-1 items-center overflow-hidden p-8 ${(Array.isArray(result) && result.length === 0) ? "justify-center" : "justify-between"}`}>
            <div className="w-[80%] flex flex-col flex-1 items-center min-h-0">

              {/* Title Area: Only shown when no results yet */}
              {(((Array.isArray(result) && result.length === 0) ||
                (result && typeof result === 'object' && !Array.isArray(result) && Object.keys(result).length === 0))
                && !isLoading) && (
                  <div className='w-full mb-5'>
                    <div className="text-center">
                      <h1 className="text-4xl font-bold text-white text-wrap">AI Optimization for Lawyers, Powered by Kolabrya’s Patented Law-Trained Multi-LLM
                      </h1>
                      {/* <p className="text-lg text-gray-300 mt-5">
                        Optimized AI responses from the best language models — for legal professionals
                      </p>
                      <p className="text-sm text-gray-500 mt-10">
                        Kolabrya aggregates top models like GPT , Gemini, Claude and LLaMa to deliver the most accurate response.
                      </p> */}
                    </div>
                    <div className="relative w-full px-4 pt-3 pb-8 rounded-2xl bg-slate-800  text-white border whitespace-pre-wrap mt-5 font-ibm">
                      <p className="text-sm text-gray-400">Kolabrya Optimization Score :  --- %</p>
                      <p className=" text-gray-400 font-semibold">Enter your prompt to see how Kolabrya optimizes responses with its law-trained Multi-LLM.
                      </p>

                    </div>
                  </div>
                )}
              {showPopup && (
                <SignupPopup show={showPopup} onClose={() => {
                  deleteThread();
                  setShowPopup(false);
                }} />
              )}

              {/* Chat Messages Area: Flexible height, scrolling */}
              {result?.length > 0 && (
                <Box
                  ref={chatContainerRef}
                  className="flex-1 w-full space-y-5 py-4 pr-2 pl-4  rounded-2xl mb-4" // Existing classes
                  sx={{
                    overflowY: "auto",
                    scrollbarWidth: "thin",
                    "&::-webkit-scrollbar": { width: "6px" },
                    "&::-webkit-scrollbar-thumb": { backgroundColor: "rgba(0,0,0,0.2)", borderRadius: "3px" },
                  }}
                >
                  {chatMessages?.map((msg: any, index: number) => (
                    <div key={index}>
                      <div className="flex justify-end mb-2">
                        <div className="max-w-xl px-4 py-3 rounded-2xl bg-indigo-100 text-indigo-900  whitespace-pre-wrap shadow font-ibm">
                          {msg.userQuery}
                        </div>
                      </div>
                      {responseType !== 'best' && (
                        <ResultsSummaryTable msgData={msg} />
                      )}

                      {responseType === "best" ? (
                        <div className="flex justify-start group relative">
                          <div className="relative w-full px-4 pt-3 pb-8 rounded-2xl bg-slate-800  text-white border whitespace-pre-wrap  font-ibm">

                            <div className="flex justify-between items-center mb-2">
                              {/* <p className='text-lg font-bold'>Top-Ranked AI Model : {msg?.response[0]?.assistant_key}</p>
                               */}
                              <div>
                                <p className=" text-gray-400">Kolabrya Optimization Score : <span className='text-white font-semibold'>{msg?.response?.score}%</span></p>


                                <p className="text-xs text-gray-400 mt-1">
                                  Your response is optimized {1 + msg?.response?.score / 100}x better than the average output of top AI models like GPT, Gemini, Claude, and Llama.
                                </p>

                              </div>
                              <button
                                onClick={() => toggleModelComparison(index)}
                                className="flex items-center text-sm text-gray-600 p-2 rounded-md  bg-white transition-colors"
                              >
                                <span className="mr-1">Show More Details</span>
                                {modelComparisonVisibility[index] ? <IoIosArrowUp className="h-4 w-4" /> : <IoIosArrowDown className="h-4 w-4" />}
                              </button>
                            </div>

                            {/* Model Comparison Table */}
                            {(modelComparisonVisibility[index]) && (
                              <div className="mb-4">
                                <ol>
                                  {msg?.response?.bullet_points?.map((e: string) => {
                                    return (
                                      <li>{e}</li>
                                    )
                                  })}
                                </ol>
                                {/* <ResultsSummaryTable msgData={msg} /> */}
                              </div>
                            )}

                            {/* Score Badges
                            <div className='flex flex-wrap gap-2 items-center mt-3 mb-3'>
                              {msg?.response[0]?.accuracy_score != null && (
                                <div className="flex items-center gap-2 p-1 px-2 border border-gray-300 bg-gray-50 rounded-md shadow-sm w-fit max-w-full">
                                  Accuracy :
                                  <div className=" rounded-full flex items-center justify-center">
                                    <FaCompass color='#9b59b6' className=" w-4 h-4" /> 
                                  </div>
                                  <span className=" text-white truncate font-medium font-ibm max-w-[160px] sm:max-w-[250px]">
                                    {msg?.response[0].accuracy_score} / 10
                                  </span>
                                </div>

                              )}
                              {msg?.response[0]?.relevance_score != null && (
                                <div className="flex items-center gap-2 p-1 px-2 border border-gray-300 bg-gray-50 rounded-md shadow-sm w-fit max-w-full">
                                  Relevance :
                                  <div className="bg-green-white p-1 rounded-full flex items-center justify-center">
                                    <FaMagnet color="#4A90E2" className="text-white w-4 h-4" /> 
                                  </div>
                                  <span className=" text-white truncate font-medium font-ibm max-w-[160px] sm:max-w-[250px]">
                                    {msg?.response[0].relevance_score} / 10
                                  </span>
                                </div>

                              )}
                              {msg?.response[0]?.completeness_score != null && (
                                <div className="flex items-center gap-2 p-1 px-2 border border-gray-300 bg-gray-50 rounded-md shadow-sm w-fit max-w-full">
                                  Completeness :
                                  <div className="bg-green-white p-1 rounded-full flex items-center justify-center">
                                    <GoCheckCircleFill color="green" className="text-white w-4 h-4" /> 
                                  </div>
                                  <span className=" text-white truncate font-medium font-ibm max-w-[160px] sm:max-w-[250px]">
                                    {msg?.response[0].completeness_score} / 10
                                  </span>
                                </div>

                              )}
                              {msg?.response[0]?.overall_score != null && (
                                <div className="flex items-center gap-2 p-1 px-2 border border-gray-300 bg-gray-50 rounded-md shadow-sm w-fit max-w-full">
                                  Overall :
                                  <div className="bg-green-white p-1 rounded-full flex items-center justify-center">
                                    <AiOutlineGlobal color="blue" className="text-white w-4 h-4" /> 
                                  </div>
                                  <span className=" text-white truncate font-medium font-ibm max-w-[160px] sm:max-w-[250px]">
                                    {msg?.response[0].overall_score} / 10
                                  </span>
                                </div>

                              )}
                            </div> */}
                            {index === result?.length - 1 ? <TextTyper
                              text={msg?.response?.answer}

                              interval={1}
                            // chatContainerRef={chatContainerRef}
                            /> : <ReactMarkdown rehypePlugins={[rehypeRaw]} className="mt-5">
                              {
                                msg?.response?.answer
                                  // content
                                  .replace(/\n{2,}-/g, "\n\n•") // Bullet points ke liye `•`
                                  .replace(/\n{2,}/g, "\n\n") // Extra newlines hatana
                                  .replace(/\^([^\^]+)\^/g, "<sup>$1</sup>") // Superscript formatting
                                  .replace(/---/g, '<hr className="h-[2px] !solid !bg-black !my-3"/>') // Horizontal line
                                  .replace(/\n(\d+)\.\s/g, "\n\n$1. ") // Numbered list formatting
                                  .replace(/#{1,6}\s*(.*?)(?=\n\n|\n\n-)/g, "<b>$1</b>")
                                // Bold only until \n\n or \n\n
                              }
                            </ReactMarkdown>}
                            {msg?.response?.web_link?.length ? <div style={{ marginTop: '1rem' }}>
                              <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Sources:</h3>
                              <ul>
                                {msg?.response?.web_link?.map((link: string, index: number) => (
                                  <li key={index}>
                                    <a
                                      href={link}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      style={{
                                        color: '#3498db',
                                        textDecoration: 'underline',
                                        wordBreak: 'break-all',      // 💡 KEY FIX
                                        overflowWrap: 'anywhere',    // Optional extra
                                        display: 'inline-block',     // Helps with long strings
                                        maxWidth: '100%'             // Makes sure it doesn't overflow
                                      }}
                                    >
                                      {link}
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div> : null}
                            <Tooltip title="Copy">
                              <button
                                onClick={() => handleCopy(msg?.response?.answer)}
                                className="mt-3 h-7 w-7 p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                                aria-label="Copy response text with formatting"
                              >
                                <BiCopy className="w-5 h-5" />
                              </button>
                            </Tooltip>

                          </div>
                        </div>
                      ) :
                        msg?.response?.map((res: any, resIndex: number) => (
                          <div key={res.response_id || resIndex} className="flex justify-start group relative mt-2">
                            <div className="relative w-full px-4 pt-3 pb-8 rounded-2xl bg-slate-800  text-white border  whitespace-pre-wrap  font-ibm">
                              <p className='text-lg font-bold'>AI Model : {res?.assistant_key}</p>
                              <div className='flex flex-wrap gap-2 items-center mt-3'>

                                {res?.accuracy_score != null && (
                                  <div className="flex items-center gap-2 p-1 px-2 border border-gray-300 bg-gray-50 rounded-md shadow-sm w-fit max-w-full">
                                    Accuracy :
                                    <div className=" rounded-full flex items-center justify-center">
                                      <FaCompass color='#9b59b6' className=" w-4 h-4" /> {/* Explicit size */}
                                    </div>
                                    <span className=" text-white truncate font-medium font-ibm max-w-[160px] sm:max-w-[250px]">
                                      {res.accuracy_score} / 10
                                    </span>
                                  </div>

                                )}
                                {res?.relevance_score != null && (
                                  <div className="flex items-center gap-2 p-1 px-2 border border-gray-300 bg-gray-50 rounded-md shadow-sm w-fit max-w-full">
                                    Relevance :
                                    <div className="bg-green-white p-1 rounded-full flex items-center justify-center">
                                      <FaMagnet color="#4A90E2" className="text-white w-4 h-4" /> {/* Explicit size */}
                                    </div>
                                    <span className=" text-white truncate font-medium font-ibm max-w-[160px] sm:max-w-[250px]">
                                      {res.relevance_score} / 10
                                    </span>
                                  </div>

                                )}
                                {res?.completeness_score != null && (
                                  <div className="flex items-center gap-2 p-1 px-2 border border-gray-300 bg-gray-50 rounded-md shadow-sm w-fit max-w-full">
                                    Complete :
                                    <div className="bg-green-white p-1 rounded-full flex items-center justify-center">
                                      <GoCheckCircleFill color="green" className="text-white w-4 h-4" /> {/* Explicit size */}
                                    </div>
                                    <span className=" text-white truncate font-medium font-ibm max-w-[160px] sm:max-w-[250px]">
                                      {res.completeness_score} / 10
                                    </span>
                                  </div>

                                )}
                                {res?.overall_score != null && (
                                  <div className="flex items-center gap-2 p-1 px-2 border border-gray-300 bg-gray-50 rounded-md shadow-sm w-fit max-w-full">
                                    Overall :
                                    <div className="bg-green-white p-1 rounded-full flex items-center justify-center">
                                      <AiOutlineGlobal color="blue" className="text-white w-4 h-4" /> {/* Explicit size */}
                                    </div>
                                    <span className=" text-white truncate font-medium font-ibm max-w-[160px] sm:max-w-[250px]">
                                      {res.overall_score} / 10
                                    </span>
                                  </div>

                                )}
                              </div>


                              <ReactMarkdown rehypePlugins={[rehypeRaw]} className="mt-5">

                                {res?.content
                                  .replace(/#{1,6}\s*(.*?)(?=\n\n|\n\n-)/g, "<b>$1</b>")
                                  .replace(/\n{2,}-/g, "\n\n•") // Bullet points ke liye `•`
                                  .replace(/\n{2,}/g, "\n\n") // Extra newlines hatana
                                  .replace(/\^([^\^]+)\^/g, "<sup>$1</sup>") // Superscript formatting
                                  .replace(/---/g, '<hr className="h-[2px] !solid !bg-black !my-3"/>') // Horizontal line
                                  .replace(/\n(\d+)\.\s/g, "\n\n$1. ") // Numbered list formatting

                                  // Bold only until \n\n or \n\n
                                }
                              </ReactMarkdown>
                              {res?.web_link?.length ? <div style={{ marginTop: '1rem' }}>
                                <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Sources:</h3>
                                <ul>
                                  {res?.web_link?.map((link: string, index: number) => (
                                    <li key={index}>
                                      <a
                                        href={link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{ color: '#3498db', textDecoration: 'underline' }}
                                      >
                                        {link}
                                      </a>
                                    </li>
                                  ))}
                                </ul>
                              </div> : null}

                              <Tooltip title="Copy">
                                <button
                                  onClick={() => handleCopy(res?.content)}
                                  className="mt-3 h-7 w-7 p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                                  aria-label="Copy response text with formatting"
                                >
                                  <BiCopy className="w-5 h-5" />
                                </button>
                              </Tooltip>

                            </div>
                          </div>
                        ))

                      }
                    </div>
                  ))}
                  <Box
                    ref={chatContainerRef}
                    className="flex-1 w-full space-y-5 py-4 pr-2 pl-4 rounded-2xl mb-4 transition-all duration-500 ease-in-out"
                    sx={{
                      overflowY: "auto",
                      scrollbarWidth: "thin",
                      "&::-webkit-scrollbar": { width: "6px" },
                      "&::-webkit-scrollbar-thumb": {
                        backgroundColor: "rgba(0,0,0,0.2)",
                        borderRadius: "3px",
                      },
                    }}
                  >
                    {/* 👇 Loader at top */}
                    {isLoading && (
                      <div className='h-[45vh]' ref={loadingRef}>
                        <div className="flex items-center gap-3 text-white transition-opacity duration-400" >
                          <div className="relative w-14 h-14 flex items-center justify-center">
                            <div className="absolute w-full h-full animate-spin rounded-full border-2 border-t-transparent border-gray-400" />
                            <img src="/images/agent.png" alt="Loading..." className="w-10 h-10 slow-spin rounded-full" />
                          </div>
                          <p className='text-white'> {messages[index]}{dots}</p>
                        </div>
                      </div>
                    )}


                  </Box>

                </Box>
              )}
              {((Array.isArray(result) && result.length === 0) ||
                (result && typeof result === 'object' && !Array.isArray(result) && Object.keys(result).length === 0)) && isLoading && (
                  <div className="flex items-center justify-center gap-3 mt-4 text-sm px-4 flex-1">
                    <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                      <div className="absolute w-full h-full animate-spin rounded-full border-2 border-t-transparent border-gray-400" />
                      <img src="/images/agent.png" alt="Loading..." className="w-10 h-10 slow-spin rounded-full" />
                    </div>

                    <p className="text-white font-mono text-left min-w-[200px] h-5">
                      {messages[index]}
                      <span className="inline-block w-[1.5ch]">{dots}</span>
                      {/* Reserve up to 3 dot width */}
                    </p>
                  </div>

                )}
              {showScrollDown && (
                <button
                  onClick={handleScrollDown}
                  className="scroll-down-button"
                  style={{
                    position: 'fixed',
                    bottom: '300px',
                    right: '45%',
                    background: '#fff',
                    borderRadius: '50%',
                    padding: '10px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    zIndex: 40,
                  }}
                >
                  <FaArrowDown />
                </button>
              )}

              <form
                onSubmit={handleSubmit}
                className={` p-6 rounded-2xl relative shadow-xl border bg-slate-700 w-full  space-y-4`}
              >
                {userGotIt && <GetStartedTooltip />}
                <label className="text-sm text-gray-300">Enter your legal prompt below</label>

                {uploadedFiles.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {uploadedFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 px-3 py-1.5 border border-gray-500 bg-gray-800 rounded-md shadow-sm w-fit max-w-full"
                      >
                        <div className="bg-blue-600 p-1 rounded-md">
                          <PiFileTextLight className="text-white text-lg" />
                        </div>
                        <span className="text-sm text-white truncate max-w-[160px] sm:max-w-[250px]">
                          {file.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(index)}
                          className="text-gray-400 hover:text-red-500 transition-colors ml-auto"
                        >
                          <IoClose className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="relative">
                  <textarea
                    ref={textareaRef}
                    onKeyDown={handleKeyDown}
                    value={userQuery}
                    onFocus={handleGotIt}
                    onChange={(e) => setUserQuery(e.target.value)}
                    rows={3}
                    className="w-full p-3 pr-16 rounded-xl border border-gray-600 bg-[#0F111A] text-white placeholder-gray-400 text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder={placeholderText}
                    disabled={isLoading}
                    style={{ minHeight: '44px', overflow: 'hidden' }}
                  />
                  {/* {(userQuery.trim() || uploadedFiles.length > 0 || activeButton) ? (
                    <button
                      type="submit"
                      className="absolute right-3 top-1.5 bg-blue-600 text-white p-2 rounded-full hover:bg-[#003864] transition disabled:opacity-50"
                      disabled={isLoading}
                      title="Send"
                    >
                      <FaArrowUp className="h-4 w-4" />
                    </button>
                  ) : null} */}
                </div>

                <div className="flex justify-between     items-start                 flex-wrap gap-3">
                  <div className="flex gap-2 flex-wrap max-w-[450px]                              ">
                    {lawPrompts?.map((option: any) =>
                      option.display ? (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setActiveButton(prev => prev === Number(option?.value) ? 0 : Number(option?.value))}
                          className={`text-xs px-3   py-2 rounded-xl shadow-sm border font-medium min-w-[115px] text-center transition
                  ${placeholderText === option?.placeholder
                              ? "bg-[#0f172a] text-white border-[#0f172a]"
                              : "bg-gray-200 text-gray-900 border-gray-300 hover:bg-[#0f172a] hover:text-white"
                            }`}
                          disabled={isLoading}
                        >
                          {option.key}
                        </button>
                      ) : null
                    )}
                  </div>
                  <div className="flex justify-end gap-1">
                    <div className="flex items-center">
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        className="hidden"
                        accept=".pdf,.doc,.docx,.txt"
                        multiple
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="p-3 text-xs    text-white bg-transparent"
                        disabled={isLoading}
                      >
                        Attach Files
                      </button>
                    </div>
                    <button
                      type="submit"
                      className="bg-[#0f172a] text-xs  text-white px-6 py-2 rounded-lg font-medium transition disabled:opacity-50"
                      disabled={isLoading || (!userQuery.trim() && !uploadedFiles.length)}
                    >
                      Generate Response
                    </button>
                  </div>

                </div>


              </form>
              {/* <a className='text-blue-400 font-bold underline mt-2' href="https://youtu.be/Bq0wURVVgvI" target="_blank" rel="noopener noreferrer">
                🎥 Watch this short tutorial to see how Kolabrya works
              </a> */}
              {/* <iframe className='mt-2' width="300" height="100" src="https://www.youtube.com/embed/Bq0wURVVgvI" title="Kolabrya Tutorial" frameBorder="0" allowFullScreen></iframe> */}

            </div>
            <p className="text-center text-xs text-gray-500 mt-4 px-4 flex-shrink-0">
              LLMs may produce errors. Please verify all important information.
            </p>
          </div>
        </Layout>
      </div>
      <UpgradeSoon isOpen={isAvailableSoonModalOpen} onClose={() => setIsAvailableSoonModalOpen(false)} />
      <UpgradeModal isOpen={isUpgradeModalOpen} onClose={() => setIsUpgradeModalOpen(false)} />
    </div>
    // <div className="flex h-screen  font-ibm overflow-hidden">

    // <SidebarProvider value={sidebarContextValue}>
    //     <Sidebar />

    //   <div className="flex flex-col flex-1 overflow-hidden">
    //     <NavBar />


    //     <Footer />
    //   </div>
    //   <UpgradeSoon isOpen={isAvailableSoonModalOpen} onClose={() => setIsAvailableSoonModalOpen(false)} />
    //   <UpgradeModal isOpen={isUpgradeModalOpen} onClose={() => setIsUpgradeModalOpen(false)} />
    // </SidebarProvider>
    // </div>
  );
};