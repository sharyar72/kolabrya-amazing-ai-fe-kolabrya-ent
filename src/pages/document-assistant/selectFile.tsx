
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Box, Button, CircularProgress, Tooltip, Typography } from '@mui/material';
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import React, { ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import { toast } from "react-toastify";

import { HttpService } from 'services/httpservice';
import { useDispatch } from 'react-redux';
import { deleteCase, fetchAudioCase, fetchCases, fetchSaveResponses, selectAudioCase, selectAudioError, selectAudioLoading, selectCases, selectError, selectLoading, selectSaveCases, selectSaveError, selectSaveLoading } from 'store/slices/case-slice';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
import TextSnippetOutlinedIcon from '@mui/icons-material/TextSnippetOutlined';
import CloseIcon from '@mui/icons-material/Close';
import { useSelector } from 'react-redux';
import Menu from './menuItem';
import Dropdown from 'react-multilevel-dropdown';
import { resizeMultipleElements } from '@excalidraw/excalidraw/types/element/resizeElements';
import { LibraryItem } from 'utils/interfaces';
import { AudioCaseItem, SaveResponsesItem } from 'store/slices/file-slice';
import { useAppProps } from '@excalidraw/excalidraw/types/components/App';
import FileName from 'components/common/AnalysisComponent/file-name';

const single = {
    multiple: false,
    // other properties for single file input if needed
};

const multiple = {
    multiple: true,
    // other properties for multiple file input if needed
};

interface UploadFileCaseProps {
    libraryName?: LibraryItem[];
    saveResponseName?: SaveResponsesItem[];
    audioName?: AudioCaseItem[],
    postQuestion?: (state?: number, caseUuid?: string) => void;
    library: (
        fileName: string,
        fileUuid: string,
        caseName: string,
        caseUuid: string,
        caseSummary: string
    ) => void;
    saveLibrary?: (
        caseResponseTitle: string,
        caseResponseUuid: string,
        caseName: string,
        caseUuid: string,
    ) => void;
    audioFromLibrary?: (caseResponseTitle: string,
        caseResponseUuid: string,
        fileName: string,
        fileUuid: string) => void;
    removeFile: (index: number) => void;
    onClose: () => void;
    fileInputRef?: any;
    handleButtonClick?: () => void;
    handleFileChange?: (event: ChangeEvent<HTMLInputElement>) => void;
    transcript?: any;
    buttonDisable: boolean;
    removeLibrary: (index: number) => void;
    reportComponent?: string;
    showLibrary?: boolean;
    removeSaveLibraryFile?: (index: number) => void;
    removeAudioFile?: (index: number) => void;
    showOldUi?: boolean;
    caseUuid?: string;
    deleteSaveChat?: () => void;
    deleteChat?: () => void;
    group?: boolean;
    activeTab?: string;

}


const UploadFileCase: React.FC<UploadFileCaseProps> = ({ activeTab, group, deleteChat, postQuestion, deleteSaveChat, caseUuid, reportComponent, showLibrary, removeFile, buttonDisable, transcript, handleFileChange, libraryName, library, onClose, fileInputRef, removeLibrary, handleButtonClick, saveResponseName, removeSaveLibraryFile, saveLibrary, audioFromLibrary, audioName, removeAudioFile, showOldUi }) => {
    const dispatch = useAppDispatch();
    const transcriptDisplay = import.meta.env.VITE_BUTTON_DISPLAY
    const [singleCaseLoading, setSingleCaseLoading] = useState(false);
    const [singleCaseData, setSingleCaseData] = useState([])
    const casesData = useSelector(selectCases);
    const loading = useSelector(selectLoading);
    const error = useAppSelector(selectError);
    const audioCase = useAppSelector(selectAudioCase);
    const audioLoading = useAppSelector(selectAudioLoading);
    const audioError = useAppSelector(selectAudioError);
    const saveCases = useSelector(selectSaveCases);
    const saveLoading = useAppSelector(selectSaveLoading);
    const saveError = useAppSelector(selectSaveError)
    const [disableComputerUpload, setComputerUpload] = useState(false)
    const [showCases, setShowCase] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const getCases = () => {
        setComputerUpload(true)
        setShowCase(true)
        if (group) {
            dispatch(fetchCases(group));
        }
        else {
            dispatch(fetchCases());
        }
        if (deleteChat) {
            deleteChat()
        }


    }
    const handleMouseEnter = useCallback((caseDoc: any) => {
        setIsLoading(true);
        // Simulate a delay if needed
        setTimeout(() => {
            setSingleCaseData(caseDoc);
            setIsLoading(false);
        }, 500); // 500ms ka delay example ke liye
    }, []);
    const getSaveCases = () => {
        dispatch(fetchSaveResponses())
    }
    const getAudioCase = () => {
        dispatch(fetchAudioCase());
    }


    const getSingleCase = (id: string) => {
        setSingleCaseLoading(true);  // Start loading
        HttpService.CoreApiGet(`case/get-file/${id}`)
            .then((success: any) => {
                setSingleCaseData(success?.data?.body);
                setSingleCaseLoading(false);  // Stop loading
            })
            .catch((err) => {
                // setError(err);
                setSingleCaseLoading(false);  // Stop loading
            });
    };


    return (
        <div className="relative z-10" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="fixed inset-0 z-40    w-screen overflow-y-auto">
                <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                    <div className="relative transform  overflow min-h-[50vh]  rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
                        <div className="border-b p-3 items-center flex justify-between gap-2">
                            <div className='flex gap-1 items-center'>

                                <p className="text-[32px] font-bold">Select File(s)</p>
                            </div>
                            <CloseOutlinedIcon onClick={onClose} className='text-[#000] cursor-pointer' />
                        </div>
                        <div className="bg-white font-semibold   px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                            Select your case analysis:
                            <div className='flex flex-wrap justify-center items-center gap-2 mt-5'>
                                {
                                    reportComponent === 'create-report' || !showOldUi || (activeTab === 'file-analysis') || (activeTab === 'case-visualizer') ? null : <Box className="flex gap-2 items-center">
                                        <>
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                {...(showLibrary ? single : multiple)}
                                                style={{ display: 'none' }}
                                                onChange={handleFileChange}
                                            />
                                            <Button
                                                disabled={buttonDisable || libraryName?.length || saveResponseName?.length || audioName?.length ? true : false}
                                                onClick={
                                                    () => {
                                                        if (handleButtonClick) {
                                                            handleButtonClick();
                                                        }

                                                    }
                                                }
                                                startIcon={<FileUploadOutlinedIcon />}
                                                variant="contained"
                                                className='!bg-[#0090FF] text-[12px]'
                                            >
                                                {showLibrary ? 'Upload Document' : '  Upload Document(s)'}
                                            </Button>
                                        </>
                                    </Box>
                                }
                                {!showLibrary && saveLibrary && !(reportComponent === 'finalize-report') && !(reportComponent === 'redline-report') ?
                                    <Dropdown
                                        isDisabled={buttonDisable || transcript?.length || libraryName?.length || audioName?.length ? true : false}
                                        buttonClassName='!bg-[#0090FF] !text-[#fff] !h-[36.5px] hover:!bg-[#0742B2]  !text-sm  !font-medium'
                                        position='right'
                                        title={<p>Select from Save Response </p>}
                                        onClick={getSaveCases}
                                    // children={
                                    //     // <CustomBtn />
                                    // }
                                    >
                                        {
                                            saveLoading ?
                                                <div className='flex justify-center'>
                                                    <CircularProgress size={30} />
                                                </div> :
                                                saveCases?.length ? saveCases?.map((e: any) => (
                                                    <div key={e.caseUuid}>
                                                        <Dropdown.Item >
                                                            <div onMouseEnter={() => {
                                                                setSingleCaseData(e?.caseDetails)

                                                            }}>
                                                                {e.caseName}
                                                            </div>
                                                            <Dropdown.Submenu position='right'>
                                                                {singleCaseLoading ? <div className='flex justify-center p-3'>
                                                                    <CircularProgress size={30} />
                                                                </div> : singleCaseData?.length ? singleCaseData?.map((saveCase: any) => {
                                                                    const handleClick = () => {




                                                                        saveLibrary && saveLibrary(e?.caseName, e?.caseUuid, saveCase?.caseResponseTitle, saveCase?.caseResponseUuid);
                                                                    };
                                                                    return (
                                                                        <Dropdown.Item onClick={handleClick} >
                                                                            <Tooltip title={saveCase?.caseResponseTitle} placement='right'>
                                                                                <p className="overflow-ellipsis">
                                                                                    {saveCase.caseResponseTitle && saveCase.caseResponseTitle.length > 15
                                                                                        ? saveCase.caseResponseTitle.slice(0, 15) + '...'
                                                                                        : saveCase.caseResponseTitle}
                                                                                </p>
                                                                            </Tooltip>
                                                                        </Dropdown.Item>
                                                                    )
                                                                }) : null}
                                                            </Dropdown.Submenu>
                                                        </Dropdown.Item>
                                                    </div>
                                                )) : null
                                        }
                                    </Dropdown> : null}

                                {!(reportComponent === 'redline-report') ?
                                    <Dropdown
                                        isDisabled={buttonDisable || transcript?.length || saveResponseName?.length || audioName?.length ? true : false}
                                        buttonClassName='!bg-[#0090FF] !text-[#fff] !h-[36.5px] hover:!bg-[#0742B2] !text-sm  !font-medium'
                                        position='right'
                                        title={<p> Select From Library</p>}
                                        onClick={getCases}
                                    // children={
                                    //     // <CustomBtn />
                                    // }
                                    >
                                        {
                                            loading ?
                                                <div className='flex justify-center'>
                                                    <CircularProgress size={30} />
                                                </div> :
                                                casesData?.length ?
                                                    casesData?.map((e: any) => (
                                                        <div className="w-full" key={e.caseUuid}>
                                                            <Dropdown.Item>
                                                                <div className="w-full" onMouseEnter={() => handleMouseEnter(e.caseFiles)}>
                                                                    {e.caseName}
                                                                </div>
                                                                <Dropdown.Submenu position="right">
                                                                    {singleCaseLoading ? (
                                                                        <div className="flex justify-center p-3">
                                                                            <CircularProgress size={30} />
                                                                        </div>
                                                                    ) : isLoading ? (
                                                                        <p className="p-2">Loading...</p>
                                                                    ) : singleCaseData?.length ? (
                                                                        singleCaseData.map((singleCase: any) => {
                                                                            const handleClick = () => {
                                                                                library(
                                                                                    e.caseName,
                                                                                    e.caseUuid,
                                                                                    e.caseSummary,
                                                                                    singleCase.fileName,
                                                                                    singleCase.fileUuid
                                                                                );
                                                                            };

                                                                            return (
                                                                                <Dropdown.Item onClick={handleClick} key={singleCase.fileUuid}>
                                                                                    <Tooltip title={singleCase.fileName} placement="right">
                                                                                        <p className="overflow-ellipsis">
                                                                                            {singleCase.fileName && singleCase.fileName.length > 15
                                                                                                ? `${singleCase.fileName.slice(0, 15)}...`
                                                                                                : singleCase.fileName}
                                                                                        </p>
                                                                                    </Tooltip>
                                                                                </Dropdown.Item>
                                                                            );
                                                                        })
                                                                    ) : (
                                                                        <p className="p-3 text-gray-500">No cases available</p>
                                                                    )}
                                                                </Dropdown.Submenu>

                                                            </Dropdown.Item>
                                                        </div>
                                                    )) || null : null

                                        }
                                    </Dropdown> : null
                                }
                                {audioFromLibrary && !(activeTab === 'file-analysis') && !(activeTab === "case-visualizer") ? (
                                    <Dropdown
                                        isDisabled={transcript?.length || saveResponseName?.length}
                                        buttonClassName='!bg-[#0090FF] !text-[#fff] !h-[36.5px] hover:!bg-[#0742B2] !text-sm !font-medium'
                                        position='right'
                                        title={<p>Select From Audio Library</p>}
                                        onClick={getAudioCase}
                                    >
                                        {audioLoading ? (
                                            <div className='flex justify-center'>
                                                <CircularProgress size={30} />
                                            </div>
                                        ) : audioCase?.length ? (
                                            audioCase?.map((e: any) => (
                                                <div key={e.caseUuid}>
                                                    <Dropdown.Item>
                                                        <div onMouseEnter={() => setSingleCaseData(e?.caseDetails)}>
                                                            {e.caseName}
                                                        </div>
                                                        <Dropdown.Submenu position='right'>
                                                            {singleCaseLoading ? (
                                                                <div className='flex justify-center p-3'>
                                                                    <CircularProgress size={30} />
                                                                </div>
                                                            ) : singleCaseData?.length ? (
                                                                singleCaseData.map((singleCase: any) => {
                                                                    // Debugging to ensure the processed value


                                                                    const handleClick = () => {
                                                                        audioFromLibrary(
                                                                            e?.caseName,
                                                                            e?.caseUuid,
                                                                            singleCase?.fileName,
                                                                            singleCase?.fileUuid
                                                                        );
                                                                    };

                                                                    return (
                                                                        <Dropdown.Item
                                                                            className={`${!singleCase?.processed
                                                                                ? "bg-gray-100 cursor-not-allowed"
                                                                                : ""
                                                                                }`}
                                                                            onClick={singleCase?.processed ? handleClick : undefined}  // Disable onClick if not processed
                                                                            key={singleCase?.fileUuid}  // Use a unique key
                                                                            isDisabled={!singleCase?.processed}  // Use this if supported
                                                                        >
                                                                            <Tooltip title={singleCase?.fileName} placement='right'>
                                                                                <p
                                                                                    className={`overflow-ellipsis ${!singleCase?.processed
                                                                                        ? "bg-gray-50 cursor-not-allowed"
                                                                                        : ""
                                                                                        }`}
                                                                                >
                                                                                    {singleCase?.fileName && singleCase?.fileName.length > 15
                                                                                        ? `${singleCase.fileName.slice(0, 15)}...`
                                                                                        : singleCase?.fileName}
                                                                                </p>
                                                                            </Tooltip>
                                                                        </Dropdown.Item>
                                                                    );
                                                                })
                                                            ) : null}
                                                        </Dropdown.Submenu>
                                                    </Dropdown.Item>
                                                </div>
                                            ))

                                        ) : null}
                                    </Dropdown>
                                ) : null}



                                <div>
                                    {/* <Button
                                        onClick={getCases}
                                        sx={{
                                            display: "block",
                                            position: "relative",
                                            color: "#fff", bgcolor: "#0090FF", mt: 1, mb: 1, '&:hover': {
                                                color: "#fff",
                                                bgcolor: "#0090FF",
                                                mt: 1,
                                                mb: 1,

                                            }
                                        }}
                                    >
                                        <FileUploadOutlinedIcon /> Select From Library
                                    </Button> */}

                                    {/* {showCases ? <Menu
                                        casesData={casesData || []}
                                        getSingleCase={getSingleCase}
                                        loading={loading}
                                        singleCaseLoading={singleCaseLoading}
                                        singleCaseData={singleCaseData}
                                    /> : null} */}
                                </div>

                            </div>
                            <div className='max-h-[20vh] overflow-y-auto'>
                                {/* <FileName buttonDisable={buttonDisable}/> */}
                                {!(activeTab === "file-analysis") ? <div className='flex gap-1 flex-wrap mt-5'>
                                    {
                                        transcript && Array.from(transcript).map((file: any, index: number) => (
                                            file ?
                                                <Tooltip title={file.name}>
                                                    <Box className='bg-[#e6f4ff] p-1 items-center mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between' sx={{
                                                        opacity: buttonDisable ? "0.5" : 1, pointerEvents: buttonDisable ? "none" : "auto", fontSize: "12px",
                                                        display: "flex",
                                                        gap: "10px",
                                                        alignItems: "center",
                                                        borderRadius: "8px"
                                                    }}
                                                    >{file.name || ""} <CloseIcon sx={{ fontSize: "12px" }} className="cursor-pointer ml-1" key={index} onClick={() => removeFile(index)} /></Box>
                                                </Tooltip>
                                                : null
                                        ))
                                    }
                                </div> : null}
                                <div >
                                    {libraryName?.length ? libraryName?.map((item, index) => (
                                        <div className='flex gap-1 flex-wrap mt-5 ' key={index}>
                                            {item?.caseDetails?.map((detail, detailIndex) =>
                                            (

                                                <Tooltip title={detail?.fileName}>
                                                    <div className='bg-[#e6f4ff] p-1 items-center mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between' key={detailIndex}>
                                                        <p className='text-[12px]'> {detail?.fileName?.length > 20 ? detail?.fileName?.slice(0, 15) + '...' : detail.fileName}</p>
                                                        <CloseIcon sx={{ fontSize: "12px" }} className="cursor-pointer ml-1" onClick={() => removeLibrary(detailIndex)} />
                                                    </div>
                                                </Tooltip>
                                            ))}
                                        </div>
                                    )) : null}

                                </div>
                                <div >
                                    {audioName?.length ? audioName?.map((item, index) => (
                                        <div className='flex gap-1 flex-wrap mt-5' key={index}>
                                            {item?.caseAud?.map((detail, detailIndex) =>
                                            (

                                                <Tooltip title={detail?.fileName}>
                                                    <p className='bg-[#e6f4ff] p-1 items-center mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between' key={detailIndex}>
                                                        <p className='text-[12px]'>{detail?.fileName?.length > 20 ? detail?.fileName?.slice(0, 15) + '...' : detail.fileName}</p>
                                                        <CloseIcon sx={{ fontSize: "12px" }} className="cursor-pointer ml-1" onClick={() => removeAudioFile && removeAudioFile(detailIndex)} />
                                                    </p>
                                                </Tooltip>
                                            ))}
                                        </div>
                                    )) : null}

                                </div>
                                <div className='flex gap-1 flex-wrap mt-5'>
                                    {saveResponseName?.length ? saveResponseName?.map((item: any, index: any) => {


                                        return (
                                            <div className='flex gap-1 flex-wrap mt-5' key={index}>
                                                {item?.caseDetails?.map((detail: any, detailIndex: number) =>
                                                (

                                                    <Tooltip title={detail?.caseResponseTitle}>
                                                        <p className='bg-[#e6f4ff] p-1 items-center mt-2 border-[#0090FF] cursor-pointer rounded-md border flex justify-between' key={detailIndex}>
                                                            <p className='text-[12px]'> {detail?.caseResponseTitle?.length > 20 ? detail?.caseResponseTitle?.slice(0, 15) + '...' : detail.caseResponseTitle}</p>
                                                            <CloseIcon sx={{ fontSize: "12px" }} className="cursor-pointer ml-1" onClick={() => removeSaveLibraryFile && removeSaveLibraryFile(detailIndex)} />
                                                        </p>
                                                    </Tooltip>
                                                ))}
                                            </div>
                                        )
                                    }) : null}

                                </div>
                            </div>
                        </div>

                        <div className='p-3'>
                            <p className='text-[#FF0000] text-[10px]'>
                                <span className='text-[#800000]'>Note : </span>
                                To switch cases, please remove the files you have already selected by clicking on the ‘x’ next to each file. Note that when switching cases, the current analysis will be deleted.
                            </p>

                            <div className='flex mb-auto  gap-2 justify-center'>
                                <Button
                                    onClick={() => {
                                        onClose()
                                        if (postQuestion && !showOldUi) {
                                            if (libraryName?.length) {
                                                postQuestion(1, caseUuid)
                                            }
                                            else {
                                                postQuestion(5)
                                            }
                                        }
                                        if (deleteSaveChat) {
                                            deleteSaveChat()
                                        }
                                    }}
                                    className="!rounded-full"
                                    sx={{ color: "#fff", bgcolor: "#0090FF", mt: 2, mb: 2, px: 5 }}
                                >
                                    Save
                                    {/* {loading ? <CircularProgress size={18} sx={{
                                        fontSize :"16px",
                                        marginLeft : 2,
                                        color : "#fff",
                                    }}/> : "" } */}
                                </Button>

                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    )
}

export default UploadFileCase;
