import React from 'react';
import { navigate } from '@reach/router';
import routes from 'router/routes';
import WorkPlaceInvestigationContainer from 'components/WorkPlaceInvestigationContainer';
import { DashboardLayout } from 'layout';
import { GetMenuItems } from 'components/Menu-Items/menu-items';

const AiCaseCreationPage: React.FC = () => {
    const handleAddCase = () => {
        navigate(routes.addCase);
    };

    const handleClose = () => {
        navigate(routes.home);
    };

    return (

        <WorkPlaceInvestigationContainer
            onClose={handleClose}
            addCase={handleAddCase}
        />

    );
};

export default AiCaseCreationPage;
