import { Box, Button, Checkbox, Divider, FormControl, FormControlLabel, FormGroup, Typography } from "@mui/material"
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import React from "react";
import { FaArrowRight } from "react-icons/fa";
interface RedlineReportProps {
    openUpload: () => void,
    buttonDisable: boolean,
    saveResponse: () => void;
    reportComponent: string;
    cancelResponse: () => void;
    transcript : any;
}
const RedlineReport: React.FC<RedlineReportProps> = ({ openUpload, buttonDisable, saveResponse, cancelResponse , transcript }) => {

    return (
        <Box sx={{ padding: 2 }}>
             <div className="">
              <div className='flex gap-1 flex-wrap mt-5'>
                    {
                        transcript && Array.from(transcript).map((file: any, index: number) => (
                            file ? <Typography sx={{
                                opacity: buttonDisable ? "0.5" : 1, pointerEvents: buttonDisable ? "none" : "auto", fontSize: "14px",
                                display: "flex",
                                gap: "10px",
                                alignItems: "center",
                                borderRadius: "8px"
                            }}
                                className='bg-[#e6f4ff] items-center text-[10px] mt-2  border-[#0090FF] cursor-pointer rounded-md border flex justify-between  p-1'>{file.name || ""} </Typography> : null
                        ))
                    }
                </div> 
              </div>
            <Box sx={{ border: "1px solid #0090FF", padding: 1, borderRadius: "6px" , mt : 1 }} >
                <p className="text-center font-semibold">Select your report to redline.
                    <br/>
                    This feature is in its early release and currently accepts DOCX files containing text, without images or tables.</p>
                <Button
                    onClick={openUpload}
                    disabled={buttonDisable}
                     className="!text-xs"
                    sx={{
                        display: "block",
                        mx: "auto",
                        color: "#fff", bgcolor: "#0090FF", mt: 1, mb: 1, '&:hover': {
                            color: "#fff",
                            bgcolor: "#0090FF",
                            mt: 1,
                            mb: 1,

                        }
                    }}
                >

                    <FileUploadOutlinedIcon />Select File
                </Button>
             
            </Box>
            {/* <Box sx={{ px: 1 }}>
                <Typography sx={{ fontSize: 12, color: "#ACACAC", mt: 2 }}>
                    Ensure your final report does not include images or a table of contents. The first page should be the report's content itself.
                </Typography>
                <Typography sx={{ fontSize: 16, color: "#000000", mt: 2, fontWeight: 500 }}>
                Kolabrya will review your report and provide feedback and suggestions on clarity, structure, logical coherence, and the reasoning behind the presented facts.
                </Typography>
            </Box> */}

            {buttonDisable ? (
                null

            ) : (
                <Box className="flex justify-end mt-20 ">
                    <button
                        type="button"
                        disabled={buttonDisable}
                        className="ms-auto"
                        onClick={saveResponse}
                    >
                        <FaArrowRight className="h-[36px] w-[36px] me-1 text-[#0090FF]" />
                    </button>
                </Box>
            )}



        </Box>
    )
}
export default RedlineReport;