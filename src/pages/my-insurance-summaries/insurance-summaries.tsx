
import { GetInsuranceMenuItems, GetMenuItems } from 'components/Menu-Items/menu-items';
import { useParams } from '@reach/router';
import DocumentNavbar from 'layout/CaseLibraryDashboard';
import MySummary from 'pages/insurance-summary/component/my-summaries';

const MyInsuranceSummary = () => {
    const { requestUuid } = useParams();
   
    return (
        <DocumentNavbar menuItems={GetInsuranceMenuItems()} >
             <MySummary requestUuid={requestUuid} />
        </DocumentNavbar>
 
    );
}

export default MyInsuranceSummary
