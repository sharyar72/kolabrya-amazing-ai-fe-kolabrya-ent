import { Box, Tooltip, Typography } from "@mui/material";
import React from "react";
import { useAppSelector } from "store/store-hooks";
interface FileNameProps {
    buttonDisable : boolean;
    IsTranscript?: boolean
}
const FileName : React.FC<FileNameProps> = ({buttonDisable ,IsTranscript})=>{
    const transcript = useAppSelector(state => state.files.transcript);
    const libraryName = useAppSelector(state => state.files.libraryCase);
    const audioName = useAppSelector(state => state.files.audioCase);
    const saveResponseName = useAppSelector(state => state.files.saveResponse);
    return(
        <Box sx={{mt:1 , px : 2}}>
        <div className='flex  gap-1 flex-wrap'>
            {!IsTranscript ? 
                transcript && Array.from(transcript).map((file: any, index: number) => (
                    file ? <Tooltip title={file.name}><Typography sx={{
                        opacity: buttonDisable ? "0.5" : 1, pointerEvents: buttonDisable ? "none" : "auto", fontSize: "14px",
                        display: "flex",
                        gap: "10px",
                        alignItems: "center",
                        borderRadius: "8px"
                    }}
                        className='bg-[#e6f4ff] items-center text-[10px] mt-2  border-[#0090FF] cursor-pointer rounded-md border flex justify-between  p-1'>{file.name || ""} </Typography></Tooltip> : null
                )) : null
            }
        </div>
        <div className='flex gap-1 flex-wrap '>
            {libraryName?.length ? libraryName?.map((item, index) => (
                <div className="flex flex-wrap gap-1 items-center" key={index}>
                    {item?.caseDetails?.map((detail, detailIndex) =>
                    (

                     <Tooltip title={detail.fileName}>
                           <p className='bg-[#e6f4ff] items-center text-[10px] mt-2  border-[#0090FF] cursor-pointer rounded-md border flex justify-between  p-1' key={detailIndex}>
                            {detail?.fileName?.length > 20 ? detail?.fileName?.slice(0, 15) + '...' : detail.fileName}

                        </p>
                     </Tooltip>
                    ))}
                </div>
            )) : null}

        </div>
        <div className='flex gap-1 flex-wrap mt-5'>
            {audioName?.length ? audioName?.map((item, index) => (
                <div className="flex flex-wrap gap-1 items-center" key={index}>
                    {item?.caseAud?.map((detail, detailIndex) =>
                    (

                       <Tooltip title={detail?.fileName}>
                         <p className='bg-[#e6f4ff] items-center text-[10px] mt-2  border-[#0090FF] cursor-pointer rounded-md border flex justify-between  p-1' key={detailIndex}>
                            {detail?.fileName?.length > 20 ? detail?.fileName?.slice(0, 15) + '...' : detail.fileName}

                        </p>
                       </Tooltip>
                    ))}
                </div>
            )) : null}

        </div>
        <div className='flex gap-1 flex-wrap mt-5'>
            {saveResponseName?.length ? saveResponseName?.map((item: any, index: any) => {

                return (
                    <div className="flex flex-wrap gap-1 items-center" key={index}>
                        {item?.caseDetails?.map((detail: any, detailIndex: number) =>
                        (

                          <Tooltip title={detail?.caseResponseTitle}>
                              <p className='bg-[#e6f4ff] items-center text-[10px] mt-2  border-[#0090FF] cursor-pointer rounded-md border flex justify-between  p-1' key={detailIndex}>
                                {detail?.caseResponseTitle?.length > 20 ? detail?.caseResponseTitle?.slice(0, 15) + '...' : detail.caseResponseTitle}

                            </p>
                          </Tooltip>
                        ))}
                    </div>
                )
            }) : null}

        </div>
    </Box>
    )
}
export default FileName;