import { useState } from 'react';

import { toast } from 'react-toastify';
import { HttpService } from 'services/httpservice';
import { UserService } from 'services/userservice';
import { useLimitContext } from 'store/kolabryaContext';
import { incrementChatCount } from 'store/slices/prompt-limit';
import { useAppDispatch, useAppSelector } from 'store/store-hooks';
import { v4 as uuidv4 } from 'uuid';

const POLLING_TIMEOUT_MS = 2 * 60 * 1000; // 2 minutes timeout
const POLLING_INTERVAL_MS = 15000; // 15 seconds polling interval

const token = UserService.GetAccessToken();






// Main hook to manage the entire process
export const useKolabryaProcess = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const dispatch = useAppDispatch();

    const { limit, setLimit, showPopup, setShowPopup } = useLimitContext();

    const [result, setResult] = useState<any[]>([]);
    const [isClearing, setIsClearing] = useState(false);
    const { combinedSummary } = useAppSelector((state) => state?.jurisdiction)
    const { subscription } = useAppSelector(
        (state) => state?.userReducer?.value
    );
    // Function to upload transcript
    const uploadTranscript = async (userQuery?: string,
        promptType?: number | null,
        file?: File[] | null): Promise<string> => {
        try {

            console.log({ promptType });

            const formData = new FormData();
            if (file?.length) {
                file?.forEach((file) => {
                    formData.append('transcript', file);
                });
            }

            if (userQuery) {
                formData.append('userQuery', userQuery);
            }
            if (userQuery) {
                formData.append('text', userQuery);
            }
            if (combinedSummary) {
                formData.append('jurisdiction', combinedSummary);
            }
            if (promptType !== null) {
                formData.append('promptType', String(promptType));
            }

            //payload 

            const response = await HttpService.publicPost('kolabrya/external', formData);
            console.log({response});
            
            const id = response?.data?.body?.requestUuid;
            if (!id) throw new Error('ID not returned from /external');
            return id;
        } catch (err: any) {
            // console.error('Error in uploadTranscript:', err);
            setIsLoading(false);
            if (!err?.response?.data?.body?.exceed || !err?.response?.data?.body?.publicExceed) {
                toast.error(err?.response?.data?.message || 'Something went wrong')
            }
            if(err?.response?.data?.body?.publicExceed){
                setShowPopup(true)
            }
            if (err?.response?.data?.body?.exceed) {
                setLimit(true)
            }
            throw err
        }
    };


    const pollUntilReady = async (id: string): Promise<void> => {
        return new Promise((resolve, reject) => {

            let interval: NodeJS.Timeout;

            const poll = async () => {
                try {

                    // 15 second
                    const statusRes = await HttpService.publicGet(`kolabrya/${id}`);
                    const status = statusRes?.data?.body[0]?.status;
                    console.log({ status });

                    console.log('Polling status:', status);

                    if (status === 1) {
                        clearInterval(interval);
                        resolve();
                        const blur = statusRes?.data?.body
                        const isSigUP = blur?.length && blur?.some((msg : any ) => msg.blur);
                        console.log({isSigUP});
                        
                        if (isSigUP && !showPopup) {
                            setTimeout(() => {
                                setShowPopup(true)
                            }, 60000);
                        }
                        console.log(statusRes?.data?.body, "data body ");

                    }
                } catch (err: any) {
                    // console.error('Error during polling:', err);
                    toast.error(err?.response?.data?.message || 'Something went wrong')
                    setIsLoading(false);
                    clearInterval(interval);
                    reject(err);
                }
            };

            poll(); // Initial immediate poll
            interval = setInterval(poll, POLLING_INTERVAL_MS); // Next polls
        });
    };
    const fetchFinalKolabryaData = async () => {
        try {
            //get all or page load
            const response = await HttpService.publicGet('kolabrya');
            // const newSessionId = uuidv4();
            // localStorage.setItem("sessionId", newSessionId);
            const responseData = response?.data?.body || [];
            setResult(Array.isArray(responseData) ? responseData : []);

            return response?.data?.body;
        } catch (err: any) {
            console.error('Error in fetchFinalKolabryaData:', err);
            toast.error(err?.response?.data?.body?.message || 'Something went wrong')
            throw err;
        }
    };
    const clearChatData = async () => {
        console.log("Attempting to clear thread via /kolabrya/external/clear...");
        setIsClearing(true);
        setError(null);

        try {
            const response = await HttpService.publicGet('kolabrya/external/clear');
            if (response.status === 200 || response?.data?.body?.message === "Thread clear successfully") {
                console.log("Clear successful, setting result to empty array.");
                setResult([]);

            } else {
                console.warn("Clear chat response status was successful but message not as expected:", response?.data?.body);
                setResult([]);
                toast.info("Chat cleared, but received unexpected server message.");
            }

        } catch (error: any) {
            console.error("Error during clearChatData:", error.response || error);
            setError("Failed to clear chat.");
            toast.error(error.response?.data?.message || "Failed to clear chat");
        } finally {
            setIsClearing(false);
        }
    };
    const startKolabryaProcess = async (userQuery?: string,
        promptType?: number | null,
        file?: File[] | null) => {
        setIsLoading(true);
        setError(null);



        try {
            const id = await uploadTranscript(userQuery, promptType, file);
            await pollUntilReady(id);
            console.log({token} , "token");
            
            // if(!token){
            //     setTimeout(() => {
            //         setShowPopup(true)
            //     }, 5000);
            // }
            // if(!subscription){
            //     dispatch(incrementChatCount());
            // }
            const finalResult = await fetchFinalKolabryaData();
            setResult(finalResult);
            setIsLoading(false);
        } catch (err: any) {
            // console.error('Kolabrya process failed', err);
            // setError(err.message);
            // setIsLoading(false);

            // if (err.message.includes('timed out')) {
            //     toast.error('Request took too long, please try again later.');
            // } else {
            //     toast.error('Something went wrong.');
            // }
        }
    };


    return {
        isLoading,
        error,
        result,  // Here, `result` will hold the final data fetched after polling
        startKolabryaProcess,
        fetchFinalKolabryaData,
        clearChatData,
        isClearing,
        limit,
        setShowPopup,
        showPopup,
        setLimit,
    };
};
