import React, { useEffect, useState } from 'react'
import { DashboardLayout } from 'layout';
import { GetInsuranceItems, GetMenuItems } from 'components/Menu-Items/menu-items';
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards';

import { useParams } from '@reach/router';
import { HttpService } from 'services/httpservice';
import { toast } from 'react-toastify';
import ExternalDocumentInsurance from 'pages/external-document/insurance-document';
import GenerateSummaryCard from 'pages/insurance-summary/component/generate-summary-card';
import CombineSummaryCard from 'pages/insurance-summary/component/combine-summary-card';
import DashboardLayoutWithoutSignup from 'layout/DashboardLayout/magic-dashboard';
import { Box, Typography } from '@mui/material';
import { Lock } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { useAppSelector } from 'store/store-hooks';

const InsuranceSummaryMagic = () => {
    const [activeTab, setActiveTab] = useState('Summaries');
    console.log("summaries main khari o");
    const { caseUuid } = useAppSelector(state => state?.userReducer.value)
    const requestUuid = caseUuid;
    console.log({ requestUuid });

    const [fileLoading, setFileLoading] = useState(false)
    const [singleCaseData, setSingleCaseData] = useState<any>([])

    const activeTabClass = 'text-blue-600 border-b-4 border-blue-600';
    const inactiveTabClass = 'text-gray-500 border-b-4 border-transparent';

    const getSingleCase = async (id: string) => {
        try {
            setFileLoading(true);
            const response = await HttpService.CoreApiGet(`inc-case/get-case/${id}`)
            setFileLoading(false)
            // console.log({ response })
            // setInsuranceForm(true)
            const caseData = response?.data?.body[0]
            setSingleCaseData(response?.data?.body[0])
            return caseData; // <-- THE FIX: Return the fresh data


        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Something went wrong');
            setFileLoading(false)

        }
    }

    useEffect(() => {
        if (requestUuid) {
            getSingleCase(requestUuid)
        }
    }, [requestUuid])




    return (
        <DashboardLayout menuItems={GetInsuranceItems()}>
            <DashboardLayoutCard padding={10} title={`Case Library`}>

                <div className=" mx-auto">
                    {/* Main Navigation */}
                    <div className="bg-[#f5f9fd] rounded-xl flex justify-center p-2 space-x-2">
                        {[
                            { label: "Generate Summaries", value: "Summaries" },
                            { label: "Combine Summaries", value: "Combine" },
                            { label: "Analysis", value: "Analysis" },


                        ].map((tab, index) => (
                            <button
                                key={tab.value}
                                className={` text-sm py-3 px-5 font-medium rounded-lg transition-all duration-300 shadow-sm
        ${activeTab === tab.value
                                        ? "bg-[#0066b2] text-white shadow-md scale-[1.02]"
                                        : "bg-white text-gray-700 hover:bg-gray-100 hover:shadow"
                                    }
      `}
                                onClick={() => setActiveTab(tab.value)}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>




                    {/* Main Content */}
                    <main className="bg-white p-2 sm:p-8 rounded-b-lg shadow-sm">
                        {activeTab === 'Summaries' && (
                            <div className="grid grid-cols-1  gap-8">
                                <GenerateSummaryCard magic={true} fileLoading={fileLoading} singleCaseData={singleCaseData} getSingleCase={getSingleCase} requestUuid={requestUuid} />

                            </div>
                        )}
                        {activeTab === 'Combine' && (
                            <div className="grid grid-cols-1  gap-8">

                                <CombineSummaryCard onCloseMagic={() => setActiveTab("Summaries")} magic={true} fileLoading={fileLoading} singleCaseData={singleCaseData} getSingleCase={getSingleCase} requestUuid={requestUuid} />
                            </div>
                        )}
                        {activeTab === 'Analysis' && (
                            <>



                                <ExternalDocumentInsurance magic={true} onCloseMagic={() => setActiveTab("Summaries")} />
                            </>


                        )}
                    </main>
                </div>

            </DashboardLayoutCard>
        </DashboardLayout>
    );
}

export default InsuranceSummaryMagic
