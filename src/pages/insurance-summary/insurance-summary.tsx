import React, { useEffect, useState } from 'react'
import GenerateSummaryCard from './component/generate-summary-card';
import { DashboardLayout } from 'layout';
import { GetInsuranceMenuItems, GetMenuItems } from 'components/Menu-Items/menu-items';
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards';
import CombineSummaryCard from './component/combine-summary-card';
import { navigate, useParams } from '@reach/router';
import { HttpService } from 'services/httpservice';
import { toast } from 'react-toastify';
import AnalysisView from './analysis-insurance';
import ExternalDocument from 'pages/external-document/external-document';
import ExternalDocumentInsurance from 'pages/external-document/insurance-document';
import MySummary from './component/my-summaries';
import routes from 'router/routes';
import DocumentNavbar from 'layout/CaseLibraryDashboard';

const InsuranceSummary = () => {
    const { requestUuid } = useParams();
    const [fileLoading, setFileLoading] = useState(false)
    const [singleCaseData, setSingleCaseData] = useState<any>([])
    const [isProcessing, setIsProcessing] = useState(false)

    const getSingleCase = async (id: string) => {
        try {
            setFileLoading(true);
            const response = await HttpService.CoreApiGet(`inc-case/get-case/${id}`);
            const caseData = response?.data?.body[0]; // <-- Store the data in a variable

            setSingleCaseData(caseData); // <-- Set the state for the UI to update
            
            // Check if processing is ongoing
            if (caseData?.reportStatus === 0) {
                setIsProcessing(true);
            } else {
                setIsProcessing(false);
            }
            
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
        <DocumentNavbar menuItems={GetInsuranceMenuItems()} isProcessing={isProcessing}>
               <GenerateSummaryCard fileLoading={fileLoading} singleCaseData={singleCaseData} getSingleCase={getSingleCase} requestUuid={requestUuid} />
        </DocumentNavbar>
    //     <DashboardLayout menuItems={GetMenuItems()}>
    //         <DashboardLayoutCard
    //             backArrowClick={
    //                 activeTab === "Summaries"
    //                     ? () => {
    //                         void navigate(routes.home); // `void` se Promise ignore ho jaata hai
    //                     }
    //                     : undefined
    //             }
    //             caseLibrary={true}
    //             padding={10}
    //             title={`Case Library > ${singleCaseData?.caseName || ""}`}
    //         >



    //             <div className=" mx-auto">
    //                 {/* Main Navigation */}
    //                 <div className="bg-[#f5f9fd] rounded-xl flex justify-center p-2 space-x-2">
    //                     {[
    //                         { label: "Generate Summaries", value: "Summaries" },
    //                         { label: "Combine Summaries", value: "Combine" },
    //                         { label: "My Summaries", value: "My Summary" },
    //                         { label: "Analysis", value: "Analysis" },


    //                     ].map((tab, index) => (
    //                         <button
    //                             key={tab.value}
    //                             className={` text-sm py-3 px-5 font-medium rounded-lg transition-all duration-300 shadow-sm
    //     ${activeTab === tab.value
    //                                     ? "bg-[#0066b2] text-white shadow-md scale-[1.02]"
    //                                     : "bg-white text-gray-700 hover:bg-gray-100 hover:shadow"
    //                                 }
    //   `}
    //                             onClick={() => setActiveTab(tab.value)}
    //                         >
    //                             {tab.label}
    //                         </button>
    //                     ))}
    //                 </div>



    //                 {/* Main Content */}
    //                 <main className="bg-white p-2 sm:p-8 rounded-b-lg shadow-sm">
    //                     {activeTab === 'Summaries' && (
    //                         <div className="">
    //                             <GenerateSummaryCard fileLoading={fileLoading} singleCaseData={singleCaseData} getSingleCase={getSingleCase} requestUuid={requestUuid} />

    //                         </div>
    //                     )}
    //                     {activeTab == "Combine" && <CombineSummaryCard fileLoading={fileLoading} singleCaseData={singleCaseData} getSingleCase={getSingleCase} requestUuid={requestUuid} />}
    //                     {activeTab == "My Summary" && <MySummary requestUuid={requestUuid} />}
    //                     {activeTab === 'Analysis' && (
    //                         <ExternalDocumentInsurance />
    //                         // <AnalysisView id={requestUuid}/>
    //                         // <div>
    //                         //     <h2 className="text-2xl font-bold">Analysis Content</h2>
    //                         // </div>
    //                     )}
    //                 </main>
    //             </div>

    //         </DashboardLayoutCard>
    //     </DashboardLayout >
    );
}

export default InsuranceSummary
