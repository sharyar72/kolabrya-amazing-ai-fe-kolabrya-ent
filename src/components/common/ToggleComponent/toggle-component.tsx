import { Box, Switch, Typography } from '@mui/material';
import React from 'react'
import colors from 'styles/color';
import { WorkplaceInvestigationProps } from 'types/form.types';

const ToggleComponent: React.FC<WorkplaceInvestigationProps> = ({ handleTabChange, changeComponent, currentComponent, setOldUi, showOldUi }) => {
    const caidAssistant = process.env.REACT_CAIDI_ASSISTANT
    const options = [
        { name: "Case Analysis", value: "Document-Assistant" },
        { name: "Transcript Summary", value: "Summary-Analysis" },
        // { name : "Redline AI", value : "Report-Assistant"},
    ]

    // yahan se currentComponent ke against ka name nikalo
    const currentLabel = options.find(opt => opt.value === currentComponent)?.name || currentComponent;

    return (
        <Box className="rounded-tl-md rounded-tr-md flex justify-between" sx={{
            bgcolor: colors.secondary,
            position: "sticky",
            width: "100%",
            top: 0,
            left: 0,
            padding: currentComponent === "Document-Assistant" ? "17px 10px" : "15px 10px ",
            mb: "15px",
            zIndex: 5
        }}>
            <Typography sx={{color : 'white'}}>
                {currentLabel}
            </Typography>

            {
                caidAssistant ?
                    currentComponent === "Document-Assistant" ?
                        <div className="flex justify-center items-center">
                            <p className="text-[10px] text-white">Report Writing</p>
                            <Switch
                                size="small"
                                checked={true}
                                onChange={() => {
                                    if (setOldUi) setOldUi(!showOldUi);
                                    if (handleTabChange) handleTabChange("file-analysis");
                                }}
                                sx={{
                                    '& .MuiSwitch-switchBase': { color: '#fff' },
                                    '& .MuiSwitch-switchBase.Mui-checked': { color: '#0068B4' },
                                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#fff' },
                                    '& .MuiSwitch-track': { backgroundColor: '#fff' },
                                }}
                            />
                            <p className="text-[10px] text-white">Investigation</p>
                        </div>
                        : null
                    : null
            }
        </Box>
    )
}

export default ToggleComponent
