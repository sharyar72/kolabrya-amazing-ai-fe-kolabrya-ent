import { Box } from '@mui/material'
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards'
import { GetDashboardMenuItems, GetMenuItems } from 'components/Menu-Items/menu-items'
import { DashboardLayout } from 'layout'
import React, { useEffect, useState } from 'react'
import InterviewForm from './component/interview-form'
import InterviewMain from './component/interview-main'
import { useParams } from '@reach/router'
import { HttpService } from 'services/httpservice'
import { toast } from 'react-toastify'
import Loader from 'components/common/Loader/loader'
import DocumentNavbar from 'layout/CaseLibraryDashboard'
import { useForm } from 'react-hook-form'

function InterviewAnalysis() {
    const [interview, setInterview] = useState(false)
    const { caseUuid } = useParams();
    const [caseLoading, setCaseLoading] = useState(false)
    const {

        reset,


        formState: { errors },
    } = useForm({
        mode: "onTouched",
    });
    const [loading, setLoading] = useState(false)
    const [caseData, setCaseData] = useState([]);
    const [singleData, setSingleCaseData] = useState()
    const getInterviewData = async () => {
        setLoading(true)
        try {
            const response = await HttpService.CoreApiGet(`case-interview/get-interview/${caseUuid}`)
            setCaseData(response?.data?.body && Object.keys(response?.data?.body).length > 0 ? response?.data?.body : []);


            setLoading(false)
        } catch (error: any) {
            toast(error?.response?.data?.message)
            setLoading(false)
        }
    }
    useEffect(() => {
        getInterviewData()
    }, [])
    const setSingleCase = (data: any) => {
        setInterview(true)
        setSingleCaseData(data)
    }
    const setLoader = (value: boolean) => {
        setCaseLoading(value)
    }

    return (
        <DocumentNavbar menuItems={GetDashboardMenuItems(caseUuid)}>
            <DashboardLayoutCard title='Interview Assistant'>

                {
                    loading && !caseLoading ? <Loader /> :
                        <Box>

                            {interview ? (
                                <InterviewForm setSingleCase={setSingleCase} getInterviewData={getInterviewData} singleCase={singleData} caseUuid={caseUuid} onClose={() => setInterview(false)} />
                            ) : (
                                <InterviewMain setLoader={setLoader} getInterviewData={getInterviewData} setSingleCase={setSingleCase} caseUuid={caseUuid} caseData={caseData?.length ? caseData : []} onOpen={() => {
                                    setInterview(true);
                                    reset()
                                }} />
                            )}
                        </Box>
                }
            </DashboardLayoutCard>
        </DocumentNavbar>
    )
}

export default InterviewAnalysis
