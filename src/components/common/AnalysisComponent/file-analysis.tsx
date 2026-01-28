import { Autocomplete, Box, Button, Checkbox, Chip, CircularProgress, Divider, FormControl, FormControlLabel, ListItemText, Menu, MenuItem, Radio, RadioGroup, TextField, Tooltip, Typography } from "@mui/material";
import AudioRecorder from "components/voice-recorder";
import { useEffect, useRef, useState } from "react";
import { FaArrowRight } from "react-icons/fa";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import ReactMarkdown from 'react-markdown';
import { HttpService } from "services/httpservice";
import { handleKeyPress } from "utils/functions";
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import FileName from "./file-name";
import AiAudioRecorder from "components/voice-recorder/audio-ai-recorder";
import { useAppDispatch, useAppSelector } from "store/store-hooks";
import { useSelector } from "react-redux";
import { fetchCaseDetails } from "store/slices/caseFileSlice";
import { RootState } from "store/store";
import { setLibraryCase } from "store/slices/file-slice";
import CloseIcon from '@mui/icons-material/Close';

interface fileArray {
    fileName: string,
    fileUuid: string,
}
interface FileAnalysisProps {
    buttonDisable: boolean;
    continousText?: string;
    improvePrompt: () => void;
    improveDisable: boolean;
    question: string;
    promptImproveLoading: boolean;
    promptText: string,
    gettingQuestion: (e: React.ChangeEvent<HTMLTextAreaElement> | string) => void;
    defaulyChatPrompts: any;
    selectedValue: string | null;
    handleChange: (event: any) => void;
    handleDoubleClick: () => void;
    settingRecordQuestion: (value: string) => void;
    sendingResponse: () => void
    chatData: any;
    uploadingCase: () => void;
    citationText: string;
    caseuuid?: string;
    selectedFiles: fileArray[];
    fileSelection: (value: any) => void;
    casesName?: string;
    settingCaseName?: (value: string) => void

}
const FileAnalysis: React.FC<FileAnalysisProps> = ({ selectedFiles, settingCaseName, fileSelection, caseuuid, citationText, uploadingCase, sendingResponse, chatData, buttonDisable, settingRecordQuestion, promptText, continousText, improvePrompt, improveDisable, question, promptImproveLoading, gettingQuestion, defaulyChatPrompts, selectedValue, handleChange, handleDoubleClick }) => {
    const [showDropDown, setShowDropDown] = useState(true);
    const libraryName = useAppSelector(state => state.files.libraryCase);
    const [suggestPrompt, setSuggestPrompt] = useState("");
    const [showFilter, setShowFilter] = useState(false);
    const [suggestedPrompt, setSuggestionPrompt] = useState([])
    const [filterList, setFilterList] = useState([]);
    const improve = process.env.REACT_IMPROVE_PROMPT
    const boxRef = useRef<HTMLDivElement | null>(null);
    const { caseFile, caseDocument, caseLoading, error } = useSelector((state: RootState) => state.fileCase);
    const [caseFiles, setCaseFiles] = useState<fileArray[]>()
    const dispatch = useAppDispatch();
    const [caseDoc, setCaseDoc] = useState<any>()

    const [caseName, setCaseName] = useState("");
    const [caseUuid, setCaseUuid] = useState("");

    // ✅ `caseDoc` se `caseName` aur `caseUuid` extract karna
    useEffect(() => {
        if (caseDoc) {
            setCaseName(caseDoc.caseName);
            if (settingCaseName) {
                settingCaseName(caseDoc.caseName)
            }
            setCaseUuid(caseDoc.caseUuid);
        }
    }, [caseDoc]);

    const getFile = async (caseuuid: string) => {
        await dispatch(fetchCaseDetails({ caseUuid: caseuuid })); // ✅ proper key
    };


    console.log({ libraryName });


    // 🛑 Ensure Redux updates before setting state
    useEffect(() => {
        if (caseFile && caseDocument) {
            setCaseFiles(caseFile);
            setCaseDoc(caseDocument);
        }
    }, [caseFile, caseDocument]);

    console.log({ caseFile });

    useEffect(() => {
        if (caseuuid) {
            getFile(caseuuid)
        }
    }, [caseuuid])
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (boxRef.current?.contains && !boxRef.current.contains(event.target as Node)) {
                setShowFilter(false);  // Close the filter list when clicking outside
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);


    const setSuggestedPrompt = (userQuery: string) => {
        setSuggestPrompt(userQuery)
        gettingQuestion(userQuery);
        setShowFilter(false)
        setFilterList([])
    }

    const getDocumentPrompt = async () => {
        try {
            const response = await HttpService.CoreApiGet('access/get-users-prompts')

            setSuggestionPrompt(response?.data?.body)


        } catch (error) {

        }
    }
    useEffect(() => {
        if (question && question.length < suggestPrompt.length) {
            // Clear suggestPrompt if user is backspacing
            setSuggestPrompt("");
            setFilterList([]);
            setShowFilter(false);
        } else if (question && !suggestPrompt) {
            // Filter suggestions based on current question
            const filtered = Array.isArray(suggestedPrompt)
                ? suggestedPrompt.filter((e: any) =>
                    e?.userQuery?.toLowerCase().includes(question.toLowerCase())
                )
                : [];
            setFilterList(filtered);
            setShowFilter(filtered.length > 0);
        } else if (!question) {
            // Reset when question is empty
            setSuggestPrompt("");
            setFilterList([]);
            setShowFilter(false);
        }
    }, [question, suggestPrompt]);

    useEffect(() => {
        getDocumentPrompt()
    }, [chatData])




    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };
  const handleSelectFile = (file: fileArray) => {
    const isSelected = selectedFiles.some(f => f.fileUuid === file.fileUuid);
    const newSelectedFiles = isSelected
        ? selectedFiles.filter(f => f.fileUuid !== file.fileUuid)
        : [...selectedFiles, file];

    fileSelection(newSelectedFiles);

    if (newSelectedFiles.length === 0) {
        dispatch(setLibraryCase([]));
        return;
    }

    const newObj = {
        caseName,
        caseUuid,
        caseDetails: newSelectedFiles.map(f => ({
            fileName: f.fileName,
            fileUuid: f.fileUuid,
        })),
    };

    const updatedLibrary = libraryName.some(lib => lib.caseUuid === caseUuid)
        ? libraryName.map(lib => lib.caseUuid === caseUuid ? newObj : lib)
        : [...libraryName, newObj];

    dispatch(setLibraryCase(updatedLibrary));
};

