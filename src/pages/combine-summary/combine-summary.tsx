import React, { useEffect, useState } from 'react'
import { GetInsuranceMenuItems } from 'components/Menu-Items/menu-items';
import {  useParams } from '@reach/router';
import { HttpService } from 'services/httpservice';
import { toast } from 'react-toastify';
import DocumentNavbar from 'layout/CaseLibraryDashboard';
import CombineSummaryCard from 'pages/insurance-summary/component/combine-summary-card';

const CombineSummary = () => {
    const { requestUuid } = useParams();
    const [fileLoading, setFileLoading] = useState(false)
    const [singleCaseData, setSingleCaseData] = useState<any>([])

    const getSingleCase = async (id: string) => {
        try {
            setFileLoading(true);
            const response = await HttpService.CoreApiGet(`inc-case/get-case/${id}`);
            const caseData = response?.data?.body[0]; // <-- Store the data in a variable

            setSingleCaseData(caseData); // <-- Set the state for the UI to update
            setFileLoading(false);

            return caseData; // <-- THE FIX: Return the fresh data

        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Something went wrong');
            setFileLoading(false);
            throw error; // It's also good practice to re-throw the error
        }
    }

    useEffect(() => {
        if (requestUuid) {
            getSingleCase(requestUuid)
        }
    }, [requestUuid])
    return (
        <DocumentNavbar menuItems={GetInsuranceMenuItems()} >
          <div className=' flex justify-center items-center'>
              <CombineSummaryCard fileLoading={fileLoading} singleCaseData={singleCaseData} getSingleCase={getSingleCase} requestUuid={requestUuid} />
          </div>
        </DocumentNavbar>
 
    );
}

export default CombineSummary
