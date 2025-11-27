import { Box, Button, Checkbox, Divider, FormControl, FormControlLabel, FormGroup, Typography } from "@mui/material"
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import React from "react";
import { FaArrowRight } from "react-icons/fa";
import { LibraryItem } from "utils/interfaces";
interface FinalReportProps {
    openUpload: () => void,
    buttonDisable: boolean,
    saveResponse: () => void;
    reportComponent: string;
    cancelResponse: () => void;
    transcript: any;
    libraryName: LibraryItem[];

}
const FinalReport: React.FC<FinalReportProps> = ({ openUpload, buttonDisable, saveResponse, cancelResponse, transcript, libraryName }) => {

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
                <div className='flex gap-1 flex-wrap '>
                    {libraryName?.length ? libraryName?.map((item, index) => (
                        <div className="flex flex-wrap gap-1 items-center" key={index}>
                            {item?.caseDetails?.map((detail, detailIndex) =>
                            (

                                <p className='bg-[#e6f4ff] items-center text-[10px] mt-2  border-[#0090FF] cursor-pointer rounded-md border flex justify-between  p-1' key={detailIndex}>
                                    {detail?.fileName?.length > 20 ? detail?.fileName?.slice(0, 15) + '...' : detail.fileName}

                                </p>
                            ))}
                        </div>
                    )) : null}

                </div>
              </div>
            <Box sx={{ border: "1px solid #0090FF", padding: 1, borderRadius: "6px" , mt : 1 }}>
                <p className="text-center font-semibold">Select your final report</p>
                <Button
                    onClick={openUpload}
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
                    <FileUploadOutlinedIcon />Select File(s)
                </Button>
           
                <Box sx={{ px: 1 }}>
                    {/* <Typography sx={{ fontSize: 12, color: "#ACACAC", mt: 2 }}>
                    Ensure your final report does not include images or a table of contents. The first page should be the report's content itself.
                </Typography> */}
                    <Typography sx={{ fontSize: 16, color: "#000000", mt: 2, fontWeight: 500, textAlign: "center" }}>
                        Kolabrya will review your report and provide feedback and suggestions on clarity, structure, logical coherence, and the reasoning behind the presented facts.
                    </Typography>
                </Box>
            </Box>

            {/* <Box sx={{
                px: 1, borderRadius: "6px", mt: 1,
                gap: 2, display: "flex", flexDirection: "column",
                border: "1px solid #0090FF",
                padding: 1
            }}>
                <textarea disabled={buttonDisable ? true : false}
                    name="question" rows={3}
                    className="w-full outline-none  rounded-md px-2 mt-1"
                    placeholder="Now, enter your questions and instructions for Kolabrya">
                </textarea>
                <Divider />
                <Box>
                    <Typography fontWeight={600}>
                        You can also select different options and ask Kolabrya to:
                    </Typography>
                    <FormControl sx={{ mt: 2 }}>
                        <FormGroup>
                            <FormControlLabel
                                sx={{ fontWeight: 500 }}

                                control={
                                    <Checkbox
                                    // value={option?.details}
                                    // checked={selectedValues.includes(option?.details)}
                                    // onChange={handleChange}
                                    />
                                }
                                label="Provide feedback"
                            />
                            <FormControlLabel
                                sx={{ fontWeight: 500 }}

                                control={
                                    <Checkbox
                                    // value={option?.details}
                                    // checked={selectedValues.includes(option?.details)}
                                    // onChange={handleChange}
                                    />
                                }
                                label="Suggest changes"
                            />
                            <FormControlLabel
                                sx={{ fontWeight: 500 }}

                                control={
                                    <Checkbox
                                    // value={option?.details}
                                    // checked={selectedValues.includes(option?.details)}
                                    // onChange={handleChange}
                                    />
                                }
                                label="Re-write"
                            />
                        </FormGroup>
                    </FormControl>

                </Box>
                


            </Box> */}
            {buttonDisable ? (
                null
                // <div className="flex justify-center mt-10 text-white text-center">
                //     <p
                //         onClick={() => cancelResponse()}
                //         className="w-[50%] cursor-pointer p-1 rounded-md bg-red-500"
                //     >
                //         Cancel
                //     </p>
                // </div>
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
export default FinalReport;