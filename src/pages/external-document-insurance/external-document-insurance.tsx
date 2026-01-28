import { useParams } from "@reach/router";
import { GetInsuranceMenuItems } from "components/Menu-Items/menu-items";
import DocumentNavbar from "layout/CaseLibraryDashboard";
import ExternalDocumentInsurance from "pages/external-document/insurance-document";

const ExternalDocumentHealthInsurance = () => {
    const { requestUuid } = useParams();
    
    return (
        <DocumentNavbar menuItems={GetInsuranceMenuItems()} >
               <ExternalDocumentInsurance />
        </DocumentNavbar>
  
    );
}

export default ExternalDocumentHealthInsurance
