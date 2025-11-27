import { Box } from "@mui/material";
import { GetMenuItems } from "components/Menu-Items/menu-items";
import { DashboardLayout } from "layout";
import EmploymentLaw from "pages/employment-law/employmenLaw";

import SummaryAnalysis from "pages/summary-analysis/summary-analysis";
import { useState } from "react";

const TitleIXInvestigation = () => {
    const [currentComponent, setCurrentComponent] = useState('Title-IX');
    const [isWorkPlace, setIsWorkPlace] = useState(false);

    const changeComponent = (component: string) => {
        setCurrentComponent(component);
    };

    return (
        <DashboardLayout menuItems={GetMenuItems()} heading="Title IX Investigation">
            <Box>
                {currentComponent === 'Title-IX' ?
                    <EmploymentLaw currentComponent={currentComponent} changeComponent={changeComponent} /> :
                    currentComponent === 'Summary-Analysis' ?
                        <SummaryAnalysis currentComponent={currentComponent} isWorkPlace={isWorkPlace} changeComponent={changeComponent} /> :
                        null
                }
            </Box>
        </DashboardLayout>
    );
};

export default TitleIXInvestigation;
