import React, { useEffect, useState } from 'react';
import { navigate, useParams } from '@reach/router';
import routes from 'router/routes';
import AddCaseContainer from 'components/AddCaseContainer';
import { HttpService } from 'services/httpservice';
import { toast } from 'react-toastify';
import { FileDataDetail } from 'utils/interfaces';
import { MainNavbar } from 'components/common';
import { fetchHomeCases } from 'store/slices/case-slice';
import { useAppDispatch } from 'store/store-hooks';

const EditCasePage: React.FC = () => {
    const { caseUuid } = useParams();
    const [fileData, setFileData] = useState<FileDataDetail[]>([]);
    const [initialCaseData, setInitialCaseData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const dispatch = useAppDispatch();

    const getFileData = async () => {
        try {
            const response = await HttpService.CoreApiGet('case-file-type/get');
            setFileData(response?.data?.body || []);
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Something went wrong while fetching file types");
        }
    };

    const getCaseDetails = async () => {
        setLoading(true);
        try {
            const response = await HttpService.CoreApiGet(`case-creation/${caseUuid}`);
            const data = response?.data?.body;
            if (data?.[0]) {
                setInitialCaseData(data[0]);
            }
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Failed to fetch case details");
        } finally {
            setLoading(false);
        }
    };

    const deleteFile = async (id: string, value: string) => {
        const endpoint = initialCaseData?.userType === "Assistant" ? 'assistant/case/delete-file' : 'case/delete-file';
        try {
            await HttpService.CoreApiPost(endpoint, {
                caseUuid: caseUuid,
                fileUuid: id
            })
            getCaseDetails()
            // Local update of row detail to reflect deletion
            setInitialCaseData((prevDetail: any) => {
                if (!prevDetail) return prevDetail;

                if (value === "caseAud") {
                    return {
                        ...prevDetail,
                        caseAud: (prevDetail.caseAud || []).filter((file: any) => file.fileUuid !== id)
                    };
                }

                return {
                    ...prevDetail,
                    caseDoc: (prevDetail.caseDoc || [])
                        .map((doc: any) => ({
                            ...doc,
                            caseFile: (doc.caseFile || []).filter((file: any) => file.fileUuid !== id)
                        }))
                        .filter((doc: any) => (doc.caseFile || []).length > 0)
                };
            });

            toast.success('File deleted successfully');
            dispatch(fetchHomeCases());
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Failed to Delete File');
        }
    };

    const handleClose = () => {
        navigate(routes.home);
    };

    useEffect(() => {
        if (caseUuid) {
            getCaseDetails();
        }
        getFileData();
    }, [caseUuid]);

    return (
        <div className=''>
            <div className='p-4 w-full bg-white flex justify-end sticky top-0 z-20 border-b border-[#e2e8f0]'>
                <MainNavbar />
            </div>

            {loading ? (
                <div className="flex w-full min-h-[60vh] items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-gray-500 font-medium">Loading Case Details...</p>
                    </div>
                </div>
            ) : (
                <AddCaseContainer
                    onClose={handleClose}
                    fileData={fileData}
                    getCaseDetails={getCaseDetails}
                    getFileData={getFileData}
                    caseUuid={caseUuid}
                    initialCaseData={initialCaseData}
                    onDeleteFile={deleteFile}
                />
            )}
        </div>
    );
};

export default EditCasePage;
