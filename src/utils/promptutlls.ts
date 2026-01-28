import { Dispatch } from "react";
import { useDispatch } from "react-redux";
import { HttpService } from "services/httpservice";
import { agent_chat_prompt } from "store/slices/user-slice";
import { useAppDispatch } from "store/store-hooks";


export const handleImprovePrompt = async (
    selectedQuestion: string,
    setPromptText: (text: string) => void,
    setPromptImproveLoading: (loading: boolean) => void
): Promise<void> => {
    if (!selectedQuestion) {
        setPromptImproveLoading(false);
        return;
    }

    setPromptImproveLoading(true);

    try {
        const response = await HttpService.CoreApiPost("access/improve-prompt", {
            prompt: `User has uploaded all the relevant documents and is now writing prompt to inquire some aspects of the document. Make one brief recommendation to improve user prompt. User prompt: “${selectedQuestion}“`
        });

        const checkStatus = async () => {
            try {
                const anotherResponse = await HttpService.CoreApiGet(`access/get-improve-prompt/${response?.data?.body?.threadId}`);

                if (anotherResponse?.data?.body?.status === 0) {
                    setTimeout(checkStatus, 10000);
                } else {
                    if (anotherResponse?.data?.body && anotherResponse?.data?.body.length > 0) {
                        const newPromptText = anotherResponse.data.body[0].answer;
                        setPromptText(newPromptText);
                    } else {

                    }
                    setPromptImproveLoading(false);
                }
            } catch (error) {

                setPromptImproveLoading(false);
            }
        };

        checkStatus();
    } catch (error) {

        setPromptImproveLoading(false);
    }
};


export const postAgent = async (dispatch : any) => {
   
    try {
       
           const  response = await HttpService.CoreApiPost('access/agent', {
                "agent": true,
                "userQuery": '',
                "question": '',
                "option": 3
            });
        

        const checkStatus = async () => {
            try {
                const getResponse = await HttpService.CoreApiGet(`access/agent/${response?.data?.body?.requestUuid}`);
                return getResponse?.data?.body;
            } catch (err: any) {
                return err?.response?.data?.body;
            }
        };

        const waitForDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

        const retry = async () => {
            try {
                const statusData = await checkStatus();
                if ((statusData && statusData.status === 0) || statusData?.retry) {
                    await waitForDelay(10000);
                    await retry();
                } else {
                
                  dispatch(agent_chat_prompt(JSON.parse(statusData[statusData?.length - 1]?.answer)?.["Shorter Consideration"]))
                    
                }
            } catch (error) {
                console.error(error);
             
            }
        };

        await retry();
    } catch (error) {
        console.error(error);
       
    }
}