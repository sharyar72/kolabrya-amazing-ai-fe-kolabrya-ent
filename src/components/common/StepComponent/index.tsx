import { Box, Button } from "@mui/material"
import React from "react"
import colors from "styles/color";
import { WorkplaceInvestigationProps } from "types/form.types"
interface StepComponentProps {
    changeComponent: (value: string) => void;
   
}
const StepComponent: React.FC<WorkplaceInvestigationProps> = ({ changeComponent, currentComponent, isWorkPlace , postQuestion , showOldUi }) => {
  
   

    return (
        <>
            {
                isWorkPlace ?
                  !showOldUi ? 
            //       <Box sx={{ display: "flex", justifyContent: "center", padding: '5px' }}>
            //       <Button
            //           onClick={() => changeComponent('Document-Assistant')}
            //           className="relative"
            //           sx={{
            //               zIndex: 2,
            //               mr: '-2px',
            //               px: 4,
            //               color: currentComponent === 'Document-Assistant' ? '#fff' : '#000',
            //               bgcolor: currentComponent === 'Document-Assistant' ? '#0090FF' : '#e2e2e2',
            //               '&:hover': {
            //                   color: currentComponent === 'Document-Assistant' ? '#fff' : '#000',
            //                   bgcolor: currentComponent === 'Document-Assistant' ? '#0090FF' : '#e2e2e2',
            //                   boxShadow: 'rgba(100, 100, 111, 0.2) 0px 7px 29px 0px',
            //                   // borderRadius: "30px",


            //                   // mb: 1,
            //               }
            //           }}
            //       >
            //           Analysis

            //       </Button>
            //       <Box sx={{
            //           borderBottom: '17px solid transparent',
            //           borderTop: '17px solid transparent',
            //           mr: -3,
            //           zIndex: 2,
            //           borderLeft: currentComponent === 'Summary-Analysis' || currentComponent === 'Report-Assistant' ? '20px solid #e2e2e2' : '20px solid #0090FF ',
            //       }}>

            //       </Box>

            //       <Button
            //           onClick={() => changeComponent('Summary-Analysis')}
            //           // className={`${currentComponent === 'Summary-Analysis' ? 'bg-[]' : 'bg-[#e2e2e2]'}`}
            //           sx={{
            //               zIndex: 1,
            //               color: currentComponent === 'Summary-Analysis' ? '#fff' : '#000',
            //               mr: '-3px',
            //               bgcolor: currentComponent === 'Summary-Analysis' ? '#0090FF' : '#e2e2e2',
            //               px: 4, '&:hover': {
            //                   color: currentComponent === 'Summary-Analysis' ? '#fff' : '#000',
            //                   bgcolor: currentComponent === 'Summary-Analysis' ? '#0090FF' : '#e2e2e2',


            //               }
            //           }}
            //       >
            //           <p className="ml-4">
            //               Summary
            //           </p>
            //       </Button>
            //       <Box className="relative " sx={{
            //           borderBottom: '17px solid transparent',
            //           borderTop: '17px solid transparent',
            //           borderLeft: currentComponent === 'Summary-Analysis' ? '20px solid #0090FF' : '20px solid #e2e2e2',
            //           width: 35,
            //           // mr: -3,

            //           zIndex: 1
            //       }}>

            //       </Box>
            //       <Button
            //           onClick={() => changeComponent('Report-Assistant')}
            //           // className="!rounded-full"
            //           sx={{
            //               color: currentComponent === 'Report-Assistant' ? '#fff' : '#000',
            //               bgcolor: currentComponent === 'Report-Assistant' ? '#0090FF' : '#e2e2e2', px: 4,
            //               ml: -4.4,

            //               '&:hover': {
            //                   color: currentComponent === 'Report-Assistant' ? '#fff' : '#000',
            //                   bgcolor: currentComponent === 'Report-Assistant' ? '#0090FF' : '#e2e2e2', px: 4,
            //                   // borderRadius: "30px",

            //                   // mb: 1,
            //               }
            //           }}
            //       >
            //           Reports
            //       </Button>

            //   </Box> 
            null
               : 
              
                <Box sx={{ display: "flex", justifyContent: "center", padding: '5px' , gap : 1 }}>
                <Button
                    onClick={() =>{ changeComponent('Document-Assistant')
                        if (postQuestion) {
                            postQuestion();
                        }
                    }}
                    className="relative"
                    sx={{
                        // zIndex: 2,
                        // mr: '-2px',
                        px: 2,
                        borderRadius: "30px",
                        fontSize : "10px",
                        color: currentComponent === 'Document-Assistant' ? '#fff' : '#000',
                        bgcolor: currentComponent === 'Document-Assistant' ? colors.secondary : '#DCF2FF',
                        '&:hover': {
                            color: currentComponent === 'Document-Assistant' ? '#fff' : '#000',
                            bgcolor: currentComponent === 'Document-Assistant' ? colors.secondary : '#DCF2FF',
                            boxShadow: 'rgba(100, 100, 111, 0.2) 0px 7px 29px 0px',
                           


                            // mb: 1,
                        }
                    }}
                >
                   Case Analysis

                </Button>
           

                <Button
                    onClick={() =>{ changeComponent('Summary-Analysis')
                        if (postQuestion) {
                            postQuestion();
                        }
                    }}
                    // className={`${currentComponent === 'Summary-Analysis' ? 'bg-[]' : 'bg-[#DCF2FF]'}`}
                    sx={{
                        // zIndex: 1,
                        borderRadius: "30px",
                        fontSize : "10px",
                        color: currentComponent === 'Summary-Analysis' ? '#fff' : '#000',
                        // mr: '-3px',
                        bgcolor: currentComponent === 'Summary-Analysis' ? colors.secondary : '#DCF2FF',
                        px: 2, '&:hover': {
                            color: currentComponent === 'Summary-Analysis' ? '#fff' : '#000',
                            bgcolor: currentComponent === 'Summary-Analysis' ? colors.secondary : '#DCF2FF',


                        }
                    }}
                >
                    <p className="">
                       Transcript Summary
                    </p>
                </Button>
                <Button
                    onClick={() => {changeComponent('Report-Assistant')
                        if (postQuestion) {
                            postQuestion();
                        }
                    }}
                    // className="!rounded-full"
                    sx={{
                        color: currentComponent === 'Report-Assistant' ? '#fff' : '#000',
                        bgcolor: currentComponent === 'Report-Assistant' ? colors.secondary : '#DCF2FF', px: 2,
                        // ml: -4.4,
                        fontSize : "10px",
                        borderRadius: "30px",
                        '&:hover': {
                            color: currentComponent === 'Report-Assistant' ? '#fff' : '#000',
                            bgcolor: currentComponent === 'Report-Assistant' ? colors.secondary : '#DCF2FF', px: 2,
                            // borderRadius: "30px",

                            // mb: 1,
                        }
                    }}
                >
                    Report Writting 
                </Button>

            </Box> 
                    :
                    <Box sx={{ display: "flex", justifyContent: "center" }}>
                        <Button
                            onClick={() => changeComponent('Title-IX')}
                            className="relative"
                            sx={{
                                zIndex: 1,
                                mr: '-2px',
                                px: 4,
                                color: currentComponent === 'Title-IX' ? '#fff' : '#000',
                                bgcolor: currentComponent === 'Title-IX' ? '#0090FF' : '#e2e2e2',
                                '&:hover': {
                                    color: currentComponent === 'Title-IX' ? '#fff' : '#000',
                                    bgcolor: currentComponent === 'Title-IX' ? '#0090FF' : '#e2e2e2',
                                    boxShadow: 'rgba(100, 100, 111, 0.2) 0px 7px 29px 0px',
                                    // borderRadius: "30px",


                                    // mb: 1,
                                }
                            }}
                        >
                            Analysis

                        </Button>
                        <Box sx={{
                            borderBottom: '17px solid transparent',
                            borderTop: '17px solid transparent',
                            mr: -3,
                            zIndex: 1,
                            borderLeft: currentComponent === 'Summary-Analysis' ? '20px solid #e2e2e2' : '20px solid #0090FF ',
                        }}>

                        </Box>


                        <Button
                            onClick={() => changeComponent('Summary-Analysis')}
                            // className="!rounded-full"
                            sx={{
                                color: currentComponent === 'Summary-Analysis' ? '#fff' : '#000',
                                bgcolor: currentComponent === 'Summary-Analysis' ? '#0090FF' : '#e2e2e2', px: 4,
                                //    ml: -2,

                                '&:hover': {
                                    color: currentComponent === 'Summary-Analysis' ? '#fff' : '#000',
                                    bgcolor: currentComponent === 'Summary-Analysis' ? '#0090FF' : '#e2e2e2', px: 4,
                                    // borderRadius: "30px",

                                    // mb: 1,
                                }
                            }}
                        >
                            Summary
                        </Button>

                    </Box>
            }
        </>
    )
}
export default StepComponent;