import { Box, Button, Checkbox, FormControl, FormControlLabel, FormGroup, Typography } from "@mui/material"
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import AddIcon from '@mui/icons-material/Add';
import { FaArrowRight } from "react-icons/fa";
import React from "react";
import { SaveResponsesItem } from "store/slices/file-slice";
import { LibraryItem } from "utils/interfaces";
interface defaultPromptsProps {
    prompt: string,
    details: string
}
interface CreateReportComponentProps {
    libraryName: LibraryItem[];
    saveResponseName?: SaveResponsesItem[];

    openUpload: () => void,
    defaultyChatPrompts: defaultPromptsProps[],
    handleChange: (event: React.ChangeEvent<HTMLInputElement>) => void,
    selectedValues: string[],
    renderInputs: () => React.ReactNode,
    buttonDisable: boolean,
    handleAddInput: () => void,
    submitData: () => void,
    cancelResponse: () => void



}
const CreateReportComponent: React.FC<CreateReportComponentProps> = ({ saveResponseName, libraryName, openUpload, handleChange, defaultyChatPrompts, selectedValues, renderInputs, buttonDisable, handleAddInput, submitData, cancelResponse }) => {
    return (
        <Box>
            <p className="text-center mt-5 font-semibold">Select your case files to create a report</p>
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
            <div className="px-[15px]">
                <div className='flex gap-1 flex-wrap p-2'>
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

                <div className='flex gap-1 flex-wrap p-2'>
                    {saveResponseName?.length ? saveResponseName?.map((item: any, index: any) => {

                        return (
                            <div className="flex flex-wrap gap-1 items-center" key={index}>
                                {item?.caseDetails?.map((detail: any, detailIndex: number) =>
                                (

                                    <p className='bg-[#e6f4ff] items-center text-[10px] mt-2  border-[#0090FF] cursor-pointer rounded-md border flex justify-between  p-1' key={detailIndex}>
                                        {detail?.caseResponseTitle?.length > 20 ? detail?.caseResponseTitle?.slice(0, 15) + '...' : detail.caseResponseTitle}

                                    </p>
                                ))}
                            </div>
                        )
                    }) : null}

                </div>

            </div>
            <Box sx={{
                gap: 2, height: "100%", display: "flex", flexDirection: "column",
                px: "15px"

            }}>
                <Box className="border border-blue-600 mb-5 px-5 py-2 rounded-md">
                    <Box sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '5px',
                        // marginTop: '10px'
                    }}>
                        <Box>
                            <Typography fontWeight={600}>
                                Select report sections to include in your report:
                            </Typography>
                            <FormControl sx={{ mt: 2 }}>
                                <FormGroup>
                                    {defaultyChatPrompts?.length ? defaultyChatPrompts?.map((option: defaultPromptsProps, index) => (
                                        <FormControlLabel
                                            sx={{ fontWeight: 500 }}
                                            key={index}
                                            control={
                                                <Checkbox
                                                    value={option?.details}
                                                    checked={selectedValues.includes(option?.details)}
                                                    onChange={handleChange}
                                                />
                                            }
                                            label={option?.prompt}
                                        />
                                    )) : null}
                                </FormGroup>
                            </FormControl>

                        </Box>

                    </Box>
                    <Box>
                        {renderInputs()}
                    </Box>
                    {!buttonDisable ?
                        <Box >
                            <Box className="flex justify-center mt-5 ">
                                <Button onClick={handleAddInput} sx={{ backgroundColor: "#0090FF" }} variant="contained">
                                    <AddIcon sx={{ fontSize: "24px", color: "#ffffff", }} />
                                </Button>
                            </Box>
                            <Box className="flex justify-end mt-10">
                                <button
                                    type="button"
                                    disabled={buttonDisable}
                                    className="ms-auto"

                                >
                                    <FaArrowRight onClick={submitData} className="h-[36px] w-[36px] me-1 text-[#0090FF]" />
                                </button>

                            </Box>
                        </Box>
                        :
                        null
                        // <div className="flex justify-center mt-10 text-white text-center">
                        //     <p
                        //         onClick={() => cancelResponse()}
                        //         className="w-[50%] cursor-pointer p-1 rounded-md bg-red-500"
                        //     >
                        //         Cancel
                        //     </p>
                        // </div>
                    }
                </Box>
                {/* <Box sx={{ p: { fontSize: "14px", }, mt: "5px" }} >
                                    {sampletranscript && transcript ?
                                        <p>As an investigator {string} from {Array.from(transcript).map(transcript => transcript?.name)} that is EXACTLY aligned to writing style ,tone, and structure of {string} from {sampletranscript?.name}. Use neutral tone and do not editorialize. </p>
                                        : transcript ? <p>Given the uploaded documents of {Array.from(transcript).map(transcript => <span>{transcript?.name},{" "}</span>)} </p> : null}
                                </Box> */}


            </Box>
        </Box>
    )
}

export default CreateReportComponent;