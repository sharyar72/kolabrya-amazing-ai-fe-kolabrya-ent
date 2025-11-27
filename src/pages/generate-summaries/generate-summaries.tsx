import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { HttpService } from 'services/httpservice';
import { useParams, useNavigate } from '@reach/router';
import DocumentNavbar from 'layout/CaseLibraryDashboard';
import { GetInsuranceMenuItems } from 'components/Menu-Items/menu-items';
import SavedFilesGenerateSummary from 'pages/insurance-summary/component/saved-files-generate-summary';
import ProcessingModal from 'pages/insurance-summary/component/processingModal';

const GenerateSummaries = () => {
    const { caseuuid } = useParams();
    const navigate = useNavigate();
    const [fileLoading, setFileLoading] = useState(false);
    const [singleCaseData, setSingleCaseData] = useState<any>({});
    const [isProcessing, setIsProcessing] = useState(false);
    const [showProcessingModal, setShowProcessingModal] = useState(false);

    const getSingleCase = async (id: string) => {
        try {
            setFileLoading(true);
            const response = await HttpService.CoreApiGet(`inc-case/get-case/${id}`);
            const caseData = response?.data?.body[0];
            setSingleCaseData(caseData);
            
            // reportStatus: null/0 = Normal, 1 = Completed (redirect to viewer), 2 = Failed/Error
            
            // If status is 1 (completed), redirect to Summary Viewer
            if (caseData?.reportStatus === 1) {
                console.log("Report is completed (status 1), redirecting to Summary Viewer");
                // navigate(`/summaryViewer/${id}`);
                return caseData;
            }
            
            // If status is 0 (processing), show processing modal
            if (caseData?.reportStatus === 0) {
                console.log("Report is processing (status 0), showing processing modal");
                setShowProcessingModal(true);
                setIsProcessing(true);
            } else {
                setShowProcessingModal(false);
                setIsProcessing(false);
            }
            
            setFileLoading(false);
            return caseData;
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Something went wrong');
            setFileLoading(false);
            throw error;
        }
    };

    const handleCloseProcessingModal = () => {
        setShowProcessingModal(false);
        setIsProcessing(false);
    };

    useEffect(() => {
        if (caseuuid) {
            getSingleCase(caseuuid);
        }
    }, [caseuuid]);

    return (
        <>
            <DocumentNavbar menuItems={GetInsuranceMenuItems()} isProcessing={isProcessing}>
                <SavedFilesGenerateSummary
                    requestUuid={caseuuid}
                    singleCaseData={singleCaseData}
                    fileLoading={fileLoading}
                    getSingleCase={getSingleCase}
                    onProcessingChange={setIsProcessing}
                />
            </DocumentNavbar>
            
            {/* Show ProcessingModal if reportStatus is not 2 */}
            {showProcessingModal && caseuuid && (
                <ProcessingModal 
                    onClose={handleCloseProcessingModal} 
                    caseUuid={caseuuid} 
                />
            )}
        </>
    );
};

export default GenerateSummaries;