const handleSelectAll = () => {
    if (selectedFiles?.length === caseFiles?.length) {
        // clear all
        fileSelection([]);
        dispatch(setLibraryCase([]));
    } else {
        // select all
        const newSelectedFiles = caseFiles || [];
        fileSelection(newSelectedFiles);

        const newObj = {
            caseName,
            caseUuid,
            caseDetails: newSelectedFiles.map(f => ({
                fileName: f.fileName,
                fileUuid: f.fileUuid,
            })),
        };

        const updatedLibrary = libraryName.some(lib => lib.caseUuid === caseUuid)
            ? libraryName.map(lib => lib.caseUuid === caseUuid ? newObj : lib)
            : [...libraryName, newObj];

        dispatch(setLibraryCase(updatedLibrary));
    }
};

    


    return (
        <Box>
            <Box>
                <p className="text-center mt-1 font-semibold">Select your case files to be analyzed</p>
                {caseuuid ?
                    <>
                        {/* <Autocomplete
                            multiple
                            options={caseFiles || []} // Backend se aane wala file list
                            getOptionLabel={(option) => option.fileName} // Dropdown me file name dikhana
                            value={selectedFiles}
                            onChange={(event, newValue) => {
                                setSelectedFiles(newValue);

                                // ✅ Redux Payload Update
                                const newObj = {
                                    caseName,
                                    caseUuid,
                                    caseDetails: newValue.map(file => ({
                                        fileName: file.fileName,
                                        fileUuid: file.fileUuid,
                                    })),
                                };
                                dispatch(setLibraryCase([...libraryName, newObj]));
                            }}
                            renderInput={(params) => <TextField {...params} label="Select Files" variant="outlined" />}
                        /> */}

                        <Button
                            aria-controls="simple-menu"
                            aria-haspopup="true"
                            onClick={handleClick}
                            sx={{
                                display: "block",
                                mx: "auto",
                                color: "#fff",
                                bgcolor: "#0090FF",
                                mt: 1,
                                '&:hover': {
                                    color: "#fff",
                                    bgcolor: "#0090FF",
                                    mt: 1,
                                }
                            }}
                        >
                            <FileUploadOutlinedIcon /> Select File(s)
                        </Button>
                        <Menu
                            id="simple-menu"
                            anchorEl={anchorEl}
                            keepMounted
                            open={Boolean(anchorEl)}
                            onClose={handleClose}
                        >
                             <MenuItem  sx={{ bgcolor: (selectedFiles?.length === caseFiles?.length)  ? "#e6f4ff" : "transparent" }} onClick={handleSelectAll}>
                             <ListItemText   primary="All" />
                             </MenuItem>
                            {caseFiles?.map((file) => (
                                <MenuItem
                                    key={file.fileUuid}
                                    onClick={() => handleSelectFile(file)}
                                    sx={{ bgcolor: selectedFiles.some(f => f.fileUuid === file.fileUuid) ? "#e6f4ff" : "transparent" }}
                                >
                                    {/* <Checkbox
                                        checked={selectedFiles.some(f => f.fileUuid === file.fileUuid)}
                                    /> */}
                                    <ListItemText primary={file.fileName} />
                                </MenuItem>
                            ))}
                        </Menu>

                        {/* <Box sx={{ mt: 2 }}>
                            {selectedFiles.map((file) => (
                                <Chip
                                    key={file.fileUuid}
                                    label={file.fileName}
                                    onDelete={() => {
                                        const updatedFiles = selectedFiles.filter(f => f.fileUuid !== file.fileUuid);
                                        setSelectedFiles(updatedFiles);

                                        // ✅ Redux Store Update on Remove
                                        const newObj = {
                                            caseName,
                                            caseUuid,
                                            caseDetails: updatedFiles.map(f => ({
                                                fileName: f.fileName,
                                                fileUuid: f.fileUuid,
                                            })),
                                        };
                                        dispatch(setLibraryCase([...libraryName, newObj]));
                                    }}
                                    sx={{ mr: 1, mb: 1 }}
                                />
                            ))}
                        </Box> */}

                        <Box sx={{ mt: 2 }}>
                            {selectedFiles?.map((file, index) => (
                                <Tooltip title={file.fileName} key={file.fileUuid}>
                                    <div
                                        className='bg-[#e6f4ff] p-1 items-center mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between'
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            border: '1px solid #0090FF',
                                            // borderRadius: '16px',
                                            padding: '4px 8px',
                                            backgroundColor: '#e6f4ff',
                                            color: '#000',
                                            marginRight: '8px',
                                            marginBottom: '8px',
                                        }}
                                    >
                                        <span className='text-[12px]'>
                                            {file.fileName.length > 20 ? file.fileName.slice(0, 15) + '...' : file.fileName}
                                        </span>
                                        <CloseIcon
                                            sx={{ fontSize: "12px", color: '#0090FF', marginLeft: '4px' }}
                                            className="cursor-pointer"
                                            onClick={() => handleSelectFile(file)}
                                        />
                                    </div>
                                </Tooltip>
                            ))}
                        </Box>

                    </>
                    : <>
                        <Button disabled={buttonDisable} className="!text-xs" onClick={uploadingCase} sx={{
                            display: "block",
                            mx: "auto",
                            color: "#fff", bgcolor: "#0090FF", mt: 1, '&:hover': {
                                color: "#fff",
                                bgcolor: "#0090FF",
                                mt: 1,
                            }
                        }}
                        >
                            <FileUploadOutlinedIcon />  Select File(s)
                        </Button>
                        <FileName IsTranscript={true} buttonDisable={buttonDisable} /></>
                }
            </Box>

            <Box sx={{
                px: 1, borderRadius: "6px",
                gap: 2, display: "flex", flexDirection: "column",
                border: "1px solid #0090FF",
                padding: 2,
                position: 'relative'
            }}>

                <div ref={boxRef} >
                    <div className="mt-2">
                        <textarea disabled={buttonDisable || continousText ? true : false || citationText ? true : false} onKeyPress={(e) => handleKeyPress(e, sendingResponse)} value={question}
                            onChange={(e) => gettingQuestion(e)} name="question" rows={5}
                            className="w-full outline-none  rounded-md px-2 mt-1 "
                            placeholder="Type or record your questions and instructions for Kolabrya to analyze your files...">

                        </textarea>
                        {/* <AudioRecorder/> */}
                        {showFilter ? filterList?.length ?
                            <div className=" border shadow-md absolute top-16 h-[100px] overflow-y-scroll z-5  w-[90%] p-1">
                                {/* <p className="text-lg font-medium">Your previous prompts</p> */}
                                {filterList?.map((e: any) => {
                                    return (
                                        <div
                                            key={e.userQuery}
                                            className="mt-1 hover:bg-[#EEF4FF] cursor-pointer p-1"
                                            onClick={() => {
                                                setSuggestedPrompt(e?.userQuery);
                                                setFilterList([]);
                                            }}
                                        >
                                            <p>{e?.userQuery}</p>
                                        </div>
                                    );
                                })}

                            </div>
                            : null : null}
                        <div className="flex justify-between items-center mt-2">
                            {/* <div></div> */}
                            {improve && <button onClick={improvePrompt} disabled={improveDisable ? true : false} type="button" className={`${improveDisable ? "cursor-not-allowed bg-[#0090FF]" : "cursor-pointer bg-[#0090FF]"}  m-2 text-white p-2 text-[12px] rounded-md`}>{promptImproveLoading ? "Improving..." : "Tips to improve analysis result"}</button>}
                            {/* <AudioRecorder buttonDisable={buttonDisable} settingRecordQuestion={settingRecordQuestion} /> */}
                            <AiAudioRecorder gettingQuestion={gettingQuestion} />
                        </div>
                        {improve && <div className="bg-[#EEF4FF]  p-2 ">
                            {promptImproveLoading ?
                                <Box
                                    sx={{
                                        display: "flex",
                                        justifyContent: "center",
                                        width: "100%",
                                        padding: "16%",
                                    }}
                                >
                                    <CircularProgress size={50} />
                                </Box> :
                                <div>
                                    {!promptText ? <p className="text-sm font-light ">Tips to improve analysis result will appear here</p> : <p className="text-sm">
                                        <div>
                                            <ReactMarkdown >
                                                {promptText?.replace(/\\n/g, "\n").replace("###", "h3")}
                                            </ReactMarkdown>
                                        </div></p>}
                                </div>
                            }
                        </div>}
                    </div>

                </div>
                <Divider />
                <Box>
                    <Box sx={{ display: "flex" , justifyContent : 'space-between' }}>
                        <Typography fontWeight={600}>
                            You can also select different options and ask Kolabrya to:
                        </Typography>
                        <Box>
                            {showDropDown ? <IoIosArrowUp onClick={() => setShowDropDown(false)} size={'18px'} className="mt-2 cursor-pointer" /> : <IoIosArrowDown onClick={() => setShowDropDown(true)} size={'18px'} className="mt-2 cursor-pointer" />}
                        </Box>
                    </Box>

                    {
                        showDropDown ? <FormControl sx={{ mt: 2, height: "150px", overflowY: "scroll" }} disabled={buttonDisable || Boolean(citationText)} >
                            {/* <FormLabel id="demo-radio-buttons-group-label">Gender</FormLabel> */}
                            <RadioGroup
                                aria-labelledby="demo-radio-buttons-group-label"
                                name="radio-buttons-group"
                                value={selectedValue}
                                onChange={handleChange}

                            >
                                {defaulyChatPrompts.map((option: any, index: number) => (
                                    option?.display ? (
                                        <div className="flex items-center mt-3" key={index}>
                                            <FormControlLabel
                                                sx={{ fontWeight: 500, display: "flex" }}
                                                value={option.value}
                                                disabled={option?.placeholder === 'coming soon'}
                                                control={<Radio onClick={handleDoubleClick} />}
                                                label={option.key}
                                            />

                                            {option?.placeholder === 'new' && (
                                                <Box
                                                    component="span"
                                                    sx={{
                                                        backgroundColor: "#FF4D4F", // red
                                                        color: "#fff",
                                                        fontSize: "12px",
                                                        fontWeight: 600,
                                                        borderRadius: "12px",
                                                        padding: "5px 10px",
                                                        lineHeight: 1,
                                                        display: "inline-flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                    }}
                                                >
                                                    New
                                                </Box>
                                            )}

                                            {option?.placeholder === 'coming soon' && (
                                                <Box
                                                    component="span"
                                                    sx={{
                                                        backgroundColor: "#1677FF", // blue
                                                        color: "#fff",
                                                        fontSize: "12px",
                                                        fontWeight: 600,
                                                        borderRadius: "12px",
                                                        padding: "5px 10px",
                                                        lineHeight: 1,
                                                        display: "inline-flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                    }}
                                                >
                                                    Coming Soon
                                                </Box>
                                            )}
                                        </div>
                                    ) : null
                                ))}


                            </RadioGroup>
                        </FormControl> : null
                    }

                </Box>
                {!buttonDisable ? (
                    <button
                        type="submit"
                        disabled={buttonDisable}
                        className=" ms-auto"
                    >
                        <FaArrowRight className="h-[36px] w-[36px] me-1 text-[#0090FF]" />
                    </button>
                ) : (
                    null
                    // <div className="flex justify-center mt-1 text-white text-center">
                    //     <p
                    //         onClick={() => cancelResponse()}
                    //         className="w-[50%] cursor-pointer p-1 rounded-md bg-red-500"
                    //     >
                    //         Cancel
                    //     </p>
                    //     {/* <StopCircleIcon sx={{ fontSize: "40px" }} className="text-xl mt cursor-pointer text-red-500" /> */}
                    // </div>
                )}

            </Box>
        </Box>

    )
}
export default FileAnalysis;