import { Box } from "@mui/material";
import { useParams } from "@reach/router";
import { GetDashboardMenuItems, GetMenuItems } from "components/Menu-Items/menu-items";
import { DashboardLayout } from "layout";
import DocumentNavbar from "layout/CaseLibraryDashboard";
import DocumentAssistant from "pages/document-assistant/document-assistant";
import ReportAssistant from "pages/report=assistant/report-assistant";

import SummaryAnalysis from "pages/summary-analysis/summary-analysis";
import { useEffect, useState } from "react";
import { continous_summary_status } from "store/slices/user-slice";
import { useAppDispatch } from "store/store-hooks";

const WorkPlaceInvestigation = () => {
    const { caseuuid, currentComponent } = useParams();
    const [currentComponents, setCurrentComponent] = useState('Document-Assistant');
    const [isWorkPlace, setisWorkPlace] = useState(true);
    const dispatch = useAppDispatch()
    const [showOldUi, setShowOldUi] = useState(true)
    const changeComponent = (component: string) => {
        setCurrentComponent(component);
    };
    const setOldUi = (value: boolean) => {
        setShowOldUi(value)
    }
    useEffect(() => {
        dispatch(continous_summary_status(false))
    }, [])
    const LayoutComponent = caseuuid ? DocumentNavbar : DashboardLayout;
    const menuItems = caseuuid ? GetDashboardMenuItems(caseuuid) : GetMenuItems();
    return (
        <LayoutComponent menuItems={menuItems} showAgent={currentComponent === 'Document-Assistant' ? true : false} heading="WorkPlace Investigation">
            <Box>
                {currentComponent === 'Document-Assistant' ? <DocumentAssistant caseuuid={caseuuid} setOldUi={setOldUi} showOldUi={showOldUi} currentComponent={currentComponent} changeComponent={changeComponent} />
                    :
                    currentComponent === 'Report-Assistant' ? <ReportAssistant showOldUi={showOldUi} currentComponent={currentComponent} changeComponent={changeComponent} /> :
                        currentComponent === 'Summary-Analysis' ? <SummaryAnalysis showOldUi={showOldUi} currentComponent={currentComponent} isWorkPlace={isWorkPlace} changeComponent={changeComponent} /> :
                            null
                }
            </Box>
        </LayoutComponent>
    );
};

export default WorkPlaceInvestigation;
