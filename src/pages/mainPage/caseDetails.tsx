import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Button, CircularProgress, Input, Tooltip } from '@mui/material';
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import { useEffect, useRef, useState } from 'react';
import { toast } from "react-toastify";
import { HttpService } from 'services/httpservice';
import { useDispatch } from 'react-redux';
import { deleteCase, fetchCases } from 'store/slices/case-slice';
import { useAppDispatch } from 'store/store-hooks';
import { MdOutlineKeyboardArrowRight } from "react-icons/md";
import AddIcon from '@mui/icons-material/Add';
import DoneIcon from '@mui/icons-material/Done';
import ViewSaveResponse from './caseResponse';
import { DashboardLayout } from 'layout';
import DashboardLayoutCard from 'components/common/DashboardLayoutCard/dashboard-layout-cards';
import { GetDashboardMenuItems } from 'components/Menu-Items/menu-items';
import { useParams } from '@reach/router';
import DocumentNavbar from 'layout/CaseLibraryDashboard';
interface EditCaseProps {
    rowDetail: any,
    onClose: () => void
}


const CaseDetails = () => {
    const { caseUuid } = useParams()
    const [rowDetail, setRowDetail] = useState<any>()
    const [currentRowDetail, setCurrentRowDetail] = useState(rowDetail);
    const [caseName, setCaseName] = useState(rowDetail?.caseName)
    const [caseSummary, setCaseSummary] = useState(rowDetail?.caseSummary);
    const [viewResponse, setViewResponse] = useState(false)
    const [responseCase, setResponseCase] = useState()

    const dispatch = useAppDispatch()
    const handleViewCaseDetails = async () => {
        try {
            const response = await HttpService.CoreApiPost(`case/view-response`, {
                caseUuid: caseUuid
            })



            setRowDetail(response?.data?.body[0])
            // toast.success(response.data.body.message);

        }
        catch (err) {

        }


    }



    const viewCaseResponse = (e: any) => {
        setViewResponse(true);
        setResponseCase(e);
        // onClose()

    }

    useEffect(() => {
        handleViewCaseDetails()
    }, [])

    return (
        <DocumentNavbar menuItems={GetDashboardMenuItems(caseUuid)}>
            <DashboardLayoutCard title="Save Responses">
                <div>
                    <div className="bg-white flex flex-col gap-5 pb-4 pt-5 sm:p-6 sm:pb-4">
                        <p className='font-semibold pb-2'>Case Name : <span className='capitalize'>
                            {rowDetail?.caseName}
                        </span></p>


                        {rowDetail?.caseSummary ?
                            <p className='font-semibold pb-2'>Case Summary : <span>
                                {rowDetail?.caseSummary}
                            </span></p> : null}
                        <p className='font-semibold pb-2'>Saved Responses:</p>

                        <div className=''>
                            {rowDetail?.caseDetails?.length && rowDetail?.caseDetails?.map((e: any) => {
                                return (
                                    <div className='flex items-center justify-between border-slate-300 px-5 py-2 border-2 w-[100%] flex-row'>
                                        <p>{e?.caseResponseTitle}</p>
                                        < MdOutlineKeyboardArrowRight className='cursor-pointer' onClick={() => viewCaseResponse(e)} size={24} color='black' />
                                    </div>
                                )
                            })}

                        </div>

                    </div>
                    {viewResponse ? <ViewSaveResponse caseName={caseName} onClose={() => setViewResponse(false)} rowDetail={responseCase} /> : null}
                </div>
                {/* <div className="relative z-10" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                    <div className="relative transform h-[60vh] overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">


                        <div className="border-b p-3 items-center flex justify-between gap-2">
                            <div className='flex gap-1 items-center'>
                                <ArrowBackIcon onClick={onClose} className='text-[#000] cursor-pointer' />
                                <p className="text-[32px] font-bold">View Case</p>
                            </div>
                            <CloseOutlinedIcon className='text-[#000] cursor-pointer' onClick={onClose} />
                        </div>

                       






                    </div>
                </div>
            </div>
         
        </div> */}
            </DashboardLayoutCard>
        </DocumentNavbar>


    )
}

export default CaseDetails;
