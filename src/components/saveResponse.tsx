import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Button, CircularProgress } from '@mui/material';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import { useEffect, useRef, useState } from 'react';
import { toast } from "react-toastify";
import { HttpService } from 'services/httpservice';
import { useDispatch } from 'react-redux';
import { useAppDispatch } from 'store/store-hooks';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import 'react-quill/dist/quill.bubble.css'
import { marked } from 'marked';

interface SaveResponseProps {
    rowDetail: any;
    onClose: () => void
}


const SaveResponse = ({ rowDetail, onClose }: SaveResponseProps) => {

    const combinedObject = rowDetail?.length ? rowDetail?.flatMap((item: any) => item.response) : null;
    const combinedString = combinedObject?.length && combinedObject?.join(' ');
    const htmlContent: any = !rowDetail?.length ? marked(rowDetail?.response?.replace(/\\n/g, "\n")) : marked(combinedString?.replace(/\\n/g, "\n"));
   

    const [currentRowDetail, setCurrentRowDetail] = useState(rowDetail);
    const [responseTitle, setResponseTitle] = useState("")
    const [responseAnswer, setResponseAnswer] = useState("")
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setResponseAnswer(htmlContent);
    }, [htmlContent]);


    const dispatch = useAppDispatch()


    const handleFormSubmission = async () => {
        if (!responseTitle) {
            toast.error("Kindly Enter Title");
            return;
        }
        if (!responseAnswer) {
            toast.error("Response is missing");
            return;
        }

        setLoading(true);

        try {
            const response = await HttpService.CoreApiPost(`case/add-response`, {
                caseUuid: currentRowDetail && currentRowDetail.length > 0
                ? currentRowDetail[currentRowDetail.length - 1]?.caseDetails[0]?.caseUuid
                : currentRowDetail?.caseDetails[0]?.caseUuid,
                caseTitle: responseTitle,
                caseData: responseAnswer
            });

            if (response?.data?.body?.message) {
                toast.success(response.data.body.message);
            }

            onClose();

        } catch (error: any) {
            toast.error(error.message || 'An error occurred while submitting the form.');
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="relative z-10" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="fixed inset-0 z-10 w-screen  overflow-y-auto">
                <div className="flex min-h-full  items-end justify-center p-4 text-center sm:items-center sm:p-0">
                    <div>
                        <div className='w-[40vw] bg-[#fff] h-[75vh] overflow-scroll  rounded-lg '
                        // className="relative transform overflow-hidden rounded-lg bg-red-800  text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg"
                        >


                            <div className="border-b p-3 items-center flex justify-between gap-2">
                                <div className='flex gap-1 items-center'>
                                    <ArrowBackIcon onClick={onClose} className='text-[#000] cursor-pointer' />
                                    <p className="text-[32px] font-bold">Save Response</p>
                                </div>
                                <CloseOutlinedIcon className='text-[#000] cursor-pointer' onClick={onClose} />
                            </div>

                            <div className="bg-white flex flex-col items-start px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                                <p className='font-semibold'>
                                    Case Name: {currentRowDetail && currentRowDetail.length > 0
                                        ? currentRowDetail[currentRowDetail.length - 1]?.caseDetails[0]?.caseName
                                        : currentRowDetail?.caseDetails[0]?.caseName}
                                </p>

                                <div className='mt-1 w-full flex justify-center'>
                                    <div className=' flex flex-col items-start'>

                                        <p className='font-semibold mb-1 mt-3'>Add Response Title: </p>

                                        <input placeholder='Eg: Executive Summary' value={responseTitle} onChange={e => setResponseTitle(e.target.value)} className='w-full rounded-md border-[#a8a8a8] p-2 border border-3' />
                                        {/* <textarea placeholder='Edit the Response' value={responseAnswer} onChange={e => setResponseAnswer(e.target.value)} rows={4} className='border-[#0090FF] mt-3 w-full rounded-md p-2 border border-3'></textarea> */}
                                        <p className='font-semibold mb-1 mt-3'>Edit The Response: </p>
                                        <ReactQuill theme="snow" value={responseAnswer} onChange={value => setResponseAnswer(value)} className='mt-3 mb-5 w-full h-[30vh] rounded-md' />
                                    </div>
                                </div>
                            </div>




                            <div className="bg-gray-50 px-4 py-3 flex justify-center sm:px-6">
                                <div>

                                    <div className='flex  space-x-8 justify-center'>
                                        <Button
                                            disabled={loading}
                                            onClick={onClose}
                                            sx={{
                                                color: "#fff", bgcolor: "#FF7E7E", mt: 2, mb: 2, px: 5, borderRadius: 100, '&:hover': {
                                                    color: "#fff",
                                                    bgcolor: "#FF7E7E",
                                                    mt: 2,
                                                    mb: 2,
                                                }
                                            }}
                                        >
                                            Delete
                                            {/* {loading ? <CircularProgress size={18} sx={{
                                                fontSize: "16px",
                                                marginLeft: 2,
                                                color: "#fff",
                                            }} /> : null} */}
                                        </Button>
                                        <Button
                                            disabled={loading}
                                            onClick={handleFormSubmission}
                                            sx={{
                                                color: "#fff", bgcolor: "#0090FF", mt: 2, mb: 2, px: 5, borderRadius: 100, '&:hover': {
                                                    color: "#fff",
                                                    bgcolor: "#0090FF",
                                                    mt: 2,
                                                    mb: 2,
                                                }
                                            }}
                                        >
                                            Save
                                            {loading ? <CircularProgress size={18} sx={{
                                                fontSize: "16px",
                                                marginLeft: 2,
                                                color: "#fff",
                                            }} /> : null}
                                        </Button>
                                    </div>
                                </div>
                            </div>



                        </div>
                    </div>
                </div>
            </div>
        </div>


    )
}

export default SaveResponse;
