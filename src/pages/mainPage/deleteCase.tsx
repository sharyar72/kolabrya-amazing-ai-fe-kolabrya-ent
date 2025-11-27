import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Button, CircularProgress } from '@mui/material';
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import { useRef, useState } from 'react';
import { toast } from "react-toastify";
import { HttpService } from 'services/httpservice';
import { useDispatch } from 'react-redux';
import { deleteCase, fetchCases, fetchHomeCases } from 'store/slices/case-slice';
import { useAppDispatch } from 'store/store-hooks';

interface DeleteCaseProps {
    onClose: () => void;
    emptyId: () => void;
    id: string,


}

const DeleteCase = ({ onClose, id, emptyId }: DeleteCaseProps) => {
    const dispatch = useAppDispatch();
    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {
        setLoading(true);
        try {
            await dispatch(deleteCase(id));
            toast.error('Case deleted successfully');
            emptyId();
            onClose();
            dispatch(fetchHomeCases());
        } catch (error) {
            toast.error('Failed to delete case');
        } finally {
            setLoading(false);
        }
    };
    return (
        <div className="relative z-10" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                    <div className="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
                        <div className="border-b p-3 items-center flex justify-between gap-2">
                            <div className='flex gap-1 items-center'>

                                <p className="text-[32px] font-bold">Delete Case </p>
                            </div>
                            <CloseOutlinedIcon className='text-[#000] cursor-pointer' onClick={onClose} />
                        </div>
                        <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                            Are you sure you want to delete it ?
                        </div>

                        <div>

                            <div className='flex  gap-2 justify-center'>
                                <Button
                                    disabled={loading}
                                    onClick={handleDelete}
                                    sx={{ color: "#fff", bgcolor: "red", mt: 2, mb: 2, px: 5 }}
                                >
                                    Yes
                                    {loading ? <CircularProgress size={18} sx={{
                                        fontSize :"16px",
                                        marginLeft : 2,
                                        color : "#fff",
                                    }}/> : "" }
                                </Button>
                                <Button
                                    disabled={loading}
                                    onClick={onClose}
                                    sx={{ color: "#000", bgcolor: "#ffffff", border: 1, mt: 2, mb: 2, px: 5 }}
                                >
                                    No
                                </Button>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    )
}

export default DeleteCase;
