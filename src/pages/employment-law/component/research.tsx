import { Box, Typography } from "@mui/material"
import { FaArrowRight } from "react-icons/fa";
import { useEffect, useState } from "react"
import { HttpService } from "services/httpservice";
interface promptItem {
    prompt: string
}
interface stateItem {
    state: string
}
interface ResearchComponentProps {

    settingStateName: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    settingQuestion: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    stateName: string;
    buttonDisable: boolean;
    prompt: promptItem[];
    sendingResponse: () => void;
    question: string;
    statesName : stateItem[];
    stateLoading : boolean;



}

const Research: React.FC<ResearchComponentProps> = ({statesName, question, stateName, settingStateName, buttonDisable, prompt, settingQuestion, sendingResponse , stateLoading }) => {
  

   

    return (
        <Box sx={{ padding: "15px" }}>

            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Box>
                    <Typography textAlign={"center"} fontWeight={600}>
                        Select the jurisdiction:
                    </Typography>

                    <select disabled={buttonDisable || stateLoading} value={stateName} onChange={(e) => settingStateName(e)} className="border p-2 px-5 mt-2 rounded-md border-[#0090FF]">
                        {stateLoading ? <option>Loading...</option> :  statesName?.length ? statesName?.map((e: any) => (
                            <option key={e?.state}>{e?.state}</option>
                        )) : null}
                    </select>
                </Box>
            </Box>
            <Typography mt={3} fontWeight={600}>
                Enter your research question:
            </Typography>
            <Box className='border-2 rounded-md border-[#0090FF] mt-1 p-2'>

                <textarea
                    value={question}
                    disabled={buttonDisable}
                    className="w-full outline-none"
                    onChange={(e) => settingQuestion(e)}
                    placeholder="Kolabrya AI provides comprehensive access to statutes and legal publications related to employment law in your jurisdiction. For example, if you need to research severance pay entitlements, you can input the question: 'What are the laws regarding severance pay in California?'"
                    rows={6}
                />

                {buttonDisable ? (
                    <div className="flex justify-center mt-10 text-white text-center">
                        <p
                            // onClick={() => cancelResponse()}
                            className="w-[50%] cursor-pointer p-1 rounded-md bg-red-500"
                        >
                            Cancel
                        </p>
                    </div>
                ) : (
                    <Box className="flex justify-end mt-20 ">
                        <button
                            type="button"
                            disabled={buttonDisable}
                            className="ms-auto"
                            onClick={sendingResponse}
                        >
                            <FaArrowRight className="h-[36px] w-[36px] me-1 text-[#0090FF]" />
                        </button>
                    </Box>
                )}



            </Box>

        </Box>
    )
}
export default Research