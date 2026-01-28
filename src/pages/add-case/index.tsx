import React, { useEffect, useState, useRef } from 'react';
import { navigate, useParams } from '@reach/router';
import routes from 'router/routes';
import AddCaseContainer from 'components/AddCaseContainer';
import { DashboardLayout } from 'layout';
import { GetMenuItems } from 'components/Menu-Items/menu-items';
import { HttpService } from 'services/httpservice';
import { toast } from 'react-toastify';
import { FileDataDetail } from 'utils/interfaces';
import { MainNavbar } from 'components/common';
import AIProcessingOverlay from 'components/common/ProcessingOverlay/AIProcessingOverlay';

const AddCasePage: React.FC = () => {
    const [fileData, setFileData] = useState<FileDataDetail[]>([]);
    const [processing, setProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const { caseuuid } = useParams();
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const [aiExtractedData, setAiExtractedData] = useState<any>(null);

    const getCaseDetails = async () => {
        try {
            const response = await HttpService.CoreApiGet(`case-creation/${caseuuid}`);
            const data = response?.data?.body;
            console.log(data);

            if (data?.progress !== undefined) {
                setProgress(data.progress);
            }

            if (data?.status === 0 || data?.retry === true) {
                setProcessing(true);
                if (timerRef.current) clearTimeout(timerRef.current);
                timerRef.current = setTimeout(() => {
                    getCaseDetails();
                }, 15000);
            } else {
                setProcessing(false);
                setProgress(100);
                if (data) {
                    setAiExtractedData(data);
                }
            }

        } catch (error: any) {
            const errorData = error?.response?.data?.body;
            if (errorData?.retry === true) {
                setProcessing(true);
                if (timerRef.current) clearTimeout(timerRef.current);
                timerRef.current = setTimeout(() => {
                    getCaseDetails();
                }, 15000);
                toast.info(error?.response?.data?.message || "Retrying in 15 seconds...");
            } else {
                setProcessing(false);
                toast.error(error?.response?.data?.message || "Something went wrong while fetching case details");
            }
        }
    }

    useEffect(() => {
        if (caseuuid) {
            getCaseDetails();
        }
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [caseuuid]);
    const getFileData = async () => {
        try {
            const response = await HttpService.CoreApiGet('case-file-type/get');
            setFileData(response?.data?.body || []);
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Something went wrong while fetching file types");
        }
    };

    const handleClose = () => {
        navigate(routes.home);
    };

    useEffect(() => {
        getFileData();
    }, []);
    console.log({ aiExtractedData });


    return (
        <div className=''>
            {processing && <AIProcessingOverlay progress={progress} />}
            <div className='p-4 w-full bg-white flex justify-end sticky top-0 z-20 border border-bottom border-[#e2e8f0] '>
                <MainNavbar />
            </div>
            <AddCaseContainer
                onClose={handleClose}
                fileData={fileData}
                getFileData={getFileData}
                aiExtractedData={aiExtractedData?.[0]}
                caseUuid={caseuuid}
                getCaseDetails={getCaseDetails}
            />

        </div>
    );
};

export default AddCasePage;
