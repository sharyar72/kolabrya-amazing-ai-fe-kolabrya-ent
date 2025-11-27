import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Box, Button, CircularProgress } from '@mui/material';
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
import UserInput from 'components/userInput/userInput';

interface ViewSaveResponseProps {
    rowDetail: any;
    onClose: () => void;
    caseName : string
}


const ViewSaveResponse = ({ rowDetail, onClose , caseName }: ViewSaveResponseProps) => {

    
    // const htmlContent: any = marked(rowDetail?.caseResponse?.replace(/\\n/g, "\n"));

    
    const [currentRowDetail, setCurrentRowDetail] = useState(rowDetail);
    const [responseTitle, setResponseTitle] = useState("")
    const [responseAnswer, setResponseAnswer] = useState(rowDetail?.caseResponse)
    const [loading, setLoading] = useState(false);

    // useEffect(() => {
    //     setResponseAnswer(htmlContent);
    // }, [htmlContent]);


   
//    const formattedResponseAnswer = UserInput(responseAnswer);
//    console.log(formattedResponseAnswer , "formatted answer");
   
   
    return (
        <div className="relative z-10" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="fixed inset-0 z-10 w-screen  overflow-y-auto">
                <div className="flex min-h-full  items-end justify-center p-4 text-center sm:items-center sm:p-0">
                    <div>
                        <div className='w-[600px] bg-[#fff] overflow-scroll  rounded-lg '
                        // className="relative transform overflow-hidden rounded-lg bg-red-800  text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg"
                        >
                          

                            <div className="border-b p-3 items-center flex justify-between gap-2">
                                <div className='flex gap-1 items-center'>
                                    <ArrowBackIcon onClick={onClose} className='text-[#000] cursor-pointer' />
                                    <p className="text-[32px] font-bold">Save Response Detail</p>
                                </div>
                                <CloseOutlinedIcon className='text-[#000] cursor-pointer' onClick={onClose} />
                            </div>

                            <div className="bg-white h-[50vh] overflow-y-scroll flex flex-col items-start px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                                <p className='font-semibold mt-2'>Case Name: {caseName}</p>
                                <p className='font-semibold mt-5'>Response Title: {currentRowDetail?.caseResponseTitle} </p>
                                <p className='font-semibold mt-5'>Saved Response</p>
                                <Box sx={{border : "1px solid #0090FF"}} className=' rounded-md font-medium border border-blue p-2 h-[40vh]  overflow-scroll mt-2'><UserInput userInput={responseAnswer} /></Box>
                                {/* <div className='mt-1 w-full flex justify-center'>
                                    <div className=' flex flex-col items-start'>

                                        <p className='font-semibold mb-1 mt-3'>Add Response Title: </p>

                                        <input placeholder='Eg: Executive Summary' value={responseTitle} onChange={e => setResponseTitle(e.target.value)} className='w-full rounded-md border-[#a8a8a8] p-2 border border-3' />
                                        <textarea placeholder='Edit the Response' value={responseAnswer} onChange={e => setResponseAnswer(e.target.value)} rows={4} className='border-[#0090FF] mt-3 w-full rounded-md p-2 border border-3'></textarea>
                                        <p className='font-semibold mb-1 mt-3'>Edit The Response: </p>
                                        <ReactQuill theme="snow" value={responseAnswer} onChange={value => setResponseAnswer(value)} className='mt-3 mb-5 w-full h-[30vh] rounded-md' />
                                    </div>
                                </div> */}
                            </div>




                         

                        </div>
                    </div>
                </div>
            </div>
        </div>


    )
}

export default ViewSaveResponse;
