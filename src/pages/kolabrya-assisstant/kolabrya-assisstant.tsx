import { Alert, Box, Button, FormControl, Snackbar, Tooltip, Typography } from "@mui/material";
import { DashboardLayout } from "layout";
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { RouteComponentProps } from "@reach/router";
import { FormEvent, RefObject, useEffect, useRef, useState } from "react";
import { RoomService } from "services/roomservice";
import Input from "components/form/Input";
import { ResponseForm } from "types/form.types";
import { useForm } from "react-hook-form";
import { HttpService } from "services/httpservice";
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ReactMarkdown from 'react-markdown';
import CloseIcon from '@mui/icons-material/Close';
import ProgressBar from "components/common/progressBar";
import StopCircleIcon from '@mui/icons-material/StopCircle';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import { GetMenuItems } from "components/Menu-Items/menu-items";
const markdown = `Just a link: www.nasa.gov.`


let isCancel = false
const KolabryaAssisstant = ({
    botId,
}: RouteComponentProps<{ botId: string }>) => {


    const [chatData, setChatData] = useState([]);
    const [buttonDisable, setButtonDisable] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [transcript, setTranscript] = useState<null | File>(null);
    const [question, setQuestion] = useState("")
    const [textErr, setTextErr] = useState("")
    const [filename, setFilename] = useState("");

    const handleButtonClick = () => {

        fileInputRef?.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files && event.target.files[0];

        if (selectedFile) {
            const allowedFileTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/plain', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'text/csv'];
            if (allowedFileTypes.includes(selectedFile.type)) {

                setTranscript(selectedFile);
                setFilename(selectedFile.name);
            } else {

                setTextErr('Please select a valid file. Allowed file types are: pdf, docx, xlsx, txt, pptx, csv.')
            
                setTimeout(() => {
                    setTextErr("");
                }, 5000);
            }
        }
    };

    const { handleSubmit, control, reset } = useForm<ResponseForm>({
        mode: "onTouched",
    });
    const [isFileDisabled, setIsFileDisabled] = useState<boolean>(false)

    const chatContainerRef = useRef<HTMLDivElement>(null);
    const loadingRef = useRef<HTMLDivElement>(null);
    const scrollToBottom = () => {
        if (chatContainerRef.current) {
            const lastMessage = chatContainerRef.current.lastElementChild;
            if (lastMessage) {
                lastMessage.scrollIntoView({ behavior: "smooth" });
            }
        }
    };
    const scrollToLoadingSection = () => {
        setTimeout(() => {
            if (loadingRef.current) {
                loadingRef.current.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    }
    useEffect(() => {
        scrollToBottom();
    }, [chatData]);
    const getData = (botId: string) => {
        RoomService.kolabryaResponse(botId ? botId : "").then((response) => {
            setChatData(response?.data?.body);
            scrollToBottom()
        }).catch((err) => {
            console.log(err);
        });
    }
    useEffect(() => {
        if (botId) {
            getData(botId)
        }
    }, [botId]);
    const removeFile = () => {
        setTranscript(null)
        setFilename("")
    }
    const sendingResponse = async (data: ResponseForm) => {
        isCancel = false
       
        if (question) {
            setButtonDisable(true);

            reset({ question: '' })
            setQuestion("")
            // setTranscript(null)
            // setFilename("")
            scrollToLoadingSection()
            const formData = new FormData()

            formData.append("question", question)
            if (botId) {
                formData.append("botId", botId)
            }
            // else {
            //     formData.append("botId", "c393a74a-ec25-4e76-a2c3-3ccd5c6c7650")
            // }
            transcript && formData.append("transcript", transcript)
            // !botId && formData.append("documentAssistant ", "true")
            try {
                if (transcript) {
                    setIsFileDisabled(true)
                }
                const response = await HttpService.CoreApiPost("access/b5c7d2e1", formData);

                const checkStatus = async () => {
                    try {
                        const getResponse = await HttpService.CoreApiGet(`access/get-answer/${response?.data?.body?.threadId}`);
                        return getResponse?.data?.body;
                    } catch (err: any) {

                        return null;
                    }
                };

                const waitForDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

                const retry = async () => {
                    if (!isCancel) {
                        const statusData = await checkStatus();
                        if (!statusData) {
                            return;
                        }

                        if (statusData.status === 0) {
                            await waitForDelay(10000);
                            await retry();
                        } else {
                            setChatData(statusData);
                            scrollToBottom()
                            setButtonDisable(false);
                        }
                    }
                };

                await retry();

            } catch (err) {
                console.log(err);
            }

        }
        else {
            setTextErr(" Please provide instructions to Kolabrya")

            setTimeout(() => {
                setTextErr("");
            }, 5000);


        }



    };
    const deleteChat = () => {
        const response = HttpService.CoreApiGet(`access/delete-thread/${botId}`).then((success) => {


            getData(botId ? botId : "")
            setTranscript(null)
            setIsFileDisabled(false)
            setFilename("")

        }).catch((err) => console.log(err)
        )
    }
    const cancelResponse = () => {
        isCancel = true

        setButtonDisable(false);
        setIsFileDisabled(false);
        getData(botId ? botId : "");
    };
    return (
        <DashboardLayout menuItems={GetMenuItems()}>
            <Box sx={{
                display: "grid",
                gridTemplateColumns: "33% 66.5%",
                justifyContent: "space-between",
                gap: "8px",
                height: "85vh",
                alignItems: "",
                // mt: 2,
                width: "100%",

            }}>
                <form className="" onSubmit={handleSubmit(sendingResponse)}>
                    <FormControl sx={{
                        bgcolor: "#ffffff",
                        width: "100%",
                        height: "85vh",
                        overflowY: "scroll",
                        padding: "15px",
                        borderRadius: "6px",
                        position: "relative",
                        boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px"
                    }}>
                        <Box className="flex justify-between items-end">
                            <p className="text-xl font-bold">Enter your Question</p>

                            <Box className="flex gap-2 items-center mt-2">
                                <>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        multiple
                                        style={{ display: 'none' }}
                                        onChange={handleFileChange}
                                    />
                                    <Button
                                        disabled={buttonDisable}
                                        sx={{ backgroundColor: "#0b5fff", color: "#fff" }}
                                        onClick={handleButtonClick}
                                    >
                                        <AttachFileIcon />
                                    </Button>
                                </>
                            </Box>
                        </Box>
                        <Box sx={{ mt: 1, gap: 2, height: "100%", display: "flex", flexDirection: "column" }}>
                            <Box>
                                <Box sx={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: '5px',
                                    marginTop: '10px'
                                }}>
                                  
                                    
                                </Box>
                             
                                <textarea value={question} onChange={(e) => setQuestion(e.target.value)} name="question" rows={18} className="w-full outline-none border rounded-md p-2 mt-1" placeholder="Enter your message"></textarea>
                            </Box>
                            {!buttonDisable ?
                                <Button
                                    type="submit"
                                    disabled={buttonDisable}
                                    sx={{
                                        backgroundColor: '#0b5fff',
                                        color: '#fff',
                                        width: "100%",
                                        marginTop: 'auto',
                                    }}
                                >
                                    Submit
                                </Button>
                                :
                                <div
                                    onClick={() => cancelResponse()}
                                    className="flex justify-center mt-1"
                                >
                                    <StopCircleIcon sx={{ fontSize: "40px" }} className="text-xl cursor-pointer text-red-500" />
                                </div>
                            }
                        </Box>
                    </FormControl>
                </form>



                <Box sx={{
                    bgcolor: "#ffffff",


                    overflowY: "auto",
                    pb: "10px",
                    borderRadius: "6px",
                    boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
                    // padding: "0 20px",

                }} ref={chatContainerRef}>
                    <Box sx={{
                        bgcolor: "#0b5fff",
                        display: "flex",
                        justifyContent: "space-between",
                        position: "sticky",
                        width: "100%",
                        top: 0,
                        left: 0,
                        padding: "10px",
                    }} >
                        <Typography className="text-white " sx={{ fontSize: "18px" }} >
                            {
                                botId ? "Kolabrya Assistant" : "Document Assistant"
                            }

                        </Typography>
                        <Tooltip title="clean">
                            <DeleteSweepIcon onClick={() => deleteChat()} fontSize="large" sx={{ color: "#ffffff" }} />
                        </Tooltip>
                    </Box>
                    {chatData?.length ? chatData?.map((data: any) => {
                        return (
                            <div className="mt-2 px-[25px]" key={data.id}>
                                <p className="text-base font-medium">
                                    <span className="font-semiisCanceld">You</span> <br />
                                    {data?.question}
                                </p>
                                <p className="text-sm mt-2 [&_ul]:!list-disc  [&_ul]:!list-inside">
                                    <span className="font-semiisCanceld">Response</span> <br />

                                    <ReactMarkdown >

                                        {data?.answer?.replace(/"/g, "")?.replace(/\\n/g, "\n")}

                                    </ReactMarkdown>

                                </p>
                            </div>
                        );
                    }) : null}
                    {buttonDisable ?
                        <Box ref={loadingRef} sx={{ padding: "15px" }}>
                            <ProgressBar />
                        </Box>

                        : ""}
                </Box>


                <Snackbar
                    autoHideDuration={5000}
                    className="flex justify-end w-[80%]"
                    open={Boolean(textErr)}>
                    <Alert sx={{ fontSize: "24px", alignItems: "center" }} severity={textErr ? "error" : "info"}>
                        {textErr}
                    </Alert>
                </Snackbar>

            </Box>
        </DashboardLayout>
    );
};



// const datadata = "The requested board meeting report can be summarized as a conversation between Yasha and Garry Chan, focusing primarily on navigating market traction, engagement strategies, issues related to product adoption, and strategic planning for the startup's future. 1. **Business Challenges and Market Traction**: Yasha narrates their efforts in reaching out to various organizations, including consulting firms, banks, and credit unions, to gauge interest in their tool. However, the adoption has been challenging, encountering responses like the tool not being seen as a priority or already using similar tools. 2. **Strategic Advice and Options**: They discuss feedback from a meeting with Yasha's board of advisors, which suggests two main strategies: - Finding a niche market that values efficiency and productivity and might be open to adopting the tool. - Tweaking the product to align more closely with tools that potential users are already comfortable with, such as Otter.ai and Fireflies.ai. 3. **Insights from the Advisory Board**: The meeting also highlighted feedback from a vice president of product from Manulife and a product manager from a credit union. The fundamental challenge is the organization's hesitance to adopt new technologies, preferring to stick with existing tools regardless of their effectiveness. 4. **Product and Market Strategy Discussions**: The conversation also touches on the importance of engaging with the user community, the strategy for improving user engagement, and considerations for potential pivots based on the feedback received. 5. **Operational Challenges and Adjustments**: Yasha shares insights on the operational side, including the struggle with product-market fit and the ongoing effort to identify the right customer segments. 6. **Proposed Solutions and Next Steps**: Garry provides suggestions on leveraging Yasha's network for potential pilot projects and strategic partnerships to enhance visibility and adoption. They discuss regular meetings for ongoing discussions and strategizing. This discussion provides a comprehensive look into the strategic thinking, operational challenges, and planning efforts of a startup navigating the early stages of growth and market adoption【15†source】."

const nl2br = (str: any) => {
    if (str) {

        // const arr = str.split("\\n").map((item: any, key: number) => {
        //     // console.log("jaffar item", item.replace(/"/g, ""))
        //     console.log("jaffar item", item)
        //     return (
        //         <span key={key}>
        //             {item}
        //             <br />
        //         </span>
        //     );
        // });
        var arr = str.split("\\n").join(" ")
        // var arr = str.split("\\n")

        // console.log("arr  jajajajaja", arr)
        return arr
    }
};
export default KolabryaAssisstant;
